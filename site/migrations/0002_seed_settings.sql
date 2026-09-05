INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES 
(
  'homepage_config',
  '{
    "hero_slides": [
      {
        "title": "Neverness to <span>Everness</span>",
        "tagline": "Supernatural open-world urban Action RPG. Navigate anomalies and street drift across a sprawling neon metropolis in Unreal Engine 5.5.",
        "videoUrl": "https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4",
        "posterUrl": "/assets/nte_bg.webp",
        "genre": "Open World ARPG",
        "pillText": "2026 PC Benchmarks: RTX 50-Series + DLSS 4 Live",
        "playUrl": "https://afb.nexirivium.com/5J0D/2J2B7/",
        "reviewUrl": "/reviews/neverness-to-everness",
        "badgeText": "Available Now",
        "badgeType": "success"
      },
      {
        "title": "Once <span>Human</span>",
        "tagline": "Post-apocalyptic cosmic sandbox survival RPG. Construct high-tech outposts and defeat interdimensional horrors on dedicated PC servers.",
        "videoUrl": "https://oh.fp.ps.easebar.com/file/6a4f4b0ef630f5f355c45829fJXzCWHE03",
        "posterUrl": "/assets/once_human_bg.webp",
        "genre": "Survival Sandbox",
        "pillText": "Endgame Stardust Calibration Walkthrough",
        "playUrl": "https://afb.nexirivium.com/5J0D/2J1A2/",
        "reviewUrl": "/guides/once-human-stardust",
        "badgeText": "Live Season",
        "badgeType": "info"
      },
      {
        "title": "Where Winds <span>Meet</span>",
        "tagline": "Master mythical martial arts, walk on water, and shape history in a breathtaking open world set during China''s Five Dynasties era.",
        "videoUrl": "https://yysls-build-na.fp.ps.easebar.com/file/68f9e743aa64b1cb56a24497Kikt7VqB03",
        "posterUrl": "/assets/where_winds_meet_bg.webp",
        "genre": "Wuxia Action RPG",
        "pillText": "Imperial Palace Expansion & Martial Arts Guide",
        "playUrl": "https://afb.nexirivium.com/5J0D/2J1J9/",
        "reviewUrl": "/reviews/where-winds-meet",
        "badgeText": "Beta Access",
        "badgeType": "warning"
      }
    ],
    "announcement_bar": {
      "active": false,
      "text": "",
      "link": "",
      "glow": false
    },
    "games_section_title": "Games covered",
    "guides_section_title": "Latest Strategy Guides",
    "hardware_section_title": "Hardware Benchmarks & Latency Tests",
    "news_section_title": "Latest PC Gaming News"
  }',
  datetime('now')
);

INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES 
(
  'theme_settings',
  '{
    "accent_color": "#03A9F4",
    "accent_glow": true,
    "theme_mode": "dark-cyber",
    "custom_css": ""
  }',
  datetime('now')
);
