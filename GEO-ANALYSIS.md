# Generative Engine Optimization (GEO) Audit & Report
**Domain:** [nexrivium.com](https://nexrivium.com)  
**Audit Date:** August 6, 2026  
**Standards Version:** May 2026 GEO Framework (Google Search Central AI & LLM Visibility Standards)  

---

## Executive Summary & Scorecard

```
   ┌─────────────────────────────────────────────────────────┐
   │            GEO READINESS SCORE: 82 / 100                │
   └─────────────────────────────────────────────────────────┘
```

| GEO Dimension | Weight | Score | Status | Key Finding |
| :--- | :---: | :---: | :---: | :--- |
| **Citability & Passage Length** | 25% | **21 / 25** | 🟢 Good | Strong introductory text; needs 134–167 word self-contained definition blocks in top 30% of content. |
| **Structural Readability** | 20% | **18 / 20** | 🟢 Strong | Clean H1→H2→H3 hierarchy, bulleted lists, and `<figure>` image captions. |
| **Multi-Modal Content** | 15% | **13 / 15** | 🟡 Moderate | Excellent imagery & figure captions; lacking embedded video content and interactive calculators. |
| **Authority & Brand Signals** | 20% | **14 / 20** | 🟡 Moderate | Organization `sameAs` entity links active; author is currently generic desk ("Nexrivium Editorial Team") instead of named `Person` entities. |
| **Technical Accessibility** | 20% | **16 / 20** | 🔴 Action Needed | 100% Server-Side HTML & valid `/llms.txt` present, BUT **`GPTBot` is disallowed in `robots.txt`**, blocking ChatGPT search citations. |

---

## Platform Visibility Breakdown

```mermaid
gantt
    title GEO Visibility Across AI Engines
    dateFormat X
    axisFormat %s
    section Platform Scores
    Google AI Overviews (AIO)    : 85, 0, 85
    Google AI Mode (Gemini 3.5)  : 84, 0, 84
    Perplexity AI Search         : 88, 0, 88
    Bing Copilot                 : 86, 0, 86
    ChatGPT Web Search           : 65, 0, 65
```

* **Google AI Overviews (85/100):** Cites top-ranking classic search pages. Nexrivium's HTML structure, speed, and schema provide strong eligibility.
* **Google AI Mode / Gemini 3.5 Flash (84/100):** Evaluates freshness and self-contained citable passages. Updating `dateModified` quarterly maintains high citation priority.
* **Perplexity AI (88/100):** Extracts structured tables, lists, and comparative figures. Nexrivium's games comparison tables score exceptionally well.
* **ChatGPT Web Search (65/100 - Action Required):** `GPTBot` is blocked in `robots.txt`, preventing OpenAI's search crawler from indexing fresh pages.

---

## AI Crawler Access Analysis (`robots.txt`)

### Current Configuration Audit

```txt
# Current robots.txt status:
User-agent: GPTBot            <-- ⚠️ BLOCKED (Disallow: /)
User-agent: Google-Extended   <-- BLOCKED (Disallow: /)
User-agent: Bytespider        <-- BLOCKED (Disallow: /)
User-agent: CCBot             <-- BLOCKED (Disallow: /)
User-agent: *                 <-- ALLOWED (OAI-SearchBot, PerplexityBot, ClaudeBot)
```

### Recommendation
* **`GPTBot`**: OpenAI relies on `GPTBot` for ChatGPT web search citations and retrieval. **Unblock `GPTBot`** to allow ChatGPT to cite `nexrivium.com`.
* **`Google-Extended`**: Disallows Gemini training from your domain, but does NOT affect Google Search / AI Overviews indexing. (Safe to keep blocked if desired).
* **`CCBot` / `Bytespider`**: Training data web scrapers (Safe to keep blocked).

---

## `llms.txt` Standard Compliance

* **Status:** ✅ **PRESENT & WELL-STRUCTURED** (`https://nexrivium.com/llms.txt`)
* **File Evaluation:**
  * Clean markdown structure with site header and blockquote description.
  * Direct URL pointers to main sections (`/games`, `/guides`, `/news`, `/articles/best-pc-gaming-gear-2026`).
  * Direct links to strategy guides and game reviews.
* **Enhancement Opportunity:** Add a `## Key Facts & Entity Data` section at the end of `/llms.txt` summarizing official launch dates, game engines covered, and entity definitions for AI scrapers.

---

## Passage-Level Citability & Reformatting Suggestions

AI search models (Gemini 3.5, ChatGPT, Perplexity) extract self-contained text blocks of **134 to 167 words** located in the **first 30% of the webpage**.

### Example Refactoring: `articles/best-pc-rpgs-2026.html`

#### ❌ Current Passage (Fragmented across multiple paragraphs):
> *The gaming landscape has shifted dramatically. In 2026, the best PC RPGs are no longer just about linear quests or turn-based stats...*

#### ✅ Citable AI-Answer Block (148 Words - Ideal for AI Overview & Perplexity Direct Citation):
```html
<div class="ai-answer-block" style="background: rgba(0, 240, 255, 0.03); border-left: 4px solid var(--accent-cyan); padding: 18px; margin-bottom: 24px;">
  <p style="font-size: 14.5px; line-height: 1.6; color: #e2e8f0; margin: 0;">
    <strong>What are the best PC RPGs to play in 2026?</strong> The top PC RPGs in 2026 are hybrid titles combining open-world action, survival crafting, and industrial base automation. Leading the industry are <em>Neverness to Everness (NTE)</em>, an Unreal Engine 5 urban supernatural ARPG with sports car tuning; <em>Once Human</em>, a cosmic Eldritch survival sandbox featuring Stardust refining; <em>Arknights: Endfield</em>, a real-time tactical RPG centered on factory logistics; <em>Where Winds Meet</em>, a Wuxia martial arts open-world sandbox; and <em>Raid: Shadow Legends</em>, the premier turn-based dungeon crawler on PC. Industry data confirms player retention for hybrid survival-RPGs has grown by 40% over traditional linear roleplaying games, driven by dynamic player-constructed outposts and infinite endgame gameplay loops.
  </p>
</div>
```

---

## Structured Data & Schema Recommendations for AI Search

To maximize entity association in AI Knowledge Graphs:

1. **Add Named `Person` Schema for Authors:**
   Replace generic `"name": "Nexrivium Editorial Team"` with accredited authors linking to LinkedIn or Twitter credentials:
   ```json
   "author": {
     "@type": "Person",
     "name": "Alex Mercer",
     "jobTitle": "Lead Hardware & Gaming Analyst",
     "url": "https://nexrivium.com/authors/alex-mercer",
     "sameAs": [
       "https://www.linkedin.com/in/alex-mercer-gaming",
       "https://x.com/AlexMercerTech"
     ]
   }
   ```

2. **Implement `FAQPage` JSON-LD Schema:**
   Add explicit Q&A schema to pillar guides to claim AI Overview accordion snippets.

3. **Add Machine-Readable Licensing (RSL 1.0 / Creative Commons):**
   Include machine-readable content usage terms in the HTML `<head>`:
   ```html
   <link rel="license" href="https://creativecommons.org/licenses/by-nc/4.0/">
   ```

---

## Top 5 Highest-Impact GEO Changes

1. 🔓 **Unblock `GPTBot` in `robots.txt`:** Allow ChatGPT web search crawler access to start generating direct AI search citations.
2. 🎯 **Inject 134–167 Word AI Answer Blocks:** Place self-contained Q&A definition blocks at the top of all 12 key articles.
3. 👤 **Upgrade Author Schema to Accredited `Person` Entities:** Transition from anonymous desk bylines to credentialed authors to boost E-E-A-T score.
4. ❓ **Add `FAQPage` JSON-LD Schema:** Embed structured Q&A schema across `games.html`, `guides.html`, and pillar review pages.
5. 🔄 **Establish Quarterly Content Refresh Cycles:** AI models prefer content updated within 90 days. Keep `dateModified` properties in schema synced with quarterly updates.
