<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-page-control-2026-12-13.png" width="100%" alt="dsh-translate interface real: a página de plugins da interface web do DeepSeek Harness mostra a tradução de página instalada e ativada, e seu controle flutuante injetado (译) no canto inferior direito">
</picture>

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): com o plugin instalado num profile isolado, a página de plugins o lista como instalado e ativado e seu controle flutuante injetado (译) aparece no canto inferior direito. A tradução de página completa precisa de uma rota de modelo disponível; o profile de captura isolado não tem nenhuma, então a captura registra a instalação e o controle reais (nenhuma tradução foi disparada) — veja <code>blockedSurfaces</code> em <code>capture.json</code>.</sub>

</div>

# dsh-translate

Versão atual `0.3.20`。

**Traduza a interface inteira para o seu idioma — com a sua própria rota de modelo DSH, e sem tocar em código, caminhos, comandos ou nomes de produtos.**

Um tradutor ponta a ponta para o DeepSeek Harness. A metade do navegador percorre a página visível, mascara todo trecho que deve permanecer literal (blocos de código e código inline, caminhos de arquivo, comandos de shell, URLs, identificadores, versões, hashes, números, nomes de produtos) em placeholders, `⟦n⟧`, e envia a prosa restante para a metade do host. O host traduz com **a rota de modelo que a sua sessão atual já usa**, o navegador restaura os placeholders e grava o resultado de volta nos mesmos nós de texto. Os originais permanecem na memória; um clique em **Original** restaura a página.

Apenas exibição por design: o log da sessão, o espaço de trabalho e a configuração do DSH nunca são gravados. O transcript mantém exatamente o que o modelo disse.

> **Desde a 0.3.0, o `dsh-translate` é o tradutor de página inteira.** O antigo plugin de "mapeamento
> de parâmetros de fornecedor + reparo determinístico de JSON" agora é
> [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) (1.0.0). Se você atualizou a partir da
> 0.2.x e precisa desse comportamento, instale o `dsh-param-repair` e remova esta linha; as chaves de configuração
> antigas (`repair.*`, `rosettaDataPath`) são ignoradas pelo novo plugin e não fazem o perfil falhar.

Última verificação: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README-en.md) · [简体中文](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

## O que é traduzido

| Traduzido | Mantido literal |
|---|---|
| Prosa do assistente, resumos de raciocínio, prosa da saída de ferramentas | Código em bloco e inline (`code` / `pre`) |
| Cabeçalhos Markdown, listas, tabelas, rótulos de links | Caminhos de arquivo, globs, comandos e flags, URLs, e-mails |
| Botões, rótulos, textos de configuração | Chaves JSON, variáveis de ambiente, identificadores `dsh-*` / `snake_case` / `camelCase` |
| Textos visíveis de outros plugins | Versões, hashes, números simples e os placeholders `⟦n⟧` |
| — | Termos de produto: DeepSeek Harness, Cordis, npm, GitHub, Gitee, GitCode, Phocinae, PerryLink, … |

Um nó de texto sem prosa restante (por exemplo, um caminho ou um trecho de código) é ignorado. Se o modelo perder, renumerar ou inventar um placeholder, esse segmento mantém o texto original em vez de gravar na página uma string parcialmente mascarada.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-light.svg" width="100%" alt="estrutura do dsh-translate: o navegador mascara os trechos protegidos do DOM, o host traduz os segmentos em lotes pela sua própria rota de modelo e o navegador restaura os placeholders nos mesmos nós de texto; as saídas são as traduções, os índices com falha e o status da rota">
</picture>

*Estrutura: mascarar → traduzir → restaurar; `translatePage/translate` retorna `translations[]`, `failed[]` e o provider e model realmente usados, enquanto `status` só informa se há uma rota resolvível. Os rótulos do diagrama são os nomes reais de métodos, campos e configuração, então a mesma imagem serve aos cinco idiomas.*

## Instalação

```sh
dsh plugin --profile <name> add dsh-translate
```

Recarregue a Web GUI: uma pílula **Translate** aparece no canto inferior direito. Clique uma vez para traduzir a página (ela passa a ser **Original**); clique de novo para restaurar.

## Requisitos

A tradução usa **o seu próprio modelo**, sem chave embutida e sem provedor embutido:

1. O perfil precisa de um serviço `llm` e de um provedor funcionando (um chat normal já comprova isso);
2. A rota usa por padrão o `request/header` mais recente registrado por uma sessão ativa, então envie uma mensagem primeiro — ou fixe `provider` / `model` na configuração.

Sem uma rota, o controle mostra o motivo (por exemplo, `no model route: …`) e a página fica intacta.

## Configuração

Cada chave é um campo Schemastery; um valor inválido faz o carregamento do perfil falhar de forma explícita.

| Chave | Padrão | Significado |
|---|---|---|
| `enabled` | `true` | Interruptor principal; `false` não monta nada |
| `targetLang` | `''` | Idioma de destino; vazio segue o locale da Web GUI (idioma do navegador quando a UI está em inglês) |
| `provider` / `model` | `''` | Rota explícita opcional; **ambos ou nenhum**; vazio herda a rota da sessão mais recente |
| `maxSegments` | `40` | Segmentos por chamada ao modelo (1–200) |
| `maxChars` | `6000` | Caracteres por chamada ao modelo (200–40000) |
| `timeoutMs` | `60000` | Prazo por chamada (1000–600000) |
| `reasoningEffort` | `off` | Esforço de raciocínio por chamada: `off`, `low`, `high`, `max`; `off` desativa o raciocínio e o lote de tradução não paga a cadeia de pensamento |
| `glossary` | `[]` | Termos extras a manter literais |

Exemplo: forçar japonês e proteger nomes internos de produtos:

```yaml
- id: dsh-translate
  name: dsh-translate
  config:
    enabled: true
    targetLang: ja
    glossary: [Acme Ledger, Internal Ticketing]
```

## Custo e privacidade

- **Sob demanda, apenas o texto da página (popovers ocultos são traduzidos antes de abrir)**: nada roda em segundo plano até o controle ser clicado; desligá-lo interrompe o trabalho.
- **Cache**: o mesmo segmento de origem (mesmo idioma de destino) é traduzido uma vez e armazenado em cache no `localStorage` do navegador (no máximo 600 entradas); limpar os dados do site o apaga.
- **O que sai da máquina**: apenas prosa com os trechos protegidos mascarados, enviada ao provedor que você configurou; caminhos, código, comandos e identificadores com formato de chave não são enviados como texto traduzível.
- **Sem persistência**: as traduções vivem no DOM e no cache do navegador; o log da sessão, o espaço de trabalho e a configuração do DSH permanecem intactos.
- **Sem credenciais**: o plugin nunca lê nem armazena uma chave de API; a autenticação continua com a configuração do provedor do host.

## Tabela de capacidades

| O que você pergunta | O que ele faz | O que ele não faz |
|---|---|---|
| A página está em inglês e quero lê-la no meu idioma. | Um clique no botão «译» traduz a página inteira: o navegador mascara código, caminhos, comandos, URL, identificadores, números de versão, hashes, dígitos e nomes de produto como marcadores `⟦n⟧`, o host traduz a prosa com a rota de modelo da sua sessão atual e o navegador restaura os marcadores nos nós de texto originais. | Não toca em nada fora da camada de renderização — não grava o log da sessão, não altera arquivos do workspace nem grava traduções em disco; não faz OCR de imagens, Canvas ou prévias de PDF; e não substitui os 8 idiomas embutidos da GUI. |
| Isso gasta a minha própria cota de modelo? | Sim: só a prosa mascarada chega ao `provider` / `model` que você configurar, e `maxSegments`, `maxChars`, `timeoutMs` e `reasoningEffort` limitam o custo; o mesmo segmento de origem (mesmo idioma de destino) é traduzido uma vez e fica em cache no `localStorage` do navegador (até 600 entradas). | O plugin não inclui chave nem provider e nunca lê ou guarda credenciais; sem rota utilizável o botão só mostra o motivo (ex.: `no model route: ...`) e a página não é alterada. |
| E se o modelo perder, mudar ou acrescentar um marcador? | Esse segmento volta ao texto original e é informado como falho, em vez de escrever meio marcador na página; o retrocesso é por segmento, então o resto do lote mantém a tradução. | Não adivinha a posição de um marcador nem o remove em silêncio, e não promete re-renderização sem piscar (o React pode reescrever o original; um piscar muito curto é possível). |
| Consigo voltar ao original? | Sim: clique em «原文» e a página é restaurada; o original fica na memória e as traduções vivem apenas no DOM atual e no cache do navegador. | Não muda o que o modelo realmente disse — o registro da sessão guarda sempre o texto original. |

## Limitações conhecidas

- A tradução acontece na camada de renderização. Quando o React re-renderiza um nó, ele grava o original de volta; o MutationObserver reaplica a tradução em cache sem outra chamada ao modelo. Uma breve oscilação visual é possível.
- O texto em streaming continua mudando, então o plugin traduz após 350 ms de silêncio; respostas longas em streaming recebem a tradução um pouco mais tarde.
- Sem OCR para imagens, Canvas ou visualizações de PDF.
- Elementos ocultos (popovers com `display:none`) também são percorridos, então um popover abre já traduzido sem outra chamada ao modelo.
- A própria GUI já traz oito locales (en / zh / ja / es / fr / de / ru / pt); este plugin traduz o **conteúdo** e os textos em inglês de plugins de terceiros, e não substitui o sistema de locales embutido.

## Desenvolvimento

```sh
pnpm install
pnpm test        # 36 cases: masking/restore, placeholder checks, batching, route resolution, jsdom DOM behaviour, descriptor parity
pnpm run lint
```

Estrutura:

- `index.mjs` — entrada do host (Config + montagem do serviço)
- `lib/service.mjs` — o serviço Typert `translatePage` (status / translate)
- `lib/engine.mjs` — prompt, agrupamento em lotes, parsing, verificação de placeholders (sem cordis, sem DOM; testado em unidade)
- `lib/wire.mjs` — os descritores de invocação compartilhados pelas duas faces
- `typert.host.mjs` — manifesto Typert do host
- `client/index.js` — bundle de cliente escrito à mão: percurso do DOM, mascaramento, cache, controle flutuante

![suíte de testes do dsh-translate: uma mockup ilustrativo (saída real renderizada) de pnpm test — 32 testes aprovados, 0 falhas, em 4,6 s](https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-demo.gif)

*Animado: a mockup ilustrativo (saída real renderizada) de `pnpm test` neste checkout em 2026-11-21, reproduzida com o reporter TAP do Node — 32 testes, 0 falhas, 4,6 s, sem rede. O número na seção Desenvolvimento é o que a suíte tinha quando aquela linha foi escrita; esta reprodução é a saída atual.*

## Licença

Apache-2.0. Um plugin da comunidade; sem afiliação com a DeepSeek.

## Compatibilidade

- DeepSeek Harness: `dsh-v0.3.0-rc.4` (verificado em 2026-12-18)
- Requisitos de Node e runtime: ver `package.json#engines`; contrato do host em `docs/compatibility.md`


## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
