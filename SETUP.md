# Jireh Frontend

CRM con Next.js, TypeScript, Tailwind CSS y componentes basados en shadcn/ui.
Se conecta al backend existente `JirehCRMApi`; no utiliza datos de demostración.

## Desarrollo

Requiere Node.js 22.13 o superior, npm y la API en funcionamiento.

Copia `.env.example` a `.env.local` y ajusta `API_BASE_URL` si tu API usa otra
dirección. Por defecto se conecta a `http://127.0.0.1:8000/api/v1`.
Esta variable es privada del servidor: no necesita prefijo `NEXT_PUBLIC_`.

```bash
npm ci
npm run dev
```

Abre http://localhost:3000 e ingresa con una cuenta activa de tu API.
Las dependencias ya están instaladas en este entorno;
`npm ci` sirve para preparar un checkout nuevo usando `package-lock.json`.

## Comandos

```bash
npm run lint       # ESLint con reglas de Next.js y TypeScript
npm run typecheck  # Genera tipos de rutas y comprueba TypeScript
npm run build     # Compila para producción
npm start         # Sirve la compilación de producción
npm test          # Reglas, redirecciones y renovación de sesión concurrente
npm run test:integration # Requiere build; inicia Next y una API aislada de prueba
```

## Estructura

- `src/app`: páginas, layouts y endpoints locales que conectan con FastAPI.
- `src/features/auth`: formulario de login y estado del usuario autenticado.
- `src/features/crm`: tipos, llamadas a la API, formularios y pantallas por cliente.
- `src/components/ui`: controles compartidos y `Button` de shadcn/ui.
- `src/hooks`: carga cancelable de datos y envío de formularios.
- `src/lib/api`: transporte HTTP, errores y rutas permitidas hacia FastAPI.
- `src/lib/auth`: cookies de sesión y destinos seguros de redirección.
- `src/proxy.ts`: redirección inicial de rutas privadas al login.
- `components.json`: configuración de shadcn/ui con alias `@/*` hacia `src/*`.

Las páginas componen pantallas; los formularios construyen entradas explícitas;
`features/crm/api.ts` concentra las operaciones; `lib/api` se ocupa del transporte.
Las reglas de autorización y persistencia pertenecen al backend. No hay clases
base, repositorios genéricos, contenedores de inyección ni librerías de estado.

## Flujo

- `/login`: inicio de sesión. Una sesión activa vuelve a clientes.
- `/registro`: crea una cuenta con `email`, `firstname`, `lastname` y `password`
  mediante `/auth/register`. Al completar el registro, vuelve al login con una
  confirmación. La contraseña requiere 8 caracteres, mayúscula, minúscula y número.
- `/clientes`: búsqueda, filtros de estado y paginación.
- `/clientes/nuevo`: alta de cliente.
- `/clientes/[id]`: edición y archivo mediante estado; interacciones, citas y tickets.
- `/clientes/[id]/tickets/[ticketId]`: detalle, transiciones de estado y comentarios internos.

Las citas requieren responsable y un término posterior al inicio. Las fechas
del dispositivo se convierten a ISO con zona horaria antes de enviarse.
Los clientes archivados conservan su historial y permiten comentar tickets;
deben reactivarse para crear interacciones, citas o tickets nuevos.

El administrador puede seleccionar empleados activos. La API no expone un
directorio de empleados a usuarios normales: estos pueden asignarse citas y
tickets, y sus clientes se asignan automáticamente a ellos. Para otras
asignaciones deben acudir al administrador. Los nombres de otros autores o
responsables no se inventan: se muestran como «Miembro del equipo» cuando
la respuesta solo proporciona su identificador.

## Sesión y permisos

El navegador llama a Next.js y Next.js llama a FastAPI. El login transforma el
correo al campo OAuth `username` esperado por `/auth/login`. Los tokens se
guardan en cookies HttpOnly, SameSite=Lax y Secure en producción, nunca en
localStorage ni en respuestas JSON del frontend. Son cookies de sesión: el
backend determina la caducidad real.

Al recibir un 401, el cliente verifica si otra petición renovó la sesión,
renueva cuando corresponde y reintenta una sola vez. Una promesa compartida
evita renovaciones simultáneas; Web Locks coordina las pestañas. Utiliza un
navegador moderno y HTTPS en producción para disponer de esta coordinación.
Sin Web Locks, la coordinación se limita a la pestaña actual.

Si la renovación caducó, vuelve a login conservando un destino interno válido.
Un error temporal de red no elimina la sesión. Cerrar sesión revoca el refresh
token y borra ambas cookies; si la API falla, se informa que el cierre fue local.

El proxy solo hace una comprobación inicial de cookies. La sesión real se valida
con `/users/me`, y FastAPI autoriza **cada** operación. Las peticiones de escritura
requieren el mismo origen y el gateway limita los recursos y métodos expuestos.
En producción detrás de un proxy inverso, configura `APP_ORIGIN` con el origen
público exacto y sirve la aplicación por HTTPS.

## Verificación

Las pruebas de integración utilizan un servidor de contrato en memoria y un
Next.js aislado en el puerto 3101. No escriben en tu API ni requieren credenciales
reales. Comprueban login, cookies, permisos, redirecciones, renovación, cierre
de sesión y errores de conexión. No sustituyen una prueba con tu cuenta real.

La compilación, TypeScript y ESLint se verificaron. No se pudo realizar revisión
visual ni interacción en navegador porque no había un navegador conectado.

## Agregar componentes

```bash
npx shadcn@latest add dialog
```

Agrega componentes según los necesites. La CLI instala sus dependencias.
El botón inicial usa `@radix-ui/react-slot`, `class-variance-authority`,
`clsx` y `tailwind-merge`. Se añadieron `lucide-react` para iconos y `server-only`
para mantener el transporte autenticado del lado del servidor.
Tailwind, PostCSS y `tw-animate-css` se usan
durante la compilación. TypeScript y ESLint son herramientas de desarrollo.
ESLint se mantiene en la versión 9 para respetar las dependencias compatibles
de los plugins incluidos en `eslint-config-next`.

Los colores de shadcn/ui están definidos en `src/app/globals.css`, con variables
para tema claro y la clase `.dark`. El tema inicial es claro.

Referencias: [Next.js](https://nextjs.org/docs),
[Tailwind CSS](https://tailwindcss.com/docs) y
[shadcn/ui](https://ui.shadcn.com/docs/installation/manual).
