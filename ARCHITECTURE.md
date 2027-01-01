# Arquitectura de Jireh

El frontend es un monolito modular en Next.js. FastAPI (`JirehCRMApi`) es la única fuente de datos y la autoridad sobre permisos y reglas de negocio. Los módulos son `crm` y `auth`; clientes, interacciones, citas, tickets y comentarios pertenecen a `crm` porque comparten operaciones y referencias de cliente.

```text
src/
├── app/                         # Next.js: páginas, layouts y endpoints
│   ├── (dashboard)/clientes/    # pantallas del CRM
│   ├── api/crm/                 # gateway del CRM hacia FastAPI
│   ├── api/auth/                # endpoints de sesión
│   ├── login/ y registro/
│   └── globals.css              # tokens de diseño
├── modules/
│   ├── auth/                    # sesión, acceso y registro
│   └── crm/                     # entidades, casos de uso, acceso a datos y gateway
├── features/crm/                # pantallas del CRM, pendientes de migrar
├── components/                  # menú y componentes de shadcn/ui
├── hooks/                       # carga de datos y envío de formularios
├── lib/                         # transporte HTTP y cookies
└── middleware.ts                # comprobación inicial de la cookie
tests/{unit,integration,e2e}/
```

## Dependencias

Las dependencias apuntan hacia dentro: presentación e infraestructura conocen aplicación y dominio; aplicación conoce dominio y puertos; dominio no depende de Next.js ni de React. Cada módulo tiene dos entradas públicas: `index.ts` para código de servidor y `client.ts` para lo que puede llegar al navegador.

`src/app/providers.tsx` entrega a los componentes los casos de uso que compone el contenedor de cada módulo; los componentes los obtienen con `useAuth` y `useCrm` y no conocen HTTP.

## Flujo de datos

El navegador llama a Next.js y Next.js llama a FastAPI. El gateway comprueba la ruta y el origen, añade el token guardado en una cookie `HttpOnly` y reenvía la petición. El navegador nunca recibe los tokens.

## Añadir otro módulo

La estructura estándar, las reglas de cada capa y los pasos están en [AGENTS.md](AGENTS.md). Las etapas pendientes están en [docs/PLAN_DE_TRABAJO.md](docs/PLAN_DE_TRABAJO.md).
