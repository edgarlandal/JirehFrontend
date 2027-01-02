# Flujos del frontend

Qué ocurre entre una acción de la persona y la respuesta de FastAPI. Las capas se explican en [ARQUITECTURA.md](ARQUITECTURA.md).

## Abrir una pantalla

```mermaid
flowchart TD
  a["Abre una pantalla"] --> b{"middleware: ¿hay cookie jireh_refresh?"}
  b -->|No| l["/login?next=ruta"]
  b -->|Sí| c{"Layout: ¿sigue la cookie?"}
  c -->|No| l2["/login"]
  c -->|Sí| d["SessionProvider pide /api/auth/session"]
  d -->|Usuario válido| e["AppShell y pantalla"]
  d -->|401 sin renovación posible| f["/login?expired=1&next=ruta"]
  d -->|Otro error| g["Aviso con Reintentar"]
```

El middleware y el layout solo comprueban que la cookie exista. Quien valida la sesión es FastAPI, a través de `/api/auth/session`.

## Iniciar sesión

```mermaid
sequenceDiagram
  participant F as LoginForm
  participant N as /api/auth/login
  participant A as FastAPI
  F->>N: correo y contraseña
  N->>N: comprueba origen y formato
  N->>A: POST /auth/login
  A-->>N: access_token y refresh_token
  N-->>F: cookies HttpOnly y success
  F->>F: va a safeReturnPath(next)
```

- **Registro:** `/registro` valida con `parseRegistration` en el navegador y otra vez en el servidor. Después lleva a `/login?registered=1`; no inicia la sesión.
- **Visitante con sesión activa:** `useGuestRedirect` lo saca de `/login` y `/registro`.
- **Destino:** `safeReturnPath` solo acepta `/perfil` y las rutas conocidas de `/clientes`, `/agenda`, `/tickets`, `/servicios` y `/usuarios`. Cualquier otra se sustituye por `/clientes`. Una pantalla nueva debe añadirse ahí.

## Cargar datos

```mermaid
sequenceDiagram
  participant C as Componente (useResource)
  participant R as Caso de uso y adaptador
  participant G as /api/crm/*
  participant A as FastAPI
  C->>R: crm.listCustomers(query, signal)
  R->>G: GET /api/crm/customers
  G->>G: ruta permitida y cookie de acceso
  G->>A: GET /customers con Bearer
  A-->>G: página de resultados
  G-->>C: JSON sin caché
```

`useResource` devuelve `data`, `loading`, `error` y `reload`:

- Cancela la petición si el componente se desmonta o cambia la consulta.
- `reload` conserva los datos en pantalla mientras llegan los nuevos.
- La función que recibe va envuelta en `useCallback`; si cambia en cada render, la petición se repite sin fin.

## Guardar datos

1. El formulario lee los campos con `form-values.ts` y llama al caso de uso dentro de `run`, de `useMutation`.
2. `useMutation` ignora un segundo envío mientras el primero sigue pendiente.
3. Al editar solo se envían los campos modificados y `expected_updated_at` (`saveChanges`); sin cambios, no se llama a la API. Así, un responsable ya inactivo no impide corregir otro dato.
4. El gateway comprueba además que el origen sea el de la aplicación y reenvía el cuerpo. FastAPI valida, autoriza y guarda. Una respuesta sin contenido (204) cuenta como éxito.
5. Si sale bien, se muestra la confirmación y se recargan los datos desde la API. Al crear un cliente se abre su ficha.
6. Si falla, el formulario conserva lo escrito y muestra el error.

**Edición simultánea:** `expected_updated_at` es el `updated_at` exacto del registro con el que se abrió el formulario. Si alguien lo guardó después, FastAPI responde 409 y se avisa: «Otra persona modificó este registro». Archivar y desactivar no lo envían.

**Conflicto (409):** en los formularios y cambios de estado que usan `SaveError`, el aviso ofrece «Recargar» y advierte que se perderá lo no guardado. El alta de cliente y la de comentarios solo muestran el mensaje.

## Renovar la sesión

Ocurre cuando una petición hecha con `request` recibe un 401:

```mermaid
sequenceDiagram
  participant P as request()
  participant S as /api/auth/session
  participant R as /api/auth/refresh
  P->>P: recibe 401 y toma el bloqueo jireh-session
  P->>S: ¿otra pestaña ya renovó?
  alt La sesión ya es válida
    S-->>P: 200
  else Sigue caducada
    S-->>P: 401
    P->>R: POST
    R-->>P: cookies nuevas
  end
  P->>P: repite la petición original una vez
```

- El bloqueo evita que dos pestañas usen el mismo refresh token, porque se invalidarían entre sí. Web Locks requiere HTTPS o `localhost`; sin él, solo se coordina dentro de cada pestaña.
- Si la renovación o el reintento terminan en 401, se va a `/login?expired=1` con la ruta actual en `next`.
- Si la renovación falla por otra causa, se muestra el error sin cerrar la sesión.

## Cerrar sesión

`/api/auth/logout` pide a FastAPI revocar el refresh token y borra las cookies aunque la API no responda. En ese caso devuelve `revoked: false` y la aplicación abre `/login?logout=local`, que avisa de que la sesión solo se cerró en ese navegador.

## Perfil y baja

- **Editar el perfil:** `/api/auth/profile` solo reenvía nombre y apellidos. Después se recarga la sesión con `useReloadSession`, así que el menú cambia sin recargar la página.
- **Eliminar la cuenta:** renueva la sesión si hace falta y pide la baja dentro de `withSessionLock`. Las cookies se borran solo si FastAPI la confirma, y se abre `/login?deleted=1`. Con historial, FastAPI responde 409 y la sesión sigue abierta.

## Errores

| Respuesta | Origen habitual | Qué ve la persona |
| --- | --- | --- |
| 0 | Sin conexión con Next.js | «No pudimos conectar…» |
| 401 | Sesión caducada | Renovación automática o login |
| 403 | Origen no permitido o falta de permiso | Mensaje de permiso o solicitud no permitida |
| 404 | Ruta fuera del gateway, o registro inexistente o sin acceso | Mensaje de no encontrado |
| 409 | El registro cambió o su estado no permite la operación | Mensaje y, si aplica, «Recargar» |
| 422 | Datos rechazados | Pide revisar los campos |
| 429 | Demasiadas solicitudes. El cupo es común a todos si no se configura `TRUSTED_IP_HEADER` ([README](../README.md#límite-de-peticiones-por-persona)) | Pide esperar |
| 503 | FastAPI falla, no responde o supera 15 segundos | «No pudimos conectar con el servidor…» |

`src/lib/api/backend-error.ts` traduce en el servidor los errores de FastAPI que pasan por el gateway y el registro: el texto original, en inglés, no llega al navegador. Un `detail` desconocido recibe el mensaje general de su código. La respuesta contiene `message` y `fields`, los nombres de los campos por corregir. `useMutation` los expone, `Field` los marca con `invalid` y el foco va al primero.

Una cuenta desactivada recibe 400 de FastAPI; el gateway lo convierte en 401 para que la sesión termine.
