# Módulos del frontend

Qué contiene cada módulo y dónde buscarlo. Las reglas entre capas están en [ARQUITECTURA.md](ARQUITECTURA.md) y los recorridos en [FLUJO.md](FLUJO.md).

```mermaid
flowchart TD
  app["src/app"] --> auth["modules/auth"]
  app --> crm["modules/crm"]
  app --> users["modules/users"]
  app --> shell["components/app-shell"]
  shell --> auth
  crm -->|"useSession, por client.ts"| auth
  users -->|"sesión y validaciones, por client.ts"| auth
  auth --> comun["components/ui · hooks · lib · shared"]
  crm --> comun
  users --> comun
```

`auth` no depende de `crm` ni de `users`, y estos dos no se conocen.

## `auth`

Sesión, acceso, registro y perfil.

| Caso de uso | Endpoint de Next.js | FastAPI |
| --- | --- | --- |
| `signIn` | `POST /api/auth/login` | `POST /auth/login` |
| `register` | `POST /api/auth/register` | `POST /auth/register` |
| `signOut` | `POST /api/auth/logout` | `POST /auth/logout` |
| `updateProfile` | `PATCH /api/auth/profile` | `PATCH /users/me` |
| `deleteAccount` | `DELETE /api/auth/profile` | `DELETE /users/me` |
| `getCurrentUser` | `GET /api/auth/session` | `GET /users/me` |
| `hasActiveSession` | `GET /api/auth/session` | `GET /users/me` |

`POST /api/auth/refresh` no tiene caso de uso: lo llama `src/lib/api/client.ts` al renovar la sesión. `getCurrentUser` renueva una sesión caducada; `hasActiveSession` solo responde sí o no.

| Pieza | Responsabilidad |
| --- | --- |
| `domain/registration.ts` | Validación del registro, compartida por navegador y servidor |
| `domain/profile.ts` | Validación del nombre y los apellidos, también en el registro |
| `domain/redirect.ts` | `safeReturnPath`: destinos permitidos tras el login |
| `infrastructure/auth-http-handlers.ts` | Manejadores de `/api/auth/*`; leen y escriben las cookies |
| `LoginForm`, `RegisterForm`, `AuthLayout` | Pantallas de acceso |
| `Profile`, `ProfileForm`, `DeleteAccountForm` | Pantalla `/perfil`; la baja solo se ofrece a quien no es administrador |
| `SessionProvider`, `useSession`, `useReloadSession` | Usuario actual para todo el panel |
| `useGuestRedirect` | Saca del login a quien ya tiene sesión |

## `crm`

Clientes y su seguimiento. `/api/crm/*` reenvía a la misma ruta de FastAPI.

| Recurso | Casos de uso | Operaciones del gateway |
| --- | --- | --- |
| `customers` | `listCustomers`, `getCustomer`, `createCustomer`, `updateCustomer`, `archiveCustomer`, `reactivateCustomer` | `GET` y `POST` en la lista; `GET` y `PATCH` por id; `POST` en `/customers/{id}/archive` |
| `contacts` | `listContacts`, `createContact`, `updateContact`, `deactivateContact` | `GET` y `POST` en la lista; `PATCH` por id; `POST` en `/contacts/{id}/deactivate` |
| `services` | `listServices`, `createService`, `updateService`, `deactivateService` | `GET` y `POST` en la lista; `PATCH` por id; `POST` en `/services/{id}/deactivate` |
| `interactions` | `listInteractions`, `createInteraction`, `updateInteraction` | `GET` y `POST` en la lista; `PATCH` por id |
| `appointments` | `listAppointments`, `createAppointment`, `updateAppointment` | `GET` y `POST` en la lista; `PATCH` por id |
| `tickets` | `listTickets`, `getTicket`, `createTicket`, `updateTicket` | `GET` y `POST` en la lista; `GET` y `PATCH` por id |
| `ticket-comments` | `listTicketComments`, `addTicketComment`, `updateTicketComment` | `GET` y `POST` en la lista; `PATCH` por id |
| `users` | `listAssignableUsers` | `GET` en `/users/assignable` |
| `admin` | Los del módulo [`users`](#users) | `GET` y `POST` en la lista; `PATCH` y `DELETE` por id |

El gateway responde 404 a cualquier otra operación. La lista vive en `application/allowed-api-path.ts`.

### Pantallas

| Ruta | Componente | Contiene |
| --- | --- | --- |
| `/clientes` | `CustomerList` | `CustomerFilters`, `CustomerTable` y paginación |
| `/clientes/nuevo` | `CustomerForm` | Alta |
| `/clientes/[id]` | `CustomerDetail` | Datos, `CustomerForm` para editar y una pestaña por panel |
| `/clientes/[id]?tab=interacciones` | `InteractionPanel` | Filtros en la URL, `InteractionForm`, `InteractionItem` |
| `/clientes/[id]?tab=citas` | `AppointmentPanel` | Filtros en la URL, `AppointmentForm`, `AppointmentRow` |
| `/clientes/[id]?tab=tickets` | `TicketPanel` | `TicketFilters`, `TicketForm`, `TicketRow` |
| `/clientes/[id]?tab=contactos` | `ContactPanel` | Filtros en la URL, `ContactForm`, `ContactRow` |
| `/clientes/[id]/tickets/[ticketId]` | `TicketDetail` | `TicketForm`, `TicketStatusForm` y `TicketComments` |
| `/agenda` | `Agenda` | Citas de una semana de todos los clientes accesibles, agrupadas por día con `AgendaItem`; solo lectura |
| `/tickets` | `TicketInbox` | Tickets de todos los clientes accesibles, con `TicketFilters` y «Asignados a mí» |
| `/servicios` | `ServiceList` | `ServiceForm`, `ServiceRow` |

Los cuatro paneles comparten `CreatePanel`, que abre y cierra el formulario y devuelve el foco. `AssigneeField` ofrece a todo el equipo activo en citas y tickets; en clientes, solo a los administradores. `AssigneeFilter`, `ContactFilter` y `ServiceFilter` son las versiones para filtrar. `ContactField` ofrece los contactos activos del cliente en interacciones, citas y tickets, y `ServiceField`, los servicios activos en tickets; ambos usan `RecordField`. Contactos y servicios comparten además `ActiveFilter` y `ActiveActions`.

`TicketPanel` y `TicketInbox` comparten `TicketResults`. En la bandeja, cada fila muestra el cliente y no se filtra por contacto, que depende de uno.

`Agenda` guarda en la URL el lunes de la semana (`from`) y los filtros. Pide las citas por inicio, de 100 en 100; una que empezó antes del lunes no aparece.

Los listados con filtros usan `useListFilters`, que los lee de la URL e ignora los inválidos, y `FilterForm`. `useSavedFocus` conserva el foco si un registro guardado deja de cumplir el filtro.

### Reglas que refleja la interfaz

FastAPI es la autoridad; estas copias solo evitan ofrecer acciones que rechazaría.

- **Cliente archivado (`INACTIVE`):** no permite crear contactos, interacciones, citas ni tickets. Sí permite editar contactos, interacciones, citas y tickets, y comentar tickets. Se archiva y se reactiva desde su ficha, no en el formulario.
- **Contacto desactivado:** no se ofrece en registros nuevos; los anteriores conservan su nombre. Desactivar pide confirmación y se puede revertir.
- **Servicio:** lo gestiona solo un administrador. Desactivado, no se ofrece en tickets nuevos.
- **Cita:** debe terminar después de empezar y tener responsable. El enlace de la reunión solo se abre si es `http` o `https`. La agenda las ordena por inicio ascendente; la ficha del cliente, descendente, para que las próximas salgan en la primera página.
- **Comentario:** nace como «Solo para el equipo» (`is_internal`), que se puede desmarcar al escribirlo o editarlo. Cada quien edita los suyos; un administrador, todos. Se marca «Editado» si cambió más de un segundo después de crearse.
- **Alcance de la agenda y la bandeja:** depende del responsable del cliente. Quien no es administrador no ve una cita ni un ticket asignado a su cuenta si el cliente es de otra persona; las pantallas lo avisan.
- **Estados de un ticket:** `ticketTransitions`, en `domain/entities/ticket.ts`:

```mermaid
stateDiagram-v2
  state "Abierto" as OPEN
  state "En progreso" as IN_PROGRESS
  state "En espera del cliente" as WAITING_CUSTOMER
  state "Resuelto" as RESOLVED
  state "Cerrado" as CLOSED
  OPEN --> IN_PROGRESS
  OPEN --> WAITING_CUSTOMER
  OPEN --> RESOLVED
  IN_PROGRESS --> WAITING_CUSTOMER
  IN_PROGRESS --> RESOLVED
  WAITING_CUSTOMER --> IN_PROGRESS
  WAITING_CUSTOMER --> RESOLVED
  RESOLVED --> CLOSED
  RESOLVED --> OPEN
  CLOSED --> OPEN
```

### Archivos de apoyo

- `presentation/labels.ts`: textos en español de estados, canales y prioridades.
- `application/changed-fields.ts`: envía solo lo modificado al editar.
- `application/load-all-pages.ts`: reúne todas las páginas para un selector.
- `presentation/form-values.ts`: lectura y comprobación de campos; las fechas salen en ISO. `dayRange` convierte días locales completos en instantes, `weekOf` da los límites de una semana y `editedDate` conserva una fecha que no se tocó.

## `users`

Administración de las cuentas del equipo, solo para administradores. Usa el gateway de `crm`, en `/api/crm/admin`.

| Caso de uso | FastAPI |
| --- | --- |
| `listUsers` | `GET /admin` |
| `createUser` | `POST /admin` |
| `updateUser` | `PATCH /admin/{id}` |
| `deleteUser` | `DELETE /admin/{id}` |

| Pieza | Responsabilidad |
| --- | --- |
| `UserList` | Pantalla `/usuarios`: paginación, alta y aviso a quien no es administrador |
| `UserRow`, `UserForm` | Datos de una cuenta; alta y cambio de nombre |
| `UserActions` | Rol, desactivación y borrado, con confirmación |

- **Alta:** la API crea siempre un miembro del equipo. Para tener otro administrador se cambia después su rol.
- **Borrado:** solo cuentas sin historial; con historial, el aviso ofrece desactivarla. La cuenta propia no ofrece «Borrar».
- **Cuenta propia:** al cambiarla se recarga la sesión. Quien se quita el rol deja de ver la sección; quien se desactiva vuelve al login.
- **Sin búsqueda ni aviso de edición simultánea:** la API no los ofrece para usuarios.

## Piezas compartidas

| Ubicación | Contenido |
| --- | --- |
| `src/lib/api/client.ts` | `request` (renueva la sesión), `publicRequest` (no la renueva), `withSessionLock`, `ApiError` |
| `src/lib/api/backend.ts` | Solo servidor: `backendFetch`, `isSameOrigin` y respuestas comunes |
| `src/lib/auth/cookies.ts` | Solo servidor: guardar y borrar los tokens |
| `src/hooks/` | `useResource` para cargar, `useMutation` para guardar y `useSavedFocus` para conservar el foco |
| `src/shared/` | `Page`, la página de un listado, y `formatDate` |
| `src/components/navigation.ts` | Secciones del menú, con `adminOnly` para las de administradores; su prueba vigila `matcher` y `safeReturnPath` |
| `src/components/app-shell.tsx` | Menú, usuario actual y cierre de sesión |
| `src/components/ui/` | Componentes visuales; su estilo está en [DESIGN.md](../DESIGN.md) |

## Pruebas

| Área | Archivos |
| --- | --- |
| `auth` | `tests/unit/auth/` |
| `crm` y rutas del gateway | `tests/unit/crm/` |
| Secciones del menú | `tests/unit/navigation.test.ts` |
| Transporte y renovación | `tests/unit/lib/client.test.ts` |
| Endpoints, cookies y gateway | `tests/integration/gateway.test.mjs` |
