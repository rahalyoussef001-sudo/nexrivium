# Vérification Google / Cloudflare — 1 octobre 2026

## Corrections effectuées ensuite

- `BaseLayout.astro` charge désormais GA4 directement uniquement en l'absence de GTM. Vérification statique : 87 fichiers, zéro erreur/avertissement/hint ; compilation réussie. Déploiement Worker `ddae9c7e-11d2-4ed7-8b66-99d7f81672a8`. HTTP 200 en production, GTM présent, script direct `gtag/js?id=G-…` absent.
- Google Ads : l'unique conversion existante est l'import GA4 `Nexrivium (web) go2offer`, action `7752414460`. Elle a été passée de principale à secondaire et l'interface confirme « Clics sortants, Action secondaire ». Aucun label de conversion directe n'est associé à cet import.
- GTM : la balise directe `Google Ads Conversion - go2offer (Clics Offres)` a été mise en veille et enregistrée dans l'espace de travail. **Non publiée** : la revue automatique a refusé l'action de publication et exige une confirmation explicite au moment de publier. Une seule modification est en attente ; la version 3 reste active jusqu'à approbation.
- Google Cloud : le projet existant `nexrivium-analytics` a été trouvé. Sa liste de comptes de service est vide. Pour les rapports du site, il faut créer un compte de service dédié, lui accorder le rôle Lecteur sur GA4 `553024370`, générer une clé et la stocker dans le secret Worker `GA4_SERVICE_ACCOUNT_JSON`. Aucun de ces nouveaux accès n'a été créé.
- Les importations des installations rémunérées AFBooster ne sont pas encore intégrées. Les clics secondaires ne constituent pas une mesure de revenu validé.

Preuves locales : `ads-secondary-2026-10-01.png`, `gtm-pending-2026-10-01.png`.

Contrôles en lecture seule. Aucun réglage, accès, secret, campagne ou conteneur modifié. Aucune conversion simulée.

## Confirmé

- D1 production, `analytics_settings` : GTM `GTM-TRDBBK2X`, GA4 `G-NY73X4NS13`.
- Interface GA4 : propriété Nexrivium `553024370`, données récentes affichées. Accueil, période « Les 7 derniers jours » : 1 utilisateur actif, 25 événements, 0 événement clé. Ce faible volume ne permet pas d'évaluer l'acquisition.
- Association GA4 terminée avec le compte Ads R&JO CAPITAL LLC `803-636-3782`, créée le 7 septembre 2026, publicité personnalisée activée.
- Accès navigateur disponible aux interfaces GA4, GTM et Google Ads.
- GTM version 3 en ligne, publiée le 7 septembre 2026. Balises GA4, Ads, Conversion Linker et événements `go2offer` présentes. Espace de travail sans changement en attente.
- Script public `https://www.googletagmanager.com/gtm.js?id=GTM-TRDBBK2X` : identifiant GA4 et Ads présents ; la constante utilisée comme label de conversion Ads est `REPLACE_WITH_YOUR_CONVERSION_LABEL`. Le problème concerne bien la version diffusée, pas seulement le modèle local.
- Secrets Worker `nexrivium` : aucune entrée `GA4_SERVICE_ACCOUNT_JSON` ou `GA4_SERVICE_ACCOUNT_KEY`. Le lecteur de rapports du code local exige l'une de ces clés ; configuration serveur à compléter.

## Autre point à vérifier

La base configure GA4 directement et GTM simultanément ; `BaseLayout.astro` charge les deux. GTM contient aussi une balise de configuration GA4. Cela expose à un double envoi de pages vues ; un contrôle des requêtes dans Tag Assistant reste nécessaire avant de conclure à un doublon effectif.

GTM affiche deux problèmes de qualité du conteneur, non détaillés dans cette vérification. Google Ads affiche une alerte de bloqueur de publicité ; l'accès initial au compte est confirmé mais les paramètres de conversion principale/secondaire et le marquage automatique n'ont pas été vérifiés.

## À corriger ensuite

1. Obtenir le vrai label de l'action Google Ads et remplacer la constante dans GTM, après avoir vérifié l'action correspondante.
2. Garder le clic sortant comme indicateur secondaire et intégrer les conversions approuvées AFBooster pour l'optimisation réelle.
3. Choisir un seul chemin de configuration GA4 et vérifier les pages vues avec Tag Assistant.
4. Configurer le compte de service Analytics et son secret pour les rapports du site, si cette interface est souhaitée.
5. Configurer séparément l'accès API Ads pour les outils marketing. La liaison GA4–Ads et une session navigateur ne constituent pas cette connexion API.
