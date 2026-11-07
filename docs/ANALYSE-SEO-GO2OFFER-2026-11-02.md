# Analyse du naturel et des go2offer — 2 novembre 2026

## Périmètre et méthode

- Données lues directement dans GA4 Data API, propriété `553024370`, et Search Console, propriété `https://nexrivium.com/`.
- Période : 3 octobre au 1er novembre 2026 inclus. GA4 : fuseau `America/Los_Angeles`. Search Console : journées de son propre reporting ; ne pas rapprocher clic à clic ces agrégats.
- GA4 : `sessionDefaultChannelGroup = Organic Search` et `hostName = nexrivium.com`. Il s'agit du canal de la session, pas de la première acquisition de l'utilisateur ni d'une preuve causale.
- Search Console mesure Google ; GA4 Organic Search comprend aussi Bing, DuckDuckGo et Yahoo.
- Les articles publics ont été récupérés le 2 novembre : leur état actuel ne prouve pas leur contenu ou leur routage pendant toute la période historique.
- Clarity historique non utilisé pour estimer le volume, compte tenu du problème GTM signalé par le propriétaire. Date exacte de correction non établie.
- Aucun article, réglage de tracking ou compte publicitaire n'a été modifié.
- Réponses sources : `scratch/organic-audit-20261102.json`. HTML publics : `scratch/organic-live-20261102/`.

## Résultats naturels GA4

| Mesure | Valeur |
| --- | ---: |
| Sessions | 65 |
| Utilisateurs | 57 |
| Sessions engagées | 39 (60 %) |
| Pages vues | 78 |
| go2offer | 6 |
| Utilisateurs ayant déclenché go2offer | 5 |
| Sessions avec go2offer | 6 |

Le taux de sessions avec go2offer est de 6/65 = 9,2 %. C'est un taux de clic sortant mesuré, pas un taux d'installation ni une rentabilité.

Sources : Google 29 sessions, Bing 24, DuckDuckGo 7, Yahoo 3, et deux sources Yahoo supplémentaires à une session chacune. Ces deux dernières ont le medium `referral`, mais sont classées Organic Search par GA4 ; le filtre canal, et non un simple filtre de medium, définit le périmètre.

## Les six clics naturels, par destination réelle

| Page du clic | Offre `offer_slug` | Source | Pays | Appareil | Événements |
| --- | --- | --- | --- | --- | ---: |
| `/reviews/where-winds-meet` | `where-winds-meet` | Bing | Maroc | desktop | 2 |
| `/` | `war-thunder` | Google | Maroc | desktop | 1 |
| `/guides/once-human-base-building-guide` | `nte` | Google | Finlande | mobile | 1 |
| `/en/guides/mech-arena-desktop-installation` | `mech-arena` | Google | Nigeria | desktop | 1 |
| `/zh-tw/guides/endfield-pc-installation` | `arknights-endfield` | Yahoo | Taïwan | desktop | 1 |

- Les deux événements Where Winds Meet sont attribués à un utilisateur dans deux sessions, le 18 octobre. Les trois événements marocains ne sont pas automatiquement des tests ; leur caractère externe reste à confirmer.
- Le clic de l'accueil provient d'une session ayant commencé sur `/reviews/neverness-to-everness`. Il ne démontre pas une performance SEO de l'article War Thunder.
- Le clic sur le guide Once Human, le 4 octobre, est enregistré pour `nte`, sur mobile. Il ne faut pas le compter comme un clic affilié Once Human. C'est une anomalie de destination ou d'instrumentation historique à expliquer, pas la preuve d'un bug encore présent.
- Aucun événement naturel portant le slug `once-human` ou `raid-shadow-legends` n'est retourné sur cette période.
- Si l'on retire le Maroc à titre de scénario exploratoire, il reste trois événements : NTE, Mech Arena et Endfield. Ce retrait ne constitue pas un filtre de trafic interne validé.
- Les clics officiels et les clics affiliés ne sont pas équivalents : le HTML récupéré fournit des liens officiels pour Once Human, WWM et RAID dans le contexte de la requête. Le choix dépend notamment du GEO. Leur absence dans go2offer ne prouve pas une absence de clic vers le jeu.
- Impossible d'attribuer une commission AFBooster à ces six événements avec ces seuls agrégats GA4.

## Articles et opportunités

### 1. Once Human : priorité de croissance SEO

18 sessions naturelles commencent sur les trois guides Stardust (9), calibration (6), construction (3). Ce sont des sessions par page d'entrée ; les utilisateurs ne doivent pas être additionnés comme uniques au niveau du jeu.

| Page Google Search Console | Impressions | Clics | CTR | Position moyenne |
| --- | ---: | ---: | ---: | ---: |
| Calibration | 996 | 2 | 0,20 % | 8,50 |
| Stardust | 621 | 5 | 0,81 % | 8,46 |
| Construction | 256 | 5 | 1,95 % | 9,30 |
| Guide complet | 46 | 2 | 4,35 % | 8,52 |

Les positions moyennes ne constituent pas un rang fixe. Les lignes avec fragments d'URL ne sont pas ajoutées à ces chiffres, pour éviter une interprétation trompeuse de la visibilité.

Actions recommandées :

1. Calibration : vérifier les règles actuelles et les coûts avant réécriture. Le contenu sert des affirmations détaillées sur les blueprints, matériaux et rendements sans références précises à proximité. Le titre couvre plusieurs intentions ; centrer la réponse sur la calibration, puis relier le guide Stardust.
2. Stardust : la requête visible `once human stardust source farm 2026` reçoit 35 impressions et 2 clics, position moyenne 5,51. Fournir des routes réellement reproductibles, prérequis, captures/carte et limites de scénario. Le texte actuel promet des routes mais reste surtout descriptif.
3. Vérifier particulièrement les affirmations sur une boisson donnant +20 % de drops, les procédés de raffinage et les quantités. Leur présence dans l'article est confirmée ; leur exactitude dans le jeu n'a pas été validée par cette analyse.
4. Clarifier l'intérêt pour les joueurs déjà installés : ces guides répondent à des problèmes de progression. Un CTA de téléchargement n'est pas nécessairement leur prochaine action utile.
5. Vérifier la crédibilité éditoriale des commentaires affichés dans Stardust : plusieurs messages portent sur des réactions élémentaires ou des synergies d'équipe sans lien clair avec le sujet. Leur authenticité n'est pas établie ici.

### 2. Where Winds Meet : visibilité et intention d'installation

12 sessions naturelles commencent sur la review (5), le guide FPS (5) et le guide d'installation anglais (2).

| Page Google Search Console | Impressions | Clics | CTR | Position moyenne |
| --- | ---: | ---: | ---: | ---: |
| Review / installation | 506 | 2 | 0,40 % | 12,90 |
| Installation anglais | 189 | 1 | 0,53 % | 8,27 |
| FPS | 176 | 3 | 1,70 % | 7,63 |

`where winds meet launcher` fait apparaître les deux pages d'installation : review 104 impressions, 0 clic, position 8,85 ; guide anglais 12 impressions, 1 clic, position 7,58. Cela signale un chevauchement à examiner, pas une cannibalisation prouvée.

Actions : différencier les deux intentions, attribuer une page principale au téléchargement/launcher, l'autre à un véritable aperçu du jeu ou à un besoin distinct. Ne pas fusionner ni rediriger sans examiner les liens et requêtes complémentaires. Ajouter un dépannage concret et vérifier les chemins d'exécutable et le choix Steam/launcher avec les sources officielles. Pour FPS : préciser matériel, version, résolution et méthode derrière les affirmations de performance. Ne pas présenter des pourcentages génériques comme des mesures établies.

### 3. RAID : visibilité sans trafic

La review obtient 309 impressions Google, 0 clic et une position moyenne de 25,96. Aucune page RAID ne figure dans les pages vues Organic Search GA4 retournées, ni dans les go2offer.

Requêtes visibles : `raid shadow legends platforms` 108 impressions, position 29,39 ; `raid shadow legends pc` 77 impressions, position 31,39. La page actuelle est un aperçu court avec une checklist d'installation générale.

Actions : développer une procédure PC/Plarium Play concrète, la récupération de progression, les différences entre plateformes et des problèmes d'installation sourcés. Il faut d'abord progresser en pertinence et visibilité ; les données ne justifient pas d'attribuer le manque de clics à un problème de CTA.

### 4. War Thunder : diagnostic technique prioritaire

La page `/reviews/war-thunder` répond HTTP 200 mais sert actuellement `<meta name="robots" content="noindex, follow">`. Elle n'apparaît pas dans les pages Search Console récupérées ni dans les pages vues Organic Search GA4. Cela n'établit pas depuis quand noindex est présent, ni l'état exact du dernier crawl Google.

Le contenu actuel est un aperçu court des modes, véhicules, prérequis et achats. Il contient aussi une remarque sur l'éligibilité paid search de l'offre, qui n'aide pas le lecteur à choisir ou installer le jeu.

Actions : retrouver le motif du noindex et vérifier la qualité avant toute ouverture à l'indexation. Ensuite choisir une intention précise, développer le contenu et les liens internes pertinents. Le go2offer naturel vers War Thunder observé depuis l'accueil ne doit pas être attribué au référencement de cet article.

## Ordre proposé

1. Diagnostiquer le noindex War Thunder et la cohérence de mesure/destination des offres, sans modifier automatiquement les règles.
2. Améliorer Once Human calibration et Stardust : plus grande visibilité existante et CTR faibles à examiner.
3. Différencier les pages d'installation Where Winds Meet et renforcer le guide FPS avec des éléments vérifiables.
4. Développer RAID autour des besoins PC réellement observés.

Suivi : impressions/clics Google par URL et requête, sessions naturelles par page d'entrée, utilisateurs/sessions avec clic affilié par `offer_slug`, clics officiels séparés, puis conversions AFBooster attribuables si une jointure fiable est disponible. Ne pas additionner les sessions ventilées par page comme des sessions uniques globales, ni confondre les événements de clic avec des ventes.
