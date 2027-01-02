# Jireh CRM

Interfaz web de un CRM interno: clientes, contactos, interacciones, citas, tickets, comentarios y catálogo de servicios, con registro e inicio de sesión. Está hecha con Next.js 15, TypeScript, Tailwind CSS y shadcn/ui, y consume la API `JirehCRMApi`, dueña de los datos y los permisos.

## Instalar y ejecutar

Requiere Node.js 22.13 o superior, npm y `JirehCRMApi` en ejecución.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

La aplicación abre en `http://localhost:3000`. Ingresa con una cuenta activa de la API o crea una en `/registro`.

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `API_BASE_URL` | Dirección de la API. Por defecto, `http://127.0.0.1:8000/api/v1` |
| `APP_ORIGIN` | Origen público exacto, necesario en producción detrás de un proxy inverso |
| `TRUSTED_IP_HEADER` | Opcional. Cabecera con la IP del visitante que fija el proxy propio, por ejemplo `x-real-ip` |

Las tres son privadas del servidor: no llevan el prefijo `NEXT_PUBLIC_`.

### Límite de peticiones por persona

La API limita las peticiones por dirección IP. Sin `TRUSTED_IP_HEADER`, no recibe la IP del visitante y todas las personas comparten el mismo cupo. Actívala solo si se cumple todo esto; de lo contrario, cualquiera podría falsificar su IP y evadir el límite:

1. El proxy delante de Next.js **sobrescribe** la cabecera. En Nginx: `proxy_set_header X-Real-IP $remote_addr;`.
2. Next.js solo es accesible a través de ese proxy.
3. `FORWARDED_ALLOW_IPS` de la API contiene la dirección de Next.js y, si lo hay, la del proxy que esté delante de la API. Nunca `*`. Si se usan redes en lugar de direcciones, comprueba que la versión de Uvicorn las admita.

El `X-Forwarded-For` que envía el navegador nunca se reenvía.

## Comandos

```powershell
npm run lint
npm run typecheck
npm test
npm run build            # con npm run dev cerrado
npm start                # sirve la compilación
npm run test:integration # después de compilar
```

`npm run build` y `npm run dev` comparten `.next`: compilar con el servidor de desarrollo abierto lo deja sin estilos.

## Pantallas

| Ruta | Contenido |
| --- | --- |
| `/login` y `/registro` | Acceso y alta de cuentas. La contraseña requiere entre 8 y 128 caracteres, mayúscula, minúscula y número |
| `/clientes` | Búsqueda, filtros por estado, tipo, responsable y fecha de alta, y paginación |
| `/clientes/nuevo` | Alta de cliente |
| `/clientes/[id]` | Edición y archivo del cliente; interacciones, citas, tickets y contactos |
| `/clientes/[id]/tickets/[ticketId]` | Detalle, edición, cambio de estado y comentarios del equipo |
| `/agenda` | Citas de la semana de todos los clientes accesibles, por día, con filtros de estado y responsable |
| `/tickets` | Tickets de todos los clientes accesibles, con búsqueda, filtros y «Asignados a mí» |
| `/servicios` | Catálogo: búsqueda, filtro por estado y, para administradores, gestión |
| `/usuarios` | Cuentas del equipo, solo para administradores: alta, nombre, rol, estado y borrado |
| `/perfil` | Edición del nombre y los apellidos y, para quien no es administrador, baja de la cuenta |

- Un cliente archivado conserva su historial y admite comentarios en sus tickets. Hay que reactivarlo para crear registros nuevos.
- Un contacto desactivado conserva su historial, pero no se puede elegir en registros nuevos.
- Cualquier miembro asigna citas y tickets a otro miembro activo, sin que eso le dé acceso al cliente. Solo un administrador cambia el responsable de un cliente.
- Todos consultan el catálogo de servicios; solo un administrador lo gestiona. Un servicio desactivado no se ofrece en tickets nuevos.

## Sesión

- Los tokens se guardan en cookies `HttpOnly`, `SameSite=Lax` y, en producción, `Secure`. El navegador nunca los lee.
- Ante un 401, la aplicación renueva la sesión y reintenta una vez. Web Locks coordina las pestañas, y requiere HTTPS en producción.
- Si la sesión caducó, vuelve al login y conserva la página de destino.
- Al cerrar sesión se revoca el token en la API. Si la API no responde, se avisa de que el cierre fue solo en ese navegador.

## Documentación

- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): capas, límites y decisiones.
- [docs/FLUJO.md](docs/FLUJO.md): sesión, carga de datos, guardado y errores.
- [docs/MODULOS.md](docs/MODULOS.md): contenido de `auth`, `crm` y las piezas compartidas.
- [AGENTS.md](AGENTS.md): reglas del código y cómo añadir una pantalla.
- [DESIGN.md](DESIGN.md): colores, tipografía y componentes.
- [PRODUCT.md](PRODUCT.md): usuarios, alcance y principios.
