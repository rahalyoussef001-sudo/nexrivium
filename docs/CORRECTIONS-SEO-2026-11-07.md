# Corrections SEO publiées — 7 novembre 2026

## Comportement conservé et corrigé

La langue des visiteurs est déterminée automatiquement selon leur pays, conformément au choix du propriétaire. Le repli est anglais lorsqu'aucune traduction publiée n'est disponible. Aucune langue supplémentaire n'a été produite.

- Les anciennes URL calculées depuis catégorie/slug participent maintenant aux familles hreflang et au routage géographique. Les URL publiques sont conservées.
- Les gabarits classiques et les pages D1 émettent les alternates, y compris la source anglaise lorsqu'elle est indexable, et `x-default` vers cette source.
- Les catégories, leur comptage et leur pagination sélectionnent une seule version par famille : langue du pays prioritaire, puis anglais. « Les plus consultés » est également dédupliqué et localisé.
- Les métadonnées d'accueil et les titres/descriptions de catégories utilisent le dictionnaire éditorial régional existant, avec repli anglais pour les langues d'interface non disponibles.
- Les pages D1 disposent d'un BreadcrumbList et d'une image représentative dans leur JSON-LD Article, lorsqu'une couverture existe.
- La page cookies ne comporte plus qu'un H1.
- Le hero conserve son premier visuel jusqu'à une première interaction ; la rotation automatique débute alors avec un intervalle de 7 secondes au lieu de tourner dès le chargement toutes les 3 secondes. Les commandes manuelles restent disponibles.
- 16 images du catalogue ont des variantes WebP 640 px déposées et vérifiées dans R2 `nexrivium-media`, puis référencées via `/media/seo/2026-11-07/cards/`. Poids cumulé : 11 539 301 → 874 638 octets, soit environ 92,4 % de réduction. Les originaux sont conservés.

## Publication ciblée

Le Worker a été préparé à partir des 85 modules réellement téléchargés de production. Dix modules ont été ajoutés/modifiés pour le SEO et les images ; le Worker résultant comprend 86 modules. Les interfaces d'export et dépendances ont été contrôlées. La production a été comparée octet par octet à cette base juste avant publication.

Publication API Cloudflare réussie le 7 novembre à 14:37:39 UTC ; identifiant de déploiement renvoyé : `643b0a88fb5f4561871e388d92e41024`. Les assets existants ont été conservés avec `keep_assets`, de même que les bindings et secrets. Aucun changement de données D1, de routage du projet LP ou des autres modifications locales n'a été publié. Aucun nouvel HTML statique d'article n'a été déployé.

Artefacts reproductibles et preuves :

- `scratch/seo-live-baseline-20261106/server` : modules de production précédents.
- `scratch/seo-release-20261106/server` : Worker publié.
- `scratch/seo-release-20261106/delta.json` : liste des dix modules modifiés/ajoutés.
- Scripts `scratch/prepare-seo-release-20261106.mjs`, `scratch/deploy-seo-worker-20261107.mjs`.
- `scratch/seo-cards-20261107/manifest.json` et `uploaded.json` : variantes, tailles et vérification publique des médias.

## Vérifications

- Compilation Astro réussie ; `astro check` : 0 erreur, 0 avertissement, 16 suggestions.
- Tests D1 éditorial, catalogue d'offres et régressions de localisation SEO réussis. Une ancienne assertion déclarant l'offre Endfield 20331 retirée a été mise à jour pour refléter le choix existant du propriétaire : Windows/GRYPHLINK 20331 conservé, Steam 20333 exclu. Le comportement d'offres de production n'a pas été modifié.
- Rendu Miniflare de l'artefact exact : source anglaise et variantes française/japonaise, hreflang réciproque, catégorie japonaise dédupliquée, métadonnées de l'accueil japonais, script hero et H1 cookies conformes.
- Simulation Miniflare du pays JP : entrée par l'ancienne source anglaise redirigée vers la version japonaise ; entrée française également dirigée vers le japonais. Les requêtes robots et liens d'offres conservent leur traitement existant.
- Crawl public après publication : 602 URL de sitemap HTTP 200, aucune canonical incorrecte, aucun noindex dans le sitemap, aucun problème de réciprocité parmi les hreflang déclarés, aucun JSON-LD syntaxiquement invalide, aucun double H1 et aucun Article sans BreadcrumbList. Les deux URL volontairement inexistantes répondent 404.
- Les 12 premiers liens d'articles de `/reviews` sont maintenant 12 sujets différents en français depuis le point d'accès de test. Les 16 variantes WebP apparaissent dans le HTML de l'accueil.
- Lighthouse mobile accueil après publication : SEO 100, accessibilité 98, bonnes pratiques 77.
- Deux traces de laboratoire accueil : LCP 935 ms puis 652 ms, CLS environ 0, contre 3 640 ms lors de l'audit initial. CPU 1x, réseau non limité ; caches et environnements peuvent varier. Il ne s'agit pas d'une certification des Core Web Vitals réels. INP et données CrUX non disponibles.

## Limites et points conservés

Les sources anglaises Ragnarok et World of Tanks HEAT sont déjà noindex. Elles restent donc exclues des hreflang ; les 27 variantes associées n'annoncent pas de variante anglaise indexable. Cette exclusion volontaire n'est pas contournée. Les autres familles relient désormais leur source indexable. Aucun changement d'indexabilité de ces sources n'a été fait.

Les longueurs de title/description et les trois titles identiques entre indonésien/malais restent des points de révision éditoriale, pas des erreurs techniques à corriger par troncature automatique. Les défauts d'accessibilité secondaires et les signalements de cookies tiers ne sont pas présentés comme résolus. L'indexation effective et les résultats de recherche nécessitent toujours Search Console.

Le crawl détaillé, robots.txt, sitemap, HTML et rapport Lighthouse sont dans `audits/nexrivium/seo/2026-11-07/`.
