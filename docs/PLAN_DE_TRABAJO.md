# Cumplimiento de AGENTS.md y plan de trabajo

Análisis del 31 de diciembre de 2026 sobre el commit `d8bb0fe` más los cambios de la etapa 0.

## Resultado

**El proyecto cumple en parte.** Lo que protege la sesión y los datos está bien resuelto. Lo que falla es la estructura: las pantallas del CRM viven fuera de los módulos, hay una segunda implementación del CRM que nadie usa y las pruebas que se ejecutan cubren solo esa segunda implementación.

| Sección de AGENTS.md | Estado | Motivo principal |
| --- | --- | --- |
| Tecnologías y peticiones HTTP | Cumple desde la etapa 2 | Drizzle y `pg` eliminados |
| Clean Architecture y estructura | Cumple desde la etapa 6 | H1, H2 y H3 resueltos |
| Límites entre módulos | Cumple desde la etapa 6 | Queda un archivo puente justificado en `AGENTS.md` |
| shadcn/ui y Tailwind | Cumple | Solo el código sin uso emplea colores ajenos a la marca |
| Estados y textos | Cumple desde la etapa 7 | H8 resuelto |
| Accesibilidad | Cumple desde la etapa 7 | H7 resuelto; falta probar con un lector de pantalla |
| TypeScript | Cumple desde la etapa 7 | H9 resuelto |
| React y Next.js | Cumple desde la etapa 3 | H6 resuelto |
| Rendimiento | Cumple | Listados paginados y sin una petición por fila |
| Seguridad de sesión | Cumple | Cookies `HttpOnly`, control de origen y bloqueo entre pestañas |
| Gateway | Cumple desde la etapa 3 | H5 resuelto |
| Pruebas | Cumple desde la etapa 1 | H4 resuelto |
| Documentación | **No cumple** | `SETUP.md` y `README.md` desfasados (H10) |

### Hallazgos

| # | Prioridad | Hallazgo | Evidencia | Etapa |
| --- | --- | --- | --- | --- |
| H0 | Alta | `/api/clientes` devolvía clientes a cualquier usuario con sesión, sin filtrar por responsable | Ruta eliminada | 0 |
| H4 | Alta | `npm test` pasa 9 pruebas, todas de código sin uso. Sesión, redirecciones y gateway quedan sin vigilancia | `tests/client.test.mjs` y `tests/domain.test.mjs` fallan al resolver `@/`; `tests/gateway.test.mjs` funciona (10 de 10), pero ningún comando la ejecuta | 1 |
| H1 | Alta | El CRM está implementado dos veces, y la versión con Drizzle no tiene consumidores | `src/modules/crm/{domain,application,infrastructure/persistence,presentation}`, `src/modules/users` y casi todo `src/shared` | 2 |
| H5 | Media | El gateway admite operaciones que la interfaz no usa | `PATCH` de interacciones y comentarios, `archive` y varios `GET` por id en `allowed-api-path.ts` | 3 |
| H6 | Media | Código de servidor sin la protección `server-only` | `auth-http-handlers.ts`; los demás casos desaparecen en la etapa 2 | 3 |
| H3 | Media | En autenticación, los componentes llaman a la red directamente | `login-form.tsx`, `register-form.tsx`, `session-provider.tsx`, `use-guest-redirect.ts` y `app-shell.tsx` | 4 |
| H2 | Alta | Las pantallas activas están en `src/features/crm`, sin la estructura estándar y fuera de ESLint | 10 componentes y `ticketTransitions`, una regla de negocio dentro de `labels.ts` | 5 y 6 |
| H7 | Media | Al abrir un formulario desaparece el botón que tenía el foco, y nadie lo recoloca | Ningún `focus()` ni `autoFocus` en `src` | 7 |
| H8 | Media | Un 409 muestra el mensaje, pero no ofrece recargar el registro | `useMutation` guarda solo el texto del error | 7 |
| H9 | Baja | Los `select` se convierten con `as` sin comprobar el valor | Paneles y formulario de cliente | 7 |
| H10 | Baja | Documentos que describen lo que ya no existe | `SETUP.md` cita `src/proxy.ts` y `test:integration`; `README.md` dice que el CRM persiste en PostgreSQL | 2 y 8 |
| H11 | Baja | 7 vulnerabilidades moderadas en herramientas de desarrollo | `npm audit`; 4 de los paquetes llegan por `drizzle-kit` | 2 y 8 |

### Sin comprobar

- El flujo con la API real y con una cuenta de usuario sin rol de administrador.
- El recorrido completo con teclado y con lector de pantalla.

### Fuera de este plan

La API ya ofrece contactos, catálogo de servicios, enlace de reunión en citas y edición de tickets. La interfaz no los muestra. Son funciones nuevas, no incumplimientos.

## Cómo se trabaja cada etapa

1. Se crea una rama nueva desde `main` actualizado, con el nombre indicado en la etapa.
2. Se hacen solo los pasos de esa etapa.
3. Se ejecutan `npm test`, `npm run lint`, `npm run typecheck` y `npm run build`, con `npm run dev` cerrado.
4. Se entrega un resumen con lo verificado, lo pendiente y el mensaje de commit propuesto.
5. **Alto.** Nada se confirma ni se sube hasta que lo liberes.
6. Con tu aprobación, se hace el commit con ese mensaje y se sube la rama.
7. La etapa siguiente empieza cuando la anterior está integrada en `main`.

Si el cambio final difiere de lo previsto, el mensaje se ajusta antes de pedir tu revisión.

## Decisiones que necesito de ti

| # | Decisión | Recomendación | Bloquea |
| --- | --- | --- | --- |
| D1 (**aprobada**) | ¿Se elimina la versión del CRM con Drizzle y PostgreSQL en el frontend? | Sí. FastAPI ya es dueño de esos datos; mantener dos fuentes invita a fugas y datos distintos. Git conserva el código. La base local no se toca | Etapa 2 |
| D2 (**aprobada**) | ¿Cada módulo puede tener un segundo archivo público, `client.ts`, para lo que usa el navegador? | Sí. Los `index.ts` contienen código de servidor y un componente cliente no puede importarlos | Etapa 4 |

## Etapas

### Etapa 0. Reglas y cierre de la ruta insegura — subida, pendiente de integrar en `main`

**Rama:** `chore/agents-and-route-cleanup`

1. Eliminar `src/app/api/clientes/route.ts`.
2. Añadir `AGENTS.md`, `CLAUDE.md` y este plan.
3. Completar en `globals.css` los tokens que usan los componentes de shadcn/ui.
4. Quitar la ruta de `ARCHITECTURE.md`.

**Terminada cuando:** `/api/clientes` no existe en la compilación y las pantallas siguen funcionando.

```text
chore: add agent guidelines and remove unscoped customers route

- Remove /api/clientes, which listed customers without checking assignment.
- Add AGENTS.md, CLAUDE.md and the staged work plan.
- Add the theme tokens required by shadcn/ui components.
```

### Etapa 1. Recuperar las pruebas importantes — subida, pendiente de integrar en `main`

**Rama:** `test/restore-session-and-gateway-coverage` · **Resuelve:** H4

Va primero para que las etapas siguientes tengan red de seguridad.

1. Pasar `tests/client.test.mjs` a `tests/unit/lib/client.test.ts` con Vitest, que ya resuelve `@/`, y conservar todos sus casos.
2. Repartir `tests/domain.test.mjs` en `tests/unit/`: redirecciones, registro, rutas del gateway, formularios y transiciones.
3. Mover `tests/gateway.test.mjs` a `tests/integration/` y añadir el comando `test:integration`, que usa el ejecutor de Node y requiere una compilación previa.
4. Borrar los archivos originales cuando sus casos pasen en el nuevo lugar.
5. Actualizar la sección Pruebas de `AGENTS.md` y `tests/integration/README.md`.

**Terminada cuando:** ningún caso se perdió en el traslado, y al romper a propósito `safeReturnPath` la suite falla.

```text
test: restore session, redirect and gateway coverage

- Run the client and domain tests with Vitest so the @/ alias resolves.
- Add test:integration for the gateway contract suite.
- Document which suites protect each flow.
```

### Etapa 2. Una sola fuente de datos — subida, pendiente de integrar en `main`

**Rama:** `refactor/remove-unused-drizzle-stack` · **Resuelve:** H1 y parte de H10 y H11 · **Requiere:** D1

1. Confirmar con una búsqueda que solo `handleCrmGateway` e `isAllowedApiPath` tienen consumidores en `src/modules/crm`.
2. Eliminar de ese módulo las entidades, casos de uso, persistencia, contenedor y componentes sin uso; reducir su `index.ts` a lo que queda.
3. Eliminar `src/modules/users`, `drizzle/`, `drizzle.config.ts` y las piezas de `src/shared` que queden sin consumidores.
4. Eliminar las pruebas que solo cubrían ese código.
5. Desinstalar `drizzle-orm`, `pg`, `drizzle-kit`, `@types/pg` y `@next/env`. `zod` queda sin uso por ahora y se conserva para los DTO de las etapas 4 a 7; si no se usa, se retira en la etapa 8.
6. Quitar `DATABASE_URL` de `.env.example` y los comandos `db:*`, y corregir `README.md` y `ARCHITECTURE.md`.
7. Retirar de `.eslintrc.cjs` las políticas de módulos que ya no existen.

**Terminada cuando:** no queda ninguna referencia a Drizzle o `DATABASE_URL` y las pruebas de la etapa 1 pasan sin cambios.

```text
refactor: remove unused Drizzle persistence from the frontend

- Keep FastAPI as the single source of CRM data.
- Drop the unused users module, CRM entities and database scripts.
- Uninstall the PostgreSQL and Drizzle packages.
```

### Etapa 3. Gateway con el mínimo privilegio — subida, pendiente de integrar en `main`

**Rama:** `fix/gateway-least-privilege` · **Resuelve:** H5 y H6

1. Escribir primero las pruebas: cada operación usada se permite y las demás se rechazan.
2. Sustituir la expresión general de `allowed-api-path.ts` por un mapa de recurso a métodos:

   | Recurso | Colección | Por id |
   | --- | --- | --- |
   | `customers` | GET, POST | GET, PATCH |
   | `interactions` | GET, POST | — |
   | `appointments` | GET, POST | PATCH |
   | `tickets` | GET, POST | GET, PATCH |
   | `ticket-comments` | GET, POST | — |
   | `admin` | GET | — |

3. Retirar `/customers/{id}/archive`, porque la interfaz archiva cambiando el estado.
4. Añadir `import "server-only"` a `auth-http-handlers.ts`.

**Terminada cuando:** las pruebas nuevas y `test:integration` pasan, y todas las pantallas siguen guardando.

```text
fix: restrict the CRM gateway to the operations in use

- Declare allowed methods per resource instead of a shared pattern.
- Mark the auth handlers as server-only.
- Cover allowed and rejected operations with tests.
```

### Etapa 4. Autenticación con la estructura estándar — subida, pendiente de integrar en `main`

**Rama:** `refactor/auth-module-structure` · **Resuelve:** H3 · **Requiere:** D2

1. Definir en `domain/repositories/` el contrato de sesión: consultar, iniciar, cerrar y registrar.
2. Crear un caso de uso por operación en `application/use-cases/`.
3. Implementar el contrato en `infrastructure/` con el cliente de `src/lib/api` y componerlo en `auth.container.ts`.
4. Hacer que los formularios, el proveedor de sesión y el menú llamen a los casos de uso.
5. Mover los componentes a `presentation/components/` y `use-guest-redirect.ts` a `presentation/hooks/`.
6. Crear `client.ts` como entrada pública para el navegador y sustituir con él los archivos puente de sesión.
7. Registrar la convención en `AGENTS.md`, `ARCHITECTURE.md` y ESLint.

**Terminada cuando:** ningún componente llama a `request`, `publicRequest` o `fetch`, y funcionan acceso, registro, sesión caducada y cierre.

```text
refactor: align the auth module with the standard structure

- Move session requests behind use cases and an HTTP adapter.
- Add a client entry point for browser-safe exports.
- Organize auth components and hooks by responsibility.
```

### Etapa 5. Mover la lógica del CRM a su módulo — subida, pendiente de integrar en `main`

**Rama:** `refactor/crm-core-module` · **Resuelve:** parte de H2

1. Mover los tipos y el contrato de `src/features/crm` a `src/modules/crm/domain/`.
2. Separar `ticketTransitions` de `labels.ts` y llevarla a `domain/`.
3. Dividir el contrato por recurso (clientes, interacciones, citas, tickets y comentarios), para que cada uno tenga solo sus métodos.
4. Mover los casos de uso a `application/use-cases/` y el adaptador HTTP a `infrastructure/`, con su contenedor.
5. Dejar en `src/features/crm` solo los componentes, apuntando al módulo.

**Terminada cuando:** las pantallas se comportan igual y `domain/` no importa React, Next.js ni HTTP.

```text
refactor: move CRM domain and data access into its module

- Split the CRM contract by resource.
- Move ticket transitions from labels to the domain.
- Keep the existing screens and behavior unchanged.
```

### Etapa 6. Mover las pantallas del CRM y activar ESLint — subida, pendiente de integrar en `main`

**Rama:** `refactor/crm-presentation-module` · **Resuelve:** H2

1. Mover los componentes a `src/modules/crm/presentation/components/`, con `labels.ts` y los auxiliares de formulario.
2. Separar en archivos propios los formularios y filas que hoy comparten archivo con su panel: citas, interacciones, tickets y comentarios.
3. Exportar las pantallas desde `client.ts` y actualizar las páginas de `src/app/(dashboard)`.
4. Eliminar `src/features/` y los archivos puente sin consumidores.
5. Quitar `src/features/` y `src/lib/` de los ignorados de ESLint.
6. Retirar de «Código que aún no cumple» lo que ya esté resuelto.

**Terminada cuando:** `src/features` no existe, ESLint revisa todo `src` y cada pantalla se ve igual a 390 y 1360 px.

```text
refactor: move CRM screens into the CRM module

- Split panels, rows and forms into focused components.
- Remove the legacy features folder and compatibility files.
- Lint the whole source tree.
```

### Etapa 7. Interacción, accesibilidad y conflictos — lista para revisar

**Rama:** `fix/form-focus-and-conflicts` · **Resuelve:** H7, H8 y H9

1. Al abrir un formulario, llevar el foco a su primer campo; al cerrarlo o guardar, devolverlo al botón que lo abrió.
2. Conservar en `useMutation` el código del error y ofrecer «Recargar» ante un 409, avisando de que se perderán los cambios sin guardar.
3. Leer los `select` con una función que compruebe el valor contra sus opciones, con su prueba, y retirar las conversiones `as`.
4. Reunir en un componente el mensaje de confirmación, que hoy se repite en seis sitios.
5. Recorrer con teclado cada pantalla y corregir lo que aparezca.

**Terminada cuando:** se puede crear una cita y comentar un ticket solo con teclado, y un 409 simulado permite recargar.

```text
fix: improve form focus and conflict recovery

- Move focus into opened forms and restore it when they close.
- Offer a reload action when a record changed on the server.
- Validate select values before sending them.
```

### Etapa 8. Documentación, dependencias y revisión final

**Rama:** `chore/docs-and-final-audit` · **Resuelve:** H10 y H11

1. Unir en `README.md` lo vigente de `SETUP.md` y eliminar el duplicado.
2. Aplicar `npm audit fix` sin `--force` y revisar los cambios del archivo de bloqueo.
3. Probar con la API real, como administrador y como usuario: crear cliente, interacción, cita, ticket y comentario, y comprobar que un usuario no ve clientes ajenos.
4. Repetir este análisis y eliminar este plan cuando no queden hallazgos abiertos.

**Terminada cuando:** la tabla de cumplimiento no tiene incumplimientos o cada excepción está aceptada por ti.

```text
chore: refresh documentation and patch development dependencies

- Consolidate setup instructions in the README.
- Apply non-breaking security updates.
- Record the final compliance review.
```
