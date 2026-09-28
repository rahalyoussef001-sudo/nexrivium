# Suivi Search Console et GA4 — 28 septembre 2026
Lecture des interfaces authentifiées existantes. Ces observations précèdent les effets éventuels du déploiement et ne constituent pas un bilan après correction.

## Google Search Console
Propriété : https://nexrivium.com/ (préfixe URL ; la propriété domaine n’est pas accessible dans cette session).
Filtre performances : 3 mois ; plage avec données affichée du 5 août au 25 septembre 2026 ; type Web (texte).
- 24 clics ; 2 248 impressions ; CTR 1,1 % ; position moyenne 12,7.
- Vue d’ensemble : 57 pages indexées et 13 non indexées. Ce total Google n’est pas directement comparable aux 62 URL du sitemap actuel : périmètre et fraîcheur diffèrent.
- Fils d’Ariane : 18 valides, 0 invalides ; extraits d’avis : 0 valide, 0 invalide.
- Core Web Vitals : aucune donnée mobile ou ordinateur affichée. Ne pas interpréter cette absence comme une réussite ou un échec des seuils.

## Rapport IA effectivement présent
L’interface actuelle expose un rapport dédié aux fonctionnalités d’IA générative. Il affiche 25 impressions sur la même plage, pour 9 URL : Where Winds Meet FPS (10), RTX 5080/5090 settings (7), co-op PC games (2), puis une impression pour weapon calibration, Stardust, 8000Hz, UE5 shader fixes, Unreal Engine future et UE5 vs Unity.
Cette observation précise et actualise la documentation générale consultée lors de l’audit : exploiter ce rapport disponible dans ce compte plutôt que supposer que toute mesure IA est impossible à isoler. Il ne mesure pas les citations ChatGPT ou Perplexity et ne démontre aucun résultat des changements du jour.

## GA4
Propriété 553024370 ; acquisition de trafic ; 31 août–27 septembre 2026.
- 25 sessions, 19 sessions engagées, engagement 76 %, durée moyenne 3 min 14 s.
- 216 événements, 3 événements clés, revenu 0 $.
- Sessions : Direct 21 ; Organic Search 2 ; Paid Search 1 ; Referral 1 ; Unassigned 1.
Le faible volume et la part Direct (84 %) imposent de vérifier consentement, trafic interne et attribution avant d’inférer un succès commercial. Les périodes GSC et GA4 ne sont pas identiques ; ne pas comparer directement clics et sessions.

## Performance et suite
PageSpeed mobile a retourné HTTP 429 (quota public dépassé). Le contrôle responsive local à une largeur de 390 px n’a pas trouvé de débordement horizontal sur l’article 8000Hz ; ce contrôle visuel ne remplace pas une mesure CWV.
Les 20 questions de geo-question-panel.csv sont prêtes pour une première mesure multi-assistants, sans automatisation créée. Après stabilisation des données, comparer des périodes de même durée et suivre les URL corrigées séparément.

## Liens entrants
Le rapport GSC Links affiche 0 lien externe et 427 liens internes. Aucun site référent ni texte d’ancrage externe n’est disponible dans le rapport. Ces chiffres décrivent ce que Google expose, pas une cartographie exhaustive des liens du Web. Développer des ressources réellement originales ; aucune raison constatée de désavouer des liens.

## PageSpeed ordinateur — capture fournie par l’utilisateur
Rapport du 28 septembre 2026 à 14:50:02, URL https://nexrivium.com/, onglet Desktop. Source : C:/Users/HP/Downloads/PageSpeed_Insights_2026-09-28_14-50-57.png. Il s’agit d’un test de laboratoire capturé, pas d’une nouvelle exécution par l’agent ni d’une validation des changements publiés ensuite.

| Indicateur | Valeur affichée |
|---|---:|
| Performance | 89/100 |
| Accessibilité | 94/100 |
| Bonnes pratiques | 100/100 |
| SEO Lighthouse | 100/100 |
| Agentic Browsing | 3/3 |
| First Contentful Paint | 0,8 s |
| Largest Contentful Paint | 1,0 s |
| Total Blocking Time | 230 ms |
| Cumulative Layout Shift | 0 |
| Speed Index | 1,3 s |

Lecture : affichage initial rapide et absence de décalage mesuré pendant cette exécution. Le TBT est le point métrique le moins favorable ; il ne mesure pas l’INP des vrais visiteurs. Les scores SEO et Agentic Browsing portent sur les contrôles de cet outil, pas sur le classement Google ou la probabilité d’être cité par une IA.

Diagnostics visibles : cache des ressources, livraison des images, poids réseau total, JavaScript inutilisé, tâches longues, recalcul de mise en page et découverte de la ressource LCP. Les détails sont repliés : aucun fichier précis ni gain réalisé n’est établi par cette capture.
Accessibilité : liens différenciés par la couleur seule et ordre des titres signalés. Les autres rubriques (sous-titres vidéo et liens identiques) doivent être ouvertes pour distinguer échec, contrôle manuel ou non-applicabilité.

Suite : identifier les images et ressources concernées avant compression ou changement de cache ; examiner les scripts et tâches longues avant suppression ; corriger les liens dans les textes et l’ordre des titres sur les éléments effectivement signalés. Refaire un test Desktop comparable et un test Mobile. Le test mobile reste indisponible et les données de terrain GSC restent absentes.
