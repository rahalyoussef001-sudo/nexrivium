-- Owner confirmed SEO authorization for Endfield offer 20116 on 2026-10-07.
-- Country list, network status and tracking URL are preserved.
UPDATE site_settings
SET value = json_set(value,
 '$.offers[' || (SELECT key FROM json_each(site_settings.value, '$.offers') WHERE CAST(json_extract(value, '$.id') AS TEXT) = '20116' LIMIT 1) || '].trafficConflict', json('false'),
 '$.offers[' || (SELECT key FROM json_each(site_settings.value, '$.offers') WHERE CAST(json_extract(value, '$.id') AS TEXT) = '20116' LIMIT 1) || '].seoApproval', 'owner_confirmed_2026-10-07'),
 updated_at = CURRENT_TIMESTAMP
WHERE key = 'afbooster_gaming_offers'
 AND EXISTS (SELECT 1 FROM json_each(site_settings.value, '$.offers') WHERE CAST(json_extract(value, '$.id') AS TEXT) = '20116');
