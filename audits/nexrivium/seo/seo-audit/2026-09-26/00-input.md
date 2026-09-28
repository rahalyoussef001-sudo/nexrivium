# Nexrivium SEO audit — input

- Audit date: 2026-09-26
- Site: https://nexrivium.com/
- Market: international PC gaming publication; Windows-first, selected Mac offers
- Revenue model: affiliate offers from AFBooster plus paid acquisition
- Search goals: Google Search, Google Ads landing quality, AI Overviews/GEO visibility
- Geo rule: show a game offer only where that offer is allowed
- Content inventory: 60 published articles; 50 indexable; 10 intentionally `noindex`
- Live offer inventory: 27 AFBooster offers at the time of audit
- Crawl scope: every URL in the production sitemap, plus internal-link discovery

## Evidence used

1. Full live crawl of the 55 sitemap URLs.
2. Source-code review of templates, structured data, affiliate links, robots, sitemap, RSS and `llms.txt`.
3. D1 editorial inventory and author records.
4. Current official Google Search documentation.

## Official references

- Google Search spam policies: https://developers.google.com/search/docs/essentials/spam-policies
- Writing high-quality reviews: https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews
- Optimizing for generative AI features: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google Search Status Dashboard: https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history

## Constraints

- Search Console ownership was validated and live Search Console and GA4 property `553024370` reports were read through authenticated browser sessions. The production Worker still lacks `GA4_SERVICE_ACCOUNT_JSON`, so its custom admin Data API dashboard remains unavailable even though the GA4 web property is collecting data.
- No Ahrefs/Semrush/Majestic export was supplied, so referring domains and toxic-link signals remain unverified.
- The Chrome DevTools performance connector required by the `web-perf` procedure is unavailable; no Lighthouse/Core Web Vitals score is claimed.
- Local SEO is not applicable to this international online publication.
