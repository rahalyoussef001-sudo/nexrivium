# Publication du parcours affilié — 29 octobre 2026

Mise à jour ultérieure : [Google tag gateway a été activé sur le blog](google-tag-gateway-2026-10-29.md). Ce rapport séparé contient la version Worker la plus récente ; les versions ci-dessous documentent la publication D1 et sa correction de périmètre.

Le lot est publié : D1, Astro et GTM utilisent désormais le contrat d'événements validé. Aucune campagne Google Ads n'a été activée, aucun budget ni objectif Ads modifié.

**Correction de périmètre après clarification du propriétaire : LP est un projet séparé.** Son Worker avait été inclus à tort dans ce lot. Il a été restauré à sa version précédente ; les quatre fichiers LP d'origine et le source Worker initial ont été rétablis, et les redirections Astro LP vers les articles supprimées. La règle des articles Astro/D1 ne transforme pas les LP indépendantes en articles du blog. `AGENTS.md` formalise cette séparation.

## Versions et données

- GTM : version **8**, publiée après compilation sans erreur. Droit Publier confirmé sur le compte connecté ; ancien blocage résolu.
- Worker principal actuel : `1645f4e5-e5c6-45f2-876a-8d5d1b7378d2` (correction de périmètre après `d0d4d6f4-1606-4ad3-b208-5d762098c107`).
- Projet LP séparé : Worker `nexrivium-endfield-lp` restauré à **`315263cb-a25b-471b-b9a3-b3b4b69972fc`**, 100 % du trafic. La version de redirection `7d56546b-125d-4a4c-b9c0-208a1a0b781e` est révoquée ; ne pas la redéployer.
- D1 : migrations 0005 et 0006 appliquées et enregistrées, **15 guides importés**, IDs **61 à 75**. Total : 75 articles. Répétition préalable sur la sauvegarde de production : les 60 articles existants restent identiques.
- File de traduction : **168 tâches préparées**, sans fournisseur activé et sans nouveau texte généré. La règle pour les GEO WW reste à définir ; la traduction automatique complète n'est pas encore opérationnelle.
- Catalogue AFBooster connecté : 30 entrées, cache daté du 19 octobre lors de la relecture. Aucune synchronisation forcée des approbations d'offres.

Les premiers artefacts ont été figés sous `scratch/affiliate-release-20261029/` avec empreintes, SQL, inventaire et versions de retour arrière. Leur composante LP est désormais hors périmètre et ne doit plus être déployée. La correction utilise uniquement `scratch/nexrivium-only-scope-restore-20261029/`. Aucun commit global du checkout contenant des changements antérieurs.

## Recette en production

- Les 15 URL répondent HTTP 200 avec un H1, le canonical conservé, le rendu D1 et la mesure activée sur le domaine public.
- Les 15 guides apparaissent dans le sitemap ; la recherche Mech Arena renvoie son URL publique. Une route absente de D1 répond 404.
- Après correction : les quatre URL /lp affichent leurs pages indépendantes en HTTP 200, sans redirection vers le blog. Mech Arena et NTE passent par une normalisation native 307 vers la même URL avec barre oblique finale ; Endfield répond directement 200 avec le titre de sa landing page d'origine. La preuve complète est dans `scratch/nexrivium-scope-restored-acceptance-20261029.json`.
- Douze images servies par `/media/` testées en HEAD répondent 200. Cet échantillon ne certifie pas tous les médias et vidéos.
- Navigateur Windows, article NTE français : sept liens d'offre correctement paramétrés, six langues proposées, un H1, pas de débordement horizontal observé. Fermeture du popup vérifiée.
- Essai avec consentement refusé : sept liens d'offre toujours présents ; commandes Google avec `analytics_storage=denied` et `ad_storage=denied`, Meta absent lors du contrôle. Aucun lien partenaire suivi et aucune fausse conversion créée.
- Collecte GA4 observée en réseau : `page_view` vers **G-NY73X4NS13**, HTTP **204**, avec `page_type=article`, `content_category=guides`, `game_slug=neverness-to-everness`, `content_language=fr`. Cela confirme cet envoi, pas un clic commercial, une installation ou une commission.
- Suite du projet et 24 tests GTM réussis sous Node 22.22.2, build Astro réussi. Le contrat Windows/go2offer et Windows+Mac/go2offer_all est testé ; les premières conversions de trafic réel restent à rapprocher des rapports Google et partenaire.

Les requêtes HTTP du shell venaient d'un GEO non éligible et n'affichaient pas de CTA ; les assertions de paramètres ne sont donc pas une preuve à elles seules pour un pays éligible. Le navigateur a bien reçu les sept liens NTE, y compris avec consentement refusé.

![Article français publié depuis D1](C:/Users/HP/.gemini/antigravity/scratch/nexrivium/audits/nexrivium/affiliate-d1-2026-10-28/qa-fr-production-20261029.jpg)

## Retour arrière conservé

Sauvegarde SQL privée avant migration : `scratch/affiliate-d1-before-publication-20261029.sql`. Export GTM privé et journaux D1, Workers et recette sous `scratch/affiliate-*20261029*`.

Versions antérieures du blog : GTM **7**, Worker principal `ef4e3ab3-a443-489d-8cf8-5e9c677028b6`. En cas de retour arrière du blog, coordonner uniquement son Worker et GTM ; le Worker LP est hors périmètre et reste sur sa version restaurée. Conserver le schéma additif, ne mettre en brouillon que les nouveaux articles 61–75 si nécessaire, sans écraser de modifications éditoriales ultérieures. Ne pas restaurer aveuglément la base entière sur des données plus récentes.
