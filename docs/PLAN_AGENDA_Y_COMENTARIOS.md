# Plan: agenda, orden de citas y edición de comentarios

Detalla las tareas 10.2, 6.2 y 7.3 de [PLAN_DE_TRABAJO.md](PLAN_DE_TRABAJO.md), desbloqueadas por los cambios A2 y A4 de la API. Escrito el 1 de enero de 2027.

**Estado:** aprobado el 2 de enero de 2027. La tarea 1 está hecha (`7fa20eb`). Falta decidir el orden de la tarea 2.

## Decisiones

| Decisión | Afecta | Respuesta |
| --- | --- | --- |
| ¿La agenda es de solo lectura? | Tarea 1 | Sí: las citas se editan en la ficha del cliente |
| ¿Cuántas citas por página en la agenda? | Tarea 1 | 100, el máximo de la API, para que una semana casi nunca se parta |
| ¿Orden `asc` o `desc` en la ficha del cliente? | Tarea 2 | **Pendiente.** Se recomienda `desc`. El encargo pide `asc`; el motivo está en los riesgos de la tarea |

## Estado de partida

- **Rama:** `feat/general-views` (`670890c`), un commit por delante de `main`, que aún no tiene la bandeja de tickets.
- **Línea base:** pasan 115 pruebas unitarias, lint y tipos. No se ejecutaron `npm run build` ni `npm run test:integration`.
- **API:** la instancia local publica `order_by`, y el permiso de edición de comentarios está en su `main`.

| Tarea | Ya existe | Falta |
| --- | --- | --- |
| 10.2 | Filtros en la URL, límites de días locales con cambio de horario y patrón de la bandeja | Cálculo de la semana, pantalla y ruta |
| 6.2 | Todos los filtros y la paginación | Solo el orden |
| 7.3 | Elegir la visibilidad al crear, `saveChanges` y `SaveError` | Toda la edición, incluida la ruta del gateway |

**Autorizado:** la ruta `/agenda` y `PATCH /ticket-comments/{id}` en el gateway. Cualquier otra ruta, dependencia o cambio en cookies o sesión requiere preguntar antes.

## Forma de trabajo

- Una tarea cada vez. La siguiente empieza con confirmación y con el commit anterior en `git log`.
- Las pruebas que protejan algo real se escriben primero y se comprueba que fallan.
- Sin commit, push ni merge por parte del asistente, y sin atribución a herramientas de IA en los mensajes.

## Tarea 1. Agenda semanal (10.2)

**Rama:** `feat/weekly-agenda`, creada desde `feat/general-views`, que aún no está en `main`.

**Objetivo:** ver las citas de una semana, de lunes a domingo, de todos los clientes a los que se tiene acceso.

**Archivos**

- **Nuevos:** `src/app/(dashboard)/agenda/page.tsx`, y `agenda.tsx` y `agenda-item.tsx` en `src/modules/crm/presentation/components/`.
- **Código modificado:** `form-values.ts` y `client.ts` del módulo `crm`, `src/components/navigation.ts`, `src/middleware.ts` y `src/modules/auth/domain/redirect.ts`.
- **Pruebas:** `tests/unit/crm/form-values.test.ts`.
- **Documentos:** `README.md`, `PRODUCT.md`, `docs/MODULOS.md`, `docs/FLUJO.md` y `docs/PLAN_DE_TRABAJO.md`.

**Pasos**

1. Escribir las pruebas de semana y ver que fallan. Después, crear la función que devuelve el lunes y el domingo de una fecha local, apoyada en `dayRange`.
2. Guardar en la URL solo el lunes (`/agenda?from=2026-12-28`), con los filtros de estado y responsable. Así `useListFilters` no cambia. Otro día lleva a su semana, y una fecha inválida, a la actual.
3. Pedir `GET /appointments` con `starts_from`, `starts_until`, `order_by=starts_at`, `order=asc` y `limit=100`.
4. Agrupar por día y mostrar solo los días con citas. Cada cita lleva hora, título, cliente con enlace a sus citas, responsable y estado, sin peticiones adicionales por fila.
5. Añadir «Anterior», «Siguiente» y «Hoy», y la paginación con el total.
6. Añadir la sección al menú, al `matcher` y a `safeReturnPath`.
7. Avisar a un `USER` de que solo ve citas de sus clientes, aunque tenga otras asignadas.

**Aceptación**

- «Anterior», «Siguiente» y «Hoy» conservan los filtros y vuelven a la primera página.
- La semana y los filtros sobreviven al inicio de sesión.
- Hay carga, error con reintento, semana vacía y filtro sin resultados, estos dos con textos distintos.
- Si una cita termina otro día, se indica.
- Funciona con teclado y a 390 px, sin desplazamiento horizontal de la página.

**Pruebas:** lunes, domingo, cambio de año y cambio de horario. La prueba de secciones ya cubre la ruta nueva.

**Riesgos**

- El menú de administrador pasa a cinco secciones: comprobarlo a 320 y 390 px.
- Una cita que empezó antes del lunes no aparece. La pantalla lo indica.

**Commit:** `feat: add the weekly agenda`

## Tarea 2. Orden de las citas del cliente (6.2)

**Rama:** `feat/appointments-and-comments`, nueva desde `main` cuando ya contenga `feat/general-views` y `feat/weekly-agenda`.

**Objetivo:** ordenar las citas de la ficha por fecha de inicio.

**Archivos:** `appointment-panel.tsx`, `docs/MODULOS.md` (hoy dice que la API no ordena) y `docs/PLAN_DE_TRABAJO.md`.

**Pasos:** añadir `order_by=starts_at` y `order` a la consulta. El orden es fijo y no se guarda en la URL.

**Aceptación:** el orden se mantiene entre páginas y con cualquier filtro.

**Pruebas:** ninguna unitaria, porque es un parámetro fijo. Se comprueba en el navegador con más de 20 citas.

**Riesgo:** con `asc`, la primera página muestra las citas más antiguas. En un cliente con más de 20, las próximas quedan al final y una recién creada puede no verse tras guardarla. Con `desc` salen primero las que empiezan más tarde.

**Commit:** `feat: sort customer appointments by start date`

## Tarea 3. Editar comentarios (7.3)

**Rama:** la misma que la tarea 2.

**Objetivo:** corregir el texto y la visibilidad de un comentario.

**Archivos**

- **Dominio y aplicación:** `ticket-comment.ts`, `ticket-comment.repository.ts`, `update-ticket-comment.use-case.ts` (nuevo), el `index.ts` de casos de uso y `allowed-api-path.ts`.
- **Infraestructura:** `http-ticket-comment.repository.ts` y `src/lib/api/backend-error.ts`.
- **Interfaz:** `ticket-comment-form.tsx`, `ticket-comment-item.tsx` y `ticket-comments.tsx`.
- **Pruebas:** `allowed-api-path.test.ts`, `backend-error.test.ts` y una para reconocer un comentario editado.
- **Documentos:** `docs/MODULOS.md`, `docs/FLUJO.md` y `docs/PLAN_DE_TRABAJO.md`.

**Pasos**

1. Escribir las pruebas y ver que fallan.
2. Abrir en el gateway solo `PATCH /ticket-comments/{id}`.
3. Crear el caso de uso con `saveChanges`, que envía solo lo modificado y `expected_updated_at` con el texto exacto recibido.
4. Reutilizar el formulario de alta para editar, con `SaveError` y «Cancelar».
5. Mostrar «Editado» si `created_at` y `updated_at` difieren en más de un segundo. En un comentario recién creado pueden diferir en microsegundos.
6. Traducir el 403 `Only the author or an administrator can edit it` como «Solo el autor o un administrador puede editar este comentario». El 404 ya tiene un texto adecuado.

**Aceptación**

- «Editar» aparece en los comentarios propios, o en todos si el usuario es `ADMIN`.
- Guardar sin cambios no envía nada.
- Un 409 conserva lo escrito y ofrece recargar.
- El foco entra en el texto al abrir y vuelve a «Editar» al cerrar.

**Pruebas**

- **Gateway:** `PATCH` abierto; `GET`, `POST`, `PUT` y `DELETE` cerrados.
- **Errores:** la traducción del 403.
- **«Editado»:** una diferencia de microsegundos frente a una edición real.

**Riesgos**

- Una edición hecha en el primer segundo no se marca como editada.
- Cambiar de página descarta una edición sin guardar, también si ocurre al publicar otro comentario desde la página 2.

**Commit:** `feat: edit ticket comments`

## Actualización de PLAN_DE_TRABAJO.md

Puesto al día con la tarea 1. Al cerrar la 2 y la 3 hay que actualizar allí el resumen de etapas, la matriz, el hallazgo 12 y el estado de 6.2 y 7.3.

## Cierre de cada tarea

1. `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:integration`. Con `npm run dev` abierto, se compila en una copia fuera del proyecto.
2. Recorrido en el navegador como `ADMIN` y como `USER`, a 390 y 1360 px y con teclado, sobre una API simulada. Probar con la real requiere una cuenta de prueba y permiso para crear datos.
3. Entrega con resumen, archivos, resultados, lo no verificado, riesgos y mensaje de commit.
