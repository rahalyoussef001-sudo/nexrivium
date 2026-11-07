# Contrôle du design existant pendant l’enrichissement

Date : 2 novembre 2026. Analyse des composants actuels et du HTML public récupéré pendant l’audit. Aucun composant, style, réglage D1, LP ou Ads modifié par cet agent.

## Contrat de rendu confirmé

- `src/layouts/BaseLayout.astro` charge `src/styles/v3-approved.css`, puis `src/styles/v3-production.css`. Les corrections de cascade les plus tardives font partie du design existant ; ne pas recopier uniquement les premières règles CSS.
- La route standard `src/pages/[category]/[slug].astro` lit `body_html`, appelle `articlePresentation(rawHtml, title, dek)`, puis fournit `html`, `toc`, `heroHtml` à `ArticleShell`.
- `D1CampaignArticle.astro` suit le même parcours après nettoyage des anciens encarts et sélection des offres par GEO. Les wrappers Astro localisés restent des routes D1 utilisant ce shell.
- `articlePresentation` enlève le H1 capturé, normalise le HTML, retire les anciens blocs layout/TOC/ad identifiés, supprime les attributs `style` et `class` éditoriaux. La seule conversion de classe spécifique est `table-responsive` vers `table-wrap`.
- Les H2/H3 reçoivent un ID ; les collisions sont suffixées ; seuls les H2 alimentent le sommaire. Les liens internes vers anciens IDs doivent être contrôlés lors d’une réécriture.
- Le premier `<video>` est retiré du corps et devient `heroHtml`. Ajouter une vidéo au début du corps peut donc remplacer le hero actuel ; ce n’est pas un simple ajout au milieu de l’article.
- Le shell possède l’unique titre, le dek, l’auteur, la date et le temps de lecture, le hero, le résumé « At a glance », le sommaire, les placements B1/B2/B3, la fiche auteur et les slots related/languages.
- Le résumé affiché suit `verdict || dek || meta_description`. Vérifier les trois champs : changer uniquement le corps peut laisser une ancienne promesse dans le résumé.
- B2 est ajouté après la deuxième section complète ; trois H2 ou plus sont partitionnés avant le troisième. Ne pas contrôler cet emplacement en copiant une ancienne bannière dans D1.
- `GameFooterBanner` et `GameVideoPopup` sont montés hors du corps par la route ; leur état dépend de l’offre/GEO. Un contexte non éligible peut légitimement servir un lien officiel.

## Checklist d’édition

- [ ] Préserver les URL, la catégorie et le `game_id`/`game_slug` sauf correction motivée et validée.
- [ ] Écrire le corps en `p`, `h2`, `h3`, `ul`, `ol`, `li`, `table`, `thead`, `tbody`, `th`, `td`, `figure`, `img`, `figcaption`, `a` ; aucun layout propre à l’article.
- [ ] Aucun H1, header/footer/main, sommaire copié, carte auteur, note/rating, faux commentaire, bannière ou popup dans le nouveau corps.
- [ ] Aucun `<style>`, script, CSS inline, grille imbriquée, largeur fixe ni classe de design inventée. Ne pas ajouter des classes censées fournir une fonctionnalité : elles seront supprimées.
- [ ] Sections H2 autonomes et utiles ; H3 pour sous-étapes ; IDs anciens utiles conservés si possible et liens d’ancre testés.
- [ ] Tables sémantiques avec entêtes claires ; pas de colonnes artificielles de mise en page ; vérifier le défilement horizontal mobile.
- [ ] Cover/cover_alt/cover_source existants conservés quand exacts. Nouveau média uniquement après dépôt R2 et URL `/media/<key>` ; vérifier droit et provenance.
- [ ] Ajouter des captures explicatives seulement si elles apportent une preuve ou guident une action. Ne pas substituer une image décorative à un test absent.
- [ ] Aucun nouveau hero vidéo sans examiner l’extraction du premier `<video>` et la couverture existante.
- [ ] Conserver les disclosures du site ; éviter une deuxième disclosure entière dans le corps si la route la fournit déjà.
- [ ] Ne pas insérer de lien AFBooster historique à la main pour combler un GEO absent. Conserver la sélection live et le secours officiel.
- [ ] Si un CTA éditorial est indispensable, utiliser les données offre/GEO/OS validées et le label PLAY FREE pour un jeu gratuit ; conserver les attributs `data-offer-id`, `data-tracking-slug`, `data-placement`, `rel` requis par le mécanisme existant. Ne pas créer un second émetteur go2offer.
- [ ] Titre, dek, meta_description, verdict, rating/pros/cons et corps expriment la même promesse. Aucun « testé » ni benchmark sans protocole disponible.
- [ ] Auteur D1 cohérent avec attribution affichée et schema ; ne pas réinventer une biographie dans le corps.
- [ ] `published_at` conserve l’historique réel ; `updated_at` correspond à la révision réellement publiée, pas à la seule création d’un brouillon local.

## Contrôle avant publication

- [ ] Comparer avant/après dans le shell existant à 1440 px et 390 px ; titres longs, listes, tables et figures ne débordent pas.
- [ ] Vérifier présence et ordre des éléments approuvés : heading, hero, summary, B1, TOC, prose, B2, rail B3, auteur, related/footer/popup conditionnels.
- [ ] Un H1 ; H2/H3 cohérents ; sommaire sans titre principal/biographie/CTA parasites.
- [ ] Sur un GEO éligible puis `XX` : destination du bon jeu ; affilié seulement si autorisé ; lien officiel sinon ; pas de CTA vide.
- [ ] Les nouveaux textes ne changent pas les classes globales, couleurs, grille, polices, largeur de lecture, fréquence des ads ou comportement de popup.
- [ ] Vérifier canonical, hreflang et noindex. Ne pas retirer le noindex de War Thunder ou des stubs avant enrichissement et contrôle qualité.
- [ ] Vérifier le HTML final plutôt que seulement le Markdown : le normaliseur répare parfois les anciens blocs échappés et supprime du contenu de présentation.
- [ ] Contrôler événements naturels par destination réelle, pas par sujet de page : clic Once Human vers NTE historique ≠ clic d’offre Once Human.

## Corrections P0 précises de contenu/métadonnées

| ID | Constat dans l’export D1 courant | Correction proposée |
| --- | --- | --- |
| 1 | Auteur D1 Alex Mercer ; corps attribué à Marcus Vance | Garder l’auteur D1 tant que la responsabilité réelle n’est pas clarifiée ; retirer les bylines/biographies embarquées, laisser le shell attribuer. |
| 3 | Longs blocs NTE/Once Human/Endfield/WWM/RAID et FAQ répétés | Une occurrence par jeu et une seule comparaison ; supprimer le remplissage et les commentaires à origine non vérifiée ; vérifier dates, disponibilité et contrats avant conserver les CTA. |
| 5 | Deux classements contradictoires ; compétences/multiplicateurs et « end-game boss clears » sans protocole | Remplacer le classement prétendument mesuré par un guide de choix d’équipe tant que la base de tests n’existe pas ; ne pas recopier des classes/termes venant d’autres jeux. Changement de titre/dek/verdict correspondant. |
| 6 | Ville appelée Hesperia et ancien parcours bêta | Le site officiel situe NTE à Hethereau : corriger titre, dek, meta et corps ; remplacer le parcours bêta par accès actuel vérifié ; ne pas maintenir les réactions/tailles d’équipe non documentées. |
| 7 | Classement complet avec noms, éléments et compétences non sourcés ; ville Hesperia | Retirer le classement numérique/lettres sans évaluation vérifiable ; réorienter vers choix de personnages et lecture des kits. Les sources primaires consultées confirment Nanally et Hotori mais ne suffisent pas à valider toutes les mécaniques annoncées. |
| 9 | Auteur D1 Alex Mercer ; corps « By Marcus Vance » et carte Marcus Vance | Parent traite Once Human : supprimer attribution embarquée et conserver auteur D1 ou changer explicitement la responsabilité réelle ; métadonnées et source doivent rester cohérentes. |
| 18 | Auteur D1 Marcus Vance ; corps et bio Alex Mercer | Retirer les éléments d’auteur incorporés ; distinguer estimations de vrais benchmarks. |
| 28 | Review Endfield mélange aperçu, installation et vieux attribut d’offre `20116` dans le stockage | Réécrire le corps sémantique, conserver le shell ; retirer cet attribut historique du contenu, sans décider un nouvel ID hors matrice AFBooster validée ; renvoyer vers guide d’installation courant. |
| 33 | Titre « 120 FPS Unlock », chiffres de tests matériels, latence et gains de visée sans preuve | Retirer la promesse 120 FPS et les chiffres du titre/dek/verdict ; écrire un guide du client officiel, comptes et réglages réellement présents. Aucun unlock non officiel proposé. |
| 50 / 52 | Auteur D1 David Chen ; auteur intro Elena Rostova et bio Alex Mercer | Retirer les blocs auteur du corps ; preuves officielles pour capacités/moteurs PC ; pas de nouvelle attribution inventée. |

## Sources primaires consultées et bornes de preuve

- [NTE : présentation officielle Nanally](https://nte.perfectworld.com/en/article/news/gamenews/20240830/252474.html) : nom du personnage, ville Hethereau, Eibon et principe d’Anomaly commissions. Ne valide pas un rôle Cryo/healer ni une tier list.
- [NTE : maintenance officielle du 13 mai 2026](https://nte.perfectworld.com/en/article/news/gamebroad/20260512/262144.html) : Hotori S-Class et présence de tutoriels/événements datés. La fenêtre mai–juin est expirée ; ne pas en faire une promesse actuelle de récompenses ou de disponibilité.
- [Endfield : site officiel](https://endfield.gryphline.com/en-us) : Talos-II, exploration et AIC automatisant équipement, explosifs, batteries et matériel tactique. Cette source ne démontre pas nos anciennes valeurs de dégâts, classements ou multiplicateurs.
- [NIKKE : téléchargement officiel PC](https://nikke-en.com/download.html) : point d’entrée de téléchargement ; sa FAQ a une enveloppe dynamique dans l’outil, pas un texte exploitable confirmant 120 FPS ou les besoins matériels. Ne pas transformer ce manque de preuve en affirmation « 120 FPS impossible » : retirer la promesse non validée et vérifier le client/version.

Les propositions sous `scratch/editorial-20261102/critical/` sont des brouillons éditoriaux et dossiers de correction, pas des contenus déjà publiés. Aucune nouvelle mise en page ou règle CSS n’est nécessaire pour les intégrer au shell actuel.
