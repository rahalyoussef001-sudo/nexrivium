# 02 — Technical SEO scorecard

Score: **84/100** (performance component provisional)

| Area | Status | Evidence / action |
|---|---|---|
| Crawlability | Pass | 55/55 sitemap URLs returned 200; robots permits major search and AI crawlers. |
| Index controls | Pass | Canonicals on all crawled pages; `noindex` articles excluded from sitemap. |
| Sitemap/RSS | Pass | Dynamic sitemap and RSS endpoints are present. |
| Structured data | Pass with improvements | JSON-LD on every crawled page; add author profile URLs and stronger publisher/entity references. |
| Internal links | Pass | No confirmed broken rendered link; topic-cluster component exists. |
| Affiliate attributes | Needs fix | Seven homepage offer links are server-rendered with `sponsored` but without `nofollow`; client JS adds it later. Emit both attributes in HTML. |
| Search snippet hygiene | Needs fix | 34/55 titles outside the audit's practical 30–65 character range; seven weak description lengths. |
| GEO access | Strong | `llms.txt`, crawlable HTML, schema, and explicit AI crawler rules are present. |
| Performance | Unverified | Chrome DevTools connector unavailable. Collect mobile/desktop LCP, INP, CLS and TTFB before claiming a pass. |

## Priority technical defects

1. Add `nofollow` server-side to all sponsored homepage links in `HeroSpotlight`, `SponsoredBanner`, `SponsoredPopup`, and `TrendingNowGames`.
2. Repair metadata fallbacks producing descriptions of 5–27 characters.
3. Normalize title templates so the brand suffix does not make editorial titles excessively long.
4. Redirect the two legacy `.html` 404 URLs to their current equivalents.
5. Fix `itemReviewed` on the four invalid Review snippets.
6. Strengthen links to the eight discovered-but-not-indexed pages and request indexing only after confirming content quality.

## Positive controls already in place

- One canonical and one H1 per page.
- No sitemap redirect chains or error URLs.
- Article images have alt text.
- `/admin` and `/api/admin` are excluded from crawling.
- Category mismatch routes use a permanent redirect.
