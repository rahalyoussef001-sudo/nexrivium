-- WordPress-style R2 object convention:
-- wp-content/uploads/YYYY/MM/DD/<slug>-cover.<ext>

UPDATE articles SET cover = CASE slug
  WHEN 'arena-breakout-infinite' THEN '/media/wp-content/uploads/2026/09/26/arena-breakout-infinite-cover.jpg'
  WHEN 'enlisted' THEN '/media/wp-content/uploads/2026/09/26/enlisted-cover.jpg'
  WHEN 'foundation-galactic-frontier' THEN '/media/wp-content/uploads/2026/09/26/foundation-galactic-frontier-cover.png'
  WHEN 'infinity-kingdom' THEN '/media/wp-content/uploads/2026/09/26/infinity-kingdom-cover.png'
  WHEN 'mech-arena' THEN '/media/wp-content/uploads/2026/09/26/mech-arena-cover.webp'
  WHEN 'neverness-to-everness' THEN '/media/wp-content/uploads/2026/09/26/neverness-to-everness-cover.webp'
  WHEN 'once-human' THEN '/media/wp-content/uploads/2026/09/26/once-human-cover.jpg'
  WHEN 'project-entropy' THEN '/media/wp-content/uploads/2026/09/26/project-entropy-cover.jpg'
  WHEN 'ragnarok-online' THEN '/media/wp-content/uploads/2026/09/26/ragnarok-online-cover.png'
  WHEN 'raid-shadow-legends' THEN '/media/wp-content/uploads/2026/09/26/raid-shadow-legends-cover.jpg'
  WHEN 'rise-of-kingdoms' THEN '/media/wp-content/uploads/2026/09/26/rise-of-kingdoms-cover.jpg'
  WHEN 'star-trek-fleet-command' THEN '/media/wp-content/uploads/2026/09/26/star-trek-fleet-command-cover.jpg'
  WHEN 'tiles-survive' THEN '/media/wp-content/uploads/2026/09/26/tiles-survive-cover.png'
  WHEN 'war-thunder' THEN '/media/wp-content/uploads/2026/09/26/war-thunder-cover.png'
  WHEN 'where-winds-meet' THEN '/media/wp-content/uploads/2026/09/26/where-winds-meet-cover.jpg'
  WHEN 'world-of-sea-battle' THEN '/media/wp-content/uploads/2026/09/26/world-of-sea-battle-cover.png'
  WHEN 'world-of-tanks-heat' THEN '/media/wp-content/uploads/2026/09/26/world-of-tanks-heat-cover.png'
  WHEN 'wuthering-waves' THEN '/media/wp-content/uploads/2026/09/26/wuthering-waves-cover.jpg'
  ELSE cover END
WHERE slug IN (
  'arena-breakout-infinite','enlisted','foundation-galactic-frontier','infinity-kingdom','mech-arena',
  'neverness-to-everness','once-human','project-entropy','ragnarok-online','raid-shadow-legends',
  'rise-of-kingdoms','star-trek-fleet-command','tiles-survive','war-thunder','where-winds-meet',
  'world-of-sea-battle','world-of-tanks-heat','wuthering-waves'
);

UPDATE games SET cover = CASE slug
  WHEN 'arena-breakout-infinite' THEN '/media/wp-content/uploads/2026/09/26/arena-breakout-infinite-cover.jpg'
  WHEN 'enlisted' THEN '/media/wp-content/uploads/2026/09/26/enlisted-cover.jpg'
  WHEN 'foundation-galactic-frontier' THEN '/media/wp-content/uploads/2026/09/26/foundation-galactic-frontier-cover.png'
  WHEN 'infinity-kingdom' THEN '/media/wp-content/uploads/2026/09/26/infinity-kingdom-cover.png'
  WHEN 'mech-arena' THEN '/media/wp-content/uploads/2026/09/26/mech-arena-cover.webp'
  WHEN 'neverness-to-everness' THEN '/media/wp-content/uploads/2026/09/26/neverness-to-everness-cover.webp'
  WHEN 'once-human' THEN '/media/wp-content/uploads/2026/09/26/once-human-cover.jpg'
  WHEN 'project-entropy' THEN '/media/wp-content/uploads/2026/09/26/project-entropy-cover.jpg'
  WHEN 'ragnarok-online' THEN '/media/wp-content/uploads/2026/09/26/ragnarok-online-cover.png'
  WHEN 'raid-shadow-legends' THEN '/media/wp-content/uploads/2026/09/26/raid-shadow-legends-cover.jpg'
  WHEN 'rise-of-kingdoms' THEN '/media/wp-content/uploads/2026/09/26/rise-of-kingdoms-cover.jpg'
  WHEN 'star-trek-fleet-command' THEN '/media/wp-content/uploads/2026/09/26/star-trek-fleet-command-cover.jpg'
  WHEN 'tiles-survive' THEN '/media/wp-content/uploads/2026/09/26/tiles-survive-cover.png'
  WHEN 'war-thunder' THEN '/media/wp-content/uploads/2026/09/26/war-thunder-cover.png'
  WHEN 'where-winds-meet' THEN '/media/wp-content/uploads/2026/09/26/where-winds-meet-cover.jpg'
  WHEN 'world-of-sea-battle' THEN '/media/wp-content/uploads/2026/09/26/world-of-sea-battle-cover.png'
  WHEN 'world-of-tanks-heat' THEN '/media/wp-content/uploads/2026/09/26/world-of-tanks-heat-cover.png'
  WHEN 'wuthering-waves' THEN '/media/wp-content/uploads/2026/09/26/wuthering-waves-cover.jpg'
  ELSE cover END
WHERE slug IN (
  'arena-breakout-infinite','enlisted','foundation-galactic-frontier','infinity-kingdom','mech-arena',
  'neverness-to-everness','once-human','project-entropy','ragnarok-online','raid-shadow-legends',
  'rise-of-kingdoms','star-trek-fleet-command','tiles-survive','war-thunder','where-winds-meet',
  'world-of-sea-battle','world-of-tanks-heat','wuthering-waves'
);
