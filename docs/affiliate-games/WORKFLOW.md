# Nexrivium — workflow permanent jeux PC affiliés

Version : 2026-10-11. Point d’entrée pour ce chat : le propriétaire peut fournir seulement le nom du prochain jeu. Lire ce fichier, `BRIEF-TEMPLATE.md`, `DELIVERY-CHECKLIST.md` et les instructions AGENTS.md avant chaque dossier.

## Mission et périmètre

Produire une recherche sourcée, un article original utile et un pack Google Search qui favorisent des téléchargements qualifiés. Aucune garantie de conversion ou d’approbation Google. La préparation n’autorise ni publication, ni création de campagne dans un compte, ni dépense. Publier ou lancer uniquement sur demande explicite ; conserver la portée de l’autorisation et ne pas redemander celle déjà donnée. Aucun message à un tiers sans instruction explicite.

Préserver les changements du propriétaire. Ne pas réinitialiser le dépôt. Cette installation documentaire ne modifie aucun article ni campagne existants.

## 1. Ouvrir le dossier

- Lire les instructions applicables, le contexte Nexrivium et les dossiers antérieurs. Vérifier l’état Git avant toute modification.
- Copier le brief dans `audits/nexrivium/affiliate-games/AAAA-MM-JJ/<slug>/brief.md`. Créer uniquement lorsque le jeu réel est fourni.
- Récupérer le pays, la langue, la plateforme, l’offre AFBooster et les préférences de médias dans le contexte disponible.
- Si le pays manque, commencer la recherche officielle et l’inventaire des offres ; proposer un pays avec une justification fondée sur l’éligibilité et les données disponibles, puis demander cette seule information avant de finaliser les textes localisés. Ne jamais appliquer le Japon par défaut. Confirmer la langue si le marché est multilingue et le choix reste ambigu.
- Employer quatre statuts : **vérifié** (preuve datée), **hypothèse** (raison explicite), **inconnu**, **non applicable** (motif). Un catalogue local est un point de départ, pas une preuve de disponibilité actuelle.

## 2. Valider l’offre et les sources

Consigner l’identifiant AFBooster, le lien affilié réel, le statut, les géos, l’OS, le payout et sa devise, l’action rémunérée exacte, l’éligibilité des joueurs, les conditions d’attribution et de validation, les restrictions PPC/marque et les exigences d’approbation des créations. Sauvegarder la référence et la date des conditions consultées. Ne pas transformer une installation en conversion rémunérée si l’offre demande une action supplémentaire.

Consulter les sources officielles du jeu pour disponibilité, modèle économique, launcher, gameplay, langues, configuration PC, installation, support et bonus. Pour chaque bonus : contenu exact, bénéficiaires, pays, canal, période, conditions et preuve. Omettre toute promesse non vérifiée. Indiquer les contradictions et la source retenue.

Vérifier le lien par inspection de sa configuration et des preuves fournisseur. Ne pas suivre un lien affilié réel pour le tester ; tester le routage avec des fixtures locales et sans requête au partenaire. Si la destination finale n’est pas vérifiable ainsi, conserver ce point comme inconnu.

## 3. Recherche locale de mots-clés

Utiliser les skills `keyword-research` et, si disponible, `dataforseo:dataforseo` en lisant leurs instructions. Charger les paramètres réels de pays et langue. Documenter fournisseur, requête, localisation, langue, appareil, date de collecte, période des données et devise du CPC.

Explorer les intentions téléchargement PC, installation, configuration et débutant, avec variantes locales naturelles et noms officiels. Séparer informationnel, navigationnel, commercial et transactionnel. Livrer les mots-clés positifs en correspondance exacte `[mot-clé]` et expression `"mot-clé"`, et les exclusions avec leur type de correspondance. Vérifier que les exclusions ne bloquent pas les recherches utiles ; ne pas exclure automatiquement « gratuit » pour un jeu gratuit.

Volumes, CPC et difficulté restent ceux effectivement retournés par la source ; une absence vaut « indisponible », jamais zéro. Sans chiffres, marquer **priorisation qualitative** avec justification. Ne pas inventer de score, budget, CPC cible ou prévision de conversion. Les impressions GSC ne sont pas un volume de recherche global.

## 4. Analyse concurrentielle

Consulter réellement 3 à 5 pages pertinentes du marché cible, en plus des sources officielles. Un extrait de résultat ne remplace pas la lecture de la page. Enregistrer URL, date, requête d’origine et limites d’accès. Remplacer une page inaccessible ou déclarer la couverture incomplète.

Comparer promesse, introduction, structure, preuves, installation, FAQ, visuels et CTA. Pour chaque faiblesse observée, définir une amélioration concrète pour le lecteur. Ne pas copier les textes, ni inventer trafic, dépenses ou conversions. Utiliser le skill `competitor-analysis` dans ce périmètre éditorial.

## 5. Brief et article

Utiliser `content-brief`, puis les instructions pertinentes de `content-engine` lors de la rédaction. Écrire dans une langue naturelle du pays choisi. Structurer : hero, gameplay concret, raisons de jouer, public adapté et limites, bonus prouvés, configuration minimale/recommandée actuelle, installation, premiers pas, dépannage, FAQ et CTA contextuels.

Décrire ce que le lecteur obtient après le clic : destination, compte éventuel, launcher/téléchargement, étapes suivantes, coûts ou achats facultatifs connus. Ajouter une divulgation affiliée visible près du premier CTA, adaptée à la langue. Ne jamais prétendre être le site officiel ni avoir joué si aucun test réel n’a été réalisé. Éviter fausse urgence, superlatifs non prouvés et promesses irréalistes. Chaque affirmation vérifiable renvoie à un identifiant de source dans le dossier.

Préparer title, meta description, slug, hiérarchie de titres, liens internes pertinents et externes officiels. La longueur sert l’utilité, sans bourrage de mots-clés ni longueur imposée artificiellement.

## 6. Intégration et médias

Pour les questions de code, lancer d’abord `graphify query "<question>"` si le graphe existe, puis consulter les fichiers concernés. Utiliser le wiki s’il existe. Adapter les structures existantes au jeu sans propager une offre ou un pays d’un autre article.

Repères inspectés le 2026-10-11, à revérifier avant intégration :

- `src/components/DesktopInstallGuide.astro` : structure de guide et sidebar 160 px.
- `src/components/GeoOfferCta.astro` : CTA lié à l’éligibilité géographique.
- `src/pages/[slug]/play.ts` : route `/<jeu>/play`, attribution et redirection.
- `src/lib/offer-geo.ts` : disponibilité et source AFBooster `nxrv`.
- `src/pages/api/postback/afbooster.ts` : réception des conversions partenaire.
- `scripts/verify-affiliate-prelaunch.mjs` : fixtures locales de routage, géographie et consentement ; relire avant exécution.

Prévoir vidéo hero et vidéo article avec `autoplay muted playsinline` si des médias autorisés sont disponibles. Bannières haute 728×146 et latérale 160×600, remplissant leur format, sans bandes noires ni texte coupé ; popup cohérent avec les créations approuvées. Ne pas ajouter de sidebar 300×250. Adapter le cadrage au format au lieu de couper les mentions importantes.

Inventorier origine, droits, restrictions, validation et préférence du propriétaire. Ne pas générer automatiquement si les médias doivent être fournis. Tout nouveau média doit être téléversé dans `nexrivium-media` R2 avant référence via `/media/<key>`. Ne pas publier ces médias comme fichiers `public/`. Vérifier type, dimensions, chargement et rendu responsive. Toute génération éventuelle suit le skill approprié et les règles actuelles applicables.

## 7. Pack Google Search, conservé en brouillon

Créer des groupes par intention avec mots-clés exacts/expression, exclusions, URL finale d’article et RSA variés cohérents avec la page. Réserver les requêtes de marque aux offres qui les autorisent. Pour Windows, préparer desktop uniquement et présence dans les pays éligibles ; desktop ne garantit pas Windows, donc vérifier aussi les indications et contrôles OS disponibles. Documenter les réglages effectifs au moment de la préparation du compte.

Contrôler chaque titre, description et chemin avec le comptage Google, y compris les caractères à double largeur. Référence consultée le 2026-10-11 : titres 30, descriptions 90, chemins 15 ; les caractères japonais/chinois/coréens à double largeur comptent pour deux. Revalider dans l’outil Google avant import. Préparer jusqu’à 15 titres et 4 descriptions par RSA, sans remplir par des doublons.

Vérifier séparément les politiques Google applicables à l’annonceur, l’offre, l’annonce et la destination. La règle sur les logiciels desktop gratuits réserve leur publicité aux sites de distribution faisant autorité ayant effectué la procédure requise. Une autorisation AFBooster ne prouve pas cette éligibilité. En cas d’absence de preuve, livrer le pack comme **brouillon — lancement bloqué, éligibilité non confirmée**. Ne pas reformuler pour contourner une politique. Aucune approbation garantie.

Sources officielles consultées le 2026-10-11, à relire pour chaque futur jeu :

- [Logiciels desktop gratuits](https://support.google.com/adspolicy/answer/13528034?hl=en)
- [Annonces responsives Search](https://support.google.com/google-ads/answer/7684791?hl=en)
- [Limites des textes et caractères à double largeur](https://support.google.com/google-ads/answer/12159014?hl=en)

## 8. Suivi, validation et livraison

Réutiliser `/<jeu>/play`, `source=nxrv`, `sub1` pour l’identifiant de clic, et l’événement dataLayer `go2offer`. Inspecter le déclenchement navigateur et serveur pour éviter doubles événements et doubles conversions. Le clic Google Ads, le clic affilié et l’action rémunérée validée sont trois étapes distinctes. Respecter le consentement ; ne pas ajouter de collecte parallèle.

Livrer dans le dossier du jeu : `brief.md`, `sources.md`, `keywords.csv`, `competitors.md`, `article.md`, `search-pack.md`, `media-manifest.md`, `delivery.md`. Consigner dans `delivery.md` les vérifications effectuées, limites, blocages, autorisations précises et prochaine action. Ajouter au besoin les exports bruts sans secrets.

Appliquer `DELIVERY-CHECKLIST.md`. Si du code a changé, effectuer les contrôles pertinents, le build et `graphify update .`. Une modification documentaire seule ne requiert pas de build. Un dossier peut être livré avec des inconnues explicites ; ne pas le qualifier « prêt à publier/lancer » si une vérification nécessaire manque.

À la reprise, relire le dossier et ses décisions ; actualiser les données périssables avant publication ou lancement. À ce stade initial, attendre le premier nom de jeu.
