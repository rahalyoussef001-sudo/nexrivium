# Performance & Core Web Vitals Specialist Findings

**Domain:** nexrivium.com  
**Category Score:** 88 / 100  

## Key Audit Checks

### 1. Architecture & Rendering
- **Static SSG:** Lightweight HTML/CSS/JS without client-side framework bloat ensures low TTFB.
- **Resource Preconnecting:** Preconnect hints for Google Fonts (`fonts.googleapis.com` & `fonts.gstatic.com`).
- **Cumulative Layout Shift (CLS):** Zero layout shifts thanks to rigid CSS grid and flex layout wrappers.

### 2. Payload Bottlenecks
- **Uncompressed PNG Assets:** Several gameplay screenshot assets in `/assets/` are very large (up to 7.9MB each):
  - `endfield_gameplay.png`: ~7.9MB
  - `once_human_gameplay.png`: ~7.9MB
  - `where_winds_meet_gameplay.png`: ~3.6MB
  - `hero_bg.png`: ~1.07MB

## Action Plan & Fixes
1. **WebP/AVIF Conversion:** Compress PNG assets to WebP format, target <300KB per image asset.
2. **Hero Image Preload:** Add `<link rel="preload" as="image" href="assets/hero_bg.png">` in `index.html`.
