# dsh-translate

> Übersetze die gesamte Oberfläche in deine Sprache – mit deinem eigenen DSH-Modell, während Code, Pfade, Befehle und Produktnamen unverändert bleiben.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> Community-Plugin, unabhängig von DeepSeek. Einziges Upstream-Repository: `PerryLink/dsh-translate`.

![Echte Oberfläche von dsh-translate: Plugin in der DSH Web UI aktiviert, mit schwebendem Übersetzungs-Button unten rechts](docs/assets/dsh-translate-page-control-2026-12-13.png)

*Echter Screenshot (2026-12-13, DSH `dsh-v0.3.0-rc.1`): Nach der Aktivierung im isolierten Profil erscheint unten rechts der schwebende Übersetzungs-Button.*

### Erster Test nach der Installation

> Klicke unten rechts in der DSH Web UI auf den schwebenden Button, um die gesamte Seite zu übersetzen (Codeblöcke und Pfade bleiben geschützt), und klicke erneut, um sofort zum Original zurückzukehren.

## Überblick

`dsh-translate` ist ein reines Darstellungs-Plugin für Ganzseiten-Übersetzungen in der DeepSeek Harness Web GUI. Im Browser werden zunächst Codeblöcke, Inline-Code, Dateipfade, Shell-Befehle, URLs, Bezeichner, Versionsnummern, Hashes, Zahlen und Produktnamen als `⟦n⟧`-Platzhalter maskiert; anschließend übersetzt der Host die reine Prosa über deine konfigurierte Modellroute, und der Browser prüft und stellt die Platzhalter im DOM wieder her. Übersetzungen verbleiben nur in der Darstellungsschicht und im Browser-Cache – Sitzungsprotokolle und Workspace-Dateien bleiben unberührt.

> Hinweis zur Paketmigration: Ab `0.3.0` ist `dsh-translate` das Ganzseiten-Übersetzungs-Plugin; die frühere Parameter-Zuordnung und deterministische JSON-Reparatur aus `0.2.x` wurde nach `dsh-param-repair` (`1.0.0`) ausgelagert. Alte Konfigurationsschlüssel (`repair.*`, `rosettaDataPath`) werden sicher ignoriert.

## Schnellstart

1. Plugin im Web-Profil installieren:

```sh
dsh plugin --profile web add dsh-translate
```

2. DSH Web GUI neu laden und prüfen, ob eine funktionierende `llm`-Modellroute konfiguriert ist (oder eine beliebige Nachricht senden, um `request/header` zu erzeugen).
3. Unten rechts auf den schwebenden Button klicken, um die Seite zu übersetzen; ein weiterer Klick stellt den gesamten Originaltext wieder her.

> **Geltungsbereich & Kosten**: Gilt nur für die **DSH Web GUI** (nicht für `dsh tui`). Jede Übersetzung nutzt Token der aktiven Modellroute; lasse `reasoningEffort: "off"` gesetzt, um Latenz und Kosten gering zu halten.

## Kernfunktionen

- **Präzise Maskierung geschützter Abschnitte**: Schützt automatisch `code` / `pre`, Dateipfade, Globs, Befehle und Flags, URLs, E-Mails, Umgebungsvariablen, Bezeichner, Versionen, Hashes, Zahlen sowie Produktnamen aus dem integrierten oder eigenen Glossar. Ändert oder verliert das Modell einen Platzhalter, fällt das Segment automatisch auf das Original zurück.
- **Wiederverwendung der eigenen Modellroute**: Kein zusätzlicher API-Key erforderlich; nutzt standardmäßig die letzte `request/header`-Route oder eine explizite `provider` / `model`-Angabe mit `reasoningEffort: "off"`.
- **Nebenwirkungsfreie Darstellung & lokaler Cache**: Originaltexte bleiben für sofortiges Zurückschalten im Speicher; Übersetzungen werden im Browser-`localStorage` (bis zu 600 Einträge) zwischengespeichert, ohne Logs oder Dateien zu verändern.
- **Dynamische & verborgene Inhalte**: Wartet beim Streaming 350 ms Ruhezeit ab, ergänzt React-Re-Renders per `MutationObserver` direkt aus dem Cache und übersetzt verborgene Dialogtexte vorab.

## Funktionsweise

![Architekturdiagramm von dsh-translate: DOM-Maskierung im Browser, Batch-Übersetzung über die Host-Modellroute und geprüfte Platzhalter-Wiederherstellung](docs/assets/dsh-translate-flow-v5-light.svg)

Der Browser sendet `status`- und `translate`-Anfragen über den Typert-Dienst `translatePage` an den Host. Der Host teilt Batches nach `maxSegments` / `maxChars` auf, ruft die Modellroute auf und liefert `translations[]`, `failed[]` sowie den Routenstatus zurück; der Browser prüft die Platzhalter und schreibt erfolgreiche Segmente in die DOM-Textknoten zurück.

## Befehle, Tools und Oberfläche

| Einstieg | Typ | Funktion |
|---|---|---|
| Übersetzen / Original-Button | Schwebendes Web-Steuerelement (unten rechts) | Startet Ganzseiten-Übersetzung oder stellt das Original mit einem Klick wieder her; zeigt Ursache bei fehlender Route |
| `translatePage` (`status` / `translate`) | Typert-Dienst | Prüft den Modellrouten-Status auf dem Host und führt Batch-Übersetzungen aus |

## Konfiguration

Alle 8 Konfigurationsschlüssel werden per Schemastery validiert; vollständige Beschreibung und Beispiele siehe [docs/configuration.md](docs/configuration.md).

| Schlüssel | Typ | Standard | Beschreibung |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Hauptschalter; bei `false` wird der Host-Dienst nicht gemountet |
| `targetLang` | `string` | `""` | Zielsprache; leer folgt der Web-GUI- oder Browsersprache |
| `provider` / `model` | `string` | `""` | Optionale explizite Modellroute (beide setzen oder beide leer lassen) |
| `maxSegments` | `number` | `40` | Maximale Segmentanzahl pro Modellaufruf (1–200) |
| `maxChars` | `number` | `6000` | Maximale Zeichenanzahl pro Modellaufruf (200–40000) |
| `timeoutMs` | `number` | `60000` | Timeout pro Übersetzungsanfrage in Millisekunden (1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | Reasoning-Stufe für Übersetzungen, standardmäßig deaktiviert |
| `glossary` | `string[]` | `[]` | Zusätzliche Eigennamen oder interne Systemnamen, die unverändert bleiben |

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Daten- und Zugangsdatengrenze**: Liest und speichert keine API-Keys, schreibt keine Sitzungsprotokolle, Workspace-Dateien oder DSH-Konfiguration; ausgehend wird ausschließlich maskierte Prosa an den selbst konfigurierten Modellanbieter gesendet.
- **Nicht-Text-Inhalte**: Keine OCR für Text in Bildern, Canvas oder PDF-Vorschauen.
- **Darstellungsverhalten**: Bei React-Re-Renders kann kurzzeitig Originaltext aufblitzen, bis `MutationObserver` sofort aus dem lokalen Cache nachzieht – ohne zusätzliche Modellkosten.

## Kompatibilität

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Client `web` · Protokoll `harness-profile` · Lizenz `Apache-2.0`

## Erweiterungen und Fortgeschrittenes

- **Günstiges Schnellmodell festlegen**: Mit explizitem `provider` und `model` sowie `reasoningEffort: "off"` lässt sich der Übersetzungsverkehr vom Haupt-Reasoning-Modell trennen.
- **Eigenes Fachglossar**: Interne Systemnamen, Produktcodes oder Fachbegriffe über `glossary` vor Fehlübersetzungen schützen.

## FAQ

**F: Was tun, wenn der Button `no model route` meldet?**
Sende zuerst eine beliebige Nachricht in einer Sitzung, um `request/header` zu erzeugen, oder trage `provider` und `model` gemeinsam in der Plugin-Konfiguration ein.

**F: Ersetzt das Plugin die eingebaute Mehrsprachigkeit von DSH?**
Nein. Es übersetzt Gesprächsinhalte und Texte von Drittanbieter-Plugins dynamisch und ergänzt die integrierten DSH-UI-Locales.

## Ökosystem und Interoperabilität

`dsh-translate` gehört zur PerryLink-DSH-Plugin-Familie und lässt sich mit weiteren Web-Client-Plugins wie `dsh-composer-history` und `dsh-output-styles` kombinieren. Vollständiger Katalog unter [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
