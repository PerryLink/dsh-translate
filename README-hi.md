<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-page-control-2026-12-13.png" width="100%" alt="dsh-translate वास्तविक इंटरफ़ेस: DSH Web UI का प्लगइन पेज दिखाता है कि पेज-अनुवाद प्लगइन इंस्टॉल और सक्षम है, और पेज के निचले दाएँ कोने में उसका इंजेक्ट किया गया फ़्लोटिंग कंट्रोल (译) है">
</picture>

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): प्लगइन को अलग profile में इंस्टॉल करने पर प्लगइन पेज उसे इंस्टॉल एवं सक्षम दिखाता है और उसका इंजेक्ट किया गया फ़्लोटिंग कंट्रोल (译) निचले दाएँ कोने में दिखता है। पूर्ण पेज-अनुवाद के लिए एक उपलब्ध मॉडल रूट चाहिए; अलग कैप्चर profile में कोई मॉडल नहीं है, इसलिए स्क्रीनशॉट वास्तविक इंस्टॉलेशन और कंट्रोल दर्ज करता है (कोई अनुवाद नहीं चला) — <code>capture.json</code> का <code>blockedSurfaces</code> देखें।</sub>

</div>

# dsh-translate

वर्तमान संस्करण `0.3.16`।

**पूरे इंटरफ़ेस का अनुवाद अपनी भाषा में करें — अपने ही DSH मॉडल रूट के साथ, और कोड, पथ, कमांड या उत्पाद नामों को छुए बिना।**

DeepSeek Harness के लिए एक एंड-टू-एंड अनुवादक। ब्राउज़र वाला आधा हिस्सा पृष्ठ के टेक्स्ट पर चलता है, हर उस स्पैन को मास्क करता है जो जस का तस रहना चाहिए (कोड ब्लॉक और इनलाइन कोड, फ़ाइल पथ, शेल कमांड, URL, पहचानकर्ता, संस्करण, हैश, संख्याएँ, उत्पाद नाम) और उन्हें, `⟦n⟧` प्लेसहोल्डर में बदल देता है, फिर शेष गद्य को होस्ट वाले हिस्से को भेजता है। होस्ट **उसी मॉडल रूट से अनुवाद करता है जो आपका वर्तमान सत्र पहले से उपयोग करता है**, ब्राउज़र प्लेसहोल्डर बहाल करता है और परिणाम को उन्हीं टेक्स्ट नोड्स में वापस लिखता है। मूल प्रति मेमोरी में रहती है; **Original** पर एक क्लिक पृष्ठ को बहाल कर देता है।

डिज़ाइन से केवल-प्रदर्शन: सत्र लॉग, कार्यस्थान और DSH कॉन्फ़िग कभी नहीं लिखे जाते। ट्रांसक्रिप्ट ठीक वही रखता है जो मॉडल ने कहा था।

> **0.3.0 से, `dsh-translate` पूर्ण-पृष्ठ अनुवादक है।** पहले वाला "विक्रेता पैरामीटर
> मैपिंग + नियतात्मक JSON रिपेयर" प्लगइन अब
> [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) (1.0.0) है। यदि आपने
> 0.2.x से अपग्रेड किया है और वह व्यवहार चाहिए, तो `dsh-param-repair` इंस्टॉल करें और इस पंक्ति को हटाएँ; पुरानी कॉन्फ़िग कुंजियाँ
> (`repair.*`, `rosettaDataPath`) नए प्लगइन द्वारा अनदेखी की जाती हैं और प्रोफ़ाइल को विफल नहीं करतीं।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[English](README-en.md) · [简体中文](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

## क्या अनुवादित होता है

| अनुवादित | जस का तस रखा गया |
|---|---|
| सहायक गद्य, तर्क सारांश, टूल आउटपुट गद्य | फ़ेंस्ड और इनलाइन कोड (`code` / `pre`) |
| Markdown शीर्षक, सूचियाँ, तालिकाएँ, लिंक लेबल | फ़ाइल पथ, globs, कमांड और फ़्लैग, URL, ईमेल |
| बटन, लेबल, सेटिंग्स पाठ | JSON कुंजियाँ, env vars, `dsh-*` / `snake_case` / `camelCase` पहचानकर्ता |
| अन्य प्लगइन्स का पाठ (छिपे पॉपओवर सहित) | संस्करण, हैश, सादे संख्याएँ, और `⟦n⟧` प्लेसहोल्डर |
| — | उत्पाद नाम: DeepSeek Harness, Cordis, npm, GitHub, Gitee, GitCode, Phocinae, PerryLink, … |

जिस टेक्स्ट नोड में कोई गद्य नहीं बचता (उदाहरण के लिए कोई पथ या कोड स्पैन), उसे छोड़ दिया जाता है। यदि मॉडल कोई प्लेसहोल्डर खो देता है, उसे फिर से क्रमांकित करता है या गढ़ लेता है, तो वह खंड अपना मूल टेक्स्ट रखता है, बजाय पृष्ठ में आधा-मास्क किया गया स्ट्रिंग लिखने के।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-light.svg" width="100%" alt="dsh-translate संरचना: ब्राउज़र DOM में संरक्षित spans को mask करता है, host आपके ही मॉडल रूट से batches में अनुवाद करता है, और ब्राउज़र placeholders को उन्हीं text nodes में बहाल करता है; आउटपुट हैं translations, failed indexes और route का status">
</picture>

*संरचना: mask → translate → restore; `translatePage/translate` `translations[]`, `failed[]` और वास्तव में इस्तेमाल किया गया provider व model लौटाता है, जबकि `status` केवल बताता है कि route हल हो सकता है या नहीं। चित्र के लेबल असली method, field और config नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम करता है।*

## इंस्टॉल

```sh
dsh plugin --profile <name> add dsh-translate
```

Web GUI को पुनः लोड करें: नीचे-दाएँ एक **Translate** पिल दिखाई देता है। पृष्ठ का अनुवाद करने के लिए एक बार क्लिक करें (यह **Original** हो जाता है); बहाल करने के लिए फिर क्लिक करें।

## आवश्यकताएँ

अनुवाद **आपके अपने मॉडल** का उपयोग करता है, कोई बंडल की गई कुंजी नहीं और कोई बंडल किया गया प्रदाता नहीं:

1. प्रोफ़ाइल को एक `llm` सेवा और काम करता हुआ प्रदाता चाहिए (एक सामान्य चैट पहले ही इसे सिद्ध कर देता है);
2. रूट डिफ़ॉल्ट रूप से किसी लाइव सत्र द्वारा दर्ज किए गए नवीनतम `request/header` का उपयोग करता है, इसलिए पहले एक संदेश भेजें — या कॉन्फ़िग में `provider` / `model` पिन करें।

रूट के बिना नियंत्रण कारण दिखाता है (उदाहरण के लिए `no model route: …`) और पृष्ठ को छोड़ दिया जाता है।

## कॉन्फ़िगरेशन

प्रत्येक कुंजी एक Schemastery फ़ील्ड है; अमान्य मान प्रोफ़ाइल लोड को ज़ोरदार ढंग से विफल कर देता है।

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | मुख्य स्विच; `false` कुछ भी माउंट नहीं करता |
| `targetLang` | `''` | लक्ष्य भाषा; रिक्त होने पर Web GUI लोकेल का अनुसरण करता है (जब UI अंग्रेज़ी में हो तो ब्राउज़र भाषा) |
| `provider` / `model` | `''` | वैकल्पिक स्पष्ट रूट; **दोनों या कोई नहीं**; रिक्त होने पर नवीनतम सत्र रूट विरासत में मिलता है |
| `maxSegments` | `40` | प्रति मॉडल कॉल खंड (1–200) |
| `maxChars` | `6000` | प्रति मॉडल कॉल अक्षर (200–40000) |
| `timeoutMs` | `60000` | प्रति-कॉल समय-सीमा (1000–600000) |
| `reasoningEffort` | `off` | प्रति कॉल सोच-प्रयास: `off`, `low`, `high`, `max`; `off` सोच बंद करता है ताकि अनुवाद बैच सोच-श्रृंखला का भुगतान न करे |
| `glossary` | `[]` | जस का तस रखने के लिए अतिरिक्त शब्द |

उदाहरण: जापानी बाध्य करें और आंतरिक उत्पाद नामों की रक्षा करें:

```yaml
- id: dsh-translate
  name: dsh-translate
  config:
    enabled: true
    targetLang: ja
    glossary: [Acme Ledger, Internal Ticketing]
```

## लागत और गोपनीयता

- **मांग पर, केवल पृष्ठ का टेक्स्ट (छिपे पॉपओवर खुलने से पहले अनुवादित हो जाते हैं)**: नियंत्रण पर क्लिक होने तक पृष्ठभूमि में कुछ नहीं चलता; इसे बंद करने पर काम रुक जाता है।
- **कैश**: वही स्रोत खंड (वही लक्ष्य भाषा) एक बार अनुवादित होता है और ब्राउज़र `localStorage` में कैश होता है (अधिकतम 600 प्रविष्टियाँ); साइट डेटा साफ़ करने पर यह साफ़ हो जाता है।
- **मशीन से क्या बाहर जाता है**: केवल वह गद्य जिसमें संरक्षित स्पैन मास्क किए गए हैं, आपके द्वारा कॉन्फ़िगर किए गए प्रदाता को भेजा जाता है; पथ, कोड, कमांड और कुंजी-जैसे पहचानकर्ता अनुवाद योग्य टेक्स्ट के रूप में नहीं भेजे जाते।
- **कोई स्थायीकरण नहीं**: अनुवाद DOM और ब्राउज़र कैश में रहते हैं; सत्र लॉग, कार्यस्थान और DSH कॉन्फ़िग अछूते रहते हैं।
- **कोई क्रेडेंशियल नहीं**: प्लगइन कभी API कुंजी नहीं पढ़ता या संग्रहीत नहीं करता; प्रमाणीकरण होस्ट प्रदाता कॉन्फ़िगरेशन के पास ही रहता है।

## क्षमता तालिका

| आप पूछते हैं | यह क्या करता है | यह क्या नहीं करता |
|---|---|---|
| पेज अंग्रेज़ी में है और मैं उसे अपनी भाषा में देखना चाहता हूँ। | «译» बटन पर एक क्लिक पूरे पेज का अनुवाद करता है: ब्राउज़र कोड, पथ, कमांड, URL, पहचानकर्ता, संस्करण संख्याएँ, हैश, अंक और उत्पाद-नाम को `⟦n⟧` प्लेसहोल्डर के रूप में ढक देता है, होस्ट आपके वर्तमान सत्र के मॉडल-रूट से गद्य का अनुवाद करता है, और ब्राउज़र प्लेसहोल्डर को मूल टेक्स्ट नोड्स में बहाल कर देता है। | रेंडरिंग परत के बाहर कुछ नहीं बदलता — सत्र लॉग नहीं लिखता, वर्कस्पेस फ़ाइलें नहीं बदलता, अनुवाद डिस्क पर नहीं लिखता; चित्रों, Canvas या PDF पूर्वावलोकन का OCR नहीं करता; और GUI की 8 अंतर्निहित भाषाओं का विकल्प नहीं है। |
| क्या यह मेरा अपना मॉडल कोटा खर्च करता है? | हाँ: केवल ढका हुआ गद्य आपके कॉन्फ़िगर किए `provider` / `model` तक जाता है, और `maxSegments`, `maxChars`, `timeoutMs` व `reasoningEffort` लागत सीमित करते हैं; एक ही मूल खंड (उसी लक्ष्य भाषा के लिए) एक बार अनूदित होता है और ब्राउज़र `localStorage` में कैश रहता है (अधिकतम 600 प्रविष्टियाँ)। | प्लगइन कोई key या provider शामिल नहीं करता और कभी क्रेडेंशियल नहीं पढ़ता या सहेजता; उपयोगी रूट न होने पर बटन केवल कारण दिखाता है (जैसे `no model route: ...`) और पेज नहीं बदलता। |
| अगर मॉडल प्लेसहोल्डर खो दे, बदल दे या नया जोड़ दे तो? | वह खंड मूल पाठ पर लौट जाता है और विफल बताया जाता है, पेज में आधा प्लेसहोल्डर लिखने के बजाय; फ़ॉलबैक प्रति खंड है, इसलिए उसी बैच के बाकी खंड अपना अनुवाद बनाए रखते हैं। | प्लेसहोल्डर की जगह का अनुमान नहीं लगाता और न ही उसे चुपचाप हटाता है, और बिना झिलमिलाहट वाले पुनः-रेंडर का वादा नहीं करता (React मूल पाठ फिर लिख सकता है; बहुत छोटी झिलमिलाहट संभव है)। |
| क्या मैं मूल पर वापस जा सकता हूँ? | हाँ: «原文» पर क्लिक करें और पेज बहाल हो जाता है; मूल पाठ स्मृति में रहता है और अनुवाद केवल वर्तमान DOM और ब्राउज़र कैश में रहते हैं। | यह नहीं बदलता कि मॉडल ने वास्तव में क्या कहा — सत्र रिकॉर्ड में हमेशा मूल पाठ रहता है। |

## ज्ञात सीमाएँ

- अनुवाद रेंडर परत पर होता है। जब React किसी नोड को पुनः रेंडर करता है तो वह मूल को वापस लिख देता है; MutationObserver बिना किसी अन्य मॉडल कॉल के कैश किए गए अनुवाद को फिर से लागू कर देता है। एक संक्षिप्त झिलमिलाहट संभव है।
- स्ट्रीमिंग टेक्स्ट बदलता रहता है, इसलिए प्लगइन 350 ms की शांत अवधि के बाद अनुवाद करता है; लंबे स्ट्रीमिंग उत्तरों का अनुवाद थोड़ा बाद में मिलता है।
- छवियों, Canvas या PDF पूर्वावलोकनों के लिए कोई OCR नहीं।
- छिपे हुए तत्व (`display:none` पॉपओवर) भी देखे जाते हैं, इसलिए पॉपओवर खुलने पर पहले से अनुवादित होता है और दूसरी मॉडल कॉल की ज़रूरत नहीं होती।
- GUI स्वयं पहले से आठ लोकेल देता है (en / zh / ja / es / fr / de / ru / pt); यह प्लगइन **सामग्री** और तृतीय-पक्ष प्लगइन्स के अंग्रेज़ी पाठ का अनुवाद करता है, और अंतर्निहित लोकेल सिस्टम को प्रतिस्थापित नहीं करता।

## विकास

```sh
pnpm install
pnpm test        # 36 cases: masking/restore, placeholder checks, batching, route resolution, jsdom DOM behaviour, descriptor parity
pnpm run lint
```

लेआउट:

- `index.mjs` — होस्ट प्रवेश (Config + सेवा माउंट)
- `lib/service.mjs` — `translatePage` Typert सेवा (status / translate)
- `lib/engine.mjs` — प्रॉम्प्ट, बैचिंग, पार्सिंग, प्लेसहोल्डर सत्यापन (कोई cordis नहीं, कोई DOM नहीं; यूनिट-परीक्षित)
- `lib/wire.mjs` — दोनों फलकों द्वारा साझा किए गए इनवोकेशन डिस्क्रिप्टर
- `typert.host.mjs` — होस्ट Typert मैनिफ़ेस्ट
- `client/index.js` — हस्तलिखित क्लाइंट बंडल: DOM वॉक, मास्किंग, कैश, फ़्लोटिंग नियंत्रण

![dsh-translate टेस्ट सूट: pnpm test का इलस्ट्रेटिव मॉकअप — 32 टेस्ट पास, 0 फेल, 4.6 सेकंड में](https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-demo.gif)

*एनिमेटेड: 2026-11-21 को इस चेकआउट में `pnpm test` का इलस्ट्रेटिव मॉकअप, Node के TAP reporter से रीप्ले — 32 टेस्ट, 0 फेल, 4.6 सेकंड, नेटवर्क नहीं। ऊपर Development अनुभाग में लिखी संख्या उस समय की सूट है; यह रीप्ले मौजूदा आउटपुट है।*

## लाइसेंस

Apache-2.0. एक सामुदायिक प्लगइन; DeepSeek से संबद्ध नहीं।

## संगतता

- DeepSeek Harness: `dsh-v0.3.0-rc.1` (2026-12-13 को सत्यापित)
- Node और रनटाइम आवश्यकताएँ: `package.json#engines` देखें; होस्ट अनुबंध `docs/compatibility.md` में


## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
