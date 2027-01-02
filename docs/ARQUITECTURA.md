# Arquitectura del frontend

El frontend es un monolito modular en Next.js. FastAPI (`JirehCRMApi`) es la única fuente de datos y la autoridad sobre permisos y reglas de negocio: este proyecto no tiene base de datos propia.

- Recorrido de una petición y de la sesión: [FLUJO.md](FLUJO.md).
- Contenido de cada módulo: [MODULOS.md](MODULOS.md).
- Reglas obligatorias y cómo añadir una pantalla o un módulo: [AGENTS.md](../AGENTS.md).

## Vista general

```mermaid
flowchart LR
  subgraph navegador["Navegador"]
    ui["Pantallas de React"]
  end
  subgraph next["Servidor de Next.js"]
    mw["middleware.ts"]
    paginas["Páginas y layouts"]
    auth["/api/auth/*"]
    crm["/api/crm/* (gateway)"]
  end
  api["FastAPI (JirehCRMApi)"]

  ui -->|navega a una pantalla| mw --> paginas
  ui -->|sesión| auth
  ui -->|datos del CRM| crm
  auth --> api
  crm -->|añade el token| api
```

El navegador nunca llama a FastAPI ni recibe los tokens.

## Carpetas

```text
src/
├── app/                         # Next.js: páginas, layouts y endpoints
│   ├── (dashboard)/             # pantallas del CRM
│   ├── api/auth/                # endpoints de sesión
│   ├── api/crm/[...path]/       # gateway del CRM hacia FastAPI
│   ├── login/ y registro/
│   ├── providers.tsx            # entrega los casos de uso a los componentes
│   └── globals.css              # tokens de diseño
├── modules/
│   ├── auth/                    # sesión, acceso y registro
│   ├── crm/                     # clientes y su seguimiento, catálogo
│   └── users/                   # administración de cuentas
├── shared/                      # tipos y funciones puras de varios módulos
├── components/                  # menú y componentes de shadcn/ui
├── hooks/                       # carga de datos y envío de formularios
├── lib/                         # transporte HTTP y cookies
└── middleware.ts                # comprobación inicial de la cookie
tests/{unit,integration,e2e}/
```

## Capas

Cada módulo se divide en cuatro capas. Las flechas indican quién importa a quién:

```mermaid
flowchart LR
  app["src/app"] --> entradas["client.ts / index.ts"]
  entradas --> presentation
  entradas --> infrastructure
  presentation --> application
  presentation --> domain
  infrastructure --> application
  infrastructure --> domain
  application --> domain
```

| Capa | Contiene | No conoce |
| --- | --- | --- |
| `domain/` | Entidades, reglas e interfaces de repositorio | React, Next.js ni las demás capas |
| `application/` | Casos de uso | HTTP, componentes |
| `infrastructure/` | Adaptadores HTTP, manejadores de servidor y el contenedor | Componentes |
| `presentation/` | Componentes, hooks, textos y lectura de formularios | `infrastructure/` |

### Cómo llega un caso de uso a un componente

1. `<modulo>.container.ts` crea los casos de uso con los adaptadores HTTP.
2. `src/app/providers.tsx` los entrega mediante `AuthProvider`, `CrmProvider` y `UsersProvider`.
3. El componente los obtiene con `useAuth()`, `useCrm()` o `useUsers()`.

Así, un componente no sabe que existe HTTP y el adaptador se cambia en un solo archivo.

### Entradas públicas

| Archivo | Lo usan | Expone |
| --- | --- | --- |
| `client.ts` | Páginas, componentes y otros módulos | Lo que puede llegar al navegador |
| `index.ts` | Endpoints de `src/app/api` | Código que lee cookies. Lleva `server-only`: importarlo desde un componente cliente rompe la compilación |

### Qué comprueba ESLint

`.eslintrc.cjs` rechaza:

- los imports que van contra las capas de `auth`, `crm` y `users`;
- entrar a las carpetas internas de un módulo desde `src/app`, `src/components` u otro módulo;
- React, Next.js o Zod dentro de `domain/`;
- `fetch` y las funciones de `src/lib/api/client.ts` en componentes y hooks.

Un módulo nuevo no queda protegido hasta registrarlo ahí. `src/lib` y `src/hooks` no tienen regla de límites entre módulos: se vigilan en la revisión.

## Decisiones

| Decisión | Motivo | Consecuencia |
| --- | --- | --- |
| Next.js como intermediario de FastAPI | Guardar los tokens en cookies `HttpOnly`, fuera del alcance de JavaScript | Cada petición da un salto más y cada recurso nuevo se autoriza en `allowed-api-path.ts` |
| Un solo módulo `crm` | Clientes, interacciones, citas, tickets y comentarios comparten operaciones y referencias de cliente | El módulo es grande; se divide por archivos, no por submódulos |
| Sin base de datos en el frontend | Evitar una segunda implementación de las reglas de la API | Sin FastAPI no hay datos que mostrar |
| Datos cargados desde el navegador | La renovación de sesión se coordina entre pestañas con Web Locks, que solo existe en el navegador | Las pantallas muestran un estado de carga al abrir |
| Filtros, pestañas y página en la URL | Se pueden compartir y sobreviven a una recarga | En los comentarios la página aún es estado local y vuelve al inicio al recargar |

## Excepción conocida

`src/lib/auth/redirect.ts` reexporta `safeReturnPath` desde el interior de `auth`. Importar `@/modules/auth/client` desde `src/lib/api/client.ts` crearía una dependencia circular. No es un patrón que copiar.
