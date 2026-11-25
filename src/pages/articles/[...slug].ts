import type { APIRoute } from 'astro';

export const prerender = false;

const categories: Record<string, string> = {
  'nte-guide-debutant': 'guides', 'endfield-logistique': 'guides',
  'endfield-squad-tier-list': 'guides', 'nte-tier-list': 'guides',
  'best-pc-rpgs-2026': 'guides', 'best-gaming-mice-2026': 'guides',
  'once-human-base-building-guide': 'guides', 'once-human-endgame-weapon-calibration-guide': 'guides',
  'once-human-stardust': 'guides', 'where-winds-meet-fps-guide': 'guides',
  'where-winds-meet-martial-arts-combat-mastery': 'guides',
  'mechanical-keyboard-guide-2026': 'hardware', 'windows-11-fps-optimization-guide': 'hardware',
  'rtx-5080-5090-best-settings': 'hardware', 'best-pc-gaming-gear-2026': 'hardware',
  'dlss-4-vs-fsr-4-frame-generation-showdown': 'hardware', 'oled-gaming-monitors-2026': 'hardware',
  '8000hz-mouse-input-lag-benchmark': 'hardware', 'best-budget-gaming-monitors-under-300': 'hardware',
  'directx-12-ultimate-vulkan-future': 'hardware', 'hags-rebar-ryzen-x3d-1percent-lows': 'hardware',
  'kernel-anti-cheat-performance-latency-impact': 'hardware', 'steam-deck-2-vs-rog-ally-legion-go-2026': 'hardware',
  'ue5-5-shader-stutter-fixes': 'hardware', 'gaming-industry-trends-2026': 'news',
  'unreal-engine-5-future': 'news', 'ai-in-gaming-2026': 'news',
  'anti-cheat-kernel-drivers-2026': 'news', 'gta-6-pc-release-speculation-hardware-requirements': 'news',
  'pc-handheld-gaming-evolution': 'news', 'star-wars-zero-company-xcom-preview': 'news',
};

export const GET: APIRoute = ({ params, url }) => {
  // Historical links exist both as /articles/foo.html and
  // /articles/articles/foo.html. Always canonicalize the final path segment.
  const slug = String(params.slug || '')
    .split('/')
    .filter(Boolean)
    .at(-1)
    ?.replace(/\.html$/i, '') || '';
  if (!slug) return new Response(null, { status: 301, headers: { Location: `/${url.search}` } });
  const category = categories[slug] || 'reviews';
  return new Response(null, { status: 301, headers: { Location: `/${category}/${slug}${url.search}`, 'Cache-Control': 'public, max-age=86400' } });
};
