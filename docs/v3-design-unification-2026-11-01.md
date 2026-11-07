# Unification du design V3 — 1 novembre 2026

Publié sur le Worker principal `nexrivium` : `a66f4d68-6ad0-408d-b6b3-b4d45be9da9a`. Cette version finalise l’ordre des emplacements après la première publication `4db754b2-bf44-4d4f-994e-87ae938a18f4`.
Version précédente pour retour arrière : `27d1a3c2-80f7-47c3-abe0-2d970d4ba646`.

## Correction

Les 59 articles éditoriaux et les 15 guides de campagne passent par `ArticleShell.astro`. Les anciens gabarits de présentation stockés dans les corps D1 ne contrôlent plus la page : leur contenu sémantique, leurs liens commerciaux, les médias et les ancres sont conservés ; classes de mise en page, styles inline, anciens encarts publicitaires et titre dupliqué sont écartés au rendu.

Le gabarit commun présente le titre à 40 px sur bureau/30 px sur mobile, les métadonnées, le hero, le résumé extrait des valeurs éditoriales existantes, le sommaire visible et la colonne de lecture rétractable. La première vidéo stockée est déplacée dans le hero plutôt que dupliquée ; les vidéos existantes des quatre jeux principaux restent utilisables. Les scores des articles notés restent visibles dans le résumé.

Articles de jeux : B1/B2 horizontales 728 × 146, B3 verticale 160 × 600 ; publicité latérale sticky à 96 px. B1 suit le résumé et précède le sommaire. B2 suit la deuxième section complète (omise si l’article en comporte moins de deux) ; les fragments HTML restent équilibrés, sans perte de texte. Sur mobile, l’unique B3 est dans le flux après le bloc auteur. Bannière flottante après 20 % du défilement et popup après 3 secondes lorsque l’offre est disponible. Pas de publicités automatiques sur accueil/matériel/actualité. Les destinations et les règles GEO/OS/consentement continuent d’utiliser les composants et le serveur existants.

Accueil : format horizontal plafonné à 728 × 146, colonne 160 × 600, liens RSS supprimés de l’interface et newsletter compacte rétablie. Aucun service d’inscription n’existe actuellement : le formulaire est explicitement désactivé, avec « Bientôt disponible ». Aucune adresse n’est collectée et aucun succès fictif n’est affiché. Le flux RSS reste accessible à son URL.

## Paquet et périmètre

Paquet figé final : `scratch/design-fix-release-20261101-r2`. Scripts serveur issus du build corrigé ; fichiers publics repris du dernier paquet publié. Cloudflare a confirmé qu’aucun fichier statique n’avait besoin d’être téléversé. Les 17 fichiers LP inclus dans ces anciens assets ont des SHA-256 identiques. Worker LP séparé non déployé. Secrets et brouillon admin-v3 exclus du paquet.

Aucune modification D1, Ads ou GTM. Vérification post-publication : SHA-256 des champs éditoriaux D1 identiques pour les 74 articles ; canonical, hreflang et robots identiques pour les 74 pages. Trois LP historiques testées HTTP 200 à leur propre URL.

## Vérification

- Node 22.22.2 : build réussi ; Astro check 0 erreur, 0 avertissement, 15 hints existants.
- Suite du projet réussie : sécurité, CAPI, vidéo, mesure, contrats d’affiliation, routage et D1.
- Test spécifique du normaliseur : 74 corps d’article, ancres multilingues uniques, médias et attributs commerciaux conservés.
- Recette locale : 74 articles × 2 largeurs (1440/390), aucun débordement ; home à 320/390/768/1440.
- Popup NTE : absente avant 3 secondes, présente après ; footer caché à 19 %, visible à 21 %, fermeture conservée à 80 %. Sidebar sticky mesurée à 96 px après plusieurs défilements.
- Vérification exhaustive finale en production : **74/74 articles réussis, 148 rendus, aucun débordement** ; ordre des bannières et B3 mobile vérifiés pour chaque article concerné. Rapport et preuves : `audits/nexrivium/design-fix-2026-11-01/production/`.

Les contrôles exhaustifs portent sur les structures, styles calculés, dimensions et métadonnées. Des captures représentatives ont été inspectées ; ce n’est pas une certification pixel par pixel, WCAG ou des conversions payantes. Aucun clic partenaire de test.
