# Nexrivium — état des lieux et plan de projet

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement each approved implementation plan task-by-task. This document is the project roadmap; detailed implementation plans follow per subsystem.

**Goal:** Fiabiliser les parcours et la mesure, puis améliorer le média à partir de preuves vérifiables.

**Architecture:** Conserver Astro SSR et les composants communs, Cloudflare Workers, D1, R2 et KV. Traiter séparément parcours affilié, mesure, design et contenu pour livrer des changements indépendants.

**Tech Stack:** Astro 7.3.5, TypeScript, Node 22.22.2, Cloudflare Workers/D1/R2/KV.

**Spec:** Demande du propriétaire du 28 octobre : inventorier ce qui existe et ce qui reste à faire. Sources : audits/project-audit-2026-10-26.md, audits/site-improvement-plan-2026-10-26.md, audits/site-measurement-delivery-2026-10-26.md, design/REVIEW-v3.md et sources locales relues le 28 octobre.

## Contraintes

- Aucun changement de production ou de campagne dans cette phase de planification.
- Préserver les travaux locaux existants et la structure du site.
- Médias nouveaux dans nexrivium-media, références /media/<key>.
- CTA de jeu inspiré du site officiel ; PLAY FREE pour les jeux réellement gratuits, sans mention de commission dans le bouton ; disclosure conservée.
- Les clics go2offer ne prouvent pas des installations ou commissions.
- Utiliser Node 22.22.2 pour la validation ; graphify update . après modification du code.
- Les observations ci-dessous sont locales ou documentées. Aucun compte de production ni test complet n'a été relu/exécuté le 28 octobre dans cette phase.

## Inventaire

| Domaine | Existant | État de preuve |
|---|---|---|
| Site | Accueil, catégories, articles, recherche, auteurs, pages légales | Sources présentes |
| Affiliation | Catalogue, géo-éligibilité, guides localisés, route /play, postback | Sources présentes ; incohérences ci-dessous |
| Infrastructure | Workers, D1, R2 média, KV, administration et MCP | Configuration locale présente ; état distant à relire |
| Mesure | Navigation, recherche, lecture, visibilité CTA, clics officiels/affiliés | Publication du 26 octobre documentée ; réception naturelle GA4 encore à confirmer |
| Qualité | Tests sécurité/CAPI/vidéo/mesure, contrôle Astro et build | Livraison du 26 : PASS, Astro 0 erreur/0 avertissement/11 hints ; pas une exécution du 28 |
| Design V3 | Home et article autonomes, générateur, rapport QA | Maquettes locales du 27 ; intégration Astro non réalisée |
| SEO | Audits GSC, plan d'amélioration, recherche de piliers | Documents existants ; priorités à rapprocher des données récentes |
| Git | Dernier commit bc01366 du 28 septembre | Nombreux changements d'octobre modifiés/non suivis, constat actuel |

## Review Focus

1. UE/UK sans cookie : ne pas autoriser implicitement les traitements publicitaires optionnels ; navigation conservée.
2. Pays fourni dans l'URL : ne pas permettre de contourner l'éligibilité partenaire.
3. Offre ancienne seule disponible : ne pas afficher un CTA visant une autre offre indisponible.
4. Deux visiteurs de pays différents : ne pas partager un HTML personnalisé incompatible.
5. Clic ou événement de test : ne pas le présenter comme conversion commerciale réelle.

## Lot 1 — sécuriser le parcours affilié (priorité immédiate)

**Fichiers :** src/pages/[slug]/play.ts, src/components/EndfieldInstallGuide.astro, src/lib/offer-geo.ts, src/middleware.ts, src/components/ConsentBanner.astro, src/layouts/BaseLayout.astro, scripts/test-project-security.mjs.

**Constats relus :** play.ts:116 accepte geo/country ; lignes 246–248 considèrent l'absence de denied comme consentement. EndfieldInstallGuide accepte 20331 ou 20333 pour afficher les CTA, mais cible 20333. middleware.ts:30 déclare un cache partagé HTML.

- [ ] Écrire un plan détaillé dédié avec politique régionale commune et matrice absence/granted/denied pour UE/UK/hors région, ainsi que navigation après refus.
- [ ] Ajouter des tests qui échouent sur les contournements pays et le consentement implicite actuel, puis appliquer les corrections minimales.
- [ ] Relire le catalogue D1 courant en lecture seule avant de fixer l'offre canonique Endfield ; tester ancienne offre seule, nouvelle seule, aucune et pays inéligible.
- [ ] Relire les règles Cloudflare effectives ; choisir absence de cache partagé ou segmentation prouvée. Tester deux pays et préservation des réponses privées.
- [ ] Valider npm run check, npm test, npm run build sous Node 22.22.2, puis Graphify. Aucun clic partenaire artificiel.

**Acceptation :** les cinq classes de risque pertinentes sont couvertes, comportement régional cohérent, CTA affiché et destination éligible alignés.

## Lot 2 — confirmer la mesure reçue (en parallèle logique du lot 1)

**Fichiers de référence :** docs/site-measurement.md, src/lib/measurement.ts, scripts/test-site-measurement.mjs, audits/site-measurement-delivery-2026-10-26.md.

- [ ] Relire GA4/GTM en lecture seule : page_type et paramètres sur trafic naturel depuis la publication du 26 ; conserver date, fuseau et fenêtre.
- [ ] Vérifier réception et déduplication par famille de pages et appareil ; distinguer commandes locales et réception distante.
- [ ] Conserver brut et segmenté pour direct/Singapour, sans suppression historique ni blocage de pays automatique.
- [ ] Rapprocher dépenses Ads, clics et conversions partenaire approuvées ; signaler les données manquantes au lieu d'inventer un ROAS.

**Acceptation :** rapport daté distinguant événement navigateur, réception GA4, conversion Ads et commission validée. Une fenêtre courte reste descriptive.

## Lot 3 — rendre les versions reproductibles

**Fichiers :** DEVELOPMENT.md, package.json, scripts/node22.ps1 et groupes de changements métier existants.

- [ ] Inventorier les changements par chantier et exclure secrets, exports privés et fichiers temporaires des lots proposés.
- [ ] Préparer des diffs cohérents et associer les versions Workers documentées à leur source quand la preuve est disponible.
- [ ] Vérifier un environnement Node 22 reproductible et corriger le lanceur si son échec est reproduit.
- [ ] Produire des commits ciblés seulement dans le périmètre approuvé ; ne pas embarquer tous les changements par un ajout global.

**Acceptation :** chaque livraison possède source identifiable, validation et point de retour ; les modifications non concernées restent préservées.

## Lot 4 — valider puis intégrer la V3

**Fichiers :** design/nexrivium-home-v3.html, design/nexrivium-unified-article-v3.html, design/QA-interactions-v3.md ; puis src/pages/index.astro, src/pages/[category]/[slug].astro et composants/layouts communs selon design approuvé.

- [ ] Présenter les deux maquettes au propriétaire et enregistrer les critères acceptés, sans changer la structure actuelle.
- [ ] Consolider les captures et contrôler clavier, focus, contraste/accessibilité, recherche, menu, sommaire, vidéos et popup à 375/768/1440 px.
- [ ] Écrire un plan d'intégration dédié des styles validés vers Astro en préservant contenu D1, géo, consentement, disclosure et mesure.
- [ ] Comparer les modèles locaux intégrés avec les maquettes et vérifier absence de doublons d'événements.

**Acceptation :** validation visuelle explicite, parcours fonctionnels et absence de régression de mesure. Publication séparée après résultat inspectable.

## Lot 5 — améliorer contenu et navigation

**Sources :** audits/site-improvement-plan-2026-10-26.md et audits/nexrivium/keyword-research/2026-10-27-plan-editorial-piliers.md.

- [ ] Rafraîchir GSC et inventorier les URL/contenus D1 avant de créer des pages ou modifier des slugs.
- [ ] Examiner deux dossiers pilotes : Once Human et performance PC ; confirmer leur priorité avec impressions, requêtes, intention et qualité existante.
- [ ] Préparer briefs distincts piliers/satellites, réponses vérifiables et liens contextuels utiles dans les deux sens ; ne pas imposer de plafond arbitraire de liens.
- [ ] Traiter ensuite WWM, puis NTE/RAID selon les résultats ; vérifier les avertissements sitemap et inspections prioritaires.
- [ ] Distinguer volume moyen et historique mensuel, concurrence publicitaire et difficulté SEO ; ne pas déduire la rentabilité du CPC.

**Acceptation :** pas de doublon de page, URL préservées ou redirections préparées, sources factuelles et mesure avant/après comparable.

## Séquence proposée

1. Parcours affilié + confirmation de mesure.
2. Traçabilité des versions avant livraison des corrections.
3. Validation V3 puis intégration locale.
4. Deux dossiers SEO pilotes et navigation, puis bilan avant extension.

Ces lots sont une feuille de route, sans estimation calendaire engagée. Chaque sous-projet reçoit son plan d'implémentation détaillé avant modification.

## Revue du plan

- [x] Les éléments déjà livrés ne sont pas présentés comme manquants.
- [x] Les résultats du 26/27 ne sont pas présentés comme vérifications du 28.
- [x] Les risques du parcours sont confirmés dans les sources actuelles.
- [x] Le design local est distinct de la production et les clics distincts du revenu.
- [x] Les lots définissent des livrables et critères d'acceptation indépendants.
