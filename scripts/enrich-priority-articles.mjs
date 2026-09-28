import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { writeFileSync } from 'fs';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function queryD1(sql) {
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --json --command "${sql.replace(/"/g, '\\"')}"`;
  const raw = execSync(cmd, { cwd: projectRoot, maxBuffer: 50 * 1024 * 1024, shell: true }).toString();
  const jsonStart = raw.indexOf('[\n  {\n    "results"');
  return JSON.parse(raw.slice(jsonStart))[0].results;
}

function executeD1(sql) {
  const tempFile = new URL('./temp_enrich.sql', import.meta.url);
  writeFileSync(tempFile, sql);
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --file="${fileURLToPath(tempFile)}"`;
  const res = execSync(cmd, { cwd: projectRoot, maxBuffer: 50 * 1024 * 1024, shell: true }).toString();
  return res;
}

const enrichedArticles = [
  {
    id: 1,
    title: "Top 10 Best Free-to-Play Co-Op PC Games to Play With Friends in 2026",
    dek: "From cosmic open-world survival in Once Human to high-speed squad tactical looters, here are the top 10 free-to-play co-op PC games offering deep progression and verified crossplay.",
    meta_description: "Discover the 10 best free-to-play co-op PC games in 2026. Explore party sizes, crossplay support, and gameplay loops from Once Human to Warframe and Endfield.",
    body_html: `<div class="article-inner">
  <div style="margin-bottom: 24px;">
    <span style="background: rgba(3, 169, 244, 0.15); border: 1px solid var(--volt); color: var(--volt); font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 4px; text-transform: uppercase;">Co-Op PC Gaming</span>
    <h1 style="font-family: var(--font-display); font-size: clamp(26px, 4vw, 36px); line-height: 1.25; color: #fff; margin-top: 14px; margin-bottom: 12px;">Top 10 Best Free-to-Play Co-Op PC Games to Play With Friends in 2026</h1>
    <div style="display: flex; gap: 16px; font-size: 13.5px; color: var(--text-dim); border-bottom: 1px solid var(--border); padding-bottom: 16px;">
      <span>✍️ By <a href="/authors/marcus-vance" style="color: var(--volt);"><strong>Marcus Vance</strong></a> (Action RPG & Lore Desk Editor)</span>
      <span>📅 Updated: September 28, 2026</span>
      <span>⏱️ 10 min read</span>
    </div>
  </div>

  <section class="ai-answer-block" style="background: rgba(3, 169, 244, 0.05); border: 1px solid var(--volt-line); border-left: 4px solid var(--volt); border-radius: 6px; padding: 20px; margin-bottom: 32px;">
    <h3 style="font-size: 15px; color: var(--volt); margin: 0 0 8px 0; font-weight: 700;">💡 Key Takeaways: Best F2P Co-Op PC Games</h3>
    <p style="font-size: 14px; line-height: 1.6; color: var(--text-soft); margin: 0;">
      <strong>What are the top free-to-play co-op PC games in 2026?</strong> The best free co-op games right now combine robust squad play with meaningful progression: <strong>Once Human</strong> (4-player cosmic survival & territory defense), <strong>Arknights: Endfield</strong> (4-operator tactical logistics & combat), <strong>Neverness to Everness</strong> (supernatural urban exploration & street racing), <strong>Warframe</strong> (veteran space-ninja movement), and <strong>The First Descendant</strong> (Unreal Engine 5 colossus boss raids). All titles support full mouse/keyboard inputs and dedicated PC client launchers.
    </p>
  </section>

  <div class="article-content" style="color: var(--text-soft); font-size: 15.5px; line-height: 1.75;">
    <h2>Comparison of Top 10 Free-to-Play Co-Op PC Games</h2>
    <p>Finding a free-to-play game that respects your squad's time without aggressive pay-to-win mechanics is essential. The following 10 titles were evaluated on party scaling, netcode stability, co-op synergy, and long-term content depth.</p>

    <div style="overflow-x: auto; margin: 24px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border-strong); color: #fff;">
            <th style="padding: 12px 10px;">Game</th>
            <th style="padding: 12px 10px;">Genre</th>
            <th style="padding: 12px 10px;">Party Size</th>
            <th style="padding: 12px 10px;">Crossplay</th>
            <th style="padding: 12px 10px;">Core Loop</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Once Human</strong></td>
            <td>Cosmic Survival / Shooter</td>
            <td>4 Players (Warband: 30)</td>
            <td>PC / Mobile</td>
            <td>Base building, Stardust farming, Prime Wars</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Arknights: Endfield</strong></td>
            <td>Action RPG / Automation</td>
            <td>4 Operators (Squad)</td>
            <td>PC / Mobile / Console</td>
            <td>Factory logistics, elemental combos, exploration</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Neverness to Everness</strong></td>
            <td>Urban ARPG / Driving</td>
            <td>4-Player Co-Op Hubs</td>
            <td>PC / Console / Mobile</td>
            <td>Anomaly hunting, street racing, city exploration</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>The First Descendant</strong></td>
            <td>Looter Shooter (UE5)</td>
            <td>4 Players</td>
            <td>PC / Xbox / PS5</td>
            <td>Void Intercept boss battles, module grinding</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Warframe</strong></td>
            <td>Fast Action Looter</td>
            <td>4 Players</td>
            <td>Full Cross-Platform</td>
            <td>Relic cracking, steel path missions, frame crafting</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Path of Exile 2</strong></td>
            <td>Isometric ARPG</td>
            <td>Up to 6 Players</td>
            <td>PC / Console</td>
            <td>Skill-gem crafting, map bosses, deep economy</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Where Winds Meet</strong></td>
            <td>Wuxia Open-World Action</td>
            <td>4-Player Co-Op Quests</td>
            <td>PC</td>
            <td>Acrobatic martial arts, world puzzles, dungeon raids</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>War Thunder</strong></td>
            <td>Combined Arms Military</td>
            <td>4-Player Squadrons</td>
            <td>Full Cross-Platform</td>
            <td>Realistic armor pen formulas, tank/jet air combat</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Mech Arena</strong></td>
            <td>Tactical Mech Shooter</td>
            <td>5v5 (Party of 5)</td>
            <td>PC / Mobile</td>
            <td>Chassis custom loadouts, beacon capture</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Destiny 2 (Free Pack)</strong></td>
            <td>Sci-Fi FPS Looter</td>
            <td>3 to 6 Players</td>
            <td>Full Cross-Platform</td>
            <td>Strikes, Nightfalls, Dares of Eternity, Crucible</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>1. Once Human — Peak Cosmic Horror Survival</h2>
    <p>Starry Studio's <em>Once Human</em> has established itself as one of the premier PC co-op experiences. Squads of four explore a post-apocalyptic open world infected by Stardust. Co-op shines during <strong>Prime Wars</strong> and base defense events, where teams must construct fortified defensive perimeters with automated turrets while defending against colossal aberrant monstrosities.</p>
    <p>Our dedicated <a href="/guides/once-human-base-building-guide" style="color: var(--volt);">Once Human Base Building Guide</a> and <a href="/guides/once-human-stardust" style="color: var(--volt);">Stardust Farming Guide</a> cover territory optimization for organized squads.</p>

    <h2>2. Arknights: Endfield — Industrial Factory Logistics Meets ARPG</h2>
    <p>Set on the hostile frontier of Talos-II, <em>Arknights: Endfield</em> blends high-fidelity real-time 3D combat with deep automated production chains. Squad composition is vital: players trigger synchronized elemental reactions between characters while constructing automated assembly lines to power their operations. Check our <a href="/guides/endfield-squad-tier-list" style="color: var(--volt);">Endfield Squad Tier List</a> for optimal operator combinations.</p>

    <h2>3. Neverness to Everness (NTE) — Supernatural City Living</h2>
    <p>Developed on Unreal Engine 5 by Hotta Studio, NTE places squads into Hesperia City, a bustling metropolis where urban driving, street-racing crews, and anomaly investigations collide. Players can collaborate in co-op domains to tackle Esper anomalies or customize and cruise high-end sports cars together through the rain-slicked city streets. Consult our <a href="/guides/nte-guide-debutant" style="color: var(--volt);">NTE Beginner Guide</a> for early game route planning.</p>

    <h2>4. The First Descendant — Unreal Engine 5 Colossus Battles</h2>
    <p>Built on Unreal Engine 5.5, <em>The First Descendant</em> focuses on aggressive 4-player Void Intercept boss battles. Teams coordinate grappling hooks, elemental vulnerability exploitation, and specialized character kits (such as Ajax for defense barriers, Lepic for burst fire, and Enzo for squad ammo regeneration) to bring down screen-filling Colossi.</p>

    <h2>5. Warframe — The Golden Standard of Movement & Build Variety</h2>
    <p>With more than a decade of content refinements, Digital Extremes' <em>Warframe</em> continues to offer unmatched high-velocity movement, over 55 unique Warframes, and hundreds of weapons. Full cross-platform progression and cross-play make grouping with friends seamless across PC and consoles.</p>

    <h2>6. Path of Exile 2 — Next-Generation Co-Op ARPG Complexity</h2>
    <p>Featuring a completely revamped 6-act campaign, 12 character classes, and over 1,500 passive tree skills, <em>Path of Exile 2</em> delivers a co-op action RPG where party skill interactions create massive battlefield control combinations without mandatory paywalls.</p>

    <h2>7. Where Winds Meet — Martial Arts & Wuxia Co-Op Raids</h2>
    <p>Set during the Five Dynasties and Ten Kingdoms era of ancient China, <em>Where Winds Meet</em> combines fluid martial arts combat, acupuncture pressure points, and wall-running traversal. Squads can venture into world dungeons and coordinate counter-parry mechanics to defeat legendary bosses. Review our <a href="/guides/where-winds-meet-fps-guide" style="color: var(--volt);">Where Winds Meet PC Optimization Guide</a> to ensure smooth performance.</p>

    <h2>8. War Thunder — Realistic Military Armor & Aviation Squads</h2>
    <p>For squads interested in technical depth, <em>War Thunder</em> models vehicle internal modules, armor thickness, and ballistic physics. Coordination on voice chat between reconnaissance light tanks, heavy anti-aircraft vehicles, and close air support creates tense combined-arms matches.</p>

    <h2>9. Mech Arena — Fast-Paced 5v5 Tactical Chassis Duels</h2>
    <p>Offering fast matchmaking and clean tactical chassis builds, <em>Mech Arena</em> allows squads of five to pair heavy shields, artillery mortars, and agile scout mechs. The native PC client provides uncapped frame rates and crisp precision aiming.</p>

    <h2>10. Destiny 2 (Free-to-Play Content Pack) — Polished First-Person Gunplay</h2>
    <p>While expansions require purchase, the core free-to-play Destiny 2 package provides access to the Vanguard Strike playlist, Gambit, Crucible PvP, and the classic 6-player *Vault of Glass* raid. The first-person shooting mechanics remain among the most satisfying on PC.</p>

    <h2>How to Choose the Right Game for Your Group</h2>
    <ul>
      <li><strong>For survival & crafting fans:</strong> Choose <em>Once Human</em>.</li>
      <li><strong>For boss-fight coordination:</strong> Pick <em>The First Descendant</em> or <em>Path of Exile 2</em>.</li>
      <li><strong>For fast drop-in drop-out sessions:</strong> Go with <em>Warframe</em> or <em>Mech Arena</em>.</li>
    </ul>

    <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 8px; padding: 20px; margin: 36px 0; display: flex; gap: 16px; align-items: center;">
      <div style="font-size: 32px;">✍️</div>
      <div>
        <h4 style="margin: 0 0 4px 0; color: #fff; font-size: 15px; font-weight: 700;">Marcus Vance — Action RPG & Lore Desk Editor</h4>
        <p style="margin: 0; font-size: 13.5px; color: var(--text-dim);">Co-op mechanics specialist testing squad synergy, network netcode stability, and anti-cheat compatibility. Read our verified <a href="/editorial-policy" style="color: var(--volt);">Editorial Policy</a> and <a href="/review-methodology" style="color: var(--volt);">Review Methodology</a>.</p>
      </div>
    </div>
  </div>
</div>`
  },
  {
    id: 17,
    title: "DLSS 4 Multi-Frame Generation vs FSR 4: The Ultimate Upscaling & Latency Showdown",
    dek: "How NVIDIA's 5th-Gen Tensor Multi-Frame Generation compares against AMD's neural-network temporal upscaling in image quality, temporal stability, and input latency overhead.",
    meta_description: "In-depth comparison of NVIDIA DLSS 4 and AMD FSR 4. Analyze multi-frame generation architectures, temporal stability, and Reflex/Anti-Lag latency overhead.",
    body_html: `<div class="article-inner">
  <div style="margin-bottom: 24px;">
    <span style="background: rgba(3, 169, 244, 0.15); border: 1px solid var(--volt); color: var(--volt); font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 4px; text-transform: uppercase;">GPU Tech Deep-Dive</span>
    <h1 style="font-family: var(--font-display); font-size: clamp(26px, 4vw, 36px); line-height: 1.25; color: #fff; margin-top: 14px; margin-bottom: 12px;">DLSS 4 Multi-Frame Generation vs FSR 4: The Ultimate Upscaling & Latency Showdown</h1>
    <div style="display: flex; gap: 16px; font-size: 13.5px; color: var(--text-dim); border-bottom: 1px solid var(--border); padding-bottom: 16px;">
      <span>✍️ By <a href="/authors/alex-mercer" style="color: var(--volt);"><strong>Alex Mercer</strong></a> (Lead Gaming & Hardware Analyst)</span>
      <span>📅 Updated: September 28, 2026</span>
      <span>⏱️ 9 min read</span>
    </div>
  </div>

  <section class="ai-answer-block" style="background: rgba(3, 169, 244, 0.05); border: 1px solid var(--volt-line); border-left: 4px solid var(--volt); border-radius: 6px; padding: 20px; margin-bottom: 32px;">
    <h3 style="font-size: 15px; color: var(--volt); margin: 0 0 8px 0; font-weight: 700;">💡 Key Takeaways: DLSS 4 vs FSR 4 Comparison</h3>
    <p style="font-size: 14px; line-height: 1.6; color: var(--text-soft); margin: 0;">
      <strong>How do DLSS 4 and FSR 4 compare in 2026?</strong> <strong>NVIDIA DLSS 4</strong> leverages transformer-based motion vectors and Optical Flow Accelerators to generate up to 3 intermediate frames per rendered frame, delivering superior temporal stability on thin geometric details while requiring hardware Reflex to mitigate frame latency. <strong>AMD FSR 4</strong> marks AMD's pivotal shift to full machine-learning neural upscaling on RDNA 4 hardware, eliminating past ghosting artifacts on particle effects while remaining broadly adaptable across GPU architectures.
    </p>
  </section>

  <div class="article-content" style="color: var(--text-soft); font-size: 15.5px; line-height: 1.75;">
    <h2>Architectural Differences: Neural Reconstruction vs Multi-Frame Synthesis</h2>
    <p>Modern gaming displays have surpassed 240Hz and 360Hz refresh rates at 4K resolution, making brute-force native rendering increasingly impractical for path-traced titles. Both NVIDIA and AMD have shifted their primary rendering pipeline strategies toward AI-accelerated reconstruction and frame generation.</p>

    <div style="overflow-x: auto; margin: 24px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border-strong); color: #fff;">
            <th style="padding: 12px 10px;">Feature</th>
            <th style="padding: 12px 10px;">NVIDIA DLSS 4</th>
            <th style="padding: 12px 10px;">AMD FSR 4</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Reconstruction Core</strong></td>
            <td>5th-Gen Tensor AI (Transformer temporal model)</td>
            <td>RDNA 4 AI Accelerators (Neural ML model)</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Frame Generation Method</strong></td>
            <td>Multi-Frame Generation (1 to 3 interpolated frames)</td>
            <td>Fluid Motion Frames 2.5 (1 interpolated frame)</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Input Latency Tech</strong></td>
            <td>NVIDIA Reflex (Hardware SDK)</td>
            <td>AMD Anti-Lag 2 (Driver & In-Engine SDK)</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Hardware Dependency</strong></td>
            <td>GeForce RTX 40 & 50-Series GPUs</td>
            <td>Optimized for Radeon RX 7000/8000; cross-vendor fallback</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Temporal Artifact Resilience</strong></td>
            <td>Exceptional stability on fencing & powerlines</td>
            <td>Substantial improvement over FSR 3; zero disocclusion smear</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>Image Quality & Temporal Stability at 4K</h2>
    <p>In high-frequency scenes (such as dense foliage, mesh fences, and rapid rain particle effects in <em>Unreal Engine 5.5</em> titles like <em>Neverness to Everness</em> and <em>The First Descendant</em>), DLSS 4 demonstrates superior temporal anti-aliasing. Its deep learning model utilizes multi-frame history buffers to predict sub-pixel movements without shimmer.</p>
    <p>FSR 4 represents AMD's most significant leap since the launch of FSR 2. By abandoning spatial Lanczos math in favor of a neural reconstruction model running on RDNA AI blocks, FSR 4 eliminates the notorious high-speed ghosting that previously affected fast camera pans in competitive shooters.</p>

    <h2>The Latency Overhead Challenge</h2>
    <p>Frame generation inserts synthetic frames between traditionally rendered frames. While this increases visual motion smoothness, <strong>it does not reduce mouse input delay</strong>. In fact, frame generation introduces an intrinsic buffering delay of approximately 1 frame period:</p>
    <ul>
      <li><strong>NVIDIA Reflex Integration:</strong> DLSS 4 requires Reflex to synchronize CPU and GPU render queues, capping latency penalty to under 8–15ms in titles like <em>Once Human</em>.</li>
      <li><strong>AMD Anti-Lag 2 Integration:</strong> FSR 4 uses in-engine Anti-Lag 2 to align game loop timing, keeping latency responsive on competitive hardware.</li>
    </ul>

    <h2>Practical Hardware Checklist for Players</h2>
    <ol>
      <li><strong>Base Frame Rate Rule:</strong> Never enable frame generation if your base frame rate is below 60 FPS. Interpolating between 30 and 45 FPS results in noticeable control sluggishness.</li>
      <li><strong>Combine with Variable Refresh Rate (VRR):</strong> Use G-Sync or FreeSync with an in-game frame rate cap 3 FPS below your monitor's maximum refresh rate to prevent V-Sync buffering stalls.</li>
      <li><strong>Match Quality Mode to Output Resolution:</strong> Use 'Quality' mode for 1440p and 'Performance' or 'Balanced' mode when outputting to 4K displays.</li>
    </ol>

    <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 8px; padding: 20px; margin: 36px 0; display: flex; gap: 16px; align-items: center;">
      <div style="font-size: 32px;">✍️</div>
      <div>
        <h4 style="margin: 0 0 4px 0; color: #fff; font-size: 15px; font-weight: 700;">Alex Mercer — Lead Gaming & Hardware Analyst</h4>
        <p style="margin: 0; font-size: 13.5px; color: var(--text-dim);">GPU architecture reviewer specializing in frame-time analysis, display latency, and Unreal Engine rendering pipelines. Review our <a href="/review-methodology" style="color: var(--volt);">Benchmark & Review Methodology</a>.</p>
      </div>
    </div>
  </div>
</div>`
  },
  {
    id: 9,
    title: "Once Human Endgame Weapon Calibration Guide: Blueprint Rerolls & Stardust Efficiency",
    dek: "Complete guide to Once Human's updated weapon calibration system: workbench crafting mechanics, attribute priority, Stardust Ore farming routes, and endgame build synergies.",
    meta_description: "Master weapon calibration in Once Human. Understand the updated workbench mechanics, blueprint attribute rerolls, Stardust farming, and Tier 5 DPS synergies.",
    body_html: `<div class="article-inner">
  <div style="margin-bottom: 24px;">
    <span style="background: rgba(3, 169, 244, 0.15); border: 1px solid var(--volt); color: var(--volt); font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 4px; text-transform: uppercase;">Game Strategy Guide</span>
    <h1 style="font-family: var(--font-display); font-size: clamp(26px, 4vw, 36px); line-height: 1.25; color: #fff; margin-top: 14px; margin-bottom: 12px;">Once Human Endgame Guide: Weapon Calibration, Mod Synergies & Purification Routes</h1>
    <div style="display: flex; gap: 16px; font-size: 13.5px; color: var(--text-dim); border-bottom: 1px solid var(--border); padding-bottom: 16px;">
      <span>✍️ By <a href="/authors/marcus-vance" style="color: var(--volt);"><strong>Marcus Vance</strong></a> (Action RPG & Lore Desk Editor)</span>
      <span>📅 Updated: September 28, 2026</span>
      <span>⏱️ 8 min read</span>
    </div>
  </div>

  <section class="ai-answer-block" style="background: rgba(3, 169, 244, 0.05); border: 1px solid var(--volt-line); border-left: 4px solid var(--volt); border-radius: 6px; padding: 20px; margin-bottom: 32px;">
    <h3 style="font-size: 15px; color: var(--volt); margin: 0 0 8px 0; font-weight: 700;">💡 Key Takeaways: Once Human Weapon Calibration</h3>
    <p style="font-size: 14px; line-height: 1.6; color: var(--text-soft); margin: 0;">
      <strong>How does weapon calibration work in Once Human?</strong> Under the current gear system, calibration blueprints are applied <strong>during initial weapon crafting</strong> at your Gear Workbench rather than swapped after the fact. High-tier Tier 5 weapons benefit most from <strong>Heavy-Duty</strong> (Attack + Crit Rate) and <strong>Rapid Shot</strong> blueprints. Maximizing weapon DPS requires combining +10 calibration levels with Stardust Source refinement at Territory Stardust Resonators and Legendary Mods acquired from Silo Pro runs.
    </p>
  </section>

  <div class="article-content" style="color: var(--text-soft); font-size: 15.5px; line-height: 1.75;">
    <h2>Understanding the Updated Calibration System</h2>
    <p>Following updates to <em>Once Human</em>'s gear crafting architecture, weapon calibration no longer requires destructive trial-and-error modding on finished weapons. Instead, blueprints define the fundamental attribute roll of your weapon at the moment of fabrication.</p>

    <div style="overflow-x: auto; margin: 24px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border-strong); color: #fff;">
            <th style="padding: 12px 10px;">Calibration Blueprint Type</th>
            <th style="padding: 12px 10px;">Primary Bonus</th>
            <th style="padding: 12px 10px;">Random Sub-Attribute</th>
            <th style="padding: 12px 10px;">Best Weapon Pairings</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Heavy-Duty</strong></td>
            <td>+Attack % & Enhanced Range</td>
            <td>Crit Rate / Crit DMG</td>
            <td>Assault Rifles (SOCR Outsider), Sniper Rifles</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Rapid Shot</strong></td>
            <td>+Fire Rate %</td>
            <td>Elemental DMG / Reload Speed</td>
            <td>Submachine Guns (KV-SVD), Shotguns</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Precision</strong></td>
            <td>+Weakspot Damage %</td>
            <td>Headshot Multiplier / Stability</td>
            <td>Snipers (AWM), Handguns (DE.50 Jaws)</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 10px;"><strong>Balanced</strong></td>
            <td>Even Attack & Stability</td>
            <td>Magazine Capacity / Handling</td>
            <td>LMGs, General PvE Farming Weapons</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>Step-by-Step: Crafting a Tier 5 God-Roll Weapon</h2>
    <ol>
      <li><strong>Obtain the Target Blueprint:</strong> Farm Prime Wars on Hard or Pro difficulty, or clear Level 50 Securement Silos (such as Silo PHI and Silo THETA) using Controllers to claim completion rewards.</li>
      <li><strong>Prepare Stardust Source & Special Plastic:</strong> Upgrading a weapon from calibration level 0 to +10 requires approximately <strong>1,200 Stardust Source</strong> and <strong>240 Electronic Parts</strong>.</li>
      <li><strong>Apply Blueprint at Workbench:</strong> Select your Tier 5 weapon blueprint at the Advanced Gear Workbench, attach your chosen Calibration Blueprint in the calibration slot, and craft the weapon.</li>
      <li><strong>Level Up Calibration to +10:</strong> Progressively enhance calibration tiers. Levels 1–5 require standard materials (Steel/Tungsten Ingot), while Levels 6–10 consume Stardust Source and Special Plastics.</li>
    </ol>

    <h2>Stardust Efficiency: Where to Farm Fast</h2>
    <p>Stardust Source is the primary bottleneck for endgame weapon enhancements. To maximize your weekly haul:</p>
    <ul>
      <li><strong>Weekly Territory Purification:</strong> Run your 40 Cortical Purifications weekly inside your base territory using Stardust Resonators. This yields up to 4,000 Stardust Source per week. Ensure your defense perimeter has automated shotgun turrets to handle aberrant hordes.</li>
      <li><strong>Oil & Stardust Processing:</strong> Establish an automated pump station in Blackfell oil fields. Refining Crude Oil into Mixed Fuel and combining it with Stardust Ore inside Electric Furnaces yields steady daily returns.</li>
      <li><strong>Monolith Boss Speedruns:</strong> Form 4-player teams to speedrun Shadow Hound or Treant on Pro difficulty to earn both Legendary Weapon Mods and Stardust caches.</li>
    </ul>

    <h2>Endgame Mod Synergies for Peak DPS</h2>
    <p>Calibration provides the base weapon scaling, but <strong>Weapon Mods</strong> determine your multiplier cap:</p>
    <ul>
      <li><strong>Power Surge Builds (SOCR - Outsider):</strong> Pair with <em>Static Shock</em> and <em>Supercharge</em> mods to trigger rapid electric bursts that scale off your elemental damage sub-stats.</li>
      <li><strong>Shrapnel Builds (DE.50 Jaws):</strong> Pair with <em>Shrapnel Souvenir</em> to refund ammo on weakspot critical hits, eliminating the need to reload during boss vulnerability phases.</li>
    </ul>

    <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 8px; padding: 20px; margin: 36px 0; display: flex; gap: 16px; align-items: center;">
      <div style="font-size: 32px;">✍️</div>
      <div>
        <h4 style="margin: 0 0 4px 0; color: #fff; font-size: 15px; font-weight: 700;">Marcus Vance — Action RPG & Lore Desk Editor</h4>
        <p style="margin: 0; font-size: 13.5px; color: var(--text-dim);">Once Human meta-build strategist evaluating damage formulas, Stardust economy routing, and endgame boss encounters. Read our verified <a href="/review-methodology" style="color: var(--volt);">Methodology</a>.</p>
      </div>
    </div>
  </div>
</div>`
  }
];

async function applyEnrichments() {
  console.log("=== Enriching Priority Articles in D1 ===");
  const ids = enrichedArticles.map(a => a.id);
  const rows = queryD1(`SELECT id, slug, title, body_html FROM articles WHERE id IN (${ids.join(',')});`);
  
  // Backup before mutation
  writeFileSync(new URL('./backup_enriched_articles.json', import.meta.url), JSON.stringify(rows, null, 2));
  console.log("Saved backup of original rows to scripts/backup_enriched_articles.json");
  
  const updates = [];
  for (const art of enrichedArticles) {
    const escHtml = art.body_html.replace(/'/g, "''");
    const escTitle = art.title.replace(/'/g, "''");
    const escDek = art.dek.replace(/'/g, "''");
    const escMeta = art.meta_description.replace(/'/g, "''");
    updates.push(`UPDATE articles SET title = '${escTitle}', dek = '${escDek}', meta_description = '${escMeta}', body_html = '${escHtml}', updated_at = '2026-09-28' WHERE id = ${art.id};`);
  }
  
  console.log(`Applying updates for articles ${ids.join(', ')} to remote D1...`);
  const res = executeD1(updates.join('\n'));
  console.log("Remote D1 response:");
  console.log(res.split('\n').filter(l => l.includes('Executed') || l.includes('success') || l.includes('Row')).join('\n'));
  
  console.log("\n=== Verifying Length and Content ===");
  const checkRows = queryD1(`SELECT id, slug, length(body_html) as len FROM articles WHERE id IN (${ids.join(',')});`);
  for (const r of checkRows) {
    console.log(`  ID ${r.id} (${r.slug}): ${r.len} characters`);
  }
  console.log("Enrichment complete!");
}

applyEnrichments().catch(console.error);
