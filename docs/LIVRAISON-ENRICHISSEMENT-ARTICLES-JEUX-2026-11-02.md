# Livraison — enrichissement des articles de jeux

Mise à jour du 3 novembre 2026 : à la demande explicite du propriétaire, Tiles Survive est désormais indexable (`noindex=0`). Sa page publique et sa présence dans le sitemap ont été vérifiées. Les mentions de trois exclusions ci-dessous décrivent l'état initial de livraison ; seules Ragnarok et World of Tanks HEAT restent exclues. Aucun contenu ni réglage commercial Tiles n'a été changé pour cette correction.

## Résultat publié

Les **54 articles du périmètre audité ont été révisés et publiés dans D1**, sur leurs URL existantes. Ce total comprend 49 pages directement liées aux jeux (15 versions localisées incluses), deux sélections multijeux et trois contenus adjacents. Aucun nouvel article n'est artificiellement compté dans ce total.

Lots :

| Lot | Articles |
| --- | ---: |
| Once Human : construction, calibration, Stardust, présentation, progression | 5 |
| Where Winds Meet et RAID, dont les guides anglais/allemand | 7 |
| Corrections critiques : comparatifs, NTE, Endfield, NIKKE, hubs | 9 |
| Catalogue : anciennes ébauches, hors Ragnarok | 9 |
| Autres présentations : NTE, comparaison, Star Trek, Arena Breakout, Mech Arena, Wuthering Waves | 6 |
| GTA VI, Zero Company, moteurs et guides Endfield/NTE anglais | 5 |
| Logistique Endfield | 1 |
| Endfield localisé, Genshin japonais, installation Mech Arena | 6 |
| NTE : allemand, japonais, coréen, français, italien | 5 |
| Ragnarok : identité régionale documentée et présentation révisée | 1 |
| **Total** | **54** |

Le contenu distingue faits sourcés, recommandations éditoriales et mesures réellement disponibles. Les anciens chiffres de performance non prouvés, classements contradictoires, promesses périmées et signatures contradictoires dans le corps ont été remplacés dans les articles concernés. Les procédures d'installation distinguent Steam des clients éditeurs.

## Design conservé

- Aucun composant Astro, CSS, police, token, disposition ou ordonnanceur de popup n'a été modifié pour cette publication.
- Les contenus utilisent le gabarit `ArticleShell` existant et ses placements B1/B2/B3 ; aucun nouveau gabarit publicitaire n'a été stocké dans D1.
- Les 54 HTML publics conservent exactement le même hash des blocs de styles que les HTML sauvegardés avant réécriture.
- Les couvertures et médias éditoriaux existants restent en place. Les anciennes publicités capturées à l'intérieur des corps localisés ne sont pas réinjectées ; les composants du gabarit fournissent les emplacements actuels.
- Aucun nouveau média ni image de gameplay fictive n'a été créé. Les guides proposent des procédures et exemples sourcés ; ils ne sont pas présentés comme une campagne de tests en jeu ou de nouveaux benchmarks.

## Corrections SEO et d'offre

Sept anciennes pages-ébauches enrichies sont redevenues indexables : Enlisted, Foundation, Infinity Kingdom, Project Entropy, Rise of Kingdoms, War Thunder et World of Sea Battle. Leur présence dans le sitemap a été contrôlée. L'indexabilité ne signifie pas une indexation ou une position déjà obtenue dans Google.

Trois pages restent volontairement `noindex` :

- **Ragnarok** : l'identité World Journey / The New World est désormais documentée par Gravity et l'article est révisé. La destination exacte de la variante commerciale AFBooster reste à valider.
- **Tiles Survive** : les sources publiques de l'éditeur consultées ne suffisent pas à certifier la distribution Windows proposée par la campagne.
- **World of Tanks HEAT** : la description de l'offre interdit le trafic de moteurs de recherche malgré une liste générique contradictoire. Aucune nouvelle autorisation commerciale n'a été inventée.

L'article d'installation Mech Arena, ID61, avait `offer_id=20305`, qui désigne désormais Once Human. Cette référence a été retirée ; aucun remplacement par une offre d'un autre jeu. L'article RAID allemand, ID75, référence désormais l'offre actuelle `20330` au lieu de `20243`. Ces corrections sont limitées aux deux lignes vérifiées. Les règles globales de sélection GEO/OS n'ont pas été modifiées.

Les descriptions SEO ont été alignées sur les nouveaux contenus. Les résumés visibles ont également été actualisés via `verdict`/`dek`, pour éviter de conserver une promesse supprimée dans le corps.

## Vérifications effectuées

- **54/54 URL : HTTP 200**, un titre principal correct, description attendue (avec troncature normale du gabarit), sommaire et ancres valides.
- **54/54 pages : styles conservés**, selon comparaison des blocs CSS avant/après.
- **28 destinations éditoriales internes uniques : HTTP 200**. Les liens `/play` et partenaires n'ont pas été suivis par ce contrôle.
- Contrôle navigateur du gabarit en **1440 px** sur War Thunder et **390 px** sur Endfield japonais : police existante, aucun débordement horizontal, sommaire fonctionnel. Le contexte japonais utilise la langue du navigateur adaptée pour éviter la redirection linguistique normale.
- Contrôles existants sous **Node 22.22.2** : `test-d1-editorial.mjs` et `test-affiliate-routing.mjs` réussis.
- Le sitemap inclut les pages rouvertes à l'indexation et exclut les trois pages conservées en réserve.
- Aucun clic partenaire de test, aucune installation ni conversion artificielle n'a été généré.

Les contrôles de rendu ne constituent pas une certification linguistique native de chaque traduction, ni une validation expérimentale de chaque conseil de jeu. Les faits sensibles ont des références éditeur ; les recommandations sont présentées comme telles.

## Sauvegardes et traçabilité

Sous `scratch/editorial-20261102/`, chaque `release-<lot>/` contient :

- `before.json` : sauvegarde D1 avant publication du lot ;
- `review.json` et HTML par article : version préparée ;
- `applied.json` : journal des mutations via l'outil dédié `update_article` ;
- les résultats publics et contrôles dans `live/` et `live-verification.json`.

L'export initial complet est `scratch/game-articles-d1-20261102.json`. Les changements ciblés de métadonnées/robots/offres ont été appliqués par D1 natif, avec SQL conservé. Le MCP SQL est resté en lecture seule ; aucune restriction de cet outil n'a été modifiée. Le fichier de restauration préparé n'est pas exécuté automatiquement.

## Limites et suivi

Le projet LP séparé, les campagnes Ads, GTM, les budgets et le code déployé n'ont pas été modifiés. Cette livraison porte sur les articles existants. Les quatre jeux sans article dédié identifiés dans l'audit restent des sujets de briefs futurs, pas des créations promises comme publiées ici.

Les GEO et conditions commerciales contradictoires restent signalés dans `docs/AFBOOSTER-GEOS-2026-11-02.md`. Les modifications ne supposent pas leur résolution et ne changent pas les règles globales de ciblage.

Suivre des fenêtres comparables dans Search Console et GA4 : impressions/clics par URL, sessions Organic Search, clics affiliés par **offre réellement cliquée**, clics officiels séparés et conversions AFBooster seulement lorsqu'une attribution fiable est disponible. Aucune hausse de trafic ou de revenu n'est encore établie par cette publication.
