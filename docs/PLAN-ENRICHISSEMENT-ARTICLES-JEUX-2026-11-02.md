# Plan d'enrichissement des articles de jeux — 2 novembre 2026

## Objectif et périmètre

Améliorer les articles Nexrivium pour répondre aux recherches des joueurs, développer les entrées naturelles et mesurer les sorties vers le bon jeu. Le blog Astro/D1 constitue le périmètre. Le projet LP séparé, les campagnes Ads et leurs budgets restent hors périmètre.

Cette livraison prépare le plan et les preuves. Les articles ne sont pas encore réécrits ni publiés. L'agent demandé audite le catalogue éditorial et ses variantes. Les skills appliqués sont `ecc:article-writing`, `stop-slop` et `content-brief` ; la voix retenue est directe, précise et utile aux joueurs, sans faux tests ni promesses commerciales.

Sources de travail :

- `docs/ANALYSE-SEO-GO2OFFER-2026-11-02.md` : GA4 et Search Console réels.
- `docs/AFBOOSTER-GEOS-2026-11-02.md` : 29 offres, GEO déclarés et pays des paliers séparés.
- `docs/AUDIT-ARTICLES-JEUX-2026-11-02.md` : audit de l'agent, avec couverture et limites.
- `scratch/game-articles-d1-20261102.json` : export éditorial D1 courant.
- `scratch/afbooster-live-offers-20261102.json` et `scratch/afbooster-four-offers-details-20261102.json` : réponses MCP datées, sans secrets.

## Étape 1 — GEO, plateforme et offre avant choix des langues

Pour chaque offre, enregistrer son ID exact, les GEO déclarés, les pays des paliers, les incohérences, les plateformes, le trafic SEO autorisé, le déclencheur payé, les conditions de nouveau compte et la source datée. Ne pas remplacer un champ vide par WW ni assimiler WW à une rémunération universelle. Ne pas écraser les éventuels accords particuliers déjà documentés par le propriétaire.

| Jeu | Offre | Plateforme commerciale | Pays des paliers ou GEO | Décision éditoriale |
| --- | --- | --- | --- | --- |
| Once Human | 20305 | Windows | Paliers US, CA, TW, HK, MO, KR, JP ; GEO vide | Anglais d'abord pour l'audience existante ; zh-TW/ja/ko selon demande SEO et disponibilité confirmée. Doubles montants US/CA à réconcilier. |
| War Thunder | 20259 | Windows/Mac | Nombreux GEO dont US, CA, GB, DE, FR, AU ; WW déclaré sans palier WW | Anglais d'abord ; français/allemand seulement avec opportunité de recherche. USD catalogue contre EUR détail : pas de projection financière avant résolution. |
| Where Winds Meet | 20109 | Windows | GEO déclaré US, CA, HK, KR, TW, RU, UA, MY, TH, VN ; autres pays dans les paliers | Conserver les champs séparés ; ne pas ouvrir automatiquement les pays contradictoires. Anglais d'abord, zh-TW/ko ensuite si demande. |
| RAID | 20330 | Windows | Paliers US, DE, CA, GB, JP, KR ; GEO vide | Anglais puis amélioration de l'allemand existant. PC/Mac éditorial possible, mais ne pas assimiler Mac à la campagne Windows. |

Le SEO et Content/Blog sont listés pour ces quatre offres. Ce n'est pas le cas de toutes les offres du compte. World of Tanks HEAT présente notamment une interdiction « no search engines traffic » dans la description malgré sa liste générique. Il faut traiter ce cas avant promotion affiliée via recherche.

En dehors des pays/plateformes éligibles, conserver un accès officiel utile au jeu. Distinguer dans la mesure `official_game_click` et clic affilié. Le marché éditorial d'un jeu peut dépasser les GEO rémunérés ; les GEO ne doivent pas remplacer l'analyse des recherches.

## Étape 2 — Audit éditorial complet et registre de corrections

Audit de l'agent terminé : 75 lignes D1, dont 74 publiées. 54 pages du périmètre jeux au sens large contrôlées, dont 49 directement jeux (15 localisées incluses), deux sélections multijeux et trois contenus adjacents. Les 54 URL répondent HTTP 200. Dix reviews sont noindex, 14 corps n'ont pas de source externe éditoriale détectée et 35 n'ont pas d'image de corps (covers exclues). Ces diagnostics ne sont pas une validation factuelle exhaustive. Pour chaque URL : ID D1, langue, jeu, indexabilité, volume du corps, structure, intention, sources, affirmations risquées, auteur, média, liens internes, offre et priorité.

Classes de traitement :

1. P0 : erreur factuelle importante à vérifier, faux signal de test, incohérence auteur, mauvaise destination ou problème d'indexabilité à diagnostiquer.
2. P1 : article déjà visible avec demande identifiée et réponse insuffisante.
3. P2 : article utile mais peu visible ou trop générique ; amélioration ciblée.
4. P3 : traduction, extension ou nouveau sujet après stabilisation du contenu source.

Un article court n'est pas automatiquement mauvais et un long article n'est pas automatiquement riche. La validation exige une réponse complète et vérifiable au besoin annoncé. Le nombre de mots sert à repérer des anomalies, pas à attribuer une note de qualité.

## Étape 3 — Première vague : Once Human

Conserver les URL existantes. Premier lot : calibration, Stardust, construction, puis cohérence du guide complet et de la présentation PC. Les articles calibration et Stardust totalisent 1 617 impressions Google sur la période de référence, avec respectivement 2 et 5 clics.

### Calibration des armes

- Réponse immédiate : ce que la calibration change et à quel moment intervenir.
- Distinguer les termes du jeu : blueprint d'arme, blueprint de calibration et mod ; employer les libellés actuels vérifiés.
- Procédure étape par étape avec prérequis, menu/établi, choix et résultat attendu.
- Coûts : tableau uniquement si vérifiable et contextualisé selon arme/niveau/version ; sinon expliquer où consulter les coûts réels.
- Exemples de choix selon archétype, sans déclarer un meilleur build universel.
- Erreurs courantes, irréversibilité éventuelle et dépannage vérifiés.
- Lien vers Stardust pour les matériaux, guide complet pour la progression.

### Stardust Source

- Distinguer la ressource et les matériaux proches pour éviter les confusions.
- Classer les méthodes par prérequis, scénario et difficulté ; préciser ce qui dépend du serveur ou d'une spécialisation.
- Fournir une route avec points de départ/arrivée, repères visuels et étapes vérifiées.
- Expliquer production, raffinage et limites ; ne pas conserver des recettes ou bonus non sourcés.
- Afficher les rendements uniquement avec méthode de mesure ; sinon fournir une comparaison qualitative honnête.
- Répondre aux requêtes observées : farm, source, crafting, zones et débutant.

### Construction et guide complet

- Proposer un plan de base lisible et la fonction de chaque zone.
- Détailler alimentation, réseau d'eau et défense selon les mécaniques confirmées.
- Retirer ou vérifier les valeurs de durabilité, objets et interactions non documentées.
- Guide complet : orienter vers les guides spécialisés et la progression ; éviter de recopier leurs paragraphes.
- Décrire les changements récents de scénario sans supposer que toutes les mécaniques anciennes restent applicables.

## Étape 4 — Deuxième vague : Where Winds Meet

Résoudre d'abord le chevauchement entre `/reviews/where-winds-meet` et `/en/guides/where-winds-meet-windows-installation` : les deux apparaissent sur les recherches de launcher. Examiner les requêtes, liens et contenu avant décision. Aucun redirect automatique dans ce plan.

- Guide installation : choisir le launcher et la plateforme, prérequis, espace disque actuel, installation, premier démarrage et dépannage documenté. Captures des écrans utiles ; ne pas inventer des chemins de fichier.
- Review : expérience proposée, exploration, combat, modes, limites et options de jeu ; distinguer synthèse documentaire et retour réellement testé.
- FPS : profils conseillés par objectif, description de chaque réglage, compromis visuels, latence et diagnostic des saccades. Tout chiffre de gain doit inclure matériel, résolution, version et protocole.
- Guide combat et guide complet : progression et exemples vérifiés ; liens vers les deux besoins distincts installation et performance.
- Aligner les conseils avec les notes officielles applicables. La page officielle présente des mises à jour récentes ; la date seule dans le titre ne garantit pas l'actualité du contenu.

## Étape 5 — Troisième vague : War Thunder et RAID

### War Thunder

- Retrouver le motif du noindex avant retrait. Conserver l'exclusion tant que la page ne répond pas aux critères éditoriaux.
- Transformer la présentation en guide PC/Mac concret : choix du client, création ou utilisation du compte, taille des téléchargements, réglages initiaux et première partie.
- Comparer Arcade, Realistic et Simulator par aides, apprentissage et usages ; illustrer un premier parcours.
- Expliquer recherche/progression, économie et erreurs de débutant avec sources officielles.
- Prérequis : séparer minimum/recommandé et client minimal/complet, Windows/Mac.
- Remplacer les recommandations hors sujet et le texte interne sur l'éligibilité paid search par des informations utiles au joueur.
- Après contrôle : indexabilité, canonical, sitemap et liens entrants pertinents. Aucune promesse de classement.

### RAID

- Répondre d'abord à PC/plateformes, intentions déjà visibles dans Search Console.
- Installation Plarium Play avec étapes et captures utiles ; connexion, synchronisation et récupération de progression documentées.
- Plateformes officielles contre plateforme de la campagne : explication éditoriale exacte, sans annoncer le lien affilié Windows comme offre Mac.
- Premier parcours de progression : équipe, ressources, équipement et erreurs courantes, avec exemples sourcés.
- Dépannage courant et limites du free-to-play.
- Ne pas promettre de pack de départ ou code promotionnel sans offre officielle actuelle et conditions explicites.
- Harmoniser la version allemande après validation du contenu source.

## Étape 6 — Reste du catalogue

Utiliser le registre de l'agent pour programmer des lots par jeu. Corriger d'abord les erreurs documentées, répétitions, attributions et faux marqueurs de preuve ; enrichir ensuite les guides selon leurs intentions. Les dix reviews noindex courtes repérées au cours de l'inventaire restent à qualifier individuellement.

Premier sous-lot de crédibilité : comparatif RPG aux blocs répétés, tier lists NTE/Endfield sans preuves suffisantes et prétendus tests Nikke sans protocole accessible. Ne pas attendre une traduction pour corriger ces défauts.

Quatre jeux ont une offre mais pas d'article D1 dédié : MU: Dark Epoch, Soul Land: Awakening World, Three Kingdoms: Strategy for the World et Zenless Zone Zero. Préparer des briefs après validation des conditions, de la demande et des sources ; ne pas les compter comme articles déjà audités. Soul Land RU et Three Kingdoms KR nécessitent une stratégie régionale et une relecture linguistique adaptée. L'incohérence GEO/palier MU doit être résolue avant décision commerciale.

Mech Arena et Arena Breakout: Infinite ont des articles mais aucune offre correspondante dans les 29 offres actuelles. Conserver leurs articles utiles et accès officiels ; vérifier qu'aucun lien ne leur attribue une campagne périmée ou un autre jeu.

Pour chaque jeu : présentation centrale et guides spécialisés reliés, seulement si les besoins sont distincts. Ne pas créer mécaniquement des dizaines de pages par jeu. Vérifier particulièrement tier lists, capacités, dates de sortie, récompenses, configurations et statistiques chiffrées.

## Étape 7 — Rédaction et validation des faits

- Brief par article : lecteur, question, requêtes réelles, plan H2/H3, sources et preuves à obtenir.
- Source primaire prioritaire : site éditeur, support, wiki officiel, notes de version. Consulter les sources avant de rédiger les passages factuels.
- Séparer constat vérifié, recommandation et résultat testé. Ne pas inventer une partie jouée, un benchmark, une compétence, une statistique ou une récompense.
- Supprimer le remplissage, les ouvertures génériques et paragraphes répétés avec `article-writing` et `stop-slop`.
- Auteur unique cohérent entre métadonnées, texte et signature. Retirer les faux commentaires et labels de test non justifiés lorsque leur absence de provenance est confirmée.
- Longueur dictée par le besoin : procédure courte complète acceptable ; guide approfondi plus long uniquement si chaque section apporte une information utile.
- Relecture des traductions avec terminologie officielle ; pas de traduction massive avant stabilisation des faits.

## Étape 8 — Médias, CTA et mesure

- Utiliser des captures réelles ou visuels officiels autorisés ; ne pas fabriquer une capture de gameplay pour servir de preuve.
- Stocker tout nouveau média dans R2 `nexrivium-media`, servir via `/media/<key>` et vérifier l'affichage avant publication.
- Examiner le CTA officiel du jeu avant tout changement visuel. Label anglais PLAY FREE pour les jeux free-to-play ; disclosure maintenue hors libellés marketing.
- Vérifier ID offre, slug, GEO, OS et destination sur article, bannières, popup et cartes.
- Examiner le clic historique NTE sur article Once Human ; ne pas déduire le jeu cliqué du titre de la page.
- Contrôler qu'une action éligible produit un seul événement GA4 et qu'un clic officiel reste distinct. Ne pas générer de faux clics partenaires payants pendant les tests.
- Mesurer par canal de session, page d'entrée, page du clic, jeu/offre, emplacement et appareil. Ne pas inventer une jointure GA4/AFBooster si l'identifiant nécessaire manque.

## Étape 9 — Livraison et critères d'acceptation

1. Sauvegarder pour chaque article la version D1 avant changement et préparer une version revue avec diff.
2. Préserver le stockage Astro/D1 ; aucun remplacement par des fichiers statiques qui contourneraient l'éditeur.
3. Tester rendu desktop/mobile, liens internes, médias, canonical, robots, métadonnées, auteur et absence de duplication.
4. Utiliser Node 22 conformément au projet et exécuter les contrôles pertinents à la modification. Tenir compte du worktree déjà chargé avant tout déploiement de code.
5. Publier par lot cohérent avec sauvegarde permettant la restauration, puis vérifier les URL publiques. Ce plan ne déclenche pas une publication.
6. Comparer des fenêtres complètes de 28 jours ; lecture intermédiaire après 14 jours. Les petits volumes rendent les taux instables.

Critère de fin par article : la question du titre reçoit une réponse autonome ; les étapes sont utilisables ; les assertions importantes ont une source ; les informations actuelles sont datées honnêtement ; les liens pointent vers le bon jeu ; le contenu, l'auteur et les médias sont cohérents ; les événements mesurés ne sont pas présentés comme des installations payées.
