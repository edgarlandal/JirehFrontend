# Jireh CRM

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Equipo interno que gestiona clientes y su seguimiento. La API distingue usuarios y administradores.

## Product Purpose

Centralizar clientes, interacciones, citas, tickets y comentarios. El usuario confirmó la navegación organizada por cliente, complementada con una agenda semanal y una bandeja general de tickets, y la conexión con el backend vecino `JirehCRMApi`.

## Capabilities and Constraints

- Next.js, TypeScript, Tailwind CSS y shadcn/ui.
- Login, sesión renovable y redireccionamiento a rutas protegidas.
- Creadores y autores determinados por la API. Responsable obligatorio en citas y opcional en clientes y tickets, sujeto a permisos.
- La API conserva autorización y reglas de negocio. No se altera el backend.
- Código simple, legible y responsabilidades separadas; evitar abstracciones y dependencias innecesarias.
- Usuarios normales acceden a clientes asignados; administradores gestionan todos. Todos pueden asignar citas y tickets a cualquier miembro activo, de quien solo ven el nombre; los datos de las cuentas son exclusivos de administradores. El catálogo de servicios lo consultan todos y lo gestionan los administradores.

## Evidence on Hand

Diagrama suministrado y contratos en `../JirehCRMApi/app/modules/*/presentation/http`.

## Product Principles

- Organizar el trabajo alrededor del cliente: los registros se crean desde su ficha y las vistas generales solo los reúnen.
- Mostrar estados vacíos y errores reales, sin simular datos en producción.
- Preferir formularios explícitos y funciones pequeñas.
- Mantener los tokens fuera del JavaScript del navegador.
