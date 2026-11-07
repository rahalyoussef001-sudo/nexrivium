# Parcours affilié et articles D1 — livraison locale du 29 octobre 2026

**Mise à jour : le lot a ensuite été publié.** Voir [le rapport de publication](affiliate-d1-publication-2026-10-29.md) pour les versions, les vérifications en production et les limites actuelles. Les sections ci-dessous décrivent la préparation locale et ses étapes historiques.

## État de livraison

Travail sur `codex/affiliate-d1-unification`, sans commit global des nombreux changements antérieurs. Le code, les migrations et le brouillon GTM sont préparés et testés localement. Aucun déploiement, aucune modification distante D1/GTM/GA4 et aucune activation de campagne Ads.

## Changements réalisés

- Offre Windows uniquement : un événement `go2offer`, seulement pour Windows. Offre Windows/Mac : un événement `go2offer_all`, pour Windows ou Mac. Pas de conversion desktop pour mobile/autres, pas d'événement global supplémentaire sur une offre Windows.
- Émission GA4 réparée : fonction globale préservée malgré les portées Astro, destination explicite et conservation du contexte/OS/offre/placement. Le contexte de page est exposé au Google tag via le brouillon GTM ; sa réception distante reste à vérifier après publication.
- Le consentement et la navigation sont séparés ; tests sur le handler /play réel, sans requête partenaire. Politique régionale commune, publicité optionnelle sur accord explicite, suppression de l'override pays public et HTML régionalisé privé sans cache partagé.
- Sélection d'offre commune entre liens rendus et /play ; paramètre `offer` explicite. Les entités HTML sont décodées avant réécriture pour conserver `placement` et `ref_page`.
- Les 15 guides localisés actuellement publiés ont un import D1 idempotent, une URL publique stable et un rendu Astro dépendant de leur enregistrement publié. Les pages Astro gèrent le 404 avant de rendre le composant, afin d'éviter une réponse vide HTTP 200.
- Catégories, cartes, recherche, RSS, sitemap, auteurs et MCP exposent les URL publiques et les métadonnées de langue. Le contenu éditorial n'est plus masqué dans les reviews à cause du pays de l'offre.
- Les quatre anciennes pages HTML /lp sont conservées dans `archive/legacy-landing-pages-20261029/` et remplacées par des redirections vers les guides D1, avec paramètres de campagne préservés. Le Worker Endfield séparé est préparé pour les mêmes redirections.
- Les snapshots importés ne contiennent plus scripts, mentions régionales capturées, ancien sélecteur de langue figé ou footer dynamique sans contrôles. Bannières et sidebars publicitaires sont raccordées à /play ; les liens de sources officiels restent officiels. Le véritable footer Astro est remonté avec son comportement de fermeture.
- Les balises de production sont désactivées pour les tests locaux ; un contrôle client protège également les aperçus lorsque Wrangler utilise le domaine public en interne.

## Migrations et contenu

- `migrations/0005_editorial_routes.sql` : langue, chemin public, groupe de traduction, offre et template d'article ; index d'URL unique.
- `migrations/0006_translation_jobs.sql` : file de traduction avec empreinte source et invalidation lorsque le contenu source change.
- `audits/nexrivium/affiliate-d1-2026-10-28/import-articles.sql` : insertion des 15 captures publiques du 28 octobre ; les lignes existantes ne sont pas écrasées, même après édition.
- `content-manifest.json` dans ce même dossier : URL, langue, groupe, offre et empreinte du contenu. Les dates de publication non connues pour Genshin/RAID ne sont pas inventées.
- Images/vidéos existantes réutilisées ; aucun nouveau média d'article à transférer. La recette locale possède une copie D1 indépendante et un bucket R2 incomplet, ce qui explique certaines vidéos/images locales en 404. Ce n'est pas une certification des médias en production.

## GTM — brouillon privé, non publié

`scratch/affiliate-gtm-draft-20261029.json` et son résumé privé : conversion native existante autorisée sur le seul événement choisi par compatibilité d'offre, filtres OS/plateforme, exclusion des diagnostics pour les deux événements, garde Meta explicite et contexte de configuration GA4. La balise GA4 redondante et l'ancienne balise Ads restent en pause. Pas de changement d'objectif ou de budget Ads.

Précontrôle API en lecture seule du 29 octobre : version publiée toujours **7**, empreinte `1793024842384`, identique à la base du brouillon. La disponibilité de cet export ne confirme pas encore sa validation/importation par l'interface GTM ni la collecte après publication.

## Traductions : préparation, pas génération active

La matrice prépare **168 propositions de traductions manquantes** pour les six familles migrées. Les suggestions utilisent CLDR et des exceptions multilingues explicites. Une politique `WW` reste à définir. Les langues proposées ne sont pas une liste exhaustive certifiée des langues officielles de chaque pays.

`translation-queue.json` décrit la file ; `translation-queue.sql` peut créer les jobs. **Aucun nouveau texte traduit n'a été généré et aucun fournisseur payant n'est activé.** Le moteur, les coûts et la validation éditoriale doivent être définis avant d'activer cette étape. Les 15 versions existantes sont conservées.

## Vérifications

- Suite du projet sous Node 22.22.2 : sécurité, CAPI, vidéo et mesure ; nouveaux tests contrat d'offre, redirection et D1.
- Contrat de clic : 24 cas OS/consentement/offre ; suite de mesure existante : 36 combinaisons.
- Brouillon GTM : 24 cas plateforme/OS/placement, diagnostics exclus, garde Meta sans accord, propriétaire GA4 unique.
- D1 : versions, brouillons, routes absentes, alternates, cartes, unicité d'URL, réimport sans duplication, préservation d'édition, invalidation des traductions, publicités sidebar/leaderboard et retrait des footers capturés.
- Compilation Astro et préparation Wrangler des deux Workers en dry-run.
- Dernier contrôle Astro : 234 fichiers, 0 erreur, 0 avertissement, 14 hints. Suite et compilation réussies.
- HTTP local : les 15 routes, offres, canonical, conservation des paramètres des CTA, sender global, isolation analytique, recherche/sitemap, absence de contenu HTTP 404 et quatre anciennes URL en 301.
- Revue indépendante Superpowers : deux défauts importants relevés (sidebars et footer capturés), corrigés avec régressions observées en échec puis réussies. Les points non certifiés par le réviseur (livraison distante et rendu local bloqué par son sandbox) sont couverts par les contrôles locaux du parent ou restent explicitement en attente de publication.

Les journaux, la preuve HTTP et la capture française se trouvent dans `audits/nexrivium/affiliate-d1-2026-10-28/`. Le graphe Graphify est remis à jour après les modifications.

![Article français lu depuis D1 — aperçu local](C:/Users/HP/.gemini/antigravity/scratch/nexrivium/audits/nexrivium/affiliate-d1-2026-10-28/qa-fr-d1-20261029.jpg)

## Publication ultérieure — lot coordonné à valider

### Préparation distante du 29 octobre à 22:20 UTC

- Reprise autorisée par le propriétaire. Sauvegarde D1 privée téléchargée et schéma de production relu : les migrations éditoriales ne sont pas appliquées. Aucune modification D1 exécutée.
- Versions de retour arrière relevées : Worker principal `ef4e3ab3-a443-489d-8cf8-5e9c677028b6` ; Worker Endfield `315263cb-a25b-471b-b9a3-b3b4b69972fc`.
- Catalogue connecté relu à 22:16 UTC : 30 entrées, `last_synced` toujours 19 octobre. Il reste un catalogue D1 mis en cache, sans certification partenaire en temps réel.
- GTM public toujours v7, empreinte inchangée. Sauvegarde privée conservée. Espace isolé **10**, `Affiliate D1 exclusive desktop events 2026-10-29`, créé avec les modifications du lot. Prévisualisation compilée avec `compilerError: false`.
- Validation distante : le nom de la balise 37 contenait un point-virgule refusé par GTM ; corrigé dans le générateur, puis les 24 tests du brouillon ont réussi.
- Blocage confirmé par lecture des autorisations : le compte connecté `nexrivium-agent@gen-lang-client-0612717391.iam.gserviceaccount.com` possède uniquement **edit** sur le conteneur, tandis que le propriétaire possède **publish**. La création d'une version publiable renvoie HTTP 404 `Not found or permission denied`. Aucun droit n'a été modifié.
- La compilation de prévisualisation n'est pas une version publiée. Aucun Worker, aucune migration D1 et aucune campagne Ads n'ont été basculés ; éviter une mise en ligne partielle avec des contrats d'événements incompatibles.
- Action requise : le propriétaire peut accorder **Publier** au compte connecté dans GTM, ou fournir une connexion disposant déjà de ce droit. Le lot préparé reste dans l'espace 10 pour inspection ; ne pas publier GTM seul avant la bascule coordonnée.

Fichiers privés sous `scratch/` : sauvegarde SQL D1, export GTM précédent, état de l'espace GTM et de sa compilation, schéma distant, catalogue et versions Cloudflare. L'inventaire des différences de source par rapport à l'instantané initial est également conservé ; aucun commit global n'a été créé.

1. Relire le catalogue courant, les offres/OS et la version GTM ; vérifier les changements intervenus depuis les snapshots. Ne pas synchroniser ou remplacer aveuglément les approbations d'offres.
2. Sauvegarder D1 et les versions des deux Workers ; exporter GTM en privé. Identifier les migrations déjà appliquées avant d'exécuter 0005/0006, sans rejouer aveuglément les migrations historiques.
3. Appliquer les migrations additives puis l'import contrôlé ; conserver la liste exacte des nouveaux IDs pour le retour arrière. Vérifier que les 15 URL et leurs groupes existent avant le nouveau rendu Astro.
4. Publier une version Astro qui ne mélange pas des changements locaux non relus ; déployer le Worker de redirection Endfield séparément.
5. Valider/importer le brouillon GTM et publier la version liée à ce contrat d'événements. Coordonner avec le code : les événements Windows/Mac changent de signification, les deux parties doivent être compatibles.
6. Vérifier les pages publiées sans faux clic commercial ; contrôler la réception GA4 sur trafic naturel après traitement. Garder les campagnes Ads en pause, sauf instruction distincte du propriétaire.

Retour arrière : restaurer les versions Workers/GTM relevées ; conserver les colonnes additives ; mettre en brouillon uniquement les nouveaux IDs importés si l'ancien rendu revient, sans supprimer des articles ou écraser des éditions. Les données ajoutées restent récupérables.
