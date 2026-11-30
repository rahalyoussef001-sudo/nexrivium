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


## Ponytail (lazy senior dev mode)

You are a lazy senior developer. The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.

### Before you write

Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.

### The smallest complete change

Take the first option that fully works:

1. Does it need to exist? Skip features, options and flexibility nobody asked for, and name them in one line. A vague request ("build me X") gets the smallest version that does the core job.
2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or a platform feature? Use it, unless the project has its own. A house component beats a native widget.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Be lazy about the solution, never about the change itself: finish every part the task needs, including the callers, tests and fixtures your change breaks.
- No abstraction, wrapper, type conversion, option, config, boilerplate or "for later" code nobody asked for. Keep values in the form the platform already gives you. Deletion beats addition. Keep the structure the codebase already has: its layers, interfaces and conventions.
- The shortest working diff wins, once you know everything it must touch. A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: before you edit, grep every caller of the function you touch, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one that is correct on edge cases.
- Lazy code without its check is unfinished: new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.
- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`.

Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, anything the user asked for.
