# Graph Report - nexrivium  (2026-09-02)

## Corpus Check
- Large corpus: 313 files · ~5,141,396 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 263 nodes · 732 edges · 21 communities (10 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Gaming Articles & Benchmarks
- Client UI & Interaction Logic
- Astro Components & Layouts
- Astro & Cloudflare Dependencies
- Content Import & Migration Pipeline
- Drizzle Schema & Database Models
- TypeScript Configuration & Type Declarations
- SQL Database Migrations
- Hero Carousel & Slider Controls
- Image Processing & Assets Utility
- Dynamic Media API Endpoints
- RSS Feed Generation
- Astro Template Docs
- Google Site Verification

## God Nodes (most connected - your core abstractions)
1. `Nexrivium — Discover & Play Premium Free PC Games` - 59 edges
2. `Explore Games` - 58 edges
3. `Strategy Guides & Tips` - 58 edges
4. `Latest News & Updates` - 58 edges
5. `Top PC Gaming Hardware & Peripherals Buyer's Guide 2026` - 48 edges
6. `Gaming Industry Report 2026: Market Trends, Studio Tech & Engine Innovations` - 45 edges
7. `Privacy Policy & Cookie Disclosure` - 43 edges
8. `Terms of Service & Disclosures` - 43 edges
9. `Contact Nexrivium` - 33 edges
10. `Why PC Gamers are Raving About Neverness to Everness (NTE) — And How to Join the` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Dashboard Overview` --references--> `Nexrivium — Discover & Play Premium Free PC Games`  [EXTRACTED]
  admin.html → index.html
- `8,000Hz Polling Rate vs 1,000Hz Mice: Input Lag Benchmark 2026` --references--> `Explore Games`  [EXTRACTED]
  articles/8000hz-mouse-input-lag-benchmark.html → games.html
- `8,000Hz Polling Rate vs 1,000Hz Mice: Input Lag Benchmark 2026` --references--> `Strategy Guides & Tips`  [EXTRACTED]
  articles/8000hz-mouse-input-lag-benchmark.html → guides.html
- `8,000Hz Polling Rate vs 1,000Hz Mice: Input Lag Benchmark 2026` --references--> `Nexrivium — Discover & Play Premium Free PC Games`  [EXTRACTED]
  articles/8000hz-mouse-input-lag-benchmark.html → index.html
- `8,000Hz Polling Rate vs 1,000Hz Mice: Input Lag Benchmark 2026` --references--> `Latest News & Updates`  [EXTRACTED]
  articles/8000hz-mouse-input-lag-benchmark.html → news.html

## Import Cycles
- None detected.

## Communities (21 total, 4 thin omitted)

### Community 0 - "Gaming Articles & Benchmarks"
Cohesion: 0.27
Nodes (60): 8,000Hz Polling Rate vs 1,000Hz Mice: Input Lag Benchmark 2026, Dashboard Overview, AI NPCs & Neural Rendering: Generative AI in 2026 PC Games, Kernel-Level Anti-Cheat in 2026: Security vs PC Performance, How Arknights: Endfield is Revolutionizing RPGs with Automated Industrial Loops, Best Budget PC Gaming Monitors Under $300 in 2026 (180Hz+ Fast IPS & QD-MiniLED), Top 10 Best Free-to-Play Co-Op PC Games to Play With Friends in 2026, Best Lightweight Wireless Gaming Mice of 2026: 8K Polling & Sensor Precision (+52 more)

### Community 1 - "Client UI & Interaction Logic"
Cohesion: 0.06
Nodes (37): applyGeoFilterToCards(), approveAllCommentsBtn, commentForms, commentsListContainer, createGameCardCell(), directoryFilterBtns, directorySearchInput, filterBtns (+29 more)

### Community 2 - "Astro Components & Layouts"
Cohesion: 0.08
Nodes (22): nav, siteJsonLd, CATEGORIES, countByCategory(), DB, getArticle(), getCategory(), latest() (+14 more)

### Community 3 - "Astro & Cloudflare Dependencies"
Cohesion: 0.07
Nodes (29): astro, @astrojs/cloudflare, drizzle-kit, drizzle-orm, gray-matter, marked, allowScripts, esbuild (+21 more)

### Community 4 - "Content Import & Migration Pipeline"
Cohesion: 0.09
Nodes (17): articles, authorMapByCat, authorMapByName, AUTHORS, catId, CATS, CONTENTS, gameId (+9 more)

### Community 5 - "Drizzle Schema & Database Models"
Cohesion: 0.20
Nodes (7): articles, articleTags, authors, categories, games, tags, Db

### Community 6 - "TypeScript Configuration & Type Declarations"
Cohesion: 0.22
Nodes (8): **/*, astro/tsconfigs/strict, .astro/types.d.ts, dist, ./worker-configuration.d.ts, exclude, extends, include

### Community 7 - "SQL Database Migrations"
Cohesion: 0.52
Nodes (6): `article_tags`, `articles`, `authors`, `categories`, `games`, `tags`

### Community 8 - "Hero Carousel & Slider Controls"
Cohesion: 0.60
Nodes (6): initHeroSliderControls(), nextSlide(), prevSlide(), showSlide(), startAutoplay(), stopAutoplay()

### Community 9 - "Image Processing & Assets Utility"
Cohesion: 0.50
Nodes (3): jimp, dependencies, jimp

## Knowledge Gaps
- **67 isolated node(s):** `jimp`, `commentForms`, `commentsListContainer`, `filterBtns`, `approveAllCommentsBtn` (+62 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 107 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `renderHomepageOffers()` connect `Client UI & Interaction Logic` to `Hero Carousel & Slider Controls`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Why does `initHeroSliderControls()` connect `Hero Carousel & Slider Controls` to `Client UI & Interaction Logic`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `jimp`, `commentForms`, `commentsListContainer` to the rest of the system?**
  _67 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Client UI & Interaction Logic` be split into smaller, more focused modules?**
  _Cohesion score 0.0596078431372549 - nodes in this community are weakly interconnected._
- **Should `Astro Components & Layouts` be split into smaller, more focused modules?**
  _Cohesion score 0.08383838383838384 - nodes in this community are weakly interconnected._
- **Should `Astro & Cloudflare Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `Content Import & Migration Pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._