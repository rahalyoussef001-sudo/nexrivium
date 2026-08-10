# SEO Action Plan & Roadmap
**Domain:** [nexrivium.com](https://nexrivium.com)  
**Current Health Score:** 94 / 100  

---

## Priority Matrix

```
   ┌──────────────────────────────────────────────────────────┐
   │ 🔴 CRITICAL (0)  │ 🟠 HIGH (1)   │ 🟡 MEDIUM (2) │ 🟢 LOW (2) │
   └──────────────────────────────────────────────────────────┘
```

---

## Phase 1: Immediate Quick Wins (Timeframe: Today)

### 1. Cloudflare Pages Clean Route Rewrites
* **Priority:** 🟠 High
* **Effort:** 5 mins
* **Impact:** Prevents 404s when accessing extensionless URLs on Cloudflare Pages without `.html`.
* **Action:** Update [`_redirects`](file:///c:/Users/HP/.gemini/antigravity/scratch/nexrivium/_redirects) with:
  ```txt
  /articles/:slug /articles/:slug.html 200
  /games /games.html 200
  /guides /guides.html 200
  /news /news.html 200
  ```

---

## Phase 2: E-E-A-T & Visual Author Proof (Timeframe: Week 1)

### 2. Visible Author Bio Component
* **Priority:** 🟡 Medium
* **Effort:** 30 mins
* **Impact:** Boosts human trust and aligns visible page content with accredited `Person` JSON-LD schema.
* **Action:** Insert author bio card into article footers:
  ```html
  <div class="author-bio-card" style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 8px; padding: 20px; margin: 40px 0; display: flex; gap: 16px; align-items: center;">
    <div style="font-size: 32px;">✍️</div>
    <div>
      <h4 style="margin: 0 0 4px 0; color: #fff; font-size: 15px;">Alex Mercer — Lead Gaming & Hardware Analyst</h4>
      <p style="margin: 0; font-size: 13px; color: var(--text-muted);">Covering GPU architectures, 8K mouse sensor benchmarks, and hybrid RPG mechanics for Nexrivium.</p>
    </div>
  </div>
  ```

### 3. Review & Rating Schema Injection
* **Priority:** 🟡 Medium
* **Effort:** 20 mins
* **Impact:** Adds star rating rich snippets to Google Search results.
* **Action:** Add `AggregateRating` JSON-LD schema to game review articles (`neverness-to-everness.html`, `once-human.html`).

---

## Phase 3: Performance & Image Compression (Timeframe: Week 2)

### 4. Convert PNG Assets to WebP
* **Priority:** 🟢 Low
* **Effort:** 1 hour
* **Impact:** Reduces page payload by ~35%, speeding up mobile LCP scores.
* **Action:** Convert `hero_bg.png`, `nte_bg.png`, and `pc_gaming_gear.png` to modern `.webp` format.
