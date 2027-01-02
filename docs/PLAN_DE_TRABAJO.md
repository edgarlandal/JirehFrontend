# Plan de trabajo: aprovechar toda la API

Nació el 1 de enero de 2027 al comparar el front (`f4b2f8f`) con `../JirehCRMApi` (`84f35d1`). **Actualizado el 2 de enero de 2027**, con el front en su `main` (`8583260`) más las tareas 6.2 y 7.3 y la API en su `main` (`814c25e`).

De las 33 tareas, 31 están hechas. Faltan 8.3 y 8.4, bloqueadas por la API. Las tareas 6.2, 7.3 y 10.2 se detallan en [PLAN_AGENDA_Y_COMENTARIOS.md](PLAN_AGENDA_Y_COMENTARIOS.md). La descripción de cada tarea se conserva como se planificó.

**Decisiones tomadas**

| Tema | Decisión |
| --- | --- |
| Vistas generales | Agenda y bandeja de tickets, en la última etapa. La ficha del cliente sigue siendo el centro |
| Registro público | Se mantiene |
| Comentarios ajenos | Los edita un `ADMIN`; los demás, solo los propios |
| Cambios en la API necesarios para esta versión | Nombres que faltan, edición de comentarios ajenos, contraseñas, orden de citas y ediciones simultáneas. Contratos en [Cambios que necesita la API](#cambios-que-necesita-la-api) |

## Avance

Marca una casilla cuando la tarea esté terminada y verificada. El detalle de cada una está más abajo.

### Etapa 1: Contrato, errores y gateway

Rama: `fix/api-contract`

- [x] **1.1** Interpretar los errores de la API
- [x] **1.2** Aceptar respuestas sin contenido y acciones
- [x] **1.3** Igualar el límite de contraseña
- [x] **1.4** Enviar solo los campos modificados
- [x] **1.5** Identificar al cliente ante el límite de peticiones — falta activarla al desplegar

### Etapa 2: Responsables y nombres

Rama: `feat/assignees-and-names`

- [x] **2.1** Mostrar los nombres relacionados
- [x] **2.2** Elegir responsable entre todo el equipo
- [x] **2.3** Autor de comentarios y responsable de clientes

### Etapa 3: Contactos

Rama: `feat/contacts`

- [x] **3.1** Consultar y crear contactos
- [x] **3.2** Editar, desactivar y buscar contactos
- [x] **3.3** Elegir contacto al crear registros

### Etapa 4: Catálogo de servicios

Rama: `feat/service-catalog`

- [x] **4.1** Preparar la navegación para varias secciones
- [x] **4.2** Consultar el catálogo
- [x] **4.3** Gestionar el catálogo y usarlo en tickets

### Etapa 5: Clientes e interacciones

Rama: `feat/customers-and-interactions`

- [x] **5.1** Avisar de ediciones simultáneas
- [x] **5.2** Archivar y reactivar clientes
- [x] **5.3** Completar los filtros de clientes
- [x] **5.4** Editar interacciones
- [x] **5.5** Filtrar interacciones

### Etapa 6: Citas

Rama: `feat/appointments`

- [x] **6.1** Editar y reprogramar
- [x] **6.2** Filtrar y ordenar las citas del cliente — en `feat/appointments-and-comments`

### Etapa 7: Tickets y comentarios

Rama: `feat/tickets-and-comments`

- [x] **7.1** Editar tickets
- [x] **7.2** Filtrar y buscar los tickets del cliente
- [x] **7.3** Editar comentarios y elegir su visibilidad — en `feat/appointments-and-comments`

### Etapa 8: Perfil y contraseñas

Rama: `feat/profile-and-passwords`

- [x] **8.1** Editar el perfil
- [x] **8.2** Eliminar la cuenta propia
- [ ] **8.3** Cambiar la contraseña — bloqueada por A5
- [ ] **8.4** Recuperar la contraseña — bloqueada por A6 y por el servicio de correo

### Etapa 9: Administración de usuarios

Rama: `feat/user-administration`

- [x] **9.1** Consultar usuarios
- [x] **9.2** Crear y editar usuarios
- [x] **9.3** Borrar usuarios

### Etapa 10: Vistas generales

Rama: `feat/general-views` y `feat/weekly-agenda`

- [x] **10.1** Bandeja de tickets
- [x] **10.2** Agenda

## Hallazgos confirmados

La evidencia describe el código de partida (`f4b2f8f`), no el actual. Rutas relativas a `src/`, salvo `API:` (`../JirehCRMApi/`). `crm/` abrevia `modules/crm/` y `auth/`, `modules/auth/`.

| # | Resultado | Evidencia | Tarea | Estado |
| --- | --- | --- | --- | --- |
| 1 | **Confirmado.** Un `USER` solo se ve a sí mismo; el administrador carga `/admin`. El gateway solo acepta un UUID tras el recurso | `crm/presentation/components/assignee-field.tsx:25` y `:29`; `crm/application/allowed-api-path.ts:18` | 2.2 | Resuelto |
| 2 | **Confirmado**, con un matiz: los nombres también llegan en contactos. Ningún tipo los declara | `crm/domain/entities/appointment.ts:17`, `interaction.ts:10`, `ticket.ts:17`; `crm/presentation/components/appointment-row.tsx:58` | 2.1 | Resuelto |
| 3 | **Confirmado.** El login también admite 1024, pero ahí no rechaza nada válido | `auth/domain/registration.ts:23`; `auth/presentation/components/register-form.tsx:72`; `API:app/modules/users/presentation/http/schemas/user.py` (`UserCreate`) | 1.3 | Resuelto |
| 4 | **Confirmado.** Además, el gateway entrega al navegador el `detail` original en inglés | `lib/api/client.ts:27`; `crm/infrastructure/crm-gateway.ts:21`; `API:app/core/error_handlers.py` | 1.1 | Resuelto |
| 5 | **Confirmado.** `jsonResponse` tampoco admite 204: `Response.json` no puede crear una respuesta sin cuerpo con ese código | `crm/infrastructure/crm-gateway.ts:21`; `lib/api/backend.ts:14`; `app/api/crm/[...path]/route.ts:3-5` | 1.2 y 9.3 | Resuelto |
| 6 | **Confirmado.** Next completa `x-forwarded-for` solo si falta, por lo que conserva el valor que envíe el navegador: no es fiable por sí solo | `lib/api/backend.ts:6`; `node_modules/next/dist/server/base-server.js:565`; `API:app/core/rate_limit.py`; `API:scripts/entrypoint.sh:13` | 1.5 | Código listo; se activa al desplegar |
| 7 | **Confirmado.** El menú, además, marca «Clientes» siempre como página actual | `auth/domain/redirect.ts:2`; `middleware.ts:12`; `components/app-shell.tsx:42-43` | 4.1, 4.2, 8.1, 9.1, 10.1 y 10.2 | Resuelto |
| 8 | **Confirmado** | `README.md:50`; `PRODUCT.md:24` | 2.2 | Resuelto |

**Hallazgos añadidos**

| # | Hallazgo | Evidencia | Tarea | Estado |
| --- | --- | --- | --- | --- |
| 9 | Un administrador no puede editar un cliente cuyo responsable esté inactivo sin cambiar también el responsable. El formulario siempre envía `assigned_to_id`, y la API exige que esté activo cada vez que lo recibe (422) | `crm/presentation/components/customer-form.tsx:44-46`; `API:app/shared/crm/application/use_cases/crm_relations.py:43-44` y `:103-104` | 1.4 | Resuelto |
| 10 | Una cuenta desactivada con sesión abierta recibe 400 en el CRM y ve «Revisa los datos». `/api/auth/session` sí lo convierte en 401 | `auth/infrastructure/auth-http-handlers.ts:103`; `crm/infrastructure/crm-gateway.ts:21`; `API:app/modules/auth/presentation/http/dependencies.py` | 1.1 | Resuelto |
| 11 | Dos ediciones simultáneas se pisan sin aviso. Hoy un 409 solo indica un cliente archivado, una transición no permitida o un conflicto de integridad, nunca que otra persona editó el registro | Ningún `PATCH` de la API recibe una versión | 5.1 | Resuelto |
| 12 | Los listados se ordenan por `created_at` descendente. Las citas no aparecen por fecha de inicio | `API:app/shared/crm/infrastructure/persistence/repositories/crm_repository.py` (`order_by`) | 6.2 y 10.2 | Resuelto en las citas; los demás listados siguen el orden de alta |
| 13 | El alcance depende del responsable del **cliente**. Un `USER` asignado a una cita o un ticket de un cliente ajeno no los ve | `API:docs/CRM.md`, «Autorización y validaciones» | 10.1 y 10.2 | Vigente; las pantallas lo avisan |
| 14 | El alta de usuarios siempre crea un `USER`, también desde `/admin` | `API:app/modules/users/application/use_cases/create_user.py` | 9.2 | Vigente; el rol se cambia después |
| 15 | La búsqueda de tickets solo mira el asunto; la de contactos, nombre, apellido y correo por separado: «Ana López» no encuentra a Ana López | `search_fields` en los repositorios de la API | 3.2 y 7.2 | Vigente; el campo explica dónde busca |

## Matriz de operaciones

Las 47 operaciones de `openapi.json`, bajo `/api/v1`. Los casos de uso y pantallas de cada una están en [MODULOS.md](MODULOS.md).

### Salud, sesión y usuarios

| Operación | Situación | Tarea |
| --- | --- | --- |
| `GET /health` | No aplica: supervisión | — |
| `GET /health/ready` | No aplica: supervisión | — |
| `POST /auth/login` | Completo | — |
| `POST /auth/refresh` | Completo | — |
| `POST /auth/logout` | Completo | — |
| `POST /auth/register` | Completo | 1.3 |
| `POST /users` | No aplica: equivale al alta de `/admin` | — |
| `GET /users/assignable` | Completo | 2.2 |
| `GET /users/me` | Completo | — |
| `PATCH /users/me` | Completo | 8.1 |
| `DELETE /users/me` | Completo | 8.2 |
| `GET /admin` | Completo | 9.1 |
| `POST /admin` | Completo | 9.2 |
| `GET /admin/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /admin/{id}` | Completo | 9.2 |
| `DELETE /admin/{id}` | Completo | 9.3 |

### Clientes, contactos y catálogo

| Operación | Situación | Tarea |
| --- | --- | --- |
| `GET /customers` | Completo | 5.3 |
| `POST /customers` | Completo | — |
| `GET /customers/{id}` | Completo | — |
| `PATCH /customers/{id}` | Completo | 1.4 y 5.1 |
| `POST /customers/{id}/archive` | Completo | 5.2 |
| `GET /contacts` | Completo | 3.1 y 3.2 |
| `POST /contacts` | Completo | 3.1 |
| `GET /contacts/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /contacts/{id}` | Completo | 3.2 |
| `POST /contacts/{id}/deactivate` | Completo | 3.2 |
| `GET /services` | Completo | 4.2 |
| `POST /services` | Completo | 4.3 |
| `GET /services/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /services/{id}` | Completo | 4.3 |
| `POST /services/{id}/deactivate` | Completo | 4.3 |

### Seguimiento

| Operación | Situación | Tarea |
| --- | --- | --- |
| `GET /interactions` | Completo | 2.1 y 5.5 |
| `POST /interactions` | Completo | 3.3 |
| `GET /interactions/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /interactions/{id}` | Completo | 5.4 |
| `GET /appointments` | Completo | 2.1, 6.2 y 10.2 |
| `POST /appointments` | Completo | 3.3 y 6.1 |
| `GET /appointments/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /appointments/{id}` | Completo | 6.1 |
| `GET /tickets` | Completo | 2.1, 7.2 y 10.1 |
| `POST /tickets` | Completo | 3.3 y 4.3 |
| `GET /tickets/{id}` | Completo | 2.1 y 7.1 |
| `PATCH /tickets/{id}` | Completo | 7.1 |
| `GET /ticket-comments` | Completo | 2.3 y 7.3 |
| `POST /ticket-comments` | Completo | 7.3 |
| `GET /ticket-comments/{id}` | No aplica: la lista ya trae todos los campos | — |
| `PATCH /ticket-comments/{id}` | Completo | 7.3 |

## Forma de trabajo

Una etapa es una rama creada desde `main` actualizado; una tarea es un commit. Al terminar cada tarea se entrega el resumen y el mensaje propuesto, y se espera tu revisión.

**Autorizaciones.** Según `AGENTS.md`, estas tareas necesitan tu visto bueno expreso antes de escribir código, aunque estén en el plan. Las tareas las marcan con 🔒:

- abrir rutas en el gateway;
- añadir rutas públicas de la aplicación;
- cambiar cookies o el flujo de sesión.

**Dependencias nuevas:** ninguna. Las confirmaciones usan el elemento nativo `<dialog>`, que retiene el foco y se cierra con Escape.

### Criterios comunes

Se aplican a todas las tareas con interfaz; cada tarea solo añade lo propio:

- **Estados:** carga, error con reintento, vacío y contenido. Un filtro sin resultados tiene un texto distinto del de una lista vacía.
- **Guardado:** estado pendiente, sin doble envío, confirmación, y se conserva lo escrito si falla.
- **409:** mensaje específico en español y «Recargar» mediante `SaveError`.
- **Móvil y escritorio:** comprobado a 390 px y 1360 px, sin desplazamiento horizontal de la página.
- **Teclado:** foco en el primer campo al abrir y de vuelta al control que abrió al cerrar.
- **Permisos:** las acciones reservadas no se muestran, y si la API responde 403 o 404 se explica.
- **Edición:** envía solo los campos modificados y nunca los `*_name`.
- **Gateway:** cada ruta abierta amplía la tabla de `tests/unit/crm/allowed-api-path.test.ts`, incluidos los métodos que siguen cerrados.
- **Documentación:** `docs/MODULOS.md` y, si cambia un recorrido, `docs/FLUJO.md`.

### Cierre de cada etapa

1. `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:integration`.
2. Recorrido manual como `ADMIN` con lo nuevo de la etapa.
3. El mismo recorrido como `USER`, comprobando lo que no debe poder hacer.
4. Como `USER`, abrir por URL un registro de un cliente ajeno: debe mostrar el 404 con un texto comprensible.
5. Repetir lo esencial en móvil y solo con teclado.

Cada etapa añade abajo su comprobación propia.

## Etapa 1. Contrato, errores y gateway

**Rama:** `fix/api-contract`

### 1.1 Interpretar los errores de la API

- **Objetivo:** un único intérprete que convierta las cuatro formas de error de la API en mensajes en español, también por campo.
- **Diseño:**
  - En el servidor, `src/lib/api/backend-error.ts` recibe código y cuerpo y devuelve `{ message, fields? }`. El gateway deja de reenviar el cuerpo original de los errores, así que ningún texto interno llega al navegador.
  - Los `detail` conocidos se traducen con un mapa. Uno desconocido usa el texto general de su código.
  - De `details[].field` (`"body -> subject"`) se toma el último tramo, y solo si es un identificador simple. El mensaje en inglés no se muestra: el campo dice «Revisa este campo», o un texto propio si el caso es conocido.
  - El 400 `User inactive o disabled` pasa a 401, para cerrar la sesión como ya hace `/api/auth/session`.
  - `ApiError` añade `fields`, `useMutation` los expone y `Field` acepta `error`, con `aria-invalid` y `aria-describedby`. El foco va al primer campo con error. Un campo sin control visible se suma al mensaje general.
- **Mensajes que deben existir:**

| Código | Texto de la API | Mensaje |
| --- | --- | --- |
| 409 | `Reactivate the customer before adding resources` | El cliente está archivado. Reactívalo para crear registros. |
| 409 | `Cannot transition from X to Y` | El ticket ya cambió de estado. Recarga para ver los estados disponibles. |
| 409 | `At least one active administrator must remain` | Debe quedar al menos un administrador activo. |
| 409 | `User has CRM history and can only be deactivated` | Esta cuenta tiene historial y solo puede desactivarse. |
| 422 | `Assigned user must be active` | El responsable ya no está activo. Elige a otra persona. |
| 422 | `New associations require an active contact` / `service` | El contacto (o servicio) está desactivado. Elige otro. |
| 422 | `Contact must belong to this customer` | El contacto no pertenece a este cliente. |
| 422 | `ends_at must be after starts_at` | La hora de término debe ser posterior a la de inicio. |
| 400 | `Email is registerd` | Ese correo ya está registrado. |

- **Archivos:** `src/lib/api/{backend-error,backend,client}.ts`, `crm-gateway.ts`, `src/hooks/use-mutation.ts`, `src/components/ui/field.tsx`, formularios del CRM y de registro.
- **Gateway:** sin rutas nuevas. **Permisos:** iguales para ambos roles.
- **Aceptación:** un 422 de validación señala su campo; un `detail` desconocido nunca aparece en pantalla ni en la respuesta del gateway; una cuenta desactivada vuelve al login.
- **Pruebas:** unitarias del intérprete con las cuatro formas, un texto desconocido y un `field` malformado; integración del 400 de cuenta inactiva.
- **Commit:** `fix: translate API errors and show them by field`

### 1.2 Aceptar respuestas sin contenido y acciones 🔒

- **Objetivo:** que una operación completada con 204 no se muestre como fallo, y preparar el gateway para rutas como `/customers/{id}/archive` y `/users/assignable`.
- **Diseño:** el gateway devuelve `new Response(null, { status: 204 })` sin leer el cuerpo. La tabla de permitidos admite subrutas fijas de colección y acciones de registro, siempre con nombre literal.
- **Archivos:** `crm-gateway.ts`, `backend.ts`, `allowed-api-path.ts`.
- **Gateway:** solo cambia la estructura; no se abre ninguna ruta. `DELETE` se exporta en 9.3, con la primera operación que lo usa. **Permisos:** sin cambios.
- **Aceptación:** un 204 de la API llega como 204; un 2xx con cuerpo ilegible sigue siendo un error; las rutas permitidas son las mismas que antes.
- **Pruebas:** unitarias de la tabla (acción desconocida, UUID inválido, segmentos de más). Extraer la conversión de respuesta a una función para probar el 204 sin abrir rutas.
- **Commit:** `fix: support empty responses and record actions in the gateway`

### 1.3 Igualar el límite de contraseña

- **Objetivo:** que el registro rechace lo que la API rechazaría: más de 128 caracteres.
- **Archivos:** `registration.ts`, `register-form.tsx`. El login conserva 1024.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** 128 se acepta; 129 explica el límite sin llamar a la API.
- **Pruebas:** ampliar `tests/unit/auth/registration.test.ts` con 128 y 129.
- **Commit:** `fix: match the API password length limit`

### 1.4 Enviar solo los campos modificados

- **Objetivo:** corregir el hallazgo 9 y fijar el patrón de las ediciones de las etapas 3 a 9.
- **Diseño:** función pura `changedFields(original, next)` en `src/modules/crm/application/`. Sin cambios, no se llama a la API. `null` borra un campo opcional.
- **Archivos:** la función nueva, `update-customer.use-case.ts`, `customer-form.tsx`.
- **Gateway:** sin cambios. **Permisos:** solo `ADMIN` envía `assigned_to_id`, como ahora.
- **Aceptación:** un administrador edita las notas de un cliente cuyo responsable está inactivo; vaciar las notas envía `null`.
- **Pruebas:** unitaria de `changedFields` (igual, distinto, vaciado) y del caso del responsable.
- **Commit:** `fix: send only modified fields when editing a customer`

### 1.5 Identificar al cliente ante el límite de peticiones 🔒

- **Objetivo:** que cada persona tenga su propio cupo sin que el navegador pueda falsificar su IP.
- **Diseño:** variable de servidor opcional `TRUSTED_IP_HEADER` con el nombre de la cabecera que fija el proxy del front, por ejemplo `x-real-ip`.
  - Sin la variable no se reenvía nada: comportamiento actual.
  - Con ella, `backendFetch` recibe la petición entrante, valida el valor con `isIP` de `node:net` y envía a la API **un único** `X-Forwarded-For`. Si el valor no es una IP, no envía nada.
  - Nunca se reenvía el `X-Forwarded-For` recibido.
- **Qué requiere del despliegue:**
  1. Un proxy delante de Next que **sobrescriba** la cabecera: `proxy_set_header X-Real-IP $remote_addr;`. Añadirla sin sobrescribir no sirve.
  2. Next accesible solo a través de ese proxy.
  3. La dirección de Next en `FORWARDED_ALLOW_IPS` de la API. Si Next llama a la API a través de su Nginx, deben figurar ambas. Nunca `*`.
  4. Comprobar que la versión de Uvicorn admite redes además de direcciones, si se usan: `requirements.txt` no la fija.
- **Archivos:** `backend.ts`, `auth-http-handlers.ts`, `crm-gateway.ts`, `.env.example`, `README.md`.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** una cabecera `X-Forwarded-For` enviada por el navegador no llega a la API; con la variable, dos IP distintas consumen cupos distintos.
- **Pruebas:** integración con la API simulada: sin variable, con IP válida, con valor inválido y con `X-Forwarded-For` falsificado.
- **Commit:** `fix: forward the client address from a trusted proxy`

**Comprobación propia:** provocar un 422 por campo, un 409 de cliente archivado y el cierre de sesión de una cuenta desactivada. Mientras 1.5 no se active en el despliegue, todos siguen compartiendo cupo.

## Etapa 2. Responsables y nombres

**Rama:** `feat/assignees-and-names`

### 2.1 Mostrar los nombres relacionados

- **Objetivo:** sustituir «Miembro del equipo» por el nombre real donde la API ya lo entrega.
- **Diseño:** los `*_name` van en los tipos de lectura (`Appointment`, `Interaction`, `Ticket`), nunca en los `*Input`. También se añaden los campos que faltan: `contact_id`, `service_id`, `meeting_url`, `resolved_at` y `closed_at`.
- **Archivos:** entidades de `crm/domain`, `appointment-row.tsx`, `interaction-item.tsx`, `ticket-row.tsx`, `ticket-detail.tsx`.
- **Gateway:** sin cambios. **Permisos:** ambos roles, dentro de su alcance.
- **Aceptación:** citas muestran el responsable, interacciones su autor, y tickets responsable y creador. Un contacto o servicio nulo no deja un hueco.
- **Pruebas:** ninguna propia; son tipos y presentación.
- **Commit:** `feat: show related names in interactions, appointments and tickets`

### 2.2 Elegir responsable entre todo el equipo 🔒

- **Objetivo:** que un `USER` pueda asignar citas y tickets a cualquier compañero activo.
- **Diseño:** `listAssignableUsers` sustituye a `listUsers` para ambos roles, con páginas de 100. Se retira `/admin` del gateway hasta la etapa 9. Se conserva el aviso de que asignar un seguimiento no da acceso al cliente.
- **Archivos:** `allowed-api-path.ts`, `user.ts`, `user.repository.ts`, `http-user.repository.ts`, `list-users.use-case.ts` (renombrado), `assignee-field.tsx`, `README.md`, `PRODUCT.md`.
- **Gateway:** abre `GET /users/assignable`; cierra `GET /admin`.
- **Permisos:** ambos roles asignan citas y tickets. Solo `ADMIN` cambia el responsable de un cliente.
- **Aceptación:** un `USER` ve al equipo sin correos ni roles; un responsable inactivo ya asignado aparece con su nombre y no se pierde al editar otra cosa.
- **Pruebas:** tabla del gateway: `/users/assignable` abierto, `/users`, `/users/me` y `/admin` cerrados.
- **Commit:** `feat: let every member choose an assignee`

### 2.3 Autor de comentarios y responsable de clientes

- **Objetivo:** mostrar los dos nombres que hoy no llegan. **Requiere A1.**
- **Archivos:** `ticket-comment.ts`, `customer.ts`, `ticket-comment-item.tsx`, `customer-table.tsx`, `customer-detail.tsx`.
- **Gateway:** sin cambios. **Permisos:** ambos roles.
- **Aceptación:** cada comentario muestra su autor; la ficha y la tabla, el responsable o «Sin asignar».
- **Pruebas:** ninguna propia.
- **Commit:** `feat: show comment authors and customer owners`

**Comprobación propia:** como `USER`, crear un ticket asignado a otra persona y comprobar que esa persona no gana acceso al cliente.

## Etapa 3. Contactos

**Rama:** `feat/contacts`

### 3.1 Consultar y crear contactos 🔒

- **Objetivo:** nueva pestaña «Contactos» en la ficha, con alta.
- **Archivos:** en `crm`: entidad, contrato, casos `list-contacts` y `create-contact`, `http-contact.repository.ts`, contenedor, `contact-panel.tsx`, `contact-form.tsx`, `contact-row.tsx`, `customer-detail.tsx`.
- **Gateway:** `GET` y `POST /contacts`.
- **Permisos:** `ADMIN` en todos los clientes; `USER` en los suyos.
- **Aceptación:** solo el nombre es obligatorio; el correo enlaza con `mailto:` y el teléfono con `tel:`; un cliente archivado no permite crear.
- **Pruebas:** tabla del gateway.
- **Commit:** `feat: add customer contacts`

### 3.2 Editar, desactivar y buscar contactos 🔒

- **Objetivo:** completar el ciclo de vida del contacto.
- **Diseño:** desactivar usa su acción y pide confirmación; reactivar usa `PATCH` con `is_active: true`. Filtro por estado y búsqueda con la ayuda «Nombre, apellido o correo».
- **Archivos:** casos `update-contact` y `deactivate-contact`, `contact-panel.tsx`, `contact-form.tsx`, `contact-row.tsx`.
- **Gateway:** `PATCH /contacts/{id}` y `POST /contacts/{id}/deactivate`. **Permisos:** como en 3.1.
- **Aceptación:** un contacto desactivado se distingue con texto, no solo con color; editar funciona también con el cliente archivado.
- **Pruebas:** tabla del gateway con la acción y una acción inventada.
- **Commit:** `feat: edit, deactivate and search contacts`

### 3.3 Elegir contacto al crear registros

- **Objetivo:** vincular un contacto a interacciones, citas y tickets nuevos.
- **Diseño:** `ContactField` carga los contactos activos del cliente. Es opcional y, al editar, conserva un contacto ya vinculado aunque esté inactivo.
- **Archivos:** `contact-field.tsx`, los tres formularios y sus `*Input`.
- **Gateway:** sin rutas nuevas. **Permisos:** como en 3.1.
- **Aceptación:** los desactivados no se ofrecen; si uno se desactiva mientras tanto, el error señala el campo.
- **Pruebas:** ninguna propia; la regla la valida la API y el mensaje se prueba en 1.1.
- **Commit:** `feat: link contacts to interactions, appointments and tickets`

**Comprobación propia:** desactivar un contacto usado en una cita: la cita conserva su nombre y el contacto ya no se ofrece.

## Etapa 4. Catálogo de servicios

**Rama:** `feat/service-catalog`

El catálogo vive en el módulo `crm`, porque los tickets lo referencian.

### 4.1 Preparar la navegación para varias secciones

- **Objetivo:** que añadir una sección no deje desincronizados el menú, el middleware y `safeReturnPath`.
- **Diseño:** el menú recibe una lista de secciones y marca la actual según la ruta. El `matcher` debe seguir siendo literal, porque Next lo analiza al compilar. Una prueba recorre las secciones y comprueba que `matcher` y `safeReturnPath` las cubren.
- **Archivos:** `app-shell.tsx`, `redirect.ts`, lista de secciones, prueba nueva.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** el menú funciona con cinco entradas a 390 px; `aria-current` solo aparece en la sección abierta.
- **Pruebas:** la descrita, que falla si falta una sección en cualquiera de los dos sitios.
- **Commit:** `refactor: define the main sections in one place`

### 4.2 Consultar el catálogo 🔒

- **Objetivo:** pantalla `/servicios` con búsqueda por nombre o categoría y filtro por estado, guardados en la URL.
- **Archivos:** entidad, contrato, `list-services`, adaptador, `service-list.tsx`, `src/app/(dashboard)/servicios/page.tsx`, sección, `matcher` y `safeReturnPath`.
- **Gateway:** `GET /services`. **Permisos:** ambos roles consultan.
- **Aceptación:** volver del login conserva la ruta y los filtros; un `USER` no ve acciones de gestión.
- **Pruebas:** tabla del gateway; `/servicios` en la prueba de redirección.
- **Commit:** `feat: add the service catalog`

### 4.3 Gestionar el catálogo y usarlo en tickets 🔒

- **Objetivo:** alta, edición, desactivación y reactivación para `ADMIN`, y elegir servicio al crear un ticket.
- **Archivos:** casos de crear, editar y desactivar, `service-form.tsx`, `service-field.tsx`, `ticket-form.tsx`, `ticket.ts`.
- **Gateway:** `POST /services`, `PATCH /services/{id}` y `POST /services/{id}/deactivate`.
- **Permisos:** gestiona solo `ADMIN` (403 para `USER`); eligen servicio ambos.
- **Aceptación:** un servicio desactivado no se ofrece en tickets nuevos, pero sigue visible en los existentes.
- **Pruebas:** tabla del gateway.
- **Commit:** `feat: manage services and link them to tickets`

**Comprobación propia:** como `USER`, intentar gestionar llamando a `/api/crm/services` directamente: debe responder 403 con mensaje en español.

## Etapa 5. Clientes e interacciones

**Rama:** `feat/customers-and-interactions`

### 5.1 Avisar de ediciones simultáneas

- **Objetivo:** que nadie pise el trabajo de otra persona sin saberlo. **Requiere A3 desplegado:** mientras la API no conozca el campo, enviarlo devuelve 422.
- **Diseño:** cada edición incluye `expected_updated_at` con el valor **exacto** recibido, sin convertirlo a `Date`, que perdería los microsegundos.
- **Archivos:** `RecordDates`, casos y adaptadores de edición existentes (clientes, contactos, servicios, estado de citas y de tickets), mensaje del intérprete.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** con dos pestañas, la segunda en guardar ve «Otra persona modificó este registro» y puede recargar.
- **Pruebas:** unitaria de que el valor viaja intacto; traducción del 409.
- **Commit:** `feat: detect concurrent edits`

### 5.2 Archivar y reactivar clientes 🔒

- **Objetivo:** acción explícita, en vez de un estado más del formulario.
- **Diseño:** «Archivar cliente» con confirmación que explica la consecuencia; «Reactivar» con `PATCH` a `ACTIVE`. El formulario deja de ofrecer «Archivado».
- **Archivos:** `archive-customer.use-case.ts`, adaptador, `customer-detail.tsx`, `customer-form.tsx`.
- **Gateway:** `POST /customers/{id}/archive`. **Permisos:** `ADMIN` todos; `USER` los suyos.
- **Aceptación:** al archivar desaparecen las acciones de crear en las cuatro pestañas; editar las notas de un cliente archivado no lo reactiva.
- **Pruebas:** tabla del gateway; que editar un archivado no envíe `status`.
- **Commit:** `feat: archive and reactivate customers explicitly`

### 5.3 Completar los filtros de clientes

- **Objetivo:** filtrar por tipo, responsable y fecha de alta.
- **Diseño:** filtros en la URL. El responsable sale de `/users/assignable`, así que no permite buscar por alguien inactivo. Función compartida `dayRange(from, until)`: convierte días locales a instantes ISO que incluyen el último día completo.
- **Archivos:** `customer-list.tsx`, filtros extraídos a `customer-filters.tsx`, `form-values.ts`.
- **Gateway:** sin cambios. **Permisos:** el filtro de responsable solo se muestra a `ADMIN`; un `USER` solo tiene clientes propios.
- **Aceptación:** filtros inválidos en la URL se ignoran; «desde» posterior a «hasta» se explica sin llamar a la API.
- **Pruebas:** `dayRange`: un solo día, cambio de horario y rango invertido.
- **Commit:** `feat: filter customers by type, owner and date`

### 5.4 Editar interacciones 🔒

- **Objetivo:** corregir canal, contacto, resumen y fecha.
- **Archivos:** `update-interaction.use-case.ts`, adaptador, `interaction-form.tsx` (alta y edición), `interaction-item.tsx`.
- **Gateway:** `PATCH /interactions/{id}`. **Permisos:** `ADMIN` y el responsable del cliente, también sobre interacciones de otros autores: la API lo permite.
- **Aceptación:** guardar sin tocar la fecha no la modifica, aunque el control no muestre segundos.
- **Pruebas:** la fecha sin tocar no se envía; tabla del gateway.
- **Commit:** `feat: edit interactions`

### 5.5 Filtrar interacciones

- **Objetivo:** filtrar por canal, contacto y fechas dentro del cliente.
- **Archivos:** `interaction-panel.tsx`, `list-interactions.use-case.ts`, adaptador.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** cambiar un filtro vuelve a la primera página; el contacto incluye inactivos, porque hay historial suyo.
- **Pruebas:** ninguna propia; reutiliza `dayRange`.
- **Commit:** `feat: filter interactions by channel, contact and date`

**Comprobación propia:** archivar, comprobar que no admite registros nuevos y reactivar. Editar el mismo cliente desde dos sesiones.

## Etapa 6. Citas

**Rama:** `feat/appointments`

### 6.1 Editar y reprogramar

- **Objetivo:** modificar todos los campos de una cita, con contacto y enlace de reunión.
- **Diseño:** el mismo formulario sirve para alta y edición. `meeting_url` solo se muestra como enlace si es `http` o `https`, con `rel="noopener noreferrer"`.
- **Archivos:** `update-appointment.use-case.ts` (sustituye al de estado), adaptador, `appointment-form.tsx`, `appointment-row.tsx`, `appointment.ts`.
- **Gateway:** sin cambios; `PATCH /appointments/{id}` ya está abierto. **Permisos:** `ADMIN` y el responsable del cliente.
- **Aceptación:** mover solo el final valida contra el inicio actual; un responsable inactivo no impide editar el título.
- **Pruebas:** validación del enlace (`javascript:` rechazado) y del intervalo.
- **Commit:** `feat: edit and reschedule appointments`

### 6.2 Filtrar y ordenar las citas del cliente

- **Nota:** el orden final es de inicio descendente, para que las próximas citas salgan primero.
- **Objetivo:** filtros por estado, responsable, contacto y fechas, ordenadas por inicio. **Requiere A4.**
- **Archivos:** `appointment-panel.tsx`, `list-appointments.use-case.ts`, adaptador.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** el orden se mantiene entre páginas.
- **Pruebas:** ninguna propia.
- **Commit:** `feat: filter and sort customer appointments`

**Comprobación propia:** reprogramar una cita, y crear otra desde un dispositivo en otra zona horaria.

## Etapa 7. Tickets y comentarios

**Rama:** `feat/tickets-and-comments`

### 7.1 Editar tickets

- **Objetivo:** editar asunto, descripción, prioridad, responsable, contacto y servicio, y mostrar cuándo se resolvió y cerró.
- **Diseño:** el cambio de estado sigue separado de la edición, para que un conflicto de estado no haga perder texto.
- **Archivos:** `update-ticket.use-case.ts`, adaptador, `ticket-form.tsx`, `ticket-detail.tsx`.
- **Gateway:** sin cambios; `PATCH /tickets/{id}` ya está abierto. **Permisos:** `ADMIN` y el responsable del cliente.
- **Aceptación:** al reabrir desaparecen ambas fechas; un servicio inactivo ya vinculado se conserva.
- **Pruebas:** ninguna nueva; las transiciones ya tienen la suya.
- **Commit:** `feat: edit tickets and show resolution dates`

### 7.2 Filtrar y buscar los tickets del cliente

- **Objetivo:** filtros por estado, prioridad, responsable, contacto y servicio, y búsqueda por asunto.
- **Diseño:** `ticket-filters.tsx` se reutiliza en 10.1. La etiqueta dice «Buscar por asunto».
- **Archivos:** `ticket-panel.tsx`, `ticket-filters.tsx`, `list-tickets.use-case.ts`, adaptador.
- **Gateway y permisos:** sin cambios.
- **Aceptación:** los filtros se combinan y se pueden limpiar.
- **Pruebas:** ninguna propia.
- **Commit:** `feat: filter and search customer tickets`

### 7.3 Editar comentarios y elegir su visibilidad 🔒

- **Objetivo:** editar los comentarios propios y decidir `is_internal`. **Requiere A2:** sin ese cambio, cualquiera con acceso al ticket puede editar los ajenos llamando a la API.
- **Diseño:** interno sigue siendo el valor inicial. Como hoy no hay acceso de clientes, la opción se llama «Solo para el equipo» y aclara que nada se envía al cliente.
- **Archivos:** `add-ticket-comment.use-case.ts`, `update-ticket-comment.use-case.ts`, adaptador, `ticket-comment-form.tsx`, `ticket-comment-item.tsx`.
- **Gateway:** `PATCH /ticket-comments/{id}`. **Permisos:** el autor y `ADMIN`.
- **Aceptación:** «Editar» solo aparece en los propios, o en todos para `ADMIN`; un comentario editado se indica.
- **Pruebas:** tabla del gateway; el valor inicial interno.
- **Commit:** `feat: edit comments and choose their visibility`

**Comprobación propia:** recorrido abierto → resuelto → cerrado → reabierto; intentar editar un comentario ajeno llamando al gateway como `USER`: 403.

## Etapa 8. Perfil y contraseñas

**Rama:** `feat/profile-and-passwords`

Estas operaciones cambian la sesión, así que van en `/api/auth/*` con manejadores de `auth`, no en el gateway del CRM. Todas comprueban el origen y validan el cuerpo.

### 8.1 Editar el perfil 🔒

- **Objetivo:** pantalla `/perfil` para cambiar nombre y apellidos. El correo y el rol se muestran sin edición.
- **Archivos:** `auth-http-handlers.ts`, `app/api/auth/profile/route.ts`, contrato y caso `update-profile`, `profile-form.tsx`, `session-provider.tsx` (recarga del usuario), `/perfil`, `matcher`, `safeReturnPath`, `app-shell.tsx`.
- **Rutas:** `PATCH /api/auth/profile`. **Permisos:** ambos roles, sobre sí mismos.
- **Aceptación:** el menú muestra el nombre nuevo sin recargar la página.
- **Pruebas:** integración: origen ajeno, cuerpo con campos de más (`role`) y éxito.
- **Commit:** `feat: edit the user profile`

### 8.2 Eliminar la cuenta propia 🔒

- **Objetivo:** baja voluntaria de un `USER`.
- **Diseño:** el manejador borra las cookies tras el 204. No se reutiliza el cierre de sesión: el token ya no existiría y avisaría de un fallo falso. Se ejecuta dentro de `withSessionLock` y pide escribir el correo para confirmar.
- **Archivos:** `auth-http-handlers.ts`, la ruta de 8.1, caso `delete-account`, `delete-account-form.tsx`, `login-form.tsx` (aviso).
- **Rutas:** `DELETE /api/auth/profile`. **Permisos:** solo `USER`; `ADMIN` no ve la opción y la API responde 403.
- **Aceptación:** con historial (409) se explica que un administrador puede desactivarla y la sesión sigue abierta.
- **Pruebas:** integración: 204 borra cookies; 409 y 503 las conservan.
- **Commit:** `feat: let members delete their own account`

### 8.3 Cambiar la contraseña 🔒

- **Estado:** **Bloqueada** por A5.
- **Objetivo:** cambiarla conociendo la actual. **Requiere A5.**
- **Diseño:** la API cierra las demás sesiones y devuelve tokens nuevos, que el manejador guarda en las cookies. Se ejecuta dentro de `withSessionLock`. La regla de contraseña se extrae de `registration.ts` para compartirla.
- **Archivos:** `auth-http-handlers.ts`, `app/api/auth/password/route.ts`, `auth/domain/password.ts`, caso `change-password`, `password-form.tsx`.
- **Rutas:** `POST /api/auth/password`. **Permisos:** ambos roles, sobre sí mismos.
- **Aceptación:** la sesión actual continúa y las demás se cierran; una contraseña actual incorrecta señala su campo, sin cerrar la sesión.
- **Pruebas:** integración: cookies renovadas, error sin cambio de cookies, y los tokens no aparecen en la respuesta.
- **Commit:** `feat: change the account password`

### 8.4 Recuperar la contraseña 🔒

- **Estado:** **Bloqueada** por A6 y por la elección de un servicio de correo.
- **Objetivo:** volver a entrar sin ayuda. **Requiere A6** y un servicio de correo, que hoy no existe.
- **Diseño:** páginas públicas `/recuperar` y `/restablecer`. El código llega en el fragmento de la URL (`#`), que no se envía al servidor ni queda en registros, y se borra de la barra al leerlo.
- **Archivos:** manejadores, `app/recuperar/page.tsx`, `app/restablecer/page.tsx`, dos formularios, enlace en `login-form.tsx`.
- **Rutas:** `POST /api/auth/password-reset` y `POST /api/auth/password-reset/confirm`. **Permisos:** público.
- **Aceptación:** la respuesta es idéntica exista o no el correo; un código usado o caducado ofrece pedir otro.
- **Pruebas:** integración: respuesta idéntica, origen ajeno y código inválido.
- **Commit:** `feat: recover a forgotten password`

**Comprobación propia:** cambiar la contraseña con dos navegadores abiertos; eliminar una cuenta sin historial y otra con historial.

## Etapa 9. Administración de usuarios

**Rama:** `feat/user-administration`

Módulo nuevo `users`, registrado en ESLint y en `providers.tsx`. `Page` pasa a `src/shared/domain/`, porque ya la usarían dos módulos. Reutiliza el gateway existente.

### 9.1 Consultar usuarios 🔒

- **Objetivo:** pantalla `/usuarios` con nombre, correo, rol, estado y último acceso.
- **Archivos:** estructura estándar de `src/modules/users`, `src/shared/domain/page.ts`, `.eslintrc.cjs`, `providers.tsx`, `/usuarios`, sección, `matcher`, `safeReturnPath`.
- **Gateway:** `GET /admin`. **Permisos:** solo `ADMIN`. Un `USER` no ve la entrada del menú; si abre la URL, recibe un mensaje de permiso.
- **Aceptación:** paginada. No hay búsqueda ni filtros, porque la API no los ofrece.
- **Pruebas:** tabla del gateway.
- **Commit:** `feat: list users for administrators`

### 9.2 Crear y editar usuarios 🔒

- **Objetivo:** alta con contraseña inicial y cambio de nombre, rol y estado.
- **Diseño:** la API crea siempre un `USER`. Para dar de alta a un administrador se crea y después se edita: son dos pasos visibles, no uno simulado. `is_verified` no se ofrece porque no tiene efecto. Cambiar el rol o desactivar pide confirmación.
- **Archivos:** casos `create-user` y `update-user`, `user-form.tsx`, `user-row.tsx`.
- **Gateway:** `POST /admin` y `PATCH /admin/{id}`. **Permisos:** solo `ADMIN`.
- **Aceptación:** un correo repetido señala su campo (la API responde 400); el último administrador activo no puede degradarse (409); quien se quita su propio rol ve actualizado el menú.
- **Pruebas:** tabla del gateway.
- **Commit:** `feat: create and edit users`

### 9.3 Borrar usuarios 🔒

- **Objetivo:** borrar cuentas sin historial y ofrecer desactivar las demás.
- **Archivos:** `delete-user.use-case.ts`, adaptador, `user-row.tsx`, `app/api/crm/[...path]/route.ts` (exporta `DELETE`).
- **Gateway:** `DELETE /admin/{id}`, único recurso con ese método. **Permisos:** solo `ADMIN`.
- **Diseño:** la cuenta propia no ofrece «Borrar», porque cerraría la sesión a mitad de la operación.
- **Aceptación:** el 204 se confirma y recarga la lista; con historial, el aviso ofrece «Desactivar cuenta»; el último administrador muestra su motivo.
- **Pruebas:** tabla del gateway: `DELETE` cerrado en los demás recursos; integración: 204 y origen ajeno.
- **Commit:** `feat: delete users without history`

**Comprobación propia:** como `USER`, llamar a `/api/crm/admin` con los cuatro métodos: 403 en todos. Desactivar una cuenta con sesión abierta y comprobar que vuelve al login.

## Etapa 10. Vistas generales

**Rama:** `feat/general-views`

Ambas avisan a un `USER` de que solo incluyen sus clientes: un seguimiento asignado en un cliente ajeno no aparece (hallazgo 13). Los registros se crean desde la ficha del cliente.

### 10.1 Bandeja de tickets 🔒

- **Objetivo:** pantalla `/tickets` con filtros, búsqueda y acceso rápido «Asignados a mí».
- **Archivos:** `ticket-inbox.tsx`, `ticket-filters.tsx`, `ticket-row.tsx` (cliente), `/tickets`, sección, `matcher`, `safeReturnPath`, `PRODUCT.md`.
- **Gateway:** sin rutas nuevas. **Permisos:** `ADMIN` todos; `USER` los de sus clientes.
- **Aceptación:** los filtros viven en la URL y sobreviven al login; cada fila muestra cliente y responsable sin peticiones adicionales.
- **Pruebas:** la de secciones de 4.1.
- **Commit:** `feat: add the ticket inbox`

### 10.2 Agenda 🔒

- **Objetivo:** pantalla `/agenda` por semana, agrupada por día, con filtros de responsable y estado. **Requiere A4.**
- **Diseño:** lista por días, sin biblioteca de calendario. Navegación anterior, siguiente y «Hoy», con la semana en la URL. El filtro usa `starts_from` y `starts_until`, así que una cita que empezó antes de la semana no aparece.
- **Archivos:** `agenda.tsx`, `form-values.ts` (semana local), `/agenda`, sección, `matcher`, `safeReturnPath`, `PRODUCT.md`.
- **Gateway:** sin rutas nuevas. **Permisos:** como en 10.1.
- **Aceptación:** si hay más citas que la página, se paginan en orden y se indica el total.
- **Pruebas:** límites de semana: lunes, cambio de año y cambio de horario.
- **Commit:** `feat: add the weekly agenda`

**Comprobación propia:** como `USER` con un ticket asignado en un cliente ajeno, comprobar que no aparece y que el aviso lo explica.

## Cambios que necesita la API

Los hace su propio plan; este repositorio no la modifica. Todos son adicionales: no rompen el front actual.

| # | Tarea | Contrato propuesto | Estado |
| --- | --- | --- | --- |
| A1 | 2.3 | `TicketCommentResponse.author_name: string` y `CustomerResponse.assigned_to_name: string \| null`, de solo lectura y calculados en la misma consulta | Disponible |
| A2 | 7.3 | `PATCH /ticket-comments/{id}`: 403 si el actor no es el autor ni `ADMIN`. Sigue siendo 404 sin acceso al ticket | Disponible |
| A3 | 5.1 | `expected_updated_at: datetime` opcional en el `PATCH` de los siete recursos del CRM. Si no coincide con el valor actual: 409 `{"detail": "Record was modified"}`. Comparación y escritura atómicas. Amplía su paso 10.6, que solo cubre tickets | Disponible |
| A4 | 6.2 y 10.2 | `GET /appointments?order_by=starts_at&order=asc`. Lista cerrada de valores, desempate por `id`; sin el parámetro, el orden actual | Disponible |
| A5 | 8.3 | `POST /users/me/password` con `{current_password, new_password}` → 200 `TokenRespose`. Revoca las demás sesiones. 422 con `field` si la actual no coincide. Límite propio | **Pendiente** |
| A6 | 8.4 | `POST /auth/password-reset` con `{email}` → 202 siempre igual. `POST /auth/password-reset/confirm` con `{token, new_password}` → 204 y cierra todas las sesiones. Código de un solo uso, con caducidad corta y guardado como hash. Límites por IP y por correo | **Pendiente** |

**Recomendadas, sin bloquear:**

- **A7.** Un `code` estable en los errores, por ejemplo `customer_archived`. El intérprete de 1.1 depende hoy de textos en inglés, que pueden cambiar; si cambian, el usuario verá el mensaje general.
- **A8.** Incluir a quien tenga asignada una cita o un ticket en su alcance, o confirmar que no debe verlos.

## Decisiones pendientes

| Decisión | Afecta | Recomendación |
| --- | --- | --- |
| ¿Qué servicio enviará los correos de recuperación, y quién lo administra? | 8.4 | Decidirlo antes de A6 |
| ¿Cómo se publicará el front: qué proxy lo precede y por dónde llega a la API? | 1.5 | El código está integrado, con la variable sin definir. Activarla al desplegar |
| ¿Quien tiene asignado un seguimiento debe verlo aunque el cliente sea ajeno? | A8 y 10 | Hoy no lo ve, y la agenda y la bandeja lo avisan. Si debe verlo, hace falta A8 |

## Riesgos

| Riesgo | Cómo se reduce |
| --- | --- |
| El registro público sigue abierto: cualquiera con acceso a la aplicación crea una cuenta activa, ve los nombres del equipo desde la etapa 2 y el catálogo desde la 4 | No ve clientes ajenos. Limitar el acceso por red, o reconsiderarlo ahora que el administrador ya puede crear cuentas |
| La API se retrasa y bloquea tareas | Solo quedan 8.3 y 8.4 |
| Desplegar el front con una API anterior a A3 o A4 devuelve 422 en las ediciones y en la agenda | Desplegar primero la API |
| Activar mal la IP de confianza permite evadir el límite de login | Apagada por defecto, prueba de falsificación y requisitos de despliegue en 1.5 |
| El gateway crece y abre de más | Una ruta por tarea, prueba de los métodos cerrados y autorización expresa |
| El módulo `crm` crece con contactos y catálogo | Mantener archivos por recurso; valorar la división si el catálogo gana reglas propias |
| Selectores de equipo, contactos o servicios muy largos | Cargan páginas de 100. Si alguno supera unos cientos, cambiar a búsqueda |

## Fuera de alcance

- Panel de indicadores, orden configurable fuera de citas y búsqueda de texto en citas e interacciones: la API no los ofrece.
- Verificación de correo.
- Búsqueda y filtros de usuarios en `/admin`.
- Acceso de clientes externos, notificaciones y adjuntos.
- Vista de calendario mensual o arrastrar citas.
- Pruebas E2E en navegador: requieren una dependencia nueva.

## No verificado

- El front no se recorrió contra la API en ejecución: las comprobaciones en navegador usan una API simulada.
- No se comprobó que `openapi.json` coincida con la API en marcha; su documentación afirma que es idéntico.
- El comportamiento de Uvicorn con varios proxies debe probarse en el entorno real.
