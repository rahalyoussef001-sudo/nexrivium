# Nexrivium: website audit and 90-day action plan

Audit date: September 17, 2026. Business: affiliate acquisition for downloadable Windows games, with selected Mac offers.

## Recommendation

Keep the visual identity and underlying platform. Do not scale Google Ads yet. Resolve software-advertising eligibility, repair the affiliate attribution chain, and make the editorial experience trustworthy before buying traffic. Focus organic growth on a small set of games you can actually test and maintain.

The design looks more mature than several of the workflows behind it. The biggest opportunity is to close that gap, not add more promotional widgets or generate more broad gaming articles.

## Scope and limitations

- Crawled all 52 sitemap URLs: homepage, four category pages, 47 articles. All returned HTTP 200.
- Checked additional legal, legacy, invalid, pagination, and internal-link destinations. Found 18 unique broken internal destinations linked from successful pages.
- Inspected the homepage and a flagship review in the browser; tested search and cookie controls; inspected the NTE review at 390px mobile width.
- Reviewed application templates, content queries, affiliate redirects, postbacks, analytics aggregation, consent, admin authentication, content-management tools and database schema.
- Local `npm run check`: 62 files, zero errors, zero warnings, 13 hints in its final summary. This is a static check, not a full production integration test.
- Local code contains extensive pre-existing uncommitted migration changes. Code findings describe the supplied checkout; matching live behavior is explicitly identified below.
- No Ads, Search Console, Analytics or deployment-history account access was used. A read-only call through the project's authenticated MCP retrieved its cached AFBooster catalog: 23 offers, last synced September 6, 2026 at 23:58 UTC. The upstream network was not freshly synced. No Google approval status, real traffic, actual revenue, backlink profile or indexed-page count is asserted.
- No affiliate offer clicks, downloads, account registrations or simulated revenue events were generated. Hostname resolution checks failed in the audit environment, so affiliate destination availability remains unverified.
- No measured Lighthouse score or field Core Web Vitals was obtained. Network response times from the crawl are not browser performance scores.
- Website source and production content were not changed. Only audit scripts and report/evidence files were added locally.

Evidence: `public-site-audit-2026-09-17.json` contains page results and extracted content; `public-link-audit-2026-09-17.json` lists broken destinations and referring pages. Word counts are approximate extracted article-region counts, including some surrounding author/video text; they are diagnostic, not Google quality thresholds.

Additional private evidence: `affiliate-offer-audit-2026-09-17.json` contains cached commercial terms retrieved through your existing MCP. It excludes credentials and tracking links. Treat this as private business information, not a public website asset.

## What is already useful

- Consistent gaming design, readable desktop typography, strong artwork and visible game actions.
- Server-rendered article text, canonical URLs, working sitemap and RSS, and genuine 404 responses for missing pages.
- All 47 crawled articles have canonical links. robots.txt permits ordinary search crawling and explicitly permits several AI crawlers.
- Game-specific guide clusters, related links and tables of contents provide a useful foundation.
- Affiliate disclosures exist in reviews, and many template CTAs have sponsored link attributes.
- First-party click IDs, affiliate sub-ID forwarding and an authenticated postback endpoint already exist.
- Consent defaults are denied for Google signals. Server-side Meta dispatch checks advertising consent.
- Signed, expiring admin sessions and hashed MCP key support are present in the supplied code.

## 1. Google Ads eligibility: resolve this first

Google restricts promotion of free desktop software to approved authoritative distribution sites. Its examples include freemium desktop applications and executable downloads; its stated criteria include direct download from the authoritative site. Nexrivium currently presents affiliate links leading elsewhere, so eligibility for install/download campaigns must not be assumed. Confirm the exact game, creative, domain and distribution arrangement with Google and the publisher/network before funding the campaign. An ordinary affiliate agreement is not evidence of Google's approval. [Google's free desktop software policy](https://support.google.com/adspolicy/answer/13528034?hl=en).

Separately, a destination must provide original value and must not exist solely to forward visitors elsewhere. An editorial page can be useful, but adding articles or relabeling a download funnel as a review does not establish eligibility. [Google destination requirements](https://support.google.com/adspolicy/answer/6368661?hl=en).

You confirmed that AFBooster permits Google Ads. That establishes network-level intent; the cached catalog shows offer-specific exceptions, so permissions still need to be evaluated per campaign. For each proposed offer, document: allowed countries, Windows/Mac support, qualifying conversion, new-user restriction, payout and currency, caps, attribution window, reversals, allowed paid-search traffic, brand bidding, creative rights and approved distribution destination. If the planned promotion is ineligible, continue organic editorial growth and use only acquisition channels explicitly permitted by the publisher/network and their own policies.

## Offer-specific findings from your AFBooster integration

These are cached terms, not a claim of current approval or availability. Amounts below are the country payout rows, not the headline maximum. Country selection should follow the refreshed offer terms, then language fit and acquisition economics.

| Offer | Cached relevant terms | Audit decision |
|---|---|---|
| NTE non-Steam, 20227 | Windows; PPC allowed, not listed as restricted; US $32, GB $22; 13 listed GEOs | First candidate for the existing NTE page after repairs. Correct the current Steam labeling: the featured card's offer ID is the non-Steam variant. |
| NTE Steam, 20246 | Windows; PPC allowed; US $22.50, GB $12; broader GEO list with explicit exclusions | Separate offer/launcher choice and reporting. Do not blend its payouts or destination with 20227. |
| Star Trek Fleet Command, 20237 | Windows/Mac; US and DE; US $50; cap 15/day; install, open and register; PPC allowed | Strong candidate for a dedicated Mac-compatible page and an initial US test once all eligibility checks pass. Highest payout alone does not prove best economics. |
| RAID, 20243 | Windows-only campaign; US $30, GB $25; PPC allowed; qualification refers to PWN campaign rules | Candidate using an existing review, but clarify the payable event before modelling CPA. |
| Foundation: Galactic Frontier, 20257 | Windows; US/DE $23, GB/AU/FR $15; PPC allowed; no brand bidding | Potential second-wave offer; requires a proper published landing page and non-brand acquisition approach. |
| Genshin Impact, 20265 | Windows; US/CA $20; cap 20/day; PPC allowed; custom creatives require approval | Second-wave candidate. Do not apply its $25 headline payout to US traffic. |
| Zenless Zone Zero, 20264 | Windows; US/CA $18; cap 25/day; PPC allowed; custom creatives require approval | Second-wave candidate after page/content work. |
| Enlisted, 20258 | PPC/SEM restricted; description explicitly says no SEM/SEA and no brand bidding | Exclude from the proposed Search test unless updated written offer terms supersede the cached restriction. |
| World of Tanks HEAT, 20260 | PPC/SEM and Search/SEO restricted; description says no search-engine traffic; payable event is registration | Exclude from Search acquisition under cached terms. “Play Free” also needs to match the registration offer's actual experience. |
| War Thunder, 20259 | Windows/Mac; allowed list includes Display/Native/Video/Pop, not PPC | Do not infer Search permission from its empty restricted list. Confirm before considering Search; this does not establish a blanket Google Display approval either. |
| Endfield, 20116 | JP only, $50; PPC appears in both allowed and restricted lists; no brand bidding in description | Quarantine the conflict. Not a ready English-language US offer. |
| MU: Dark Epoch, 20126 | PPC appears in both permission lists | Resolve the contradiction before targeting. |
| Where Winds Meet, 20109 | PPC allowed, but US payout appears twice: $5.60 and $8; GEO/payout coverage also conflicts | Do not calculate budgets from the headline $14 or select a favorable duplicate rate. Obtain one authoritative country rate. |
| Once Human | No matching offer among the 23 cached entries, despite homepage promotion and a hardcoded redirect | Revalidate assignment, status and destination before sending paid traffic. Absence from this snapshot does not by itself prove expiration. |

The offer ingestion code itself needs repair:

- Both import paths hardcode `status: 'active'` and active totals, instead of preserving verified upstream state.
- The MCP sync writes a smaller record than the admin sync, dropping allowed/restricted traffic, description, daily cap and other details while replacing the same cache. Running it can erase the information required for campaign decisions.
- Empty/missing GEO data becomes `ALL`. Unknown eligibility must remain unknown; do not infer worldwide permission from missing data.
- No explicit platform field survives these mappings. Platform is inferred from offer names/descriptions, while homepage labels are manually maintained.
- The read-only MCP guard omits `sync_afbooster_offers` from its write-tool list, even though that tool writes the shared cache.
- A cap of zero is ambiguous until AFBooster's definition is verified; do not automatically interpret it as unlimited.

Recommended offer record: network offer ID + launcher variant + platform + verified allowed GEOs + per-GEO payout/currency + allowed/restricted traffic + qualification event + cap semantics + actual status + last successful verification. Conflicts and stale/missing fields should block campaign readiness. Preserve advertiser restrictions across every ingestion path.

## 2. Launch blockers and concrete defects

| Priority | Finding and evidence | Required outcome |
|---|---|---|
| P0 | 18 broken internal destinations. Homepage links to `/reviews/war-thunder`, `/reviews/enlisted` and `/reviews/world-of-tanks-heat` return 404. Fifteen other destinations incorrectly place guides/hardware/news under `/reviews/`. | Repair links at their source. Publish intended game reviews or remove their cards until ready. Crawl reports zero broken editorial destinations. |
| P0 | Thirteen pages contain direct links to `afb.nexirivium.com`, while first-party redirects use `afb.nexrivium.com`. The NTE review has three direct links to the former. | Confirm the network's exact hostname. Route commercial CTAs consistently through the validated first-party redirect so internal click IDs and postbacks work. Domain mismatch is confirmed; DNS failure is not established. |
| P0 | Revenue totals sum all conversion rows regardless of approved/pending/rejected/cancelled status. Postback handling marks clicks converted for every accepted status. | Report approved revenue separately, handle reversals, and distinguish pending/approved/rejected counts. Never bid from the current total without reconciliation. |
| P0 | Cookie preference reopening is broken live. After Decline, the reopen button does not restore the banner. Its code removes `nx_cookie_consent`; the banner reads `rp-consent`. | Use one consent model; synchronize browser/server choices and verify grant, denial, return visits and withdrawal. |
| P0 | Newsletter form only prevents submission, hides itself and displays success. There is no subscription request in that handler. | Connect real storage/email service with success only after confirmation, or remove the signup claim. |
| P0 | The homepage uses `{a.views || 10}K VIEWS`, while the trending query does not select views. Visible 10K counts are a fallback, not measured audience proof. | Remove fabricated fallback counts or display real, correctly formatted metrics. |
| P1 | Article JSON-LD is absent from all 47 live article responses; only site-level Organization/WebSite markup was extracted. Article template sends `slot="head"`, while layout renders `slot name="jsonld"`. | Fix the slot and verify actual HTML with appropriate Article/Review/Breadcrumb data. Do not apply Review markup to editorial policy pages or non-review comparisons automatically. |
| P1 | MCP create/update writes `body_md`, but the article template displays `body_html`. No corresponding rendering step was found in these handlers or local migrations. | Compile/sanitize the displayed content from the same source on create/update. Verify with a draft edit before publishing. A production-only mechanism, if present, needs separate verification. |
| P1 | Sample old URLs `/articles/once-human.html` and `/games.html` return 404; `/index.html` correctly redirects. | Inventory old URLs and add relevant one-to-one permanent redirects where replacement content exists. Do not redirect every missing URL to home. |
| P1 | NTE mobile page is 415px wide in a 390px viewport. The bottom download CTA extends beyond the viewport. | Wrap/resize the CTA and check at 320, 390 and 768px; no horizontal document scrolling. |
| P1 | Ten articles contain multiple H1s, often imported headlines duplicating the template headline. | Store article body content without a second document header; keep one clear primary title and a consistent heading hierarchy. |
| P1 | Category page 2 is passed `noindex`, and BaseLayout emits `noindex, nofollow` even though the category comment expects follow. | Decide a deliberate pagination strategy and retain discoverable links to older articles; separate index and follow controls. |
| P1 | Disabling a tracking link in the database does not stop a matching hardcoded fallback from being used. | Distinguish explicitly disabled offers from lookup failure; expired/disabled offers must stop resolving to promotional destinations. |

Principal code locations: `src/pages/index.astro`, `src/lib/queries.ts`, `src/pages/go/[...slug].ts`, `src/pages/api/postback/afbooster.ts`, `src/pages/api/admin/analytics/clicks.ts`, `src/components/ConsentBanner.astro`, `src/pages/cookies.astro`, `src/pages/[category]/[slug].astro`, `src/layouts/BaseLayout.astro`, `src/lib/mcp-handler.ts`.

## 3. Editorial quality and trust

The strongest long-term risk is unsupported authority. Several pages describe a testing laboratory and verified analysts, yet the reviewed evidence does not substantiate the breadth of those claims.

Specific examples:

- The NTE review is attributed to Elena Rostova at the top and bottom, but includes an Alex Mercer author box inside the body.
- The same three comments, names, relative timestamps and helpful counts recur in sampled review content, including the review-standard page. They are rendered as static article content. Verify provenance; remove template testimonials or present only authentic comments.
- Homepage game ratings are hardcoded 4.6–4.9 values. A static editorial score can be valid, but it needs an identified reviewer, scale, criteria and evidence. Do not imply it is a live community aggregate.
- The page titled “The Nexrivium Review Standard” at `/reviews/review` contains promotional/template material rather than a useful testing methodology.
- The co-op article promises ten games but its main list has five numbered entries. Its imported author/date block conflicts with template attribution.
- The handheld comparison's outer headline, inner headline and comparison table name different device generations. Reconcile against manufacturers before keeping it indexed as a factual comparison.
- The 8,000Hz article publishes precise oscilloscope latency and CPU-overhead results without identifying test hardware, run counts or raw evidence in the reviewed page.
- Eighteen of 47 article regions contain fewer than 300 extracted words. Short pages can be useful, but “complete guide” and “ultimate showdown” promises are often larger than the content delivered. Several recent hubs explicitly describe content still planned.
- Homepage card video assignments reuse unrelated game video URLs: War Thunder shares Once Human's URL, World of Tanks HEAT shares NTE's, and RAID shares Endfield's. Replace with verified footage for the named game.

Google's review guidance emphasizes original experience, supporting evidence, useful comparisons and clear benefits/drawbacks. Quality and originality matter more than word count. [Google review guidance](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews).

Adopt one editorial record per page: accountable author, reviewer where applicable, actual testing date, game/build version, platform, source links, and a change log. For benchmarks add CPU/GPU/RAM, OS/driver, settings, resolution, test route, number of runs and uncertainty. Publish your own screenshots or recordings. If a page is researched rather than played, state that clearly.

Use accurate names and business identity consistently: Legal Notice says Nexrivium Media Group; Privacy Policy says Nexrivium Editorial Group. Confirm the actual operator and contact channels. Align privacy text with the actual affiliate logs and configured tracking partners. Consent Mode alone is not a legal compliance determination.

## 4. Attribution and profitability

The intended measurement chain should be:

Ad click → useful landing page → first-party offer click ID → network's qualifying event → approved/reversed commission → attributed reporting and eligible Google Ads conversion import.

Current gaps in the supplied implementation:

1. `go2offer` records an outbound click. It does not prove installation, new-player qualification or payable revenue.
2. `/go/` forwards `gclid` only when the redirect request already contains it. Observed CTAs carry placement parameters, not the landing page's ad identifier. No durable GCLID/GBRAID/WBRAID fields or import path were found in the supplied click schema/code. Existing external GTM configuration could add behavior, but was not inspected.
3. Direct network links bypass the first-party click-log/postback join.
4. Missing transaction IDs generate a fresh random ID per callback, making retries potentially duplicate conversions. Require a stable network event ID and handle multiple legitimate milestones explicitly.
5. Revenue aggregation combines currencies; normalize before summing or report separately.
6. Joining clicks to multiple conversion rows can inflate offer-level click counts. Aggregate separately or count distinct click IDs.
7. Client code emits both a custom data-layer event and a direct gtag event. Double counting is possible if GTM also sends that same event; validate actual configuration.
8. Query-string postbacks preserve the raw query in `raw_payload`, which can include the postback secret. Redact authentication fields before storage/logging.

Once reliable, keep outbound clicks observational and optimize toward the confirmed qualifying event with appropriate value. Preserve lawful click attribution and use supported imports; do not invent customer identity data you do not receive. [Google offline conversion setup](https://support.google.com/google-ads/answer/7012522?hl=en).

Calculate acquisition limits from your own approved commissions:

`Break-even CPC = landing-page-to-offer click rate × approved-conversion rate per offer click × average approved commission`

Illustration only: 30% × 8% × $10 = $0.24 revenue per paid visit, hence a $0.24 media-only break-even CPC. With a 30% revenue margin target, the media ceiling becomes about $0.168 before operating costs. These are assumptions, not Nexrivium results. Account for conversion delay, reversals, caps and country-specific payouts.

## 5. Landing pages for Windows and Mac

Position the site as an independent guide to choosing and starting desktop games. “Premium desktop games,” hardware laboratory language and broad industry news currently obscure the free-to-play acquisition proposition.

For each eligible promoted game, build a focused page with:

- Who the game suits, who should skip it, and an original verdict.
- Windows version, CPU/GPU/RAM/storage requirements with source and verification date.
- Native Mac support, supported processor/macOS, or a clear statement that it is Windows-only. Distinguish native clients, emulation and cloud access.
- Free-to-play explanation, optional purchases and verified availability by country.
- Original gameplay evidence, meaningful drawbacks and alternatives.
- A clearly labeled affiliate CTA identifying the actual publisher/launcher destination, plus disclosure before the first commercial action.
- Real installation/account steps and qualification restrictions relevant to the visitor.

Give Windows and Mac users explicit choices where both exist; do not silently route Mac users to a Windows installer. Separate Mac acquisition reporting even if the ad platform only supplies a broad desktop device category. Avoid spending on unsupported devices until a useful and measurable cross-device path exists.

The mobile review has substantial empty advertising space before useful content. Prioritize a short verdict, compatibility and decision-making information near the top. Use fewer competing ads on paid landing pages and avoid disruptive promotional overlays. The Enlisted “Play Free” button currently leads to `/guides`; fix the destination or change the label.

## 6. SEO and visibility in AI answers

Technical crawlability is a useful start, but it does not prove indexing or rankings. Inspect priority URLs in Search Console, review exclusions and manual actions, and submit the working sitemap. Check Bing Webmaster Tools as a separate discovery/diagnostics channel. Do not infer indexed counts from a `site:` search.

Google says its AI search experiences build on normal SEO and that llms.txt does not improve Google Search visibility. Prioritize distinctive, useful evidence and accessible pages. [Google's generative-search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

Proposed initial editorial focus: maintain the existing game clusters, but prioritize commercial improvements for NTE, Star Trek Fleet Command and potentially RAID using the catalog findings above. Once Human, Endfield and Where Winds Meet need offer-term validation before becoming paid acquisition priorities. Organic editorial coverage may continue independently of an affiliate campaign, subject to any monetization restrictions.

| Reader intent | Page purpose | Evidence to add |
|---|---|---|
| Is this worth playing? | Balanced game review | Firsthand play, monetization, strengths and weaknesses |
| Will it run on my computer? | Windows/Mac compatibility and requirements | Publisher sources and tested configurations |
| How do I begin? | Installation and first-session guide | Own screenshots and current launcher steps |
| Can my older PC handle it? | Specific performance guide | Repeatable settings/FPS tests on named hardware |
| Which of these two should I choose? | Comparison | Play-style, session length, progression and cost tradeoffs |
| How do I progress? | Versioned build/resource guide | Actual game data, examples and update history |

For AI-answer usefulness, place a concise answer next to a clear question, follow it with supporting detail, cite primary sources for changeable facts and use readable comparison tables. Remove visible “AI Answer Block” labels; they serve the optimization process rather than the reader. Make author identity, organization identity and dates consistent across the visible page and structured data.

Measure organic query/page clicks, qualified offer clicks, approved revenue per organic session and observable AI referrals/citations. AI answers vary; a small manual prompt sample is directional evidence, not a universal ranking. Avoid publishing near-duplicate pages for every query variation.

## 7. Engineering, performance and operations

Keep Astro and the existing data model unless a specific requirement justifies a change. The current defects do not require a platform rebuild.

- Consolidate game name, platform, availability, review URL, video, rating and affiliate offer into a single validated record. Hardcoded homepage data has drifted from database content.
- Make publication validation check required evidence, body rendering, live internal links, correct game media, attribution and disclosure. A real draft/review step should precede indexing.
- Validate emitted JSON-LD, not merely the object in source code. The slot defect escaped static checking.
- Hero markup includes three autoplay video sources; the carousel plays the next video without explicitly pausing the previous one. Profile resource usage, then defer inactive video and use a static mobile poster if it improves measured experience.
- Article pages in the crawl are roughly 124–166 KB of uncompressed HTML; the homepage is about 179 KB. CSS is configured to inline. These are payload observations, not proof of poor Core Web Vitals. Measure representative pages before prioritizing restructuring.
- Check public response headers on dynamic pages as well as static assets; the presence of `public/_headers` alone is not a deployment verification.
- Confirm edge-level login rate limiting; none was found in the login handler. Keep read-only integration keys for routine reporting and restrict publishing access.
- Restore a reproducible deployment/rollback workflow. The supplied worktree reflects a large migration, and the tracked deployment workflow is deleted. Confirm whether a replacement deployment process exists externally.
- Back up content and verify recovery. Ensure analytics failures cannot interrupt outbound redirects and conversion callbacks are retry-safe.
- Remove unfinished social links such as the generic `discord.gg` invitation and repair non-existent footer anchors.

A full security penetration test, performance trace and publisher-by-publisher legal review are outside the evidence obtained here; no security or compliance certification is implied.

## 8. Execution plan and acceptance criteria

| Stage | Work | Gate to move forward |
|---|---|---|
| Days 1–3 | Refresh and reconcile the AFBooster catalog; resolve Google eligibility, permission conflicts and country/device/payout/qualification terms. | An eligible acquisition path for each test offer. Exclude cached PPC-restricted offers and quarantine contradictory fields. |
| Days 1–7 | Repair 18 broken destinations, legacy redirect mapping, affiliate host inconsistency, consent reopening, newsletter, fallback view counts and mobile CTA. | Zero broken editorial links in a fresh crawl; consistent affiliate routing; truthful UI; consent controls verified. |
| Days 4–10 | Fix conversion statuses, currencies, deduplication, durable click attribution and reporting. | Controlled staging/network-approved test traces a click to a qualifying event; repeats/reversals do not inflate revenue. No synthetic live commissions. |
| Days 7–14 | Fix content rendering and schema, replace template review-standard content, correct author/media/claim inconsistencies. | Draft edits appear on preview; article markup visible and valid; no placeholder claims or mismatched authors on priority pages. |
| Weeks 3–4 | Finish two or three evidence-backed game landing pages and associated compatibility/setup content. Validate indexing and representative performance. | Pages answer the acquisition intent, platforms/availability are verified, and data supports a CPC ceiling. |
| Weeks 3–6, only if eligible | Small controlled Search test, split by offer/country/language; inspect device outcomes and search terms. | Spend stays within the agreed test cap; reliable approved-conversion reporting after the attribution delay. |
| Weeks 5–8 | Expand useful guides around the initial games; publish original screenshots/tests and comparison content. | Growth in relevant impressions, clicks, qualified users and citations, without sacrificing content accuracy. |
| Weeks 9–12 | Improve or retire weak pages; scale only profitable approved offer/cohort combinations. | Positive contribution after reversals and media cost, repeatable over a meaningful settled sample. |

Provisional paid-search approach, conditional on eligibility: start with a small set of tightly relevant exact/phrase queries, brand terms only where permitted, matching ad copy and landing page, and initial Search-only traffic. Inspect search terms and add irrelevant intent negatives. Keep broad automated expansion for a stage when true conversion quality is established. Use the actual offer eligibility and country economics to choose targeting, not a generic list of expensive markets.

This timetable is a sequence of work, not a promise of rankings, Google approval or profitability. Use offer-specific GEOs from the refreshed catalog. The monthly test budget remains unspecified, so no total spending recommendation is assumed. Retain per-offer traffic terms and any manager-approved exceptions alongside each campaign.

## Weekly decision dashboard

Track spend, paid visits, unique offer clicks, qualified/approved conversions, pending/rejected events, settled revenue, CPC, approved CPA, revenue per paid visit and contribution margin by offer/country/device/landing page. Add internal-link failures, indexed priority pages, non-brand organic clicks and content last-verified date. Keep engagement events distinct from payable acquisition outcomes.

The highest-priority next project is a launch-readiness repair pass across links, truthful presentation, consent, attribution and publication correctness, followed by a limited eligible acquisition test.
