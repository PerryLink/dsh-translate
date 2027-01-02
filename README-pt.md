# dsh-translate

> Traduza toda a interface Web para o seu idioma usando sua própria rota de modelo DSH — mantendo código, caminhos, comandos e nomes de produtos intactos.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-translate](https://github.com/PerryLink/dsh-translate).

![dsh-translate real screenshot: DSH Web UI Plugins page showing Full-page Translation enabled with the floating translate control in the bottom-right corner](docs/assets/dsh-translate-page-control-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): plugin habilitado em um perfil isolado com o controle flutuante de tradução visível no canto inferior direito.*

## Introdução

`dsh-translate` é um plugin de tradução de página inteira somente para exibição para a interface Web do DeepSeek Harness. No navegador, ele mascara blocos de código, código em linha, caminhos de arquivo, comandos de shell, URLs, identificadores, versões, hashes, números e nomes de produtos em marcadores `⟦n⟧`, envia apenas a prosa restante ao host usando sua rota de modelo ativa e restaura os marcadores literalmente no DOM — sem nunca tocar em logs de sessão ou arquivos do workspace.

> Aviso de renomeação do pacote: A partir da versão `0.3.0`, `dsh-translate` é o plugin de tradução de página inteira. O antigo plugin `0.2.x` de mapeamento de parâmetros de provedores e reparo determinístico de JSON foi movido para [dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) (`1.0.0`). Chaves de configuração legadas (`repair.*`, `rosettaDataPath`) são ignoradas com segurança.

## Início rápido

1. Instale o plugin no seu perfil Web:

```sh
dsh plugin --profile web add dsh-translate
```

2. Recarregue a interface Web do DSH e certifique-se de que seu perfil tenha uma rota `llm` funcional (envie uma mensagem em qualquer sessão para estabelecer `request/header`, ou defina `provider` / `model` explicitamente).
3. Clique no botão flutuante de tradução no canto inferior direito para traduzir a página; clique novamente para restaurar o texto original instantaneamente.

## Capacidades principais

- **Mascaramento de marcadores para tokens técnicos**: Protege blocos `code`/`pre`, caminhos, globs, comandos, URLs, e-mails, variáveis de ambiente, identificadores, versões, hashes, números e termos de glossário; qualquer segmento em que o modelo omita, altere ou adicione um marcador retorna automaticamente ao texto original.
- **Traga sua própria rota de modelo**: Reutiliza a rota `request/header` mais recente (ou substituições explícitas de `provider`/`model`) sem chaves embutidas nem provedores externos, usando `reasoningEffort: "off"` por padrão para evitar cobrança de tokens de cadeia de pensamento.
- **Somente exibição e cache local**: Mantém os originais em memória para restauração em um clique e armazena segmentos traduzidos em cache no `localStorage` do navegador (até 600 entradas) sem gravar em disco ou logs de sessão.
- **Suporte a DOM dinâmico e sobreposições ocultas**: Aguarda 350 ms durante a saída em streaming antes de traduzir, reaplica traduções em cache após re-renderizações do React via `MutationObserver` e pré-traduz diálogos ocultos.

## Como funciona

![dsh-translate architecture: browser masks protected spans in DOM, host batches prose to the configured model route, and browser verifies and restores placeholders into text nodes](docs/assets/dsh-translate-flow-v5-light.svg)

O cliente chama o serviço Typert `translatePage` do host (`status` e `translate`). O host agrupa a prosa dentro dos limites de `maxSegments` e `maxChars`, retornando `translations[]`, `failed[]` e o status da rota para que o navegador verifique a integridade dos marcadores antes de atualizar os nós de texto do DOM.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| Botão flutuante Traduzir / Original | Controle inferior direito Web | Alternar tradução de página inteira ou restaurar texto original; exibe diagnósticos de rota se indisponível |
| `translatePage` (`status` / `translate`) | Serviço Typert | Relatar prontidão da rota do modelo e executar tradução em lote no host |

## Configuração

Todas as 8 chaves de configuração são validadas por Schemastery. Consulte [docs/configuration.md](docs/configuration.md) para exemplos completos e restrições.

| Chave | Tipo | Padrão | Descrição |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Chave principal; quando `false`, o host não monta nada |
| `targetLang` | `string` | `""` | Código do idioma de destino; vazio segue o idioma da interface Web ou do navegador |
| `provider` / `model` | `string` | `""` | Rota explícita opcional (defina ambos ou deixe ambos vazios) |
| `maxSegments` | `number` | `40` | Máximo de segmentos de texto por chamada ao modelo (1–200) |
| `maxChars` | `number` | `6000` | Máximo de caracteres por chamada ao modelo (200–40000) |
| `timeoutMs` | `number` | `60000` | Tempo limite por requisição em milissegundos (1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | Esforço de raciocínio para lotes de tradução (`off` evita cobrança de CoT) |
| `glossary` | `string[]` | `[]` | Nomes adicionais de produtos ou sistemas internos preservados literalmente |

## Limites de segurança, permissões e limitações conhecidas

- **Credenciais e armazenamento**: Nunca lê nem armazena chaves de API e nunca grava em logs de sessão, arquivos do workspace ou configuração do DSH; apenas prosa mascarada é enviada ao provedor configurado.
- **Mídia não textual**: Não realiza OCR em imagens, elementos Canvas ou pré-visualizações de PDF.
- **Comportamento da camada de renderização**: Re-renderizações do React podem ocasionalmente causar um breve piscar antes que o `MutationObserver` reaplique as traduções em cache (nenhuma chamada adicional ao modelo é feita).

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Cliente `web` · Protocolo `harness-profile` · Licença `Apache-2.0`
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **15,457** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-translate); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- **Rota dedicada de tradução rápida**: Fixe um `provider` e `model` de baixa latência com `reasoningEffort: "off"` para separar o custo de tradução de página do seu modelo principal de raciocínio.
- **Proteção de glossário personalizado**: Adicione nomes de ferramentas internas, codinomes ou termos de domínio em `glossary` para mantê-los intactos entre idiomas.

## Perguntas frequentes

**P: Por que clicar no botão mostra `no model route`?**
Envie pelo menos uma mensagem em qualquer sessão para preencher `request/header`, ou configure explicitamente tanto `provider` quanto `model`.

**P: Isso substitui os idiomas de interface integrados do DSH?**
Não. Ele traduz conteúdo de conversas e textos de plugins de terceiros junto aos 8 idiomas de interface integrados do DSH.

## Ecossistema e interoperabilidade

`dsh-translate` faz parte da família de plugins PerryLink DSH e funciona perfeitamente com `dsh-composer-history` e `dsh-output-styles`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
