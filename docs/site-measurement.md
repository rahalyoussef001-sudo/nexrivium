# Mesure du site — version 2026-10-26

## État et propriété

GA4 : propriété 553024370, flux G-NY73X4NS13. GTM : GTM-TRDBBK2X, version 7 avec l’ancienne balise GA4 go2offer 13 en pause. Les objectifs Google Ads et leurs déclencheurs ne sont pas changés par ce chantier.

Ne pas réactiver la balise 13 : BaseLayout est l’unique émetteur GA4 du clic affilié sur les pages Astro. Le runtime public/analytics/site.js ne renvoie jamais ce clic sur ces pages. Il sert aussi les landing pages statiques, où il est l’unique émetteur GA4 et où aucun conteneur GTM/Ads n’est ajouté.

## Couverture

| Modèle | page_type | Mesures communes |
|---|---|---|
| Accueil | home | page_view existant enrichi, navigation, CTA visibles, clics affiliés/officiels |
| Guides/Hardware/Reviews/News | category | mêmes mesures ; catégorie du contenu |
| Articles de ces catégories | article | mêmes mesures + progression de lecture |
| Guides localisés d’installation | installation_guide | mêmes mesures + progression de lecture |
| Recherche | search | navigation et résultats agrégés, sans texte libre ajouté aux événements |
| Auteurs | author / author_index | page_view et navigation |
| À propos, politique éditoriale, pages légales | editorial | page_view, navigation, progression si contenu prose |
| Page 404 | not_found | page_view enrichi ; pas une page de contenu réussie |
| Landing pages statiques du domaine | landing | configuration GA4 directe unique, navigation, CTA visibles et clics GA4 |
| /play, API, fichiers, médias, redirections, administration | aucun nouveau page_view | ne pas les compter comme lecture éditoriale |

Les templates statiques exportés vers un domaine tiers ne sont pas instrumentés automatiquement : landing.js ne démarre que sur nexrivium.com. Les archives ZIP/RAR ne sont pas modifiées. Le Worker nexrivium-endfield-lp doit être publié séparément pour ses deux routes HTML.

## Contexte de page et dimensions GA4

Avant la configuration Google existante, BaseLayout met en file gtag('set', contexte). Aucun second page_view n’est créé. Les paramètres sont page_type, content_category, game_slug, content_language, measurement_version. La catégorie provient de la route ; le jeu provient de l’association D1 lorsqu’elle existe, sinon du slug connu. Une page générique a game_slug=none plutôt qu’un jeu publicitaire supposé.

Les définitions EVENT page_type, content_category, game_slug, content_language, measurement_version, device_os, link_type, search_surface et search_category ont été créées via l’API Admin ; placement existait déjà. Les identifiants de clic et les chemins de destination ne sont pas enregistrés comme dimensions personnalisées. Les définitions ne recalculent pas le passé. Les dimensions événementielles ne doivent pas être additionnées comme des cohortes de sessions mutuellement exclusives : une session peut visiter plusieurs modèles.

## Événements

| Événement GA4 | Définition |
|---|---|
| page_view | configuration Google déjà présente ; nouveau contexte, pas de second émetteur |
| go2offer | clic affilié unique après la protection de clic existante ; pas une installation ni commission |
| offer_cta_view | CTA affilié au moins 50 % visible pendant une seconde, onglet visible, centre non recouvert ; une fois par élément et chargement |
| official_game_click | clic vers un domaine officiel ou store connu ; pas une conversion affiliée |
| internal_link_click | lien interne (contenu, catégories, header/footer, recommandations, sommaire) ; chemin sans paramètres |
| site_search_open | ouverture de la recherche modale |
| site_search_results | résultat de recherche réussi ou affiché sur /search ; nombre, surface et catégorie, sans requête brute |
| article_read_progress | 50 % puis 90 % du conteneur de lecture atteint après au moins 10 secondes d’onglet visible ; pas une preuve de lecture effective |

Les événements d’interaction ont device_os=windows/mac/other. Les iPhone et iPad en mode desktop sont exclus de mac. Un user-agent absent n’est plus considéré comme Windows. Pour analyser les audiences, conserver aussi les dimensions natives GA4 operatingSystem et deviceCategory.

La recherche ignore les réponses HTTP en échec et les réponses asynchrones devenues obsolètes. Son page_location/page_title sont nettoyés avant configuration Google ; aucun texte de requête n’est ajouté aux nouveaux événements. Les destinations officielles ne transmettent que l’hôte, et les destinations internes uniquement le chemin.

## Windows, Mac, consentement et navigation

Le dataLayer émet `go2offer` pour les offres Windows-only (Windows uniquement), `go2offer_all` pour les offres `windows_mac` (Windows et Mac), et `offer_click_ineligible` pour les clics non éligibles (mobile, autre OS ou offre inconnue). GA4 reçoit l’événement direct `go2offer` uniquement pour ces clics desktop éligibles (`eligibleDesktop`). La balise native Ads reste limitée aux offres desktop éligibles selon ce contrat : aucune extension aux mobiles ni aux offres inconnues n’est effectuée.

La couche commune ne définit pas un nouveau consentement, n’écrit pas de cookies et ne réactive pas les pixels. Les événements Google passent par la configuration Consent Mode existante ; absence de choix UE/UK et refus conservent le statut denied et peuvent produire de la mesure limitée sans cookies. Une commande gtag n’est pas une preuve de réception ni d’attribution Ads. Bloqueurs, réseau et consentement limitent toujours les rapports.

Le clic de jeu et la redirection ne sont pas annulés à cause du refus. Le code existant retire les paramètres d’attribution après refus ; cette règle est testée. L’appel direct Meta et les fallbacks marketing du layout exigent maintenant granted, y compris si fbq est déjà chargé. Cela ne certifie pas l’ensemble des anciennes balises GTM ni des scripts marketing des landing pages : leur politique de consentement reste un contrôle distinct.

Les landing pages statiques n’ont pas le pays fourni par Astro : leur nouveau Google tag démarre en denied tant qu’un choix granted n’est pas enregistré. Les anciens scripts Meta/CAPI y sont conservés ; ce nouveau Google tag ne les charge pas. Un macro #go2offer# non résolu ne produit pas de clic affilié GA4 ni de vue de CTA.

## Vérification et exploitation

1. npm run test:measurement : classification de 15 routes, 36 combinaisons OS/région/choix, un émetteur GA4, redirection et attribution après refus, séparation marketing, interactions, impressions visibles et temps de lecture visible. Tests sans réseau.
2. node scripts/verify-measurement-pages.mjs http://127.0.0.1:4323 : rendu de 13 modèles Astro et 4 landing pages, scripts disponibles ; aucun pixel exécuté, aucun partenaire appelé.
3. Astro check, build, tests sécurité/CAPI/vidéo et dry-run Wrangler. Les erreurs TypeScript préexistantes de GameVideoPopup et NteSteamGuide ont été corrigées pour débloquer le contrôle.
4. Après publication, lire les pages sans cliquer artificiellement sur les offres, vérifier le contexte et les fichiers ; contrôler la collecte réelle dans GA4 sur le trafic naturel. Ne pas inventer de gclid ou créer une conversion Ads de diagnostic.
5. Les volumes go2offer avant GTM v7 peuvent être gonflés ; aucun diviseur arbitraire. Pour comparer l’UX, démarrer une nouvelle base après le déploiement du site. Segmenter direct/Singapour plutôt que le supprimer ou bloquer le pays sans preuve.

Ne déclarer aucun nouvel événement comme événement clé automatiquement. Le rapport hebdomadaire doit séparer navigation, clic affilié, redirection et commission approuvée. GA4 ne certifie pas à lui seul un revenu.

## Sources

- https://developers.google.com/analytics/devguides/collection/ga4/event-parameters
- https://developers.google.com/tag-platform/gtagjs/reference
- https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1beta/properties.customDimensions/create

Preuves de configuration : scratch/measurement-definitions-before-20261026.json et scratch/measurement-definitions-after-20261026.json. Rendu publié : scratch/measurement-pages-live-20261026.json. L’export GTM vérifié est conservé dans scratch/gtm-v7-private-backup-20261026.json, dossier ignoré par Git ; l’ancien export public est historique et ne doit pas servir à réimporter la configuration actuelle. Sa mise à jour publique a été refusée par le contrôle automatique et n’a pas été effectuée. État de publication et limites de réception : audits/site-measurement-delivery-2026-10-26.md.


### Campaign separation (2026-11-30)

All blog affiliate clicks keep AFBooster `source=nxrv` so every blog conversion stays attributed to the `nxrv` source. Channel separation (`mgid`, `google_ads`, `blog`) is carried in `sub4` (with attribution consent), D1 `click_logs.utm_source`, and GA4 `traffic_source` (plus `campaign_id` / `utm_campaign`). The internal correlation ID stays in `sub1`; a consented MGID click ID uses `visitor_id`. A new paid entry replaces old acquisition IDs in the same tab. Attribution consent still applies; denied/missing EU consent does not retain paid identifiers or emit `sub4`, and GA4 click events emit `traffic_source: 'unattributed'` instead of assigning those clicks to blog. Existing AFBooster history is not renamed.
