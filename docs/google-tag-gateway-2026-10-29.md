# Google tag gateway — configuration publiée

Autorisation du propriétaire : « ok on l'utilise ». La passerelle Cloudflare est activée pour nexrivium.com, chemin réservé `/nxmetrics`, conteneur `GTM-TRDBBK2X`, option `hideOriginalIp: true`, `setUpTag: false`.

Cloudflare configure cette fonction au niveau de la zone, pas d'une page. L'ajout automatique d'une nouvelle balise aux pages non balisées est désactivé. Aucun Worker LP n'a été déployé. Les quatre pages LP existantes ont été comparées avant/après : HTTP 200, même script `/analytics/landing.js`, aucun script `/nxmetrics` ajouté au HTML.

Sur le blog déjà balisé, Cloudflare fournit toutefois un bootstrap first-party et le marqueur `google_tags_first_party`. Le chargeur Astro reconnaît ce marqueur pour ne pas télécharger une deuxième fois le conteneur. Il conserve l'événement d'initialisation après le réglage du consentement. En absence de marqueur, il charge `/nxmetrics/gtm.js?id=GTM-TRDBBK2X`. Le repli GA4 sans GTM utilise aussi la passerelle. Les aperçus locaux restent exclus.

## Publication et preuve

- Worker principal : **ee0e86be-d196-4404-a9e6-b7db2d1e2f79**. Configuration GTM, objectifs Ads et données D1 non modifiés par ce lot.
- Suite du projet PASS, y compris chargeur exécuté avec/sans marqueur Cloudflare et sur localhost ; échecs observés avant chaque correction. Les 24 tests du contrat GTM restent PASS. Build Astro PASS sous Node 22.22.2.
- Navigateur de production : un seul événement de démarrage GTM ; chargeur et dépendances depuis le domaine ; `page_view` et `offer_cta_view` vers `/nxmetrics/ag/g/c`, HTTP **204**, destination `G-NY73X4NS13`, contexte article/guides/NTE/fr préservé.
- Consentement refusé : Google analytics_storage et ad_storage à denied, sept liens d'offre présents, Meta non chargé lors du contrôle. Aucun clic partenaire ou conversion commerciale simulée.
- Certaines requêtes Google Ads et auxiliaires continuent d'utiliser les domaines Google. La passerelle ne promet pas de transporter toutes les requêtes publicitaires sur le domaine. Aucune amélioration chiffrée de conversion ou de revenu n'est encore démontrée.

Preuves : `audits/nexrivium/affiliate-d1-2026-10-28/google-gateway-browser-proof-20261029.json`, fichiers privés `scratch/google-gateway-*`, journaux `scratch/gateway-final-*.log`. Artefact figé du seul blog : `scratch/nexrivium-gateway-final-20261029/`.

## Retour arrière

La configuration Cloudflare initiale était absente. Restaurer d'abord le Worker principal **1645f4e5-e5c6-45f2-876a-8d5d1b7378d2**, qui charge les scripts Google classiques, puis désactiver la passerelle. Ne pas désactiver son endpoint tant qu'une version du blog le requiert. Ne pas modifier le Worker du projet LP, qui reste sur **315263cb-a25b-471b-b9a3-b3b4b69972fc**.

Références : [Cloudflare, fonctionnement et portée par zone](https://developers.cloudflare.com/google-tag-gateway/), [Google, mise en place](https://developers.google.com/tag-platform/tag-manager/gateway/setup-guide).
