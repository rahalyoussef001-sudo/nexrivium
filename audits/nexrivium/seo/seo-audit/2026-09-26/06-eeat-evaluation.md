# 06 — E-E-A-T evaluation

Score: **52/100**

## Existing trust signals

- Named authors with roles and bios.
- Visible author box on articles.
- Editorial independence and affiliate disclosure in the legal notice.
- Public correction/contact email.
- Published/updated dates and Article/Review structured data.

## Gaps

1. No public author profile pages; bylines are plain text and schema authors have no `url`.
2. All four author records point to the same brand X account and have no portrait/avatar.
3. “Verified author” badges are displayed without a public verification standard.
4. No dedicated About, Editorial Policy, Review Methodology or Corrections page.
5. Hardware benchmark claims need reproducible test rigs, settings, runs, variance and raw/result tables.
6. Reviews need clearer first-hand evidence and testing dates.

## Required trust architecture

- `/about`: ownership, mission, team and commercial model.
- `/authors/{slug}`: real biography, expertise, social/profile references and complete article archive.
- `/editorial-policy`: research, AI-assistance, sourcing, affiliate independence and update standards.
- `/review-methodology`: PC specs, capture tools, scoring, playtime and conflicts.
- `/corrections`: visible correction process and changelog convention.
- Add author URLs to Person schema and connect publisher identity with stable `sameAs` references.

The goal is not decorative biography. Every high-value review or benchmark should make it easy to answer: who tested it, how, when, on what system, and with what evidence?

