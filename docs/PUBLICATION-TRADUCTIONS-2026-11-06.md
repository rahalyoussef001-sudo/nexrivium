# Publication des traductions — 6 novembre 2026

Publication autorisée par le propriétaire : « Publier sur le blog ».

- 517 versions éditoriales publiées dans D1, en 25 langues ; `draft=0`, `noindex=0`.
- 75 articles préexistants conservés ; aucun conflit de route ou de famille/langue, aucune dérive des sources détectée avant import.
- 517 contenus D1 comparés aux empreintes des brouillons relus : identiques.
- 517 URL contrôlées avec le comportement moteur de recherche du site : HTTP 200, titre, langue et canonical conformes ; aucune directive noindex.
- Les 517 URL figurent dans le sitemap public.
- 56 médias existants réutilisés et accessibles ; aucun nouveau média ni HTML statique publié.
- Les redirections géographiques existantes restent actives pour les visiteurs ordinaires : une URL localisée peut rediriger vers la langue de leur pays.
- Les 568 autres traductions prévues restent à produire. La relecture assistée ne constitue pas une certification linguistique native.

Import direct des articles D1 uniquement, sans déploiement du Worker, des autres modifications locales ou du projet LP.

Preuves : `scratch/translations-release-20261106/manifest.json`, `publish-result.json`, `verify-result.json`, `live-check.json`, `media-check.json`. Sauvegarde des articles : `scratch/translation-articles-backup-20261106.json`. Le script `rollback.sql` permet de retirer uniquement ces 517 versions. Import, relance sans doublons et retrait ciblé vérifiés dans une base SQLite en mémoire avant publication.

La sauvegarde complète de D1 a été refusée par le contrôle automatique, car elle pouvait dépasser le périmètre des articles ; elle n'a pas été effectuée.
