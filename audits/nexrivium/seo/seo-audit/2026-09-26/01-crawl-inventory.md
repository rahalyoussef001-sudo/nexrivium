# 01 — Crawl inventory

## Coverage

| Metric | Result |
|---|---:|
| Sitemap URLs | 55 |
| URLs crawled | 55 (100%) |
| HTTP 200 | 55 |
| Crawl errors | 0 |
| Redirects in sitemap | 0 |
| Missing canonical | 0 |
| Missing title | 0 |
| Missing meta description | 0 |
| Pages without exactly one H1 | 0 |
| Images without alt in rendered HTML | 0 |
| Pages without JSON-LD | 0 |
| Duplicate titles/descriptions | 0 / 0 |

The sitemap correctly contains the homepage, four category hubs and the 50 indexable articles. The 10 published `noindex` articles are absent from it. This is the right behavior.

## Internal-link validation

Sixty-one unique internal targets were discovered. One apparent 404 (`/${item.url}`) came from a JavaScript template embedded in the search modal and is not a rendered navigation link; it is a crawler false positive. No confirmed broken rendered internal link was found.

## Inventory shape

- 60 published articles: 22 reviews, 16 guides, 16 hardware, 6 news.
- 50 indexable articles and 10 intentionally excluded reviews.
- 33–46 internal links per crawled article/page, indicating strong baseline discoverability.
- Article templates expose Article/Review schema; global pages expose WebSite/Organization schema.

## Crawl limitation

Search Console reports 57 indexed and 13 non-indexed URLs. Eight are discovered but not indexed, while the submitted sitemap was successfully read on 2026-09-25 with 52 discovered pages. See `07-search-console.md`.
