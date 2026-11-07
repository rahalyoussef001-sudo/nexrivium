# Publication Favicon Orange V3 & Effets Liquid Metal Universels — 31 octobre 2026

Publié sur le Worker principal nexrivium : `27d1a3c2-80f7-47c3-abe0-2d970d4ba646`.
Versions précédentes : `52f98bbb-3126-4e69-9e95-53de3f494a23`, `51974982-3a23-4095-b6ce-46ff0790af87`.

## Changements

- **Unification du favicon** : remplacement de l'ancien badge bleu esport ("N") par le symbole 3D stack orange V3 `#ff9230` en cohérence totale avec le header et le footer (`favicon.svg`, `favicon.png`, `favicon.ico`, `favicon-v3.*`).
- **Boutons Liquid Metal GPU 60/120 FPS Universels (21st.dev Johuniq)** :
  - Remplacement de l'interpolation CSS Houdini `@property` (sujette à des gels de repaint sous Safari/WebKit, Firefox et Chrome) par une **rotation physique continue accélérée par GPU** (`transform: rotate(360deg)` sur pseudo-élément `::before` avec `will-change: transform`).
  - Cœur obsidienne (`::after` à `inset: 2px`) formant une véritable bague liquide métallique de 2px animée sans à-coups à 60 ou 120 FPS.
  - Vitesse de rotation nominale à 3.5s, accélérant à 1.4s au survol (`:hover`, `:focus-visible`) avec amplification de la lueur ambre `#f69a4a`.
  - Application uniforme sur l'ensemble des CTA : `.game-button`, `.game-btn`, `.pill`, `.liquid-metal-btn`, `.btn-primary` et les bannières `.v3-creative`.
  - Variante secondaire cool chrome/argent sur les boutons secondaires (`.game-btn.secondary` et `.pill:not(.primary)`).
- **Enveloppement dynamique du texte (`ButtonEffects.astro`)** :
  - Détection et enveloppement automatique des nœuds de texte direct dans un `<span>` positionné au-dessus des couches pseudo-éléments (`z-index: 2`).
  - Ondulation fluide `@keyframes liquidRippleAnim` au point exact du clic gauche (`pointerdown`) ou au clavier (`Enter` / `Space`).
  - Dimensionnement optique proportionnel (`--ripple-size: 0.75 * max(w,h)`) pour une expansion radiale douce sans débordement.
- **Intégration `BaseLayout.astro`** : inclusion systématique du composant `<ButtonEffects />` pour l'ensemble des pages du site.

## Périmètre et sécurité

- Brouillon `admin-v3.html` et secrets `.dev.vars` exclus du paquet de déploiement conformément aux règles de gouvernance du projet.
- Worker LP et D1 inchangés (`/lp/arknights-endfield/` répond 200 et reste strictement isolé).
- Paquet figé et synchronisé sous `scratch/v3-favicon-effects-20261031/`.

## Recette et vérifications

- **Node 22.22.2** : `npm test` réussi (7 suites de tests : sécurité XSS, CAPI, plages vidéo, mesure, contrats d'affiliation, D1 éditorial).
- **Astro check** : 0 erreur, 0 avertissement, 20 hints.
- **Build Astro** : compilation serveur Cloudflare et bundling Vite réussis.
- **Recette de production (HTTP 200)** :
  - Accueil `/` (200, `liquidRotateGPU: true`, `liquid-ripple: true`)
  - Guides `/fr/guides/nte-steam-windows` et `/en/guides/where-winds-meet-windows-installation` (200)
  - Review `/reviews/once-human` (200)
  - Hardware `/hardware/rtx-5080-5090-best-settings` (200)
  - Favicons `/favicon.svg`, `/favicon.ico`, `/favicon.png` (200, SVG orange `#ff9230` vérifié)
  - Landing pages isolées `/lp/arknights-endfield/` (200, préservées intactes)
