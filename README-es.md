# dsh-translate

> Traduce toda la interfaz web a tu idioma usando tu propia ruta de modelo DSH, manteniendo intactos el código, las rutas, los comandos y los nombres de productos.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> Complemento comunitario, sin afiliación con DeepSeek. Repositorio canónico: [PerryLink/dsh-translate](https://github.com/PerryLink/dsh-translate).

![dsh-translate real screenshot: DSH Web UI Plugins page showing Full-page Translation enabled with the floating translate control in the bottom-right corner](docs/assets/dsh-translate-page-control-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): complemento habilitado en un perfil aislado con su control flotante de traducción visible en la esquina inferior derecha.*

## Introducción

`dsh-translate` es un complemento de traducción de página completa solo para visualización para la interfaz web de DeepSeek Harness. En el navegador, enmascara bloques de código, código en línea, rutas de archivos, comandos de shell, URLs, identificadores, versiones, hashes, números y nombres de productos en marcadores de posición `⟦n⟧`, envía solo el texto restante al host usando tu ruta de modelo activa y restaura los marcadores textualmente en el DOM, sin tocar nunca los registros de sesión ni los archivos del espacio de trabajo.

> Aviso de cambio de nombre del paquete: A partir de `0.3.0`, `dsh-translate` es el complemento de traducción de página completa. El antiguo complemento `0.2.x` de mapeo de parámetros de proveedores y reparación determinista de JSON se trasladó a [dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) (`1.0.0`). Las claves de configuración heredadas (`repair.*`, `rosettaDataPath`) se ignoran de forma segura.

## Inicio rápido

1. Instala el complemento en tu perfil web:

```sh
dsh plugin --profile web add dsh-translate
```

2. Recarga la interfaz web de DSH y asegúrate de que tu perfil tenga una ruta `llm` activa (envía un mensaje en cualquier sesión para establecer `request/header`, o configura `provider` / `model` explícitamente).
3. Haz clic en el botón flotante de traducción en la esquina inferior derecha para traducir la página; haz clic de nuevo para restaurar el texto original al instante.

## Capacidades principales

- **Enmascaramiento con marcadores para tokens técnicos**: Protege bloques `code`/`pre`, rutas, globs, comandos, URLs, correos electrónicos, variables de entorno, identificadores, versiones, hashes, números y términos del glosario; cualquier segmento en el que el modelo omita, altere o agregue un marcador vuelve automáticamente a su texto original.
- **Usa tu propia ruta de modelo**: Reutiliza la última ruta `request/header` (o anulaciones explícitas de `provider`/`model`) sin claves integradas ni proveedores externos, con valor predeterminado `reasoningEffort: "off"` para evitar pagar por tokens de cadena de pensamiento.
- **Solo visualización y caché local**: Conserva los originales en memoria para restaurar con un clic y almacena en caché los segmentos traducidos en `localStorage` del navegador (hasta 600 entradas) sin escribir en disco ni en los registros de sesión.
- **Soporte de DOM dinámico y superposiciones ocultas**: Espera 350 ms durante la salida en streaming antes de traducir, vuelve a aplicar las traducciones en caché tras re-renderizados de React mediante `MutationObserver` y pretraduce cuadros de diálogo ocultos.

## Cómo funciona

![dsh-translate architecture: browser masks protected spans in DOM, host batches prose to the configured model route, and browser verifies and restores placeholders into text nodes](docs/assets/dsh-translate-flow-v5-light.svg)

El cliente llama al servicio Typert `translatePage` del host (`status` y `translate`). El host agrupa el texto en lotes dentro de los límites de `maxSegments` y `maxChars`, devolviendo `translations[]`, `failed[]` y el estado de la ruta para que el navegador pueda verificar la integridad de los marcadores antes de actualizar los nodos de texto del DOM.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| Botón flotante Traducir / Original | Control inferior derecho web | Alternar traducción de página completa o restaurar texto original; muestra diagnósticos de ruta si no está disponible |
| `translatePage` (`status` / `translate`) | Servicio Typert | Informar disponibilidad de la ruta de modelo y ejecutar traducción por lotes en el host |

## Configuración

Las 8 claves de configuración están validadas por Schemastery. Consulta [docs/configuration.md](docs/configuration.md) para ver ejemplos completos y restricciones.

| Clave | Tipo | Predeterminado | Descripción |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Interruptor principal; cuando es `false`, el host no monta nada |
| `targetLang` | `string` | `""` | Código de idioma de destino; vacío sigue el idioma de la interfaz web o del navegador |
| `provider` / `model` | `string` | `""` | Ruta explícita opcional (configura ambos o deja ambos vacíos) |
| `maxSegments` | `number` | `40` | Máximo de segmentos de texto por llamada al modelo (1–200) |
| `maxChars` | `number` | `6000` | Máximo de caracteres por llamada al modelo (200–40000) |
| `timeoutMs` | `number` | `60000` | Tiempo de espera por solicitud en milisegundos (1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | Esfuerzo de razonamiento para lotes de traducción (`off` evita facturación de CoT) |
| `glossary` | `string[]` | `[]` | Nombres adicionales de productos o sistemas internos preservados textualmente |

## Límites de seguridad, permisos y limitaciones conocidas

- **Credenciales y almacenamiento**: Nunca lee ni almacena claves API y nunca escribe en registros de sesión, archivos del espacio de trabajo ni configuración de DSH; solo se envía texto enmascarado a tu proveedor configurado.
- **Contenido no textual**: No realiza OCR sobre imágenes, elementos Canvas ni vistas previas de PDF.
- **Comportamiento de la capa de renderizado**: Los re-renderizados de React pueden provocar ocasionalmente un breve parpadeo antes de que `MutationObserver` vuelva a aplicar las traducciones en caché (no se realizan llamadas adicionales al modelo).

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Cliente `web` · Protocolo `harness-profile` · Licencia `Apache-2.0`
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **15,457** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-translate); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- **Ruta rápida dedicada de traducción**: Fija un `provider` y `model` de baja latencia con `reasoningEffort: "off"` para separar el costo de traducción de página de tu modelo de razonamiento principal.
- **Protección de glosario personalizado**: Añade nombres de herramientas internas, nombres en clave o términos de dominio a `glossary` para que permanezcan intactos en todos los idiomas.

## Preguntas frecuentes

**P: ¿Por qué al hacer clic en el botón aparece `no model route`?**
Envía al menos un mensaje en cualquier sesión para rellenar `request/header`, o configura explícitamente tanto `provider` como `model`.

**P: ¿Esto reemplaza los idiomas de interfaz integrados de DSH?**
No. Traduce el contenido de la conversación y el texto de complementos de terceros junto con los 8 idiomas de interfaz integrados de DSH.

## Ecosistema e interoperabilidad

`dsh-translate` forma parte de la familia de complementos PerryLink DSH y funciona fluidamente con `dsh-composer-history` y `dsh-output-styles`. Consulta el catálogo completo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
