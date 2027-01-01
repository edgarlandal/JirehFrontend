# Arquitectura de Jireh

El proyecto usa un monolito modular. Los módulos representan los bounded contexts reales que ya tiene la aplicación: `crm`, `users` y `auth`. Clientes, interacciones, citas, tickets y comentarios pertenecen al contexto CRM porque comparten operaciones y referencias de cliente. No se introduce un dominio de órdenes, facturación ni catálogo.

```text
src/
├── app/                         # Next.js: rutas, Server Components y Server Actions
│   ├── (marketing)/             # páginas públicas
│   ├── (dashboard)/clientes/    # UI del CRM
│   ├── api/crm/                 # gateway del CRM hacia FastAPI
│   ├── api/auth/                # endpoints de sesión existentes
│   ├── layout.tsx
│   └── providers.tsx
├── modules/
│   ├── crm/
│   │   ├── domain/              # Customer, Interaction, Appointment, Ticket, Comment
│   │   ├── application/         # DTOs, puertos y casos de uso
│   │   ├── infrastructure/      # Drizzle, PostgreSQL y composición
│   │   ├── presentation/        # extensiones de UI del módulo
│   │   └── index.ts             # API pública server side
│   ├── users/                   # entidad User y schema propio
│   └── auth/                    # validación y consulta de sesión
└── shared/
    ├── domain/                  # Result, Entity, Id, DomainEvent
    ├── infrastructure/          # DB, logger, config, event bus
    ├── ui/
    └── lib/
tests/{unit,integration,e2e}/
drizzle/                         # migraciones generadas
```

## Dependencias

Las dependencias apuntan hacia dentro: presentación e infraestructura pueden conocer aplicación y dominio; aplicación conoce dominio y puertos; dominio no depende de Next, Drizzle ni React. Las rutas nuevas importan funciones desde el `index.ts` público del módulo. Cada módulo mantiene sus tablas prefijadas (`crm_...`, `users_...`) y las referencias entre contextos son IDs, no joins entre schemas.

La composición es manual en `src/modules/crm/infrastructure/crm.container.ts`. El evento `CustomerCreated` se publica con el bus en memoria compartido. Este bus sirve para coordinación local y no es persistente.

## Añadir otro módulo

1. Crea `domain`, `application`, `infrastructure` y `presentation` bajo `src/modules/<contexto>`.
2. Define entidades e invariantes puras en `domain`, junto con los puertos de repositorio.
3. Implementa DTOs, validación y casos de uso en `application`; devuelve `Result` para errores esperados.
4. Implementa persistencia y composición manual en `infrastructure`; prefija las tablas por módulo.
5. Expón desde `index.ts` solo los casos de uso y tipos que consumen otros módulos o `app/`.
6. Añade pruebas unitarias del dominio y de casos de uso con repositorios en memoria.

La interfaz de sesión existente sigue usando el backend actual como autoridad de autenticación. El módulo CRM nuevo valida la sesión antes de atender su API y usa PostgreSQL para persistir los registros CRM.
