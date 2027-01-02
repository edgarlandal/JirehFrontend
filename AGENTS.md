# AGENTS.md — Jireh CRM Frontend

Interfaz web de un CRM interno: clientes, interacciones, citas, tickets y comentarios, con registro e inicio de sesión. Consume la API de `../JirehCRMApi`. Es un **monolito modular** en Next.js que va a crecer, por lo que cada cambio debe dejarlo igual de seguro, ordenado y usable que antes.

Estas reglas son obligatorias para todo código nuevo o modificado. Si una petición obliga a incumplir alguna, dilo y acuérdalo antes de escribir el código.

## Prioridades

Cuando dos objetivos choquen, decide en este orden:

1. **Seguridad e integridad de los datos.**
2. **Comportamiento correcto.**
3. **Accesibilidad y experiencia de uso.**
4. **Rendimiento.**
5. **Legibilidad y mantenimiento.**
6. **Brevedad.**

Escribir más código está justificado cuando protege la información, evita que alguien pierda su trabajo o resuelve un problema real de rendimiento.

## Requiere mi autorización

Pregunta y espera una respuesta afirmativa antes de:

- **Hacer `git commit` o `git push`**, y también merge, rebase, tags o pull requests. Deja los cambios en el árbol de trabajo y resume qué modificaste. Cada autorización vale solo para lo que se pidió.
  Al terminar una etapa o tarea, propón el mensaje de commit en inglés con formato `tipo: resumen` y espera la revisión. No añadas líneas de atribución a herramientas de IA, como `Co-Authored-By: Claude …`, en commits ni pull requests.
- Añadir o sustituir una dependencia o tecnología. Los componentes de shadcn/ui siguen [su propia regla](#shadcnui).
- Modificar `../JirehCRMApi` o depender de un endpoint o campo que la API todavía no ofrece.
- Cambiar rutas públicas de la aplicación, cookies o el flujo de sesión.
- Ampliar las rutas del gateway o relajar una validación, una comprobación de origen o una regla de ESLint.
- Dar al frontend una base de datos propia o modificar datos en lote a través de la API.
- Detener un servidor que no iniciaste.

## Consulta antes de trabajar

- Colores, tipografía, espaciado o aspecto de un componente: [DESIGN.md](DESIGN.md).
- Instalación, comandos y comportamiento de la sesión: [README.md](README.md).
- Usuarios, alcance y principios del producto: [PRODUCT.md](PRODUCT.md).
- Capas, límites y cómo añadir un módulo: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).
- Recorrido de la sesión, las cargas y los guardados: [docs/FLUJO.md](docs/FLUJO.md).
- Contenido de cada módulo, casos de uso y pantallas: [docs/MODULOS.md](docs/MODULOS.md).
- Reglas de negocio, permisos, filtros o estados de tickets: `../JirehCRMApi/docs/CRM.md`.
- Campos, tipos y códigos de respuesta: `../JirehCRMApi/docs/openapi.json`.

Si un documento contradice al código, comprueba cuál es correcto e indícalo en la entrega. Si sus propuestas difieren de este archivo, prevalece este archivo.

## Tecnologías

Next.js 15 (App Router) · React 19 · TypeScript estricto · Tailwind CSS 4 · shadcn/ui · lucide-react · Vitest · Node.js 22.

- **Peticiones HTTP:** `fetch`, siempre a través de `src/lib/api`. El cliente propio ya resuelve la renovación de sesión, los reintentos y los mensajes de error.
- **Estado:** `useResource` para cargar, `useMutation` para guardar, la URL para filtros, pestañas y páginas, y `useState` para lo demás.
- La lista está abierta a cambios cuando haya una necesidad real. Comprueba primero si basta la plataforma web, React, Next.js o algo ya instalado.
- Para proponer una dependencia, **pregunta siempre** e indica: qué problema resuelve, cómo se haría sin ella, su peso en el navegador, su mantenimiento y licencia, y sus vulnerabilidades conocidas.
- Instala con npm y conserva `package-lock.json` al día.

## Clean Architecture

Las dependencias apuntan siempre hacia adentro:

```text
app ──► presentation ──► application ──► domain ◄── infrastructure
```

`infrastructure` también puede importar los puertos y DTO de `application`, porque los implementa.

| Capa | Responsabilidad | Puede importar |
| --- | --- | --- |
| `domain/` | Entidades, tipos, reglas, errores y contratos de repositorio | TypeScript puro y su propio dominio |
| `application/` | Casos de uso, DTO y puertos | `domain` y otros elementos de `application` |
| `infrastructure/` | Adaptadores HTTP, cookies y composición | `application`, `domain`, `src/lib` y librerías técnicas |
| `presentation/` | Componentes, formularios y hooks del módulo | `application`, `domain`, `src/components`, `src/hooks` y `src/lib` |
| `src/app/` | Rutas, layouts, metadatos y endpoints de Next.js | Las entradas públicas de cada módulo y piezas compartidas |

React y Next.js quedan fuera de `domain/`. ESLint comprueba los límites principales en `.eslintrc.cjs`; un módulo nuevo se registra allí con las mismas políticas que los existentes.

### Estructura estándar de un módulo

**Todos los módulos nuevos usan los mismos nombres de carpeta y el mismo reparto de responsabilidades:**

```text
src/modules/<modulo>/
  domain/
    entities/            # entidades y tipos con sus invariantes
    repositories/        # interfaces de los datos que necesita el módulo
    errors/              # * errores del negocio
    value-objects/       # * valores con reglas propias
    events/              # * eventos del dominio
  application/
    use-cases/           # una operación por archivo (`build<Operación>`); `index.ts` las reúne
    dto/                 # * entrada y salida
    mappers/             # * entidad <-> DTO
    ports/               # * interfaces de servicios externos
  infrastructure/        # adaptadores y <modulo>.container.ts con la composición
  presentation/
    components/          # componentes del módulo
    hooks/               # * hooks propios del módulo
    labels.ts            # * textos de enums y formatos de presentación
    form-values.ts       # * lectura y comprobación de campos de formulario
  index.ts               # entrada pública de servidor, con `server-only`
  client.ts              # entrada pública para el navegador y las páginas
```

Lo que no lleva `*` es obligatorio. Lo marcado con `*` se crea cuando tiene contenido, siempre con ese nombre y en ese lugar. Si algo no encaja, propón cambiar el estándar para todos los módulos en vez de crear una variante en uno.

### Una responsabilidad por pieza

| Pieza | Hace | Delega |
| --- | --- | --- |
| **Página** (`page.tsx`) | Valida parámetros, define metadatos y compone una pantalla | Carga de datos en el cliente, reglas y estilos detallados |
| **Endpoint** (`route.ts`) | Conecta una ruta con el manejador del módulo | Sesión, validación y transporte |
| **Pantalla o panel** | Coordina carga, vacío, error y contenido | Transporte y reglas de negocio |
| **Formulario** | Recoge campos, construye una entrada explícita y muestra errores | Petición HTTP, que corresponde al caso de uso |
| **Componente de UI** (`src/components/ui`) | Presenta una pieza visual reutilizable | Datos, rutas y conceptos del CRM |
| **Hook** | Encapsula estado o efectos reutilizables | Presentación |
| **Caso de uso** | Coordina una operación | React, HTTP y almacenamiento |
| **Adaptador** | Traduce un contrato a HTTP u otra tecnología | Decisiones de negocio |

### Dónde va cada elemento auxiliar

| Elemento | Ubicación |
| --- | --- |
| Validación de formato de un formulario | Atributos HTML del campo y el DTO o función de validación del módulo |
| Regla de negocio que también ayuda a la interfaz | `domain/`, indicando que la API es la autoridad |
| Textos de estados, canales y prioridades | `labels.ts` del módulo |
| Colores, radios y tokens | `@theme` en `src/app/globals.css` |
| Componente visual compartido | `src/components/ui/` |
| Hook usado por dos o más módulos | `src/hooks/` |
| Función pura usada por dos o más módulos | `src/shared/lib/`, en un archivo con nombre según su propósito |
| Variable de entorno del servidor | `.env.local` y, con un valor ficticio, `.env.example` |

### Límites entre módulos

- Un módulo se usa desde fuera mediante sus entradas públicas, nunca a través de sus carpetas internas:
  - **`client.ts`**: componentes, hooks, casos de uso y funciones que pueden llegar al navegador. También lo usan las páginas. Por ejemplo, `useSession` viene de `@/modules/auth/client`.
  - **`index.ts`**: manejadores y código que lee cookies o secretos. Lleva `import "server-only"`, así que importarlo desde un componente cliente rompe la compilación.
- `presentation/` no importa `infrastructure/`. `<modulo>.container.ts` compone los casos de uso, `src/app/providers.tsx` los entrega y los componentes los reciben con un hook, como `useAuth` o `useCrm`.
- `src/shared/` se crea cuando dos o más módulos necesiten la misma pieza, y no conoce ninguno.

### Recorrido de una operación

```text
componente ─► caso de uso ─► adaptador HTTP ─► /api/crm/* (Next.js) ─► FastAPI
```

1. El **componente** llama al caso de uso mediante `useResource` o `useMutation`.
2. El **adaptador** usa `request` de `src/lib/api/client.ts`, que renueva la sesión ante un 401 y reintenta una vez.
3. El **gateway** de Next.js comprueba la ruta permitida y el origen, añade el token desde la cookie y reenvía la petición.
4. **FastAPI** autoriza, aplica las reglas y guarda. Es la única autoridad sobre permisos y datos.
5. Un **error** llega como `ApiError` con un mensaje en español listo para mostrar.

### Código que aún no cumple

Es situación conocida, no un patrón que copiar:

- **`src/lib/auth/redirect.ts`** reexporta `safeReturnPath` desde las carpetas internas de `auth`. Se conserva porque `src/lib/api/client.ts` lo necesita e importar `@/modules/auth/client` crearía una dependencia circular. No recibe lógica.

## Componentes e interfaz

### shadcn/ui

shadcn/ui es la base de los componentes compartidos. Está configurado en `components.json` (estilo `new-york`, iconos de Lucide) y su código vive en `src/components/ui/`, donde nos pertenece y se adapta.

Al necesitar un componente, toma la primera opción que sirva:

1. Uno que ya exista en `src/components/ui/`.
2. Un elemento HTML nativo, cuando resuelva bien la interacción.
3. Uno de shadcn/ui: `npx shadcn@latest add <componente>`.
4. Uno propio, compuesto con los anteriores.

- Instalar un componente de shadcn/ui que la tarea necesita está autorizado, junto con las dependencias que añade su CLI. Indica en la entrega qué componente y qué paquetes entraron. Añade solo los que se usan en ese cambio.
- Si la CLI propone sobrescribir un archivo, consérvalo: `button.tsx` e `input.tsx` están adaptados, e `input.tsx` también contiene `Select` y `Textarea` nativos.
- La CLI puede generar `import { cn } from "cn"` e instalar ese paquete. Cámbialo por `import { cn } from "@/lib/utils"` y ejecuta `npm uninstall cn`: ya tenemos esa función.
- Revisa el código generado: usa nuestros tokens, traduce al español sus textos accesibles (por ejemplo, «Close») y conserva el comportamiento de teclado de Radix.
- Las variantes de un componente se definen con `cva`, y las clases se combinan con `cn`.

### Tailwind CSS

- Usa tokens semánticos (`bg-card`, `text-muted-foreground`, `border-input`) y los `brand-*`. Un color nuevo se define primero en `globals.css` y `DESIGN.md`. Verde, ámbar y rojo de Tailwind se reservan para estados y errores.
- Escribe clases completas. Tailwind no detecta nombres construidos como `bg-${color}-500`; usa un mapa de clases.
- Diseña primero para móvil y amplía con `sm:`, `lg:` y `xl:`.
- Prefiere la escala de Tailwind a los valores arbitrarios. CSS propio solo para tokens, estilos base o lo que una utilidad no pueda expresar.
- Si repites una combinación con el mismo significado, extrae un componente en lugar de una clase CSS.

### Estados y textos

- Toda vista con datos contempla **carga, error con reintento, vacío y contenido**, con `Loading`, `Notice` y `EmptyState`.
- Todo envío muestra su estado pendiente, impide el doble envío, confirma el resultado con `SuccessMessage` y conserva lo escrito si falla.
- Textos en español, claros y directos. El botón dice lo que hace («Crear cita») y el error indica cómo resolverlo.
- Muestra solo datos reales. Si la API no entrega un nombre, usa una descripción honesta como «Miembro del equipo».

### Accesibilidad

El objetivo es WCAG 2.2 AA:

- HTML semántico: `button` para acciones, `Link` para navegar y un solo `h1` por página.
- Cada campo tiene etiqueta visible o accesible. Los botones de solo icono llevan `aria-label` y los iconos decorativos `aria-hidden`.
- Todo funciona con teclado y el foco es visible. Al abrir un formulario o diálogo, el foco va a su primer campo; al cerrarlo, regresa al control que lo abrió. `CreatePanel` ya lo hace en las listas del CRM.
- Contraste mínimo de 4.5:1 en texto y 3:1 en controles. El naranja y el celeste de marca no lo cumplen como texto sobre fondo claro.
- El color siempre acompaña a un texto o icono. Las animaciones respetan `prefers-reduced-motion`.

## Diseño del código

- **Responsabilidad única:** si describir un componente o función exige una «y», divídelo.
- **Composición:** prefiere `children` y componentes pequeños a una pieza con muchos booleanos.
- **Inversión de dependencias:** los casos de uso dependen de interfaces; la implementación se elige en el punto de composición.
- **Extensión:** representa variantes con datos, como el mapa `ticketTransitions`, en lugar de alargar cadenas de `if`.
- **DRY:** busca una pieza equivalente antes de escribir otra. Extrae código común cuando representa la misma regla; dos fragmentos parecidos que cambian por motivos distintos permanecen separados.
- **Simplicidad:** implementa lo que pide la tarea, con toda la protección que necesite. Una abstracción necesita un uso real hoy, o ser uno de los límites entre capas descritos arriba.

### Legibilidad

- Código en inglés; interfaz y documentación en español. Las rutas visibles también van en español (`/clientes`).
- Archivos en `kebab-case`, componentes en `PascalCase`, hooks con `use` y booleanos con `is`, `has` o `can`.
- Retornos tempranos en lugar de anidar. Como orientación, revisa si conviene dividir un componente de más de 200 líneas, una función de más de 30 o un JSX con ternarios encadenados.
- Los comentarios explican **por qué**. Elimina el código comentado; Git conserva la historia.
- El proyecto no tiene formateador configurado: conserva el estilo del archivo y limita el formato a las líneas de la tarea.

### TypeScript

- Tipos explícitos en props, contratos y funciones públicas. Deja que TypeScript infiera lo local.
- Trata los datos de tipo desconocido como `unknown` y compruébalos. El valor de un `select` se lee con `optionValue`. Evita `any`, `!` y `as` cuando una comprobación pueda demostrar el tipo.
- Representa estados con uniones literales y mapas `Record`, para que falte a la vista el caso que no se trató.
- Usa `import type` para tipos e imports absolutos con `@/` entre carpetas principales.

### React y Next.js

- Un componente es de servidor salvo que necesite estado, efectos, eventos o APIs del navegador. Coloca `"use client"` en el punto más bajo posible.
- Protege con `import "server-only"` todo módulo que lea cookies, tokens o variables privadas.
- En Next.js 15, `params`, `searchParams`, `cookies()` y `headers()` son asíncronos.
- Calcula durante el render lo que se derive de props o estado. Reserva `useEffect` para sincronizar con sistemas externos, siempre con su limpieza.
- La función que recibe `useResource` se envuelve en `useCallback`; si cambia en cada render, la petición se repite sin fin. Pásale su `AbortSignal` a la petición.
- Usa `key` con identificadores estables, o para reiniciar un formulario cuando cambia su registro.
- Las fechas viajan a la API en ISO con zona horaria y se muestran con `Intl` en `es-MX`.

## Rendimiento

- Todo listado se pagina, filtra y ordena en la API.
- Lanza en paralelo las peticiones independientes. Evita pedir un registro por cada fila de una lista.
- Mantén pequeño el JavaScript inicial: importa solo lo que usas y carga con `next/dynamic` las piezas pesadas que no aparecen al abrir la página.
- Usa `next/image` para imágenes y `next/font` para fuentes, y reserva espacio al contenido que carga tarde.
- Para cruzar dos colecciones usa un `Map` o `Set` en lugar de bucles anidados.
- Añade `memo` o `useMemo` después de medir un problema.

## Seguridad

Ante la duda, **falla cerrado**. Ocultar un botón mejora la experiencia, pero la API es la que autoriza.

### Sesión y credenciales

- Los tokens viven únicamente en cookies `HttpOnly`. Nunca llegan a `localStorage`, a una URL, a un registro ni a una respuesta JSON del frontend.
- Toda renovación o cierre de sesión pasa por `withSessionLock`, porque dos pestañas que roten el mismo refresh token se invalidan entre sí.
- Una variable `NEXT_PUBLIC_` queda visible para cualquiera. `API_BASE_URL` y los secretos permanecen sin ese prefijo.

### Peticiones

- El navegador habla con Next.js y Next.js con FastAPI. Cada recurso nuevo se añade de forma explícita a `allowed-api-path.ts`, solo con los métodos necesarios.
- Todo endpoint que modifica datos comprueba el origen con `isSameOrigin` y valida el cuerpo antes de usarlo.
- El middleware solo comprueba que exista una cookie; no demuestra que la sesión sea válida.

### Entrada y salida

- Todo dato externo es no confiable: formularios, parámetros de ruta, query y respuestas.
- Toda redirección con destino recibido pasa por `safeReturnPath`.
- Presenta el contenido de usuarios como texto de React. HTML sin procesar requiere autorización y saneamiento.
- Los errores visibles son comprensibles y genéricos; trazas y detalles internos quedan en el servidor.
- Los registros, ejemplos y pruebas excluyen contraseñas, tokens y datos personales reales.

### Integridad

- Tras guardar, vuelve a cargar los datos de la API en lugar de asumir el resultado.
- Ante un 409, informa que el registro cambió y permite recargarlo con `SaveError`, avisando de que se pierde lo no guardado.
- Una escritura que falla siempre se comunica. No la reintentes automáticamente, salvo el reintento tras renovar la sesión.
- Archiva o cambia el estado en lugar de borrar, igual que la API.

## Pruebas

Crea una prueba solo cuando proteja algo que importa. Antes de escribirla, identifica qué error real detectaría; si no hay uno claro, omítela.

**Merecen prueba:** sesión y renovación, redirecciones, rutas del gateway, validaciones, reglas y transiciones, conversión de fechas, y un error corregido, con una prueba que lo reproduzca.

**No necesitan prueba propia:** clases de Tailwind, componentes que solo presentan, mapeos triviales, el comportamiento de React, Next.js o shadcn/ui, y los casos que otra prueba ya cubre.

- Comprueba resultados observables. Agrupa las variantes de un mismo caso con `test.each`.
- `npm test` ejecuta solo `tests/unit/**/*.test.ts`, en Node y sin DOM. Escribe ahí las pruebas nuevas.
- `npm run test:integration` prueba sesión, cookies y gateway sobre la última compilación, con una API simulada. Ejecútala al tocar `src/app/api`, `src/lib`, el middleware o el módulo de autenticación.
- Si una prueba falla, corrige la causa. Cambia una aserción solo cuando cambie el comportamiento esperado, y explícalo.

```powershell
npm test
npx vitest run tests/unit/<ruta>.test.ts   # mientras desarrollas
npm run lint
npm run typecheck
npm run build                              # con npm run dev cerrado
npm run test:integration                   # después de compilar
```

**`npm run build` y `npm run dev` comparten `.next`.** Compilar con el servidor de desarrollo abierto lo deja sin CSS ni JavaScript. Antes de compilar comprueba si está activo; si lo está, pide cerrarlo o compila en una copia fuera del proyecto. Si ya ocurrió, hay que detener el servidor, borrar `.next` y volver a iniciarlo.

Un cambio visual se comprueba en el navegador, a 390 px y a 1360 px de ancho, incluidos teclado, carga, vacío y error. Compilar sin fallos no demuestra que se vea bien.

## Cómo añadir una pantalla o recurso

1. Lee las reglas relacionadas y confirma en `openapi.json` que la API ofrece lo necesario. Si falta algo, detente e indícalo.
2. Busca piezas reutilizables en el módulo, `src/components/ui/`, `src/hooks/` y `src/shared/`.
3. Crea la estructura estándar: dominio y contratos, casos de uso y después el adaptador HTTP.
4. Autoriza el recurso y sus métodos en `allowed-api-path.ts`, con su prueba.
5. Construye la interfaz con sus cuatro estados: carga, error, vacío y contenido.
6. Añade la ruta en `src/app/(dashboard)/`, con `metadata` y validación de parámetros. Una sección principal se añade a `src/components/navigation.ts`, al `matcher` de `src/middleware.ts` y a `safeReturnPath`; una prueba falla si falta en alguno.
7. Añade las pruebas que cumplan el criterio de [Pruebas](#pruebas) y actualiza la documentación afectada.

## Un cambio está terminado cuando

- [ ] Se revisaron sesión, validación de entradas, datos expuestos y permisos en la API.
- [ ] La vista cubre carga, error, vacío y contenido, y no permite envíos dobles.
- [ ] Funciona en móvil y escritorio, con teclado y con contraste suficiente, comprobado en el navegador.
- [ ] Cada pieza cumple una responsabilidad, sigue la estructura estándar y no hay imports indebidos nuevos.
- [ ] Usa los tokens y componentes compartidos, sin reglas duplicadas ni código sin uso.
- [ ] Los flujos y riesgos relevantes tienen prueba, sin pruebas de relleno.
- [ ] `npm test`, `npm run lint`, `npm run typecheck` y `npm run build` terminan sin fallos.
- [ ] `.env.example`, `DESIGN.md` y la documentación están al día si el cambio los afecta.
- [ ] El diff contiene solo lo que pide la tarea.
- [ ] Los cambios siguen sin commit ni push, salvo autorización.
- [ ] La entrega indica qué se verificó, qué no y los riesgos pendientes.

Actualiza este archivo cuando cambie una convención, y elimina la regla que sustituya.
