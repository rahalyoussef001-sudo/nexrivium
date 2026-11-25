## Project boundary

- Nexrivium is the blog project. LP is a separate project, as clarified by the owner on 2026-10-29.
- Do not include `nexrivium-endfield-lp` in Nexrivium deployments or redirect standalone LP pages into blog articles. Changes to the LP project need their own explicit scope.
- The Astro/D1 article rule includes blog articles used in Google Ads; it does not convert the separate LP project into blog content.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## Media storage

- Upload new article images, videos, and banners to the `nexrivium-media` R2 bucket before referencing them in articles or publishing them. Serve them through `/media/<key>`; do not publish media as bundled `public/` assets.

## Game offer calls to action

- Before designing a game offer CTA, inspect that game's official website and use its CTA as the visual reference. For MU: Dark Epoch, the official 37GAMES Windows CTA is a dark rectangular badge with a light border and white icon/text.
- Use `PLAY FREE` as the visible English CTA label for this free-to-play game across the article, banners, and popup. Do not imply that a paid game is free.
- Keep affiliate or commission wording out of CTA labels, banners, and popup marketing copy. Preserve any required disclosure in the article or site disclosure area; do not conceal the commercial nature of a paid placement.

## Google SEO API profile

- For Nexrivium Google audits, use `scripts/seo-nexrivium.ps1` with `--domain nexrivium.com`; see `docs/GOOGLE-SEO-ACCESS.md`.
- The global claude-seo profile belongs to another site. Do not use its default property or service identity to infer Nexrivium permissions.
- The project profile references existing credentials under ignored `scratch/`; never print or commit credential contents.


