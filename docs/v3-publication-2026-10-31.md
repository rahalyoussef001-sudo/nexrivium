# Publication V3 — 31 octobre 2026

Mise à jour ultérieure : [correction des boutons PLAY FREE et du footer](v3-cta-footer-correction-2026-10-31.md), version `a423106c-c9fb-45e7-810f-55d2861b4a2e`.
Dernière mise à jour : [favicon orange V3 et boutons liquid metal](v3-favicon-effects-2026-10-31.md), version `52f98bbb-3126-4e69-9e95-53de3f494a23`.

La V3 du blog est publiée sur https://nexrivium.com/.

## Version et périmètre

- Worker principal : `701b7905-fa1a-4eaa-bf6e-9ba231e2ee3d`, 100 % du trafic.
- Retour arrière : `ee0e86be-d196-4404-a9e6-b7db2d1e2f79`.
- Worker LP séparé inchangé : `315263cb-a25b-471b-b9a3-b3b4b69972fc`, relu après publication.
- Aucun changement de campagne Ads, de configuration GTM ou de contenu éditorial D1. Le catalogue AFBooster a été resynchronisé le31 octobre à13:30:18 UTC.
- Un brouillon `public/admin-v3.html` apparu pendant la préparation a été exclu du paquet final ; sa source locale est conservée. La première version V3 intermédiaire `7aa5ee41-e10b-4ad0-be10-91d330e8c9cb` a été remplacée par la version finale ci-dessus.

## Comportement livré

Accueil V3, header/dock, bandeau compact de suivi RSS, rails des derniers articles lus depuis D1. Carrousel de23 jeux distincts :29 offres AFBooster, hors DHgate/Stopwatt/Opera GX et variantes régionales regroupées. Cartes visibles pour tous les jeux ; CTA partenaire selon l'éligibilité par pays. Rotation des jeux et vidéos du hero toutes les3 secondes, commandes manuelles et pause.

Articles : typographie agrandie, colonne publicitaire160px, créatifs entièrement cliquables, popup compacte420px maximum après3 secondes et une seule apparition par article/session ; bannière flottante après20% du scroll, centrée sur le texte, masquée pendant un dialogue. Contenu, URL, canonical et alternates préservés. Correspondance20305 corrigée vers Once Human ; les liens RAID utilisent l'offre actuelle20330 quand éligible.

Les médias existants sont conservés. Quatre jeux attendent leurs nouveaux visuels et affichent une carte nominative : MU: Dark Epoch, Soul Land: Awakening World, Three Kingdoms: Strategy for the World, Zenless Zone Zero. Aucun faux formulaire d'inscription à une newsletter : le bandeau renvoie au RSS fonctionnel.

## Vérifications

- Node22.22.2 : Astro check0 erreur/0 avertissement (20 hints), suite du projet et test du catalogue réussis, build réussi.
- Relecture indépendante : cinq corrections appliquées, aucun autre blocage relevé.
-19 médias contrôlés HTTP200 ; aucune image cassée observée lors de la recette navigateur.
- Local : accueil1440 et390px, article1024/900/390px. Footer visible sans chevauchement : à900px, bord droit661px contre sidebar693px.
- Production : accueil200,23 cartes et un H1, rotation observée, nom Once Human correct ; largeur mobile390px sans débordement.
- Production : articles NTE FR, WWM EN, Once Human, hardware et news200 ; canonical NTE inchangé, un H1 et aucun débordement sur l'article mobile testé.
- Sitemap, RSS et trois LP historiques200, sans redirection vers des articles. Worker LP relu et inchangé.
- Aucun clic partenaire réel ni conversion commerciale de test effectués. Cette recette ne certifie pas une installation, une commission ou la réception finale des conversions.

Paquet figé, empreintes, journaux et recette sous `scratch/v3-release-20261030/`. Les secrets `.dev.vars` sont exclus du paquet figé.
