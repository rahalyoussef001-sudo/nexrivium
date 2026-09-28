# Prelander CAPI relay

Endpoint: https://nexrivium-capi.rahal-youssef001.workers.dev/events
Pixel: 1055643533965728. Graph API v26.0.

Only CTA go2offer events are sent through CAPI; PageView stays browser-side.
NTE and Mech Arena share event_id between trackSingleCustom and CAPI for Meta deduplication.
The browser uses sendBeacon, with fetch keepalive fallback, and never waits for Meta before redirecting.
The AFBooster #go2offer# macro is unchanged. Local previews send no events.

META_ACCESS_TOKEN is a Cloudflare Worker secret; never put it in HTML/config or ZIPs.
Origin allowlist: https://afb.nexrivium.com and https://nexrivium.com.
CORS is not authentication; request validation and rate limiting limit abuse of this public analytics endpoint.
Only the event ID, game, status and sanitized Meta error codes are logged; visitor IP/cookies are not logged by application code.
CAPI sends request IP/user agent and _fbp/_fbc when available. Page query strings are removed.

Deploy from workspace root:
node node_modules/wrangler/bin/wrangler.js deploy --config workers/capi/wrangler.jsonc

Tests:
node workers/capi/test.mjs
node scratch/verify-capi-client.mjs

Live validation on 2026-09-25: Meta returned events_received=1 for each game using TEST80247.
Test IDs:
- nte-733f170b-4934-470c-8e9b-ac4f020e89aa
- mech-7e982754-a027-4021-bdb9-eccf2a77dd24
TEST_EVENT_CODE is empty in production. To run a future test, temporarily set it to the Events Manager code, deploy, send that code explicitly in the test payload, then clear and redeploy. Production HTML never sends a test code.

Import the updated scratch/deliverables/nte-prelander.zip and mech-arena-prelander.zip into AFBooster.
Existing uploaded pages are unchanged until reimported. Acceptance by Meta does not itself establish ad attribution or verify Events Manager UI display.

Offer and geography dimensions:
- offer_id: neverness-to-everness or mech-arena (server-derived from validated game).
- geo_country: request.cf.country, uppercase ISO country (UK is GB); UNKNOWN if unavailable.
- /context returns only the network country to approved origins with no-store caching.
- Pixel receives offer_id and, when the context request has completed, geo_country.
- CAPI derives geography independently on every CTA request; client country values are ignored.
- Very early clicks or blocked context requests may omit country on the browser event. CTA navigation is never delayed for geography. Network location can reflect a VPN/proxy.
- These parameters do not create Meta custom conversions or automatically add reporting breakdowns. Create the desired rules in Events Manager separately.
