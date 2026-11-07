# SDD ledger — plan: docs/superpowers/plans/2026-10-28-affiliate-d1-implementation.md

- Ruling: branche dédiée dans le checkout courant — les travaux d'octobre non committés sont indispensables ; un worktree depuis HEAD les omettrait. Sauvegarder les fichiers touchés avant édition, ne pas déplacer/effacer les changements existants.
- Ruling: SQL D1 et GTM préparés et testés localement ; pas de publication distante avant résultat inspectable, conformément au périmètre convenu.
- Ruling: les traductions actuellement publiées sont migrées ; les langues supplémentaires sont mises en file de brouillons avec matrice GEO/langues, sans activation d'un fournisseur payant non choisi.
- Task 1: local implementation complete. test-affiliate-contract: 24 scoped runtime/OS/offer/consent cases PASS; original measurement suite adapted to approved contract, 36 cases PASS. GA4 sender global, explicit destination; context exposed for GTM; local/preview Google tags disabled.
- Task 2: local implementation complete. test-affiliate-routing executes actual transpiled /play handler with isolated DB and tests redirects, attribution stripping, country override rejection, Mac incompatibility. HTML private/no-store; CTA identity selected consistently in middleware; unknown-region fallback popup forcing removed.
- Task 3: local implementation complete, acceptance QA ongoing. 15 live guides captured and prepared for D1 import. Migration 0005 additive; localized wrappers and generic route render D1 only; blog/search/RSS/sitemap public URL integration. test-d1-editorial: drafts, missing routes, alternates, uniqueness, idempotence and owner edits PASS. Snapshot markup cleaned of captured regional unavailability; ad banners reference the selected offer. Legacy static HTML preserved in archive and replaced by redirects. Translation jobs schema/queue prepared (168 proposed drafts, one WW policy unresolved), provider not enabled.
- Task 4: private GTM import draft prepared from published v7, not published. test-gtm-platform-draft: 24 cases PASS, both diagnostics excluded, Meta explicit grant, redundant GA4 tag stays paused. Native label kept; platform filters on triggers make conversion events exclusive.
- Task 5: npm test PASS on Node 22.22.2; build PASS (repeat after final changes required); Astro check first pass 0 errors, latest pass in progress. QA server session 97528 on http://127.0.0.1:4330 uses scratch/affiliate-d1-local-state only. Default sandbox cannot reach elevated loopback server; HTTP QA commands require escalation. Browser available via cua_repl iab (not Chrome); qaTab opened Mech guide. Final independent reviewer /root/final_review running under Superpowers required review.
- Ruling: no isolated-worktree/commit over existing unrelated October work. Baseline stored privately under scratch/affiliate-d1-baseline-20261028. Final review uses that baseline and new files, not a misleading HEAD-only diff.
- Ruling: no publishing, remote D1 migration or Ads activation at this stage. Present exact artifacts and validation before requesting approval for publication.

## Final review and acceptance — 29 October

- Independent reviewer returned two Important/P2 findings: imported NTE/Genshin ad sidebars retained official fallback links; captured footer lost visibility/close behavior through sanitization. Both were fixed in one correction pass with failing-then-passing D1 regressions. NTE leaderboard slots were included in the same ad-slot contract. Captured footer removed and real Astro component rendered only with an eligible current-game offer.
- Parent HTTP acceptance found two additional integration defects: nested-component rewrites returned empty HTTP 200, and HTMLRewriter received entity-encoded query separators. Published-record lookup/404 handling moved into Astro pages; 404 page sets status explicitly. Entity decoding added before URL rewriting, with actual rendered-query assertions.
- Ruling on review exclusions: remote GTM/D1 delivery intentionally not certified before approval; no remote mutation. Parent completed the elevated-loopback HTTP and browser checks the reviewer could not run. No partner/install receipt is claimed.
- Final npm test: PASS on Node 22.22.2; GTM draft 24 cases PASS; D1 import/queue/owner-edit regressions PASS.
- Final Astro check: 234 files, 0 errors, 0 warnings, 14 hints. Build PASS. Both Workers dry-run PASS.
- Final HTTP acceptance: all 15 D1 routes PASS with correct current offers, canonical, preserved placement parameters, global sender, analytics isolation, search/sitemap; missing route 404; four legacy routes 301.
- Browser French NTE: one H1, six D1 language links, no horizontal overflow at inspected desktop viewport; all CTA/sidebar/leaderboard/footer placements parsed correctly. Screenshot saved at audits/nexrivium/affiliate-d1-2026-10-28/qa-fr-d1-20261029.jpg. Local R2 is incomplete; no complete media QA claim.
- Graphify update: 1492 nodes, 2118 edges, 163 communities. Curated label refresh not run (would require semantic pass).
- GTM read-only preflight: published v7 unchanged at 2026-10-29T13:23:31Z, fingerprint1793024842384. Draft remains private and unpublished.
- Local tasks 1–5 complete. Translation generation/provider/WW policy and coordinated production publication remain separate, explicitly unexecuted steps. Branch left in place, no merge/PR or blanket commit of preexisting changes. Delivery: docs/affiliate-d1-delivery-2026-10-29.md.

## Publication continuation — 29 October, 22:20 UTC

- User requested continuation after local delivery; proceed with publication preflight without re-requesting blanket approval.
- Read-only production D1 schema checked; private full SQL backup downloaded. Both Cloudflare deployment versions recorded. Catalog re-read: 30 offers, cache timestamp still 19 October. GTM live remains v7 unchanged.
- Isolated GTM workspace 10 created and populated. Remote API rejected semicolon in tag 37 name; generator corrected and 24 GTM tests PASS. Quick preview compilerError false.
- Blocker: connected service account has container permission edit only (confirmed by user_permissions with manage.users scope, read-only). create_version returns 404, even with the required version and publish OAuth scopes. Owner has publish permission; no permission mutation attempted.
- Ruling: do not deploy one half of the coordinated site/GTM contract while the required publishing access is unavailable. No remote D1 writes, Worker deployment, live GTM publication or Ads activation. Ask owner to grant Publish to connected service account or provide a publishing connection. Existing prepared workspace is preserved.

## Publication completed — 29 October

- Owner granted Publish; permission verified. GTM version 8 created with no compiler error, then published during coordinated release. Previous permission blocker resolved.
- Fresh tests PASS, GTM 24 cases PASS, Node 22.22.2 build PASS. Frozen server/client artefacts isolated under scratch/affiliate-release-20261029. LP dependency bundled into standalone artefact; both frozen dry-runs PASS.
- Production-backup rehearsal PASS: 60 preexisting articles unchanged, 15 new guides and 168 translation jobs. D1 applied 0005/0006 and guarded import; IDs 61–75 verified, total 75 articles.
- Published principal Worker d0d4d6f4-1606-4ad3-b208-5d762098c107 and LP Worker 7d56546b-125d-4a4c-b9c0-208a1a0b781e. GTM 8 live. Previous versions and backups retained; no Ads campaign activation or budget/objective change.
- Production acceptance PASS: 15 HTTP articles, canonical/H1/D1 renderer, search/sitemap, missing404, four legacy301 and 12 media samples200. Shell GEO ineligible, so eligible CTA behavior verified separately in actual Chrome: seven NTE links, six languages, no overflow, popup closes. Consent denied retains seven links and Google denied storage commands; no partner navigation or fabricated conversion.
- Browser GA4 page_view received HTTP204 with article/category/game/language context. This is not proof of commercial conversion/install/commission. Traffic reconciliation remains future observation, not fabricated QA activity.
- Translation generation is still not active; 168 queued proposals and WW policy/provider remain outstanding. Production report: docs/affiliate-d1-publication-2026-10-29.md.

## Owner scope correction — LP is a separate project

- Owner explicitly clarified Nexrivium blog and LP are separate. Including LP Worker/redirect migration was a scope error; remedied without asking for repeated approval.
- LP Worker restored to prior 315263cb-a25b-471b-b9a3-b3b4b69972fc at 100% traffic; public Endfield URL returns200 and original landing title. The 7d56546b redirect version must not be redeployed.
- Four original public/lp HTML assets copied back unchanged from archive. Exact initial Worker source recovered from this session's original read output. Added Astro catchall and legacy-campaigns helper removed.
- Updated erroneous redirect test expectation: observed failure for missing original LP files, then PASS on restoration. Full suite and fresh build PASS. Published only blog Worker version 1645f4e5-e5c6-45f2-876a-8d5d1b7378d2 from isolated main-only artifact.
- D1 guides and GTM8 remain unchanged. AGENTS.md now records LP boundary. Future blog deployments must exclude the separate LP Worker.
- Final corrected production acceptance PASS: 15 blog articles, four independent LP pages (native directory slash normalization allowed), 12 media samples, search/sitemap and missing404. No partner clicks performed. Proof: scratch/nexrivium-scope-restored-acceptance-20261029.json.

## Authorized follow-up — Google tag gateway

- Owner authorized activation. Cloudflare zone gateway enabled at /nxmetrics with setUpTag false and hideOriginalIp true. Four LP pages retain their original script list and no gateway script in HTML; separate LP Worker not deployed.
- Blog uses first-party loader; handles Cloudflare google_tags_first_party marker to avoid a redundant container download while preserving gtm.js initialization. Runtime regression tests failed before fixes, then project suite/build and GTM24 PASS.
- Main Worker ee0e86be-d196-4404-a9e6-b7db2d1e2f79 published. Live browser: one GTM start, GA4 page_view and offer_cta_view via /nxmetrics/ag/g/c HTTP204, article/fr context intact. Denied consent preserves seven offer links, Google denied states and Meta absent. No partner click.
- Rollback: restore main 1645f4e5-e5c6-45f2-876a-8d5d1b7378d2 before disabling gateway. LP stays 315263cb-a25b-471b-b9a3-b3b4b69972fc. Report: docs/google-tag-gateway-2026-10-29.md.
