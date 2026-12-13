<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-page-control-2026-12-13.png" width="100%" alt="dsh-translate interfaz real: la página de plugins de la interfaz web de DeepSeek Harness muestra la traducción de página instalada y activada, y su control flotante inyectado (译) en la esquina inferior derecha">
</picture>

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): con el plugin instalado en un profile aislado, la página de plugins lo lista como instalado y activado y su control flotante inyectado (译) aparece en la esquina inferior derecha. La traducción de página completa necesita una ruta de modelo disponible; el profile de captura aislado no tiene ninguna, así que la captura registra la instalación y el control reales (no se disparó ninguna traducción) — véase <code>blockedSurfaces</code> en <code>capture.json</code>.</sub>

</div>

# dsh-translate

Versión actual `0.3.16`。

**Traduce toda la interfaz a tu idioma — con la ruta de modelo de tu propio DSH, y sin tocar código, rutas, comandos ni nombres de producto.**

Un traductor de extremo a extremo para DeepSeek Harness. La mitad del navegador recorre el texto de la página, enmascara cada fragmento que debe permanecer literal (bloques de código y código en línea, rutas de archivo, comandos de shell, URL, identificadores, versiones, hashes, números, nombres de producto) en marcadores, `⟦n⟧`, y envía la prosa restante a la mitad del host. El host traduce con **la ruta de modelo que tu sesión actual ya usa**, el navegador restaura los marcadores y escribe el resultado de vuelta en los mismos nodos de texto. Los originales permanecen en memoria; un clic en **Original** restaura la página.

Solo de visualización por diseño: el registro de la sesión, el espacio de trabajo y la configuración de DSH nunca se escriben. La transcripción conserva exactamente lo que dijo el modelo.

> **Desde la 0.3.0, `dsh-translate` es el traductor de página completa.** El antiguo plugin de "mapeo de parámetros de proveedor + reparación determinista de JSON" ahora es
> [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) (1.0.0). Si actualizaste desde
> 0.2.x y necesitas ese comportamiento, instala `dsh-param-repair` y elimina esta fila; las claves
> de configuración antiguas (`repair.*`, `rosettaDataPath`) son ignoradas por el nuevo plugin y no hacen fallar el perfil.

Última verificación: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[English](README-en.md) · [简体中文](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

## Qué se traduce

| Traducido | Se mantiene literal |
|---|---|
| Prosa del asistente, resúmenes de razonamiento, prosa de la salida de herramientas | Código delimitado y en línea (`code` / `pre`) |
| Encabezados de Markdown, listas, tablas, etiquetas de enlace | Rutas de archivo, globs, comandos y flags, URL, correos electrónicos |
| Botones, etiquetas, textos de configuración | Claves JSON, variables de entorno, identificadores `dsh-*` / `snake_case` / `camelCase` |
| Texto de otros plugins (incluidos los popovers ocultos) | Versiones, hashes, números simples y los marcadores `⟦n⟧` |
| — | Términos de producto: DeepSeek Harness, Cordis, npm, GitHub, Gitee, GitCode, Phocinae, PerryLink, … |

Un nodo de texto sin prosa restante (por ejemplo, una ruta o un fragmento de código) se omite. Si el modelo pierde, renumera o inventa un marcador, ese segmento conserva su texto original en lugar de escribir una cadena a medio enmascarar en la página.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-light.svg" width="100%" alt="estructura de dsh-translate: el navegador enmascara los fragmentos protegidos del DOM, el host traduce los segmentos por lotes a través de tu propia ruta de modelo y el navegador restaura los marcadores en los mismos nodos de texto; las salidas son las traducciones, los índices fallidos y el estado de la ruta">
</picture>

*Estructura: enmascarar → traducir → restaurar; `translatePage/translate` devuelve `translations[]`, `failed[]` y el provider y model realmente usados, mientras que `status` solo informa si hay una ruta resoluble. Las etiquetas del diagrama son los nombres reales de métodos, campos y configuración, así que la misma imagen sirve para los cinco idiomas.*

## Instalación

```sh
dsh plugin --profile <name> add dsh-translate
```

Recarga la GUI Web: aparece una píldora **Translate** en la esquina inferior derecha. Haz clic una vez para traducir la página (se convierte en **Original**); haz clic de nuevo para restaurar.

## Requisitos

La traducción usa **tu propio modelo**, sin clave incluida y sin proveedor incluido:

1. El perfil necesita un servicio `llm` y un proveedor que funcione (un chat normal ya lo demuestra);
2. La ruta toma por defecto el `request/header` más reciente registrado por una sesión activa, así que envía primero un mensaje — o fija `provider` / `model` en la configuración.

Sin una ruta, el control muestra el motivo (por ejemplo, `no model route: …`) y la página queda intacta.

## Configuración

Cada clave es un campo de Schemastery; un valor inválido hace fallar la carga del perfil de forma ruidosa.

| Clave | Valor predeterminado | Significado |
|---|---|---|
| `enabled` | `true` | Interruptor principal; `false` no monta nada |
| `targetLang` | `''` | Idioma de destino; vacío sigue la configuración regional de la GUI Web (el idioma del navegador cuando la interfaz está en inglés) |
| `provider` / `model` | `''` | Ruta explícita opcional; **ambos o ninguno**; vacío hereda la ruta de sesión más reciente |
| `maxSegments` | `40` | Segmentos por llamada al modelo (1–200) |
| `maxChars` | `6000` | Caracteres por llamada al modelo (200–40000) |
| `timeoutMs` | `60000` | Plazo por llamada (1000–600000) |
| `reasoningEffort` | `off` | Esfuerzo de razonamiento por llamada: `off`, `low`, `high`, `max`; `off` desactiva el razonamiento y el lote de traducción no paga la cadena de pensamiento |
| `glossary` | `[]` | Términos adicionales que se mantienen literales |

Ejemplo: forzar japonés y proteger nombres de producto internos:

```yaml
- id: dsh-translate
  name: dsh-translate
  config:
    enabled: true
    targetLang: ja
    glossary: [Acme Ledger, Internal Ticketing]
```

## Coste y privacidad

- **Bajo demanda, solo el texto de la página (los popovers ocultos se traducen antes de abrirse)**: nada se ejecuta en segundo plano hasta que se hace clic en el control; desactivarlo detiene el trabajo.
- **Caché**: el mismo segmento de origen (mismo idioma de destino) se traduce una vez y se almacena en caché en el `localStorage` del navegador (máximo 600 entradas); borrar los datos del sitio la vacía.
- **Qué sale de la máquina**: solo la prosa con los fragmentos protegidos enmascarados, enviada al proveedor que configuraste; las rutas, el código, los comandos y los identificadores con forma de clave no se envían como texto traducible.
- **Sin persistencia**: las traducciones viven en el DOM y en la caché del navegador; el registro de la sesión, el espacio de trabajo y la configuración de DSH quedan intactos.
- **Sin credenciales**: el plugin nunca lee ni almacena una clave de API; la autenticación sigue en la configuración del proveedor del host.

## Tabla de capacidades

| Lo que preguntas | Qué hace | Qué no hace |
|---|---|---|
| La página está en inglés y quiero verla en mi idioma. | Un clic en el botón «译» traduce la página entera: el navegador enmascara código, rutas, comandos, URL, identificadores, números de versión, hashes, dígitos y nombres de producto como marcadores `⟦n⟧`, el host traduce la prosa con la ruta de modelo de tu sesión actual y el navegador restaura los marcadores en los nodos de texto originales. | No toca nada fuera de la capa de renderizado: no escribe el registro de sesión, no cambia archivos del espacio de trabajo ni guarda traducciones en disco; no hace OCR de imágenes, Canvas ni vistas previas PDF; y no sustituye los 8 idiomas integrados de la GUI. |
| ¿Consume mi propia cuota de modelo? | Sí: solo la prosa enmascarada llega al `provider` / `model` que configures, y `maxSegments`, `maxChars`, `timeoutMs` y `reasoningEffort` acotan el coste; el mismo segmento de origen (mismo idioma destino) se traduce una sola vez y se cachea en `localStorage` del navegador (hasta 600 entradas). | El plugin no incluye clave ni proveedor, y nunca lee ni guarda credenciales; sin ruta utilizable el botón muestra el motivo (p. ej. `no model route: ...`) y la página no se modifica. |
| ¿Y si el modelo pierde, cambia o añade un marcador? | Ese segmento vuelve al texto original y se informa como fallido en lugar de escribir medio marcador en la página; el retroceso es por segmento, así que el resto del lote conserva su traducción. | No adivina la posición de un marcador ni lo elimina en silencio, y no promete un re-render sin parpadeo (React puede reescribir el original; es posible un parpadeo muy breve). |
| ¿Puedo recuperar el original? | Sí: pulsa «原文» y la página se restaura; el original permanece en memoria y las traducciones solo viven en el DOM actual y en la caché del navegador. | No cambia lo que el modelo dijo realmente: el registro de sesión conserva siempre el texto original. |

## Limitaciones conocidas

- La traducción ocurre en la capa de renderizado. Cuando React vuelve a renderizar un nodo, escribe el original de vuelta; el MutationObserver vuelve a aplicar la traducción en caché sin otra llamada al modelo. Es posible un breve parpadeo.
- El texto en streaming sigue cambiando, así que el plugin traduce tras un periodo de calma de 350 ms; las respuestas largas en streaming reciben su traducción un poco más tarde.
- No hay OCR para imágenes, Canvas ni vistas previas de PDF.
- Los elementos ocultos (popovers con `display:none`) también se recorren, así que un popover se abre ya traducido sin otra llamada al modelo.
- La propia GUI ya incluye ocho idiomas (en / zh / ja / es / fr / de / ru / pt); este plugin traduce el **contenido** y el texto en inglés de plugins de terceros, y no reemplaza el sistema de idiomas integrado.

## Desarrollo

```sh
pnpm install
pnpm test        # 36 cases: masking/restore, placeholder checks, batching, route resolution, jsdom DOM behaviour, descriptor parity
pnpm run lint
```

Estructura:

- `index.mjs` — entrada del host (Config + montaje del servicio)
- `lib/service.mjs` — el servicio Typert `translatePage` (status / translate)
- `lib/engine.mjs` — prompt, batching, análisis, verificación de marcadores (sin cordis, sin DOM; probado con tests unitarios)
- `lib/wire.mjs` — los descriptores de invocación compartidos por ambas caras
- `typert.host.mjs` — manifiesto Typert del host
- `client/index.js` — bundle de cliente escrito a mano: recorrido del DOM, enmascarado, caché, control flotante

![suite de pruebas de dsh-translate: una mockup ilustrativo (salida real renderizada) de pnpm test — 32 pruebas aprobadas, 0 fallos, en 4,6 s](https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-demo.gif)

*Animado: la mockup ilustrativo (salida real renderizada) de `pnpm test` en este checkout el 2026-11-21, reproducida con el reporter TAP de Node — 32 pruebas, 0 fallos, 4,6 s, sin red. El número de la sección Desarrollo es el que tenía la suite cuando se escribió esa línea; esta repetición es la salida actual.*

## Licencia

Apache-2.0. Un plugin de la comunidad; no está afiliado con DeepSeek.

## Compatibilidad

- DeepSeek Harness: `dsh-v0.3.0-rc.1` (verificado el 2026-12-13)
- Requisitos de Node y runtime: ver `package.json#engines`; contrato del host en `docs/compatibility.md`


## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
