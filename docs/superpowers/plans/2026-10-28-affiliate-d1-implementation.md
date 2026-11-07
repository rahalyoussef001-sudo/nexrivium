# Parcours affilié et articles D1 — Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. Spec: règles validées dans ce chat et audits/ga4-gtm-gads-deep-audit-2026-10-28.md.

**Goal:** Réparer la mesure, appliquer la conversion par compatibilité d'offre et rendre tous les guides publiés depuis D1 dans Astro.
**Architecture:** Migration additive d'articles avec langue, URL stable, groupe de traduction et offre. Un rendu Astro D1 pour les routes localisées ; catalogue d'offres normalisé pour sélectionner l'événement. Runtime analytique commun et configuration GTM préparée séparément, sans publication implicite.
**Tech Stack:** Astro, TypeScript, Cloudflare D1, Node 22.22.2.

## Contraintes et décisions

- Offre Windows : un seul go2offer pour un clic Windows. Offre Windows/Mac : un seul go2offer_all pour Windows ou Mac. Mobile/autre : aucune conversion desktop. GA4 peut conserver un nom analytique go2offer avec OS/offre/event_id.
- Navigation vers une offre éligible indépendante du consentement et de la disponibilité des outils de mesure.
- Articles et traductions publiés dans D1 ; URLs existantes préservées ; absent de D1 implique absence de publication de la route.
- Préserver les changements préexistants. Branche codex/affiliate-d1-unification ; instantanés privés des fichiers modifiés. Pas de commit global.
- Produire migration et configuration distantes inspectables avant publication. Aucun changement de budget, objectif Ads ou fournisseur payant de traduction implicite.

## Tâches

1. [ ] Tests puis corrections de la sélection d'événement par offre, envoi Google global et contexte. Ajouter tests sur scripts compilés et OS/consentement.
2. [ ] Tests puis corrections pays/consentement serveur/cache, cohérence offre disponible/destination, indépendance de la navigation.
3. [ ] Migration D1 additive, requêtes/URLs/navigation et renderer Astro de guides localisés. Capturer le contenu actuel, retirer scripts et CTA statiques de l'import, réinjecter les CTA depuis l'offre courante. Tester publication/brouillon, langues, canonical, hreflang et absence de doublons d'URL.
4. [ ] Préparer export GTM privé : conversion globale desktop avec filtrage par compatibilité, suppression doubles déclencheurs, garde Meta et contexte GA4. Vérifier contre export courant sans publication.
5. [ ] Tests, check, build, recette navigateur locale, Graphify, revue indépendante et rapport des changements. Préparer la migration distante et le rollback pour validation finale.

## Review Focus

- Un Windows sur une offre Windows/Mac ne doit pas convertir deux fois.
- Un Mac/mobile sur une offre Windows ne doit pas produire de conversion Windows.
- Consentement refusé ne doit pas annuler un premier clic éligible.
- Route traduite publiée sans D1, mauvais canonical ou lien de carte vers le slug interne.
- Migration qui écrase un article édité, expose un secret ou importe des scripts/CTA régionaux périmés.
