-- Priority review covers: objects must exist in nexrivium-media before this runs.
-- Public delivery is handled by /media/[...key].
UPDATE articles SET cover = '/media/articles/2026/neverness-to-everness/keyart.webp'
WHERE slug = 'neverness-to-everness';

UPDATE articles SET cover = '/media/articles/2026/once-human/review-cover.jpg'
WHERE slug = 'once-human';

UPDATE articles SET cover = '/media/articles/2026/raid-shadow-legends/review-cover.jpg'
WHERE slug = 'raid-shadow-legends';

UPDATE articles SET cover = '/media/articles/2026/star-trek-fleet-command/review-cover.jpg'
WHERE slug = 'star-trek-fleet-command';

UPDATE articles SET cover = '/media/articles/2026/war-thunder/review-cover.png'
WHERE slug = 'war-thunder';

UPDATE articles SET cover = '/media/articles/2026/where-winds-meet/review-cover.jpg'
WHERE slug = 'where-winds-meet';
