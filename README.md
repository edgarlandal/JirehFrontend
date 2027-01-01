# Jireh CRM

Base Next.js 15 App Router con TypeScript estricto y una arquitectura de monolito modular + Clean Architecture. Los módulos son CRM (clientes, interacciones, citas, tickets y comentarios) y autenticación.

## Requisitos

- Node.js 22+
- `JirehCRMApi` en ejecución
- npm

## Instalar y ejecutar

```bash
npm install
Copy-Item .env.example .env.local
# ajusta API_BASE_URL en .env.local si tu API usa otra dirección
npm run dev
```

La aplicación abre en `http://localhost:3000`. La sesión y los datos del CRM pertenecen a la API configurada con `API_BASE_URL`; el frontend no usa una base de datos propia.

## Comandos

```bash
npm run lint
npm run typecheck
npm test
npm run build            # con npm run dev cerrado
npm run test:integration # después de compilar
```

## Arquitectura

`src/app` contiene adaptadores Next.js; `src/modules` contiene los bounded contexts y sus capas `domain`, `application`, `infrastructure` y `presentation`; `src/components`, `src/hooks` y `src/lib` contienen piezas compartidas sin reglas de negocio. Revisa [ARCHITECTURE.md](./ARCHITECTURE.md) para límites y flujo de dependencias.

Para añadir un módulo o una pantalla, sigue [AGENTS.md](./AGENTS.md).
