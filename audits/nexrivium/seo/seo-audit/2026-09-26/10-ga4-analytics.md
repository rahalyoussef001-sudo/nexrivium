# 10 — Google Analytics 4 evidence

Property: Nexrivium (`553024370`). Data read in the authenticated GA4 interface on 2026-09-26. Standard report period: 2026-08-29 through 2026-09-25 (28 days).

## Measurement baseline

| Metric | Result |
|---|---:|
| Users | 9 |
| New users | 9 |
| Sessions | 21 |
| Engaged sessions | 18 |
| Engagement rate | 85.71% |
| Average engagement per session | 3m 45s |
| Events | 196 |
| Key events | 3 |
| Revenue | $0 |

The sample is too small for reliable content or campaign decisions. Search Console reports 22 organic clicks over its available period while GA4 reports only two Organic Search sessions in the last 28 days. Period differences explain part, but not necessarily all, of the gap. Consent behavior, tag firing and internal traffic must be validated.

## Acquisition

| Channel | Sessions | Engaged | Engagement rate | Avg engagement |
|---|---:|---:|---:|---:|
| Direct | 17 | 15 | 88.24% | 4m 29s |
| Organic Search | 2 | 2 | 100% | 1m 09s |
| Paid Search | 1 | 1 | 100% | 29s |
| Referral | 1 | 0 | 0% | 0s |

Direct accounts for 81% of sessions, which often indicates internal/testing traffic, untagged campaigns or lost attribution at this volume. Google Ads and every external campaign should use consistent UTMs and auto-tagging.

## Landing pages

- Homepage: 15 sessions, seven active/new users, 3m 56s average engagement.
- `(not set)`: three sessions — a measurement-quality warning.
- Once Human weapon calibration: one session, 19 seconds.
- Once Human Stardust: one session, two minutes.
- Neverness to Everness review: one session, 17m 35s; treat as anecdotal because it is one user.

## Events and affiliate intent

| Event | Count | Users |
|---|---:|---:|
| `user_engagement` | 66 | 9 |
| `page_view` | 62 | 9 |
| `scroll` | 23 | 3 |
| `session_start` | 21 | 9 |
| `go2offer` | 15 | 3 |
| `first_visit` | 9 | 9 |

The affiliate event is working, but 15 events from three users means repeated clicks are material. Report both event count and unique users/sessions with the event; do not call 15 events “15 conversions.” Confirm whether `go2offer` is the intended key event and compare its `click_id` with the internal and AFBooster click logs.

## Configuration gaps

1. Resolved 2026-09-26: the verified Search Console URL-prefix property was linked to the Nexrivium Web stream (`15730394376`). Google may take time to populate the organic-search reports.
2. The production Worker lacks `GA4_SERVICE_ACCOUNT_JSON`, so the custom admin GA4 dashboard cannot query the Data API.
3. Validate Consent Mode firing before and after consent, especially for EEA users.
4. Define and exclude internal/developer traffic.
5. Eliminate `(not set)` landing sessions.
6. Confirm Google Ads auto-tagging and preserve `gclid` through landing/redirect flows.
7. Audit whether GTM and direct `gtag` logic can ever send the same `go2offer` twice.
