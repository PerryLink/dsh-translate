# dsh-translate

> Traduisez toute l'interface dans votre langue avec votre propre modèle DSH — sans toucher au code, aux chemins, aux commandes ni aux noms de produits.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> Plugin communautaire, non affilié à DeepSeek. Dépôt amont unique : `PerryLink/dsh-translate`.

![Interface réelle de dsh-translate : plugin activé dans DSH Web UI avec le bouton flottant de traduction en bas à droite](docs/assets/dsh-translate-page-control-2026-12-13.png)

*Capture réelle (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : une fois activé dans un profil isolé, le bouton flottant de traduction apparaît en bas à droite.*

### Premier essai après installation

> Cliquez sur le bouton flottant en bas à droite de DSH Web UI pour traduire la page entière (blocs de code et chemins protégés automatiquement), puis cliquez à nouveau pour restaurer instantanément le texte d'origine.

## Présentation

`dsh-translate` est un plugin de traduction pleine page en couche d'affichage pour DeepSeek Harness Web GUI. Côté navigateur, il masque d'abord les blocs de code, le code en ligne, les chemins de fichiers, les commandes shell, les URL, les identifiants, les versions, les hachages, les nombres et les noms de produits sous forme de jetons `⟦n⟧`, traduit uniquement la prose via la route modèle configurée sur l'hôte, puis vérifie et restaure les jetons dans le DOM. Les traductions restent uniquement en mémoire d'affichage et dans le cache navigateur, sans jamais modifier les journaux de session ni les fichiers de l'espace de travail.

> Note de migration : depuis `0.3.0`, `dsh-translate` est le plugin de traduction pleine page ; l'ancien mappage de paramètres et la réparation JSON déterministe de `0.2.x` ont migré vers `dsh-param-repair` (`1.0.0`). Les anciennes clés (`repair.*`, `rosettaDataPath`) sont ignorées en toute sécurité.

## Démarrage rapide

1. Installez le plugin dans votre profil Web :

```sh
dsh plugin --profile web add dsh-translate
```

2. Rechargez DSH Web GUI et vérifiez qu'une route modèle `llm` active est configurée (ou envoyez un premier message de session pour générer `request/header`).
3. Cliquez sur le bouton flottant en bas à droite pour traduire la page ; cliquez à nouveau pour restaurer tout le texte d'origine.

> **Portée et coût** : fonctionne uniquement sur **DSH Web GUI** (non applicable à `dsh tui`). La traduction consomme des jetons sur votre route modèle active ; conservez `reasoningEffort: "off"` pour réduire la latence et le coût.

## Fonctionnalités clés

- **Masquage précis des segments protégés** : protège automatiquement `code` / `pre`, chemins de fichiers, globs, commandes et options, URL, e-mails, variables d'environnement, identifiants, versions, hachages, nombres et noms de produits du glossaire intégré ou personnalisé. Tout segment dont un jeton est altéré, supprimé ou ajouté revient automatiquement à l'original.
- **Réutilisation de votre propre route modèle** : aucune clé API supplémentaire requise ; réutilise par défaut la dernière route `request/header` ou permet de fixer `provider` / `model` avec `reasoningEffort: "off"`.
- **Couche d'affichage sans effet de bord et cache local** : conserve l'original en mémoire pour une restauration en un clic et met les traductions en cache dans `localStorage` (jusqu'à 600 entrées) sans écrire sur disque.
- **Contenu dynamique et masqué** : attend 350 ms de calme pendant le streaming, réapplique le cache sur les re-rendus React via `MutationObserver` et pré-traduit les textes des boîtes de dialogue masquées.

## Fonctionnement

![Schéma d'architecture dsh-translate : masquage DOM dans le navigateur, traduction par lots via la route modèle de l'hôte, puis vérification et restauration des jetons](docs/assets/dsh-translate-flow-v5-light.svg)

Le navigateur interroge l'hôte via le service Typert `translatePage` (`status` et `translate`). L'hôte découpe les lots selon `maxSegments` / `maxChars`, appelle la route modèle et renvoie `translations[]`, `failed[]` et l'état de la route ; le navigateur vérifie l'intégrité des jetons puis met à jour les nœuds texte du DOM.

## Commandes, outils et interface

| Entrée | Type | Rôle |
|---|---|---|
| Bouton Traduire / Original | Contrôle flottant Web (bas-droite) | Déclenche la traduction pleine page ou restaure l'original en un clic ; explique la cause en l'absence de route |
| `translatePage` (`status` / `translate`) | Service Typert | Consulte l'état de la route modèle côté hôte et exécute la traduction par lots |

## Configuration

Les 8 clés de configuration sont validées par Schemastery ; voir [docs/configuration.md](docs/configuration.md) pour les détails et exemples.

| Clé | Type | Défaut | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Interrupteur global ; si `false`, l'hôte ne monte pas le service |
| `targetLang` | `string` | `""` | Langue cible ; vide suit la langue de Web GUI ou du navigateur |
| `provider` / `model` | `string` | `""` | Route modèle explicite optionnelle (remplir les deux ou laisser les deux vides) |
| `maxSegments` | `number` | `40` | Nombre maximal de segments par appel modèle (1–200) |
| `maxChars` | `number` | `6000` | Nombre maximal de caractères par appel modèle (200–40000) |
| `timeoutMs` | `number` | `60000` | Délai d'expiration par requête de traduction en ms (1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | Niveau de raisonnement pour la traduction, désactivé par défaut |
| `glossary` | `string[]` | `[]` | Termes propres ou noms internes supplémentaires à conserver intacts |

## Limites de sécurité, autorisations et restrictions

- **Frontière des données et identifiants** : ne lit ni ne stocke aucune clé API, n'écrit ni journaux de session, ni fichiers d'espace de travail, ni configuration DSH ; seule la prose masquée est envoyée au fournisseur de modèle configuré par l'utilisateur.
- **Contenu non textuel** : pas d'OCR sur les images, Canvas ou aperçus PDF.
- **Rendu** : un bref retour visuel peut survenir lors d'un re-rendu React avant que `MutationObserver` ne réapplique immédiatement le cache local sans nouvel appel modèle.

## Compatibilité

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Client `web` · Protocole `harness-profile` · Licence `Apache-2.0`

## Extensions et usages avancés

- **Séparer le trafic avec un modèle rapide économique** : renseignez `provider` et `model` avec `reasoningEffort: "off"` pour dissocier la traduction de votre modèle principal de raisonnement.
- **Glossaire métier personnalisé** : ajoutez dans `glossary` vos noms de systèmes internes, codes produit ou termes techniques à ne jamais traduire.

## FAQ

**Q : Que faire si le bouton affiche `no model route` ?**
Envoyez d'abord un message dans n'importe quelle session pour créer `request/header`, ou configurez simultanément `provider` et `model`.

**Q : Cela remplace-t-il l'interface multilingue intégrée de DSH ?**
Non. Ce plugin traduit dynamiquement le contenu des conversations et des plugins tiers, en complément des locales UI intégrées de DSH.

## Écosystème et interopérabilité

`dsh-translate` fait partie de la famille de plugins DSH PerryLink et fonctionne avec d'autres plugins client Web tels que `dsh-composer-history` et `dsh-output-styles`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
