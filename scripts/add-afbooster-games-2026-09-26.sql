-- New gaming offers discovered through the AFBooster MCP sync on 2026-09-26.
-- Cover objects were uploaded and verified in R2 before this file was applied.

INSERT INTO games (slug, name, publisher, platforms, cover)
VALUES ('arena-breakout-infinite', 'Arena Breakout: Infinite', 'MoreFun Studios / Tencent Games', '["Windows"]', '/media/articles/2026/arena-breakout-infinite/official-cover.jpg')
ON CONFLICT(slug) DO UPDATE SET name=excluded.name, publisher=excluded.publisher, platforms=excluded.platforms, cover=excluded.cover;

INSERT INTO games (slug, name, publisher, platforms, cover)
VALUES ('mech-arena', 'Mech Arena', 'Plarium Global Ltd', '["Windows","macOS"]', '/media/articles/2026/mech-arena/official-cover.webp')
ON CONFLICT(slug) DO UPDATE SET name=excluded.name, publisher=excluded.publisher, platforms=excluded.platforms, cover=excluded.cover;

INSERT INTO games (slug, name, publisher, release_date, platforms, cover)
VALUES ('wuthering-waves', 'Wuthering Waves', 'KURO GAMES', '2025-04-28', '["Windows","macOS"]', '/media/articles/2026/wuthering-waves/official-cover.jpg')
ON CONFLICT(slug) DO UPDATE SET name=excluded.name, publisher=excluded.publisher, release_date=excluded.release_date, platforms=excluded.platforms, cover=excluded.cover;

INSERT INTO articles (
  slug,title,dek,body_md,body_html,category_id,game_id,author_id,cover,cover_alt,cover_source,
  reading_time,published_at,updated_at,meta_description,draft,noindex,featured
) VALUES (
  'arena-breakout-infinite',
  'Arena Breakout: Infinite on PC — Download Guide and First Look',
  'A source-checked introduction to MoreFun Studios’ free tactical extraction shooter, including its raid structure, weapon customization, modes, and official PC access.',
  'Source-checked Arena Breakout: Infinite PC download guide and first-look overview.',
  '<p class="lede">Arena Breakout: Infinite is a free-to-play tactical extraction FPS from MoreFun Studios. Every deployment asks the same hard question: how much equipment are you willing to risk for a chance to leave Kamona with something better?</p>
  <div class="disclosure"><span class="d-tag">EDITORIAL NOTE</span><span>This is a source-checked first-look and installation guide, not a scored Nexrivium performance review. The regional download button is shown only where the current partner offer is available.</span></div>
  <h2>What kind of game is it?</h2>
  <p>Arena Breakout: Infinite is built around extraction raids that mix player-versus-player firefights with AI-controlled threats. You choose a loadout, enter a map, search for equipment and valuables, and attempt to reach an extraction point alive. Failure can mean losing the gear carried into the raid, which makes preparation and information as important as aim.</p>
  <p>The official site currently describes six maps covering close-quarters interiors, open ground and wilderness. Dynamic conditions—including fog, storms, darkness and snow—can change visibility and route selection during a raid.</p>
  <h2>Modes and progression</h2>
  <p>The publisher lists Tactical Ops, Solo Ops, Covert Ops and rotating limited-time activities. Difficulty tiers progress from Normal to Lockdown and Forbidden Zone, creating a clearer path for players learning extraction-shooter fundamentals before risking higher-value equipment.</p>
  <p>Weapon building is a major part of the progression loop. MoreFun advertises more than 75 weapons and over 900 modifications spread across 20-plus attachment positions. Those numbers matter less than the practical outcome: recoil, ergonomics, range and cost can be tuned for a particular map or squad role.</p>
  <h2>Before you install</h2>
  <ul><li>Use the Windows PC client offered for your country; availability varies by AFBooster territory.</li><li>Expect a competitive online game with anti-cheat software and regular seasonal updates.</li><li>Start with inexpensive equipment while learning extracts, sound cues and map flow.</li><li>Confirm the latest storage and hardware requirements on the official download page before installing.</li></ul>
  <h2>Our first-look assessment</h2>
  <p>The appeal is easy to understand: detailed gunsmithing, high-stakes inventory decisions and several ways to enter a raid. The tradeoff is equally clear. Extraction shooters punish poor preparation, and a free-to-play economy deserves careful attention before spending. We will reserve a score until Nexrivium completes repeatable desktop performance and latency testing.</p>
  <h2>Official sources</h2>
  <p>Features and mode descriptions were checked against the <a href="https://www.arenabreakoutinfinite.com/en/" rel="noopener">official Arena Breakout: Infinite website</a>. The cover is official publisher artwork distributed with the game’s Steam listing.</p>',
  3,(SELECT id FROM games WHERE slug='arena-breakout-infinite'),1,
  '/media/articles/2026/arena-breakout-infinite/official-cover.jpg',
  'Official Arena Breakout Infinite artwork showing an operator in tactical equipment',
  'Official Arena Breakout: Infinite publisher artwork — MoreFun Studios / Tencent Games',
  5,'2026-09-26','2026-09-26',
  'Arena Breakout: Infinite PC download guide covering extraction raids, modes, weapon customization, anti-cheat and official regional availability.',
  0,0,0
)
ON CONFLICT(category_id,slug) DO UPDATE SET title=excluded.title,dek=excluded.dek,body_md=excluded.body_md,body_html=excluded.body_html,game_id=excluded.game_id,cover=excluded.cover,cover_alt=excluded.cover_alt,cover_source=excluded.cover_source,reading_time=excluded.reading_time,updated_at=excluded.updated_at,meta_description=excluded.meta_description,draft=excluded.draft,noindex=excluded.noindex;

INSERT INTO articles (
  slug,title,dek,body_md,body_html,category_id,game_id,author_id,cover,cover_alt,cover_source,
  reading_time,published_at,updated_at,meta_description,draft,noindex,featured
) VALUES (
  'mech-arena',
  'Mech Arena on PC and Mac — Desktop Download Guide',
  'What Plarium’s desktop version includes, how cross-platform progress works, the official system requirements, and what to know before entering the arena.',
  'Source-checked Mech Arena desktop download guide for Windows and macOS.',
  '<p class="lede">Mech Arena is Plarium’s fast-match PvP mech shooter, available on Windows and macOS through Plarium Play as well as on mobile. The desktop release adds native keyboard and mouse support without requiring an Android emulator.</p>
  <div class="disclosure"><span class="d-tag">EDITORIAL NOTE</span><span>This is an installation and product overview based on official Plarium documentation. It is not a scored benchmark review. Partner access is displayed only in supported countries.</span></div>
  <h2>What you play</h2>
  <p>Matches are designed to start quickly and revolve around compact objectives rather than long simulation battles. Official modes include 5v5 Control Point Clash, 5v5 and 2v2 Deathmatch, Free-For-All and the PvE-focused Onslaught mode. Custom Matches support direct play with friends.</p>
  <p>The long-term loop is hangar construction. Each mech has a distinct ability and capacity, while weapons, pilots, implants and modifications determine its role. Plarium currently advertises more than 30 mechs, over 140 weapons and a large cosmetic catalog across more than 45 maps.</p>
  <h2>Desktop and cross-platform support</h2>
  <p>Plarium says the same account can be used across mobile and desktop. That is valuable if you already have a developed hangar: signing into the correct Plarium ID lets progression follow you rather than forcing a fresh start. Desktop controls support keyboards, mice and laptop touchpads.</p>
  <h2>Official PC and Mac requirements</h2>
  <div class="table-wrap"><table><thead><tr><th></th><th>Minimum</th><th>Recommended</th></tr></thead><tbody><tr><th>OS</th><td>Windows 10 21H1 / Windows 11 21H2; macOS Monterey 12+</td><td>Current supported Windows build or macOS Monterey 12+</td></tr><tr><th>CPU</th><td>Intel Core i3 / AMD Athlon</td><td>Intel Core i5 / AMD Ryzen 5</td></tr><tr><th>GPU</th><td>Intel, AMD Radeon or GeForce GTX 650</td><td>Intel, AMD Radeon or GeForce GTX 1050 Ti</td></tr><tr><th>Memory</th><td>5 GB RAM</td><td>8 GB RAM</td></tr><tr><th>Storage</th><td>6 GB</td><td>8 GB</td></tr></tbody></table></div>
  <p>Requirements can change as the live client evolves, so verify them on Plarium’s game page before downloading.</p>
  <h2>Who is it for?</h2>
  <p>Mech Arena suits players who want short sessions, direct team objectives and extensive build experimentation. Progression and monetization are part of the experience, so new players should evaluate upgrade pacing before spending. Nexrivium will add frame-time and input-latency measurements after testing the current desktop client.</p>
  <h2>Official sources</h2>
  <p>Game features and requirements were checked against the <a href="https://plarium.com/en/game/mech-arena/" rel="noopener">official Plarium game page</a> and <a href="https://mecharena-support.plarium.com/hc/en-us/articles/28953959959708-Mech-Arena-System-Requirements-Performance-Guide" rel="noopener">Plarium’s requirements guide</a>. Cover artwork is supplied by Plarium.</p>',
  3,(SELECT id FROM games WHERE slug='mech-arena'),1,
  '/media/articles/2026/mech-arena/official-cover.webp',
  'Official Mech Arena artwork featuring multiple combat mechs and pilots',
  'Official Mech Arena publisher artwork — Plarium Global Ltd',
  5,'2026-09-26','2026-09-26',
  'Mech Arena PC and Mac download guide with official requirements, desktop controls, cross-platform progress, modes and regional availability.',
  0,0,0
)
ON CONFLICT(category_id,slug) DO UPDATE SET title=excluded.title,dek=excluded.dek,body_md=excluded.body_md,body_html=excluded.body_html,game_id=excluded.game_id,cover=excluded.cover,cover_alt=excluded.cover_alt,cover_source=excluded.cover_source,reading_time=excluded.reading_time,updated_at=excluded.updated_at,meta_description=excluded.meta_description,draft=excluded.draft,noindex=excluded.noindex;

INSERT INTO articles (
  slug,title,dek,body_md,body_html,category_id,game_id,author_id,cover,cover_alt,cover_source,
  reading_time,published_at,updated_at,meta_description,draft,noindex,featured
) VALUES (
  'wuthering-waves',
  'Wuthering Waves on PC — Download Guide and First Look',
  'A practical introduction to Kuro Games’ open-world action RPG, including combat, exploration, account requirements, anti-cheat and current PC specifications.',
  'Source-checked Wuthering Waves PC download guide and first-look overview.',
  '<p class="lede">Wuthering Waves is Kuro Games’ free-to-play open-world action RPG. You play as Rover, explore a world rebuilding after the Lament, recruit Resonators and combine character switching with timing-focused action combat.</p>
  <div class="disclosure"><span class="d-tag">EDITORIAL NOTE</span><span>This page is a source-checked first look and installation guide, not a scored Nexrivium review. A partner download appears only where AFBooster currently lists the offer as available.</span></div>
  <h2>Combat and exploration</h2>
  <p>The game’s identity comes from movement and responsive combat. Dodges, parries, character swaps and Intro/Outro Skills reward timing, while traversal includes climbing, gliding and tools that reduce friction when moving through the open world. Defeated Tacet Discords can leave Echoes that add stats and active abilities to a build.</p>
  <p>Wuthering Waves is structured as a continuing live-service RPG. New regions, Resonators, weapons and story chapters arrive through version updates, so storage needs and recommended settings can change over time.</p>
  <h2>PC access and accounts</h2>
  <p>The official Steam version launched on April 28, 2025. Steam lists a Kuro Games account as required and notes that it can be linked to the Steam account. The listing also discloses kernel-level Anti-Cheat Expert (ACE), an important consideration for players who evaluate background security software before installing a competitive or live-service title.</p>
  <h2>Current official baseline</h2>
  <p>Kuro Games’ published PC baseline for a recent major update specifies Windows 10 64-bit, an Intel Core i5 9th Gen or Ryzen 2700, a GeForce GTX 1060, Radeon RX 570 or Intel Arc A380, and 16 GB of RAM. Treat those figures as a compatibility floor, not a guarantee of a locked frame rate in every region or encounter.</p>
  <p>Because large updates require additional temporary space for unpacking, leave more free storage than the download size alone suggests. Recheck the newest maintenance notice before a major version install.</p>
  <h2>What to know before playing</h2>
  <ul><li>It is free to play and includes in-game purchases.</li><li>Character acquisition and progression systems are central to the long-term loop.</li><li>A Kuro Games account is required for the Steam client.</li><li>The PC client uses kernel-level anti-cheat according to Steam’s disclosure.</li><li>Regional partner availability does not determine whether the editorial article itself remains accessible.</li></ul>
  <h2>Our first-look assessment</h2>
  <p>Players looking for fast character-action combat inside a large anime-styled world are the clearest audience. The main cautions are the ongoing storage footprint, live-service progression and monetized character systems. A Nexrivium score will wait for controlled PC benchmarks and frame-time analysis.</p>
  <h2>Official sources</h2>
  <p>Core description, platform disclosures and release details were checked against the <a href="https://store.steampowered.com/app/3513350/Wuthering_Waves/" rel="noopener">official Kuro Games Steam listing</a>. Hardware guidance was checked against an <a href="https://wutheringwaves.kurogames.com/en/main/news/detail/3340" rel="noopener">official Kuro Games update notice</a>. Cover artwork is official Steam publisher artwork.</p>',
  3,(SELECT id FROM games WHERE slug='wuthering-waves'),1,
  '/media/articles/2026/wuthering-waves/official-cover.jpg',
  'Official Wuthering Waves artwork showing Rover and featured Resonators',
  'Official Wuthering Waves publisher artwork — KURO GAMES',
  5,'2026-09-26','2026-09-26',
  'Wuthering Waves PC download guide covering combat, system requirements, Kuro Games accounts, anti-cheat and regional offer availability.',
  0,0,0
)
ON CONFLICT(category_id,slug) DO UPDATE SET title=excluded.title,dek=excluded.dek,body_md=excluded.body_md,body_html=excluded.body_html,game_id=excluded.game_id,cover=excluded.cover,cover_alt=excluded.cover_alt,cover_source=excluded.cover_source,reading_time=excluded.reading_time,updated_at=excluded.updated_at,meta_description=excluded.meta_description,draft=excluded.draft,noindex=excluded.noindex;
