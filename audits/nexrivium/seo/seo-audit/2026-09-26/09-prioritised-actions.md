# 09 — Prioritised actions

| Priority | Action | Impact | Effort | Owner | Success measure |
|---:|---|---|---|---|---|
| P0 | Keep automated AFBooster imports `noindex` until the editorial quality gate passes | Very high | M | Editor + SEO | 0 thin affiliate pages newly indexed |
| P0 | Fix the four invalid Review snippets by adding valid `itemReviewed` entities | High | S–M | Developer | 4 valid / 0 invalid after Google validation |
| P0 | Add 301 redirects for the two legacy `.html` 404 URLs | High | S | Developer | Both old URLs resolve to the correct current article |
| P0 | Audit GA4/GTM collection, Consent Mode, internal traffic and `(not set)` landing sessions | Very high | M | Analytics + Developer | Trustworthy channel/session/event baseline |
| P0 | Restore the production GA4 Data API secret | High | S | Analytics Admin | Custom admin dashboard works; Search Console link completed 2026-09-26 |
| P0 | Fix 7 homepage sponsored links to emit `nofollow sponsored` server-side | High | S | Developer | 0 sponsored links missing either attribute in raw HTML |
| P0 | Repair seven weak meta descriptions and generic `/reviews/review` URL | High | S–M | SEO + Developer | Valid unique snippets; 301 preserves old URL |
| P1 | Rewrite the 34 outlier titles, starting with category hubs and titles over 75 chars | High | M | SEO Editor | Better CTR; fewer Google title rewrites |
| P1 | Optimize snippets on high-impression/low-CTR pages, starting with RTX settings and Once Human guides | High | M | SEO Editor | Site CTR rises from the 1.0% baseline |
| P1 | Improve and internally reinforce the eight discovered-but-not-indexed URLs | High | M | SEO + Editor | Priority URLs move into the index |
| P1 | Publish author, About, editorial policy, methodology and corrections pages | High | M | Publisher + Editor | Every byline links to an indexable author entity |
| P1 | Upgrade ten noindex game reviews with first-hand evidence, sources and GEO/platform facts | High | L | Gaming Editor | Each page passes gate before indexing |
| P1 | Add reproducible benchmark blocks and original visual evidence | High | L | Hardware Editor | Test rig/method/date/data visible on benchmark pages |
| P1 | Measure mobile/desktop CWV through Chrome DevTools and field data | High | M | Developer | LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at p75 |
| P2 | Build priority game clusters rather than isolated offer pages | Medium-high | L | Content Lead | 4–5 useful pages per strategic game |
| P2 | Establish backlink baseline and digital PR around original benchmarks | Medium-high | M–L | SEO/PR | Growth in relevant referring domains |
| P2 | Add visible “tested/verified on” and material update notes | Medium | M | Developer + Editor | Freshness evidence on every review/benchmark |
| P2 | Reconcile GA4 `go2offer` unique clicks with Nexrivium and AFBooster click IDs | High | M | Analytics + Affiliate Manager | Click counts and attribution agree by click ID |
| P3 | Monitor AI crawler access and citation/referral traffic | Medium | S | SEO | No accidental blocking; GEO landing pages identified |

## Update caution

Google's September 2026 spam update began on 2026-09-24. Implement clear quality and technical fixes now, but do not diagnose short-term volatility as a site-specific penalty until rollout is complete and at least 7–14 days of stable data are available.
