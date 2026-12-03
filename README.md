# Productos financieros

Aplicación Angular para gestionar productos financieros: listado, búsqueda, creación, edición y eliminación. Incluye una API propia en Express que replica el contrato del enunciado.

## Alcance

| Función | Descripción                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------- |
| F1      | Listado de productos: tabla en escritorio y tarjetas en móvil.                                          |
| F2      | Búsqueda por nombre o descripción, sin distinguir mayúsculas ni tildes y con debounce.                  |
| F3      | Contador "N Resultados" y selector de 5, 10 o 20 registros.                                             |
| F4      | Alta de producto con validación por campo, verificación asíncrona del ID y fecha de revisión calculada. |
| F5      | Edición desde el menú contextual, con el ID bloqueado.                                                  |
| F6      | Eliminación desde el menú contextual con modal de confirmación.                                         |

Adicionales:

- API propia con persistencia en SQLite y datos de ejemplo.
- Skeleton durante la carga, estados de lista vacía, sin resultados y error con "Reintentar".
- Avatar con iniciales cuando el logo no carga.
- Notificaciones accesibles: éxito con cierre automático y pausa al pasar el cursor o enfocar; errores persistentes; máximo tres visibles.
- Edición y eliminación optimistas con restauración del estado si la API falla.
- Caché stale-while-revalidate: al volver al listado se muestran los datos en memoria y se refrescan en segundo plano.
- Menú contextual como dropdown en escritorio y como bottom sheet en móvil.
- Redirección al listado con aviso si se intenta editar un producto inexistente.
- Accesibilidad: navegación por teclado, gestión del foco, atributos ARIA y áreas táctiles de al menos 44 px.

## Stack

| Área     | Tecnología                                                                        |
| -------- | --------------------------------------------------------------------------------- |
| Frontend | Angular 22.3 (zoneless, standalone, signals), TypeScript 6.0 en modo estricto     |
| Estilos  | SCSS propio con arquitectura 7-1 y design tokens, sin librerías de UI             |
| Pruebas  | Jest 30 + jest-preset-angular 17 (jsdom)                                          |
| Calidad  | ESLint 10 + angular-eslint 22, Prettier 3                                         |
| Backend  | Express 5 + `node:sqlite`, TypeScript ejecutado con type stripping nativo de Node |
| Entorno  | Node 26.13, pnpm 12.25 (workspace)                                                |

## Requisitos

- Node.js 26.13 o superior. Lo exigen el type stripping de TypeScript sin flags y el módulo `node:sqlite`.
- pnpm 12.25. Con Corepack: `corepack enable`.

## Instalación y ejecución

```bash
git clone https://github.com/SamScripts-DEV/financial-products-front.git
cd financial-products-front
pnpm install
pnpm dev
```

`pnpm dev` levanta la API en `http://localhost:3002` y la aplicación en `http://localhost:4200`. El servidor de desarrollo de Angular redirige `/bp` a la API mediante `proxy.conf.json`.

| Comando              | Descripción                          |
| -------------------- | ------------------------------------ |
| `pnpm dev`           | API y aplicación en paralelo         |
| `pnpm start`         | Solo la aplicación                   |
| `pnpm api`           | Solo la API (con recarga al guardar) |
| `pnpm test`          | Pruebas unitarias                    |
| `pnpm test:coverage` | Pruebas con reporte de cobertura     |
| `pnpm lint`          | Análisis estático                    |
| `pnpm build`         | Compilación de producción en `dist/` |

La base de datos se crea al arrancar la API en `server/data/products.db`, con 11 productos de ejemplo. El archivo está excluido del repositorio; al borrarlo se regeneran los datos iniciales. Variables opcionales: `PORT` y `DB_PATH`.

## Pruebas y cobertura

Las pruebas unitarias y de integración de componentes se ejecutan con Jest: 39 suites y 274 casos. Cubren utilidades de fechas y texto, validaciones del formulario, mapper, repositorio HTTP, store, facade, interceptores, componentes y páginas completas con dobles de prueba.

La cobertura indica qué parte del código de producción se ejecuta durante las pruebas. Se mide en cuatro métricas:

| Métrica    | Qué mide                                               | Resultado         |
| ---------- | ------------------------------------------------------ | ----------------- |
| Statements | Instrucciones ejecutadas                               | 99,87 % (769/770) |
| Branches   | Caminos de cada condición (`if`, ternario, `??`, `&&`) | 96,83 % (153/158) |
| Functions  | Funciones y métodos invocados                          | 100 % (210/210)   |
| Lines      | Líneas con código ejecutadas                           | 99,85 % (673/674) |

El umbral mínimo es del 80 % en las cuatro métricas y está configurado en `jest.config.mjs`: `pnpm test:coverage` falla si alguna queda por debajo. El reporte HTML se genera en `coverage/index.html`.

![Reporte de cobertura](docs/coverage.png)

Exclusiones de la medición: `main.ts`, `*.config.ts`, `*.routes.ts` y `environments/`. Son configuración declarativa sin lógica propia.

Ramas sin cubrir, todas defensivas, que no se fuerzan con pruebas artificiales:

- `GlobalErrorHandler`: la rama de producción de `isDevMode()`.
- `ConfirmDialog`: elemento activo que no es un `HTMLElement` al abrir el modal.
- `DropdownMenu`: cierre solicitado con el menú ya cerrado.
- `ProductRowMenu`: identificador de acción desconocido.

## API propia

El 1 de diciembre de 2026 la API del enunciado respondía `HTTP 503 Service Unavailable`, lo que impedía demostrar las funciones F1–F6. Por eso se implementó en `server/` una API que replica su contrato. Cambiar a la API original solo requiere modificar la URL base.

Todas las peticiones requieren el header `authorId`. Sin él, la API responde `400`. La aplicación lo añade con un interceptor (`bp-frontend-dev`).

| Método y ruta                           | Respuestas                                                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `GET /bp/products`                      | `200 { data: Product[] }` con los productos del autor                                                      |
| `GET /bp/products/verification?id={id}` | `200 true` si el ID existe, `200 false` si no                                                              |
| `POST /bp/products`                     | `200 { message: "Product added successfully", data }` · `400` validación                                   |
| `PUT /bp/products`                      | `200 { message: "Product updated successfully", data }` · `400` · `404` · `401` si el autor no es el dueño |
| `DELETE /bp/products?id={id}`           | `200 { message: "Product successfully removed" }` · `400` · `404 "Not product found with that id"`         |

Ejemplo de producto:

```json
{
  "id": "trj-crd",
  "name": "Tarjeta de Crédito Visa",
  "description": "Tarjeta de consumo bajo la modalidad de crédito con beneficios exclusivos.",
  "logo": "https://placehold.co/96x96/0f265c/ffffff/png?text=TC",
  "date_release": "2026-12-03",
  "date_revision": "2027-12-03"
}
```

```bash
curl -H "authorId: bp-frontend-dev" http://localhost:3002/bp/products
curl -H "authorId: bp-frontend-dev" "http://localhost:3002/bp/products/verification?id=trj-crd"
```

Diferencias y precisiones respecto al enunciado:

- Los errores de validación responden `400` con todos los errores agrupados, en lugar de `206`. `206 Partial Content` es un código de éxito y `HttpClient` no lo trataría como error.
- `PUT` recibe el `id` en el cuerpo, como indica el enunciado.
- Orden de comprobación en `PUT` y `DELETE`: validación (`400`), existencia (`404`) y propiedad (`401`).
- El backend aplica las mismas reglas de validación que el formulario (defensa en profundidad).

Para usar la API original, se cambia `apiBaseUrl` en `src/environments/environment.ts` (producción) y en `src/environments/environment.development.ts` (desarrollo), o el `target` de `proxy.conf.json`. Ninguna otra capa conoce la URL.

## Estructura de carpetas

```
src/
  app/
    core/                 Servicios transversales de la aplicación
      dialog/             Servicio y modal de confirmación
      errors/             AppError, mapeo de errores HTTP y ErrorHandler global
      http/               Interceptores de authorId y de errores
      layout/             Cabecera y shell
      notifications/      Servicio y contenedor de notificaciones
    shared/               Reutilizable y sin dependencias de features
      pipes/              Formato de fecha para la vista
      ui/                 Avatar, botón, campo con etiqueta, menú, bottom sheet, skeleton...
      utils/              Fechas y normalización de texto
      validators/         Reglas puras de fechas
    features/products/
      domain/             Modelo Product, restricciones y ProductRepository abstracto
      data-access/        DTO, mapper y repositorio HTTP
      state/              Store de signals y facade
      components/         Componentes presentacionales (tabla, tarjetas, formulario, búsqueda...)
      pages/              Listado, creación y edición
  styles/                 abstracts (tokens, mixins), base, layout, utilities
server/src/
  products/               routes → controller → service → repository, validador
  db/                     Conexión, esquema y datos de ejemplo
  middlewares/            Header authorId y manejo central de errores
  config/ errors/ utils/
```

## Arquitectura

El flujo de dependencias del frontend es `pages → facade → (store, ProductRepository, servicios de core)`. Los componentes presentacionales solo reciben `input` y emiten `output`; no inyectan la facade ni el repositorio. El dominio no depende de Angular ni de HTTP.

| Patrón                    | Implementación                                                                                                                   | Principio                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Repository                | `ProductRepository` abstracto, implementado por `ProductHttpRepository` y registrado en `app.config.ts`                          | Inversión de dependencias (D); sustitución por dobles en pruebas (L)                            |
| Mapper / Adapter          | `product.mapper.ts` convierte el DTO `snake_case` al dominio `camelCase`                                                         | Responsabilidad única (S): la forma de la API no llega a la UI                                  |
| Store + Facade            | `ProductsStore` guarda el estado en signals privados y expone `computed` de solo lectura; `ProductsFacade` orquesta casos de uso | S (estado frente a orquestación); segregación de interfaces (I): las páginas ven una API mínima |
| Servicios de UI           | `ToastService` y `ConfirmDialogService` (`open(): Promise<boolean>`) con un único contenedor en el shell                         | Abierto/cerrado (O): nuevos tipos de mensaje sin modificar los existentes                       |
| Interceptores funcionales | `authorIdInterceptor` y `httpErrorInterceptor` (convierte errores HTTP en `AppError` con mensaje en español)                     | S y O: preocupaciones transversales encadenables                                                |

El backend sigue la misma separación: `routes → controller → service → repository`, con un middleware central de errores y sentencias SQL preparadas.

## Características de Angular utilizadas

- Aplicación zoneless; componentes standalone con `OnPush`, el valor por defecto en Angular 22.
- Signals: `signal`, `computed`, `linkedSignal` (modelo del formulario a partir del producto, estado del avatar), `effect` y `afterRenderEffect` para foco y sincronización con el DOM.
- Signal Forms (`@angular/forms/signals`): schema reutilizable para crear y editar, `validateAsync` con `rxResource` para verificar el ID, envío con foco al primer campo inválido.
- Resources (`rxResource`) sobre el repositorio abstracto.
- API de componentes basada en funciones: `input`, `output`, `model`, `viewChild` y `outputFromObservable`.
- Control flow (`@if`, `@for` con `track`) y `@defer` para el menú contextual y el modal de confirmación.
- Router con rutas lazy, `withComponentInputBinding` (el `:id` llega como `input`) y `withViewTransitions`.
- `NgOptimizedImage` para el logo y los avatares.
- `@Service()` para los singletons.
- `<dialog>` nativo con `showModal()` para el modal y el bottom sheet: top layer, fondo inerte y cierre con `Esc`.

## Decisiones relevantes

- **Optimista frente a pesimista.** Editar y eliminar actualizan la vista antes de que responda la API y la restauran si falla. Crear es pesimista: depende de la verificación del ID y navega al listado solo cuando la API confirma.
- **Fechas.** Se manejan como cadenas `YYYY-MM-DD` y se comparan de forma lexicográfica. Los objetos `Date` se construyen con componentes locales, nunca con `new Date('YYYY-MM-DD')`, que se interpreta en UTC y puede mostrar el día anterior. La lógica está centralizada en `date.utils.ts`.
- **29 de febrero.** La fecha de revisión es la de liberación más un año; si la liberación es el 29 de febrero, la revisión es el 28 de febrero del año siguiente. Frontend y backend aplican la misma regla.
- **Fecha de liberación en edición.** Se exige que sea igual o posterior a hoy solo si se modifica, para poder editar otros campos de productos ya liberados.
- **Mensajes en español.** Los errores se traducen por tipo (`AppError.kind`) y no se muestra el mensaje en inglés del backend.
- **Jest en lugar de Vitest.** Angular 22 incluye Vitest por defecto; se reemplazó por Jest, que es el preferido por el enunciado.
- **Sin librerías de UI.** Botones, menús, modal, bottom sheet, tooltip y notificaciones se implementan con HTML semántico y SCSS propio.

## Calidad de código

- ESLint con las reglas recomendadas de TypeScript y Angular, accesibilidad en plantillas, `eqeqeq`, sin `any`, sin `console` y sin comentarios (regla local).
- Prettier para el formato.
- Commits con Conventional Commits y una rama por módulo integrada en `main` con `--no-ff`.
