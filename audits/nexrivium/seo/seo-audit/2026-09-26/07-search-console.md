# 07 — Google Search Console evidence

Data read on 2026-09-26 from the verified URL-prefix property `https://nexrivium.com/`. Performance period: 2026-08-05 through 2026-09-24.

## Search performance

| Metric | Result |
|---|---:|
| Clicks | 22 |
| Impressions | 2,123 |
| CTR | 1.0% |
| Average position | 12.9 |
| Query rows | 206 |
| Pages receiving impressions | 51 |

The site is already close to page-one visibility on average, but CTR is low. Improving titles/snippets on pages ranking around positions 8–20 is the fastest organic opportunity.

## Leading pages

| Page | Clicks | Impressions | CTR |
|---|---:|---:|---:|
| `/guides/once-human-stardust` | 5 | 472 | 1.1% |
| `/guides/where-winds-meet-fps-guide` | 4 | 255 | 1.6% |
| `/hardware/rtx-5080-5090-best-settings` | 3 | 366 | 0.8% |
| `/guides/once-human-endgame-weapon-calibration-guide` | 2 | 242 | 0.8% |
| `/guides/once-human-base-building-guide` | 1 | 133 | 0.8% |
| `/guides/nte-tier-list` | 1 | 107 | 0.9% |

Priority CTR pages are the RTX 5080/5090 settings guide, the weapon calibration guide and the base-building guide. Do not change their URLs.

## Query evidence

Current clicks are led by long-tail, task-oriented searches: Stardust farming, NTE tier list, Where Winds Meet VRAM optimization and Once Human weapon calibration. This validates the strategy of practical game guides and performance troubleshooting over generic game summaries.

## Geography and devices

- United States: 863 impressions / 5 clicks.
- United Kingdom: 151 / 1; Canada 88 / 1; Germany 79 / 1; Australia 67 / 1.
- Desktop: 1,274 impressions / 12 clicks.
- Mobile: 834 / 9.
- Tablet: 15 / 1.

Desktop is the largest segment, but mobile represents 39% of impressions and cannot be treated as secondary.

## Index coverage

- 57 pages indexed; 13 not indexed; report updated 2026-09-21.
- Eight URLs are “Discovered — currently not indexed”:
  - `/guides`
  - `/guides/arknights-endfield-complete-guide`
  - `/guides/where-winds-meet-martial-arts-combat-mastery`
  - `/hardware`
  - `/hardware/best-budget-gaming-monitors-under-300`
  - `/hardware/hags-rebar-ryzen-x3d-1percent-lows`
  - `/hardware/oled-gaming-monitors-2026`
  - `/reviews`
- Two legacy URLs return 404:
  - `/articles/articles/best-gaming-mice-2026.html`
  - `/articles/mechanical-keyboard-guide-2026.html`
- Two alternate pages have correct canonicals and one URL is excluded by `noindex`; these are not inherently defects.
- Sitemap was successfully read 2026-09-25 and reported 52 discovered URLs. The live crawl on 2026-09-26 found 55; allow Google to recrawl before treating the difference as an error.

## Remediation started 2026-09-26

- Both legacy 404s now return a direct `301` to their canonical replacement.
- Unrated game pages now emit `Article` instead of invalid `Review` structured data. This follows Google's requirement that a `Review` contain a genuine visible rating and a named reviewed item.
- The live sitemap returns HTTP 200, contains 55 URLs and includes all eight discovered/non-indexed URLs.
- Search Console validation is now **Started** for:
  - the eight “Discovered — currently not indexed” URLs;
  - the two former 404 URLs;
  - the four invalid review-snippet items.

## Rich results and GEO

- Breadcrumbs: 18 valid, 0 invalid.
- Review snippets: 0 valid, 4 invalid due to missing `itemReviewed` on Raid: Shadow Legends, Where Winds Meet, Once Human and Arknights: Endfield. Database verification found no editorial rating on these pages, so the compliant fix is to emit `Article` rather than fabricate `Review` data. `Review` markup is now reserved for pages with a visible rating and a named game.
- Generative AI Search report: 10 impressions across five pages. RTX 5080/5090 settings led with four impressions, followed by Where Winds Meet FPS with three.
- Core Web Vitals: insufficient field data on both mobile and desktop.
