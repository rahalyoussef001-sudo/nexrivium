# Nexrivium — vérification du parcours affilié et plan proposé

Date : 28 octobre 2026. Sources/API consultées entre 14:35 et 14:43 UTC, soit 15:35–15:43 au Maroc. Audit en lecture seule des comptes. Aucun changement métier, aucune synchronisation AFBooster, aucun déploiement ou clic partenaire artificiel.

## Objectif du propriétaire

Un même blog pour SEO/GEO et Google Ads. Les articles publicitaires doivent être accessibles dans le blog et traduits automatiquement dans les langues pertinentes des pays disponibles pour chaque offre. Affiliation jeux desktop Windows, parfois Mac. Le consentement ne doit jamais empêcher la navigation vers une offre éligible. Le clic sur CTA, bannière et popup doit être mesuré avec distinction Windows/Mac.

## Vérifications et conclusions

### 1. Le défaut GA4 est reproduit sur le JavaScript publié

- GTM API HTTP 200 : version publiée 7.
- Page Mech Arena inspectée au navigateur : GTM chargé, Google tag GA4 présent, mais typeof window.gtag vaut undefined.
- Le script Astro rendu avec define:vars entoure la déclaration function gtag d'une fonction immédiatement exécutée. gtag existe uniquement dans cette portée.
- Le gestionnaire trackOfferClick appelle GA4 seulement si typeof window.gtag === 'function'. Cette branche est donc ignorée sur la page inspectée.
- La balise GA4 go2offer de GTM, ID 13, est en pause. Elle ne compense pas cet envoi manquant. Sa réactivation sans architecture d'émetteur unique créerait un futur risque de doublon.
- Reproduction hors réseau avec les scripts HTML réellement publiés : 18 cas Windows/Mac × absence/acceptation/refus × CTA/bannière/popup. Les 18 émettent les événements dataLayer attendus, aucun ne produit de commande GA4 go2offer ; aucune navigation initiale n'est annulée.
- Les tests locaux existants passent : 15 classifications et 36 cas OS/région/consentement. Ils fournissent une fonction gtag globale, ce qui masque ce défaut de portée.
- Rapport GA4 API du 26 au 28 octobre, fuseau America/Los_Angeles : événements page_view et offer_cta_view reçus, aucune ligne go2offer dans la réponse filtrée. Le 28 est incomplet ; l'absence de ligne ne prouve pas combien de clics humains ont eu lieu.

**Conclusion :** cause concrète d'envoi GA4 manquant identifiée. Cela ne prouve pas que la conversion Ads directe Windows échoue : elle utilise le dataLayer et une autre balise.

### 2. Windows/Mac : code distinct, configuration GTM différente du souvenir

- Le site émet go2offer sur Windows, go2offer_mac sur Mac, go2offer_other sur les autres OS, et go2offer_all en observation globale.
- GTM publié possède des déclencheurs go2offer et go2offer_all, aucun déclencheur go2offer_mac dédié.
- La balise Ads active 37 déclenche sur go2offer et possède des exclusions diagnostic et non-Windows. L'ancienne balise Ads 27 est en pause.
- API Ads : action directe 7839846917 activée et principale ; import GA4 7752414460 activé et secondaire. Aucune action distincte nommée pour Mac n'a été retournée.
- Le nom GTM de la balise 37 mentionne encore « secondary validation », alors que l'action Ads correspondante est principale : nom trompeur à corriger dans le futur lot de configuration.
- Les 10 campagnes non supprimées sont en pause au contrôle. Les annonces peuvent rester ENABLED dans ces campagnes sans diffusion effective.

**Conclusion :** conserver la séparation des OS et rendre Mac observable dans GA4. Une éventuelle conversion Ads Mac distincte est un changement de configuration à faire approuver, sans étendre la conversion Windows à Mac/mobile.

### 3. Consentement et redirection

- Les liens affiliés sont des href vers /<jeu>/play et ouvrent généralement un nouvel onglet.
- Le premier clic n'est pas bloqué par absence/refus de consentement dans les 18 reproductions du code rendu.
- Le gestionnaire supprime certains paramètres d'attribution après refus. Il bloque aussi des clics répétés avec une fenêtre de 3,5 secondes : ce mécanisme est distinct du consentement.
- /play peut renvoyer 451 (offre/pays indisponible), 410 (lien désactivé) ou l'accueil si destination absente. Ces chemins peuvent expliquer une non-redirection sans rapport avec le consentement, mais aucun incident historique précis n'est attribué à cette cause ici.
- Incohérence encore présente : côté serveur, absence de cookie est assimilée à autorisation d'attribution/publicité optionnelle, contrairement au défaut navigateur UE/UK.
- Certaines balises marketing GTM ont leur propre garde : Meta go2offer ne demande pas explicitement granted en toute absence de choix, contrairement à la garde du layout. Revue des balises base/événement nécessaire.

**Conclusion :** préserver la navigation même après refus ; traiter séparément collecte/attribution et accès à l'offre. Ne pas supprimer toutes les protections de consentement pour réparer un lien.

### 4. Catalogue, offres et OS

- get_afbooster_offers HTTP 200 : 30 entrées, last_synced 19 octobre 2026 à 11:58:38 UTC. Il s'agit du catalogue D1 exposé par le MCP Nexrivium, pas d'une interrogation instantanée de la plateforme partenaire.
- La liste contient aussi DHgate, Dravon/Stopwatt et Opera GX : elle ne doit pas être traitée intégralement comme un catalogue de jeux.
- Compatibilité Windows/Mac explicite dans les noms : Mech Arena 20305, Star Trek Fleet Command 20237, War Thunder 20259. Les champs d'offre n'exposent pas une matrice OS normalisée.
- Endfield 20333 est présent et actif dans le catalogue courant ; 20331 est encore présent. L'affichage accepte les deux mais le CTA et la migration /play ciblent 20333 : risque latent de divergence, pas preuve d'une panne générale actuelle.
- isOfferAvailable contrôle statut, conflit de trafic et pays, pas la compatibilité OS. Le nom de jeu seul ne doit pas décider de la plateforme payable.
- /play accepte toujours geo/country dans l'URL avant le pays Cloudflare.

### 5. Articles du blog et langues

- Le MCP retourne 59 articles, distincts des routes Astro localisées.
- Les 9 destinations distinctes des annonces actives/non supprimées vérifiées répondent HTTP 200, avec le gestionnaire de clic présent.
- Endfield : 5 langues codées (en, pl, it, zh-TW, ja). NTE : 6 (en, de, ja, ko, fr, it). Des liens de langue et alternates existent pour ces familles.
- Mech Arena/WWM : guide anglais ; Genshin : guide japonais vérifié. La couverture n'est pas produite automatiquement depuis les GEO des offres.
- Le sitemap inclut explicitement plusieurs guides localisés. Les listes de catégories reposent sur les articles D1 : une URL dans le sitemap n'est pas automatiquement une carte dans le blog ou un résultat de recherche.
- La catégorie reviews masque les articles dont le slug n'appartient pas aux offres éligibles du pays. Ce filtrage mélange disponibilité commerciale et accès éditorial ; il s'oppose à un blog consultable indépendamment des offres.
- Les dossiers piliers Once Human, WWM, Endfield et NTE existent déjà dans D1 et dans /guides au contrôle. Ne pas les recréer.

### 6. Cache

Les réponses HTML publiques vérifiées annoncent public, s-maxage=3600, stale-while-revalidate=86400 alors que les CTA et le consentement sont régionalisés. La clé/règle de cache Cloudflare effective n'a pas été relue : risque confirmé dans les en-têtes, fuite entre pays non démontrée.

## Plan proposé — à valider avant implémentation

### Lot A — rétablir la mesure du clic, sans changer les objectifs Ads

- [ ] Ajouter une régression qui exécute les scripts Astro rendus sans injecter artificiellement window.gtag : le défaut actuel doit échouer.
- [ ] Définir une interface d'envoi Google commune accessible aux scripts de clic, avec un seul propriétaire GA4. Conserver la balise GA4 redondante en pause.
- [ ] Préserver go2offer Windows, go2offer_mac Mac et séparation mobile. Vérifier CTA, bannière, popup et clic milieu, avec déduplication par interaction.
- [ ] Utiliser les exclusions diagnostic existantes lors de la recette ; ne pas créer de conversion partenaire/Ads artificielle.
- [ ] Vérifier le rendu compilé, puis après publication la réception naturelle GA4. Ne pas confondre commande mise en file et événement reçu.

**Acceptation :** exactement une commande GA4 par interaction acceptée, bon OS/placement/offre, séparation Windows/Mac inchangée côté dataLayer. Aucun objectif Ads modifié implicitement.

### Lot B — garantir la navigation et aligner l'éligibilité

- [ ] Garder des href fonctionnels sans attendre le consentement ni la réponse d'un outil analytique.
- [ ] Distinguer les erreurs offre/pays/destination du consentement dans les diagnostics ; proposer une page d'indisponibilité utile sans redirection vers une autre offre arbitraire.
- [ ] Aligner le consentement serveur/navigateur et les gardes marketing, sans bloquer l'accès au jeu après refus.
- [ ] Supprimer l'override pays public ; conserver les simulations de pays dans une recette locale isolée.
- [ ] Unifier disponibilité et destination sur le même offer_id ; ajouter compatibilité Windows/Mac explicite aux règles de sélection, sans bloquer la lecture sur mobile.
- [ ] Préserver les réponses privées et désactiver le cache partagé du HTML personnalisé à moins qu'une segmentation effective soit prouvée.

**Acceptation :** navigation initiale conservée pour une offre éligible sous tous les états de consentement ; pays/OS/offre cohérents ; aucun mélange régional dans les scénarios testés.

### Lot C — relier articles, offres et traductions

- [ ] Produire une matrice de toutes les offres de jeux : identifiant, pays, OS, autorisations SEO/PPC, article de référence, versions existantes/manquantes. Les inconnus restent explicites.
- [ ] Proposer la correspondance pays/langues, y compris pays multilingues et offres WW ; ne pas interpréter WW comme une instruction de publier toutes les langues du monde.
- [ ] Définir une identité commune des versions d'un article, avec langue, version source, état de traduction et offre associée.
- [ ] Intégrer les guides publicitaires aux catégories, à la recherche et au maillage du blog, sans créer une deuxième copie concurrente de chaque page.
- [ ] Retirer le filtrage géographique du contenu éditorial ; régionaliser les offres et CTA, pas l'existence de l'article.
- [ ] Automatiser génération/mise à jour de traductions indexables à URL stable, avec canonical propre, hreflang réciproques et sitemap commun. Commencer par une famille d'articles pilote et contrôler qualité/faits avant extension.
- [ ] Présenter séparément le fournisseur de traduction, coût éventuel et politique de publication avant activation de la génération récurrente.

**Acceptation :** article publicitaire trouvable dans le blog, couverture linguistique traçable par offre, versions liées, CTA de l'offre correcte, pas de publication de traductions incomplètes ou périmées.

### Ordre et limites

A, puis B, puis C. La conversion Ads Mac éventuelle et la génération récurrente de traductions nécessitent une décision dédiée lors de leur conception ; elles ne sont pas implicitement activées par ce rapport. Les résultats sont présentés avant tout déploiement.

Ce document remplace les hypothèses non vérifiées des précédents échanges. Il fournit le diagnostic et le périmètre à valider ; des plans d'implémentation détaillés par lot seront rédigés après validation.

## Preuves locales privées

- scratch/affiliate-current-google-20261028.json : version GTM, balises, déclencheurs et GA4.
- scratch/affiliate-current-ads-20261028.json : conversions, états des campagnes et destinations.
- scratch/affiliate-current-site-20261028.json : catalogue MCP, articles et HTML publiés.
- scratch/affiliate-rendered-repro-20261028.json : 18 reproductions hors réseau du défaut.
- scripts/test-site-measurement.mjs exécuté sous Node 22.22.2 : PASS ; portée limitée précisée ci-dessus.

Ne pas publier les exports privés comme assets du site.
