/** Homepage promotion chosen by the owner; article placements always use their own game. */
export const homepagePromotionGame = 'arknights-endfield';
type CreativeFormat = 'horizontal' | 'vertical' | 'popup' | 'hero';
const gameCreatives:Record<string,Partial<Record<CreativeFormat,string>>>={
  "arknights-endfield": {
    "horizontal": "/media/creatives/2026-11-07/arknights-endfield/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-07/arknights-endfield/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-07/arknights-endfield/popup-bright-v1.webp",
    "hero": "/media/endfield/2026-10-08/article-hero.mp4"
  },
  "enlisted": {
    "horizontal": "/media/creatives/2026-11-08/enlisted/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/enlisted/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/enlisted/popup-bright-v1.webp"
  },
  "foundation-galactic-frontier": {
    "horizontal": "/media/creatives/2026-11-08/foundation-galactic-frontier/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/foundation-galactic-frontier/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/foundation-galactic-frontier/popup-bright-v1.webp"
  },
  "neverness-to-everness": {
    "horizontal": "/media/creatives/2026-11-08/neverness-to-everness/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/neverness-to-everness/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/neverness-to-everness/popup-bright-v1.webp",
    "hero": "https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4"
  },
  "raid-shadow-legends": {
    "horizontal": "/media/creatives/2026-11-08/raid-shadow-legends/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/raid-shadow-legends/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/raid-shadow-legends/popup-bright-v1.webp"
  },
  "infinity-kingdom": {
    "horizontal": "/media/creatives/2026-11-08/infinity-kingdom/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/infinity-kingdom/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/infinity-kingdom/popup-bright-v1.webp"
  },
  "war-thunder": {
    "horizontal": "/media/creatives/2026-11-08/war-thunder/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/war-thunder/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/war-thunder/popup-bright-v1.webp"
  },
  "where-winds-meet": {
    "horizontal": "/media/creatives/2026-11-08/where-winds-meet/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/where-winds-meet/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/where-winds-meet/popup-bright-v1.webp",
    "hero": "https://yysls-build-na.fp.ps.easebar.com/file/68f9e743aa64b1cb56a24497Kikt7VqB03"
  },
  "world-of-sea-battle": {
    "horizontal": "/media/creatives/2026-11-08/world-of-sea-battle/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/world-of-sea-battle/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/world-of-sea-battle/popup-bright-v1.webp"
  },
  "once-human": {
    "horizontal": "/media/creatives/2026-11-08/once-human/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/once-human/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/once-human/popup-bright-v1.webp",
    "hero": "https://oh.fp.ps.easebar.com/file/6a4f4b0ef630f5f355c45829fJXzCWHE03"
  },
  "project-entropy": {
    "horizontal": "/media/creatives/2026-11-08/project-entropy/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/project-entropy/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/project-entropy/popup-bright-v1.webp"
  },
  "rise-of-kingdoms": {
    "horizontal": "/media/creatives/2026-11-08/rise-of-kingdoms/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/rise-of-kingdoms/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/rise-of-kingdoms/popup-bright-v1.webp"
  },
  "tiles-survive": {
    "horizontal": "/media/creatives/2026-11-08/tiles-survive/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/tiles-survive/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/tiles-survive/popup-bright-v1.webp"
  },
  "world-of-tanks-heat": {
    "horizontal": "/media/creatives/2026-11-08/world-of-tanks-heat/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/world-of-tanks-heat/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/world-of-tanks-heat/popup-bright-v1.webp"
  },
  "mu-dark-epoch": {
    "horizontal": "/media/creatives/2026-11-08/mu-dark-epoch/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/mu-dark-epoch/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/mu-dark-epoch/popup-bright-v1.webp"
  },
  "nikke-goddess-of-victory": {
    "horizontal": "/media/creatives/2026-11-08/nikke-goddess-of-victory/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/nikke-goddess-of-victory/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/nikke-goddess-of-victory/popup-bright-v1.webp"
  },
  "ragnarok-online": {
    "horizontal": "/media/creatives/2026-11-08/ragnarok-online/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/ragnarok-online/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/ragnarok-online/popup-bright-v1.webp"
  },
  "soul-land-awakening-world": {
    "horizontal": "/media/creatives/2026-11-08/soul-land-awakening-world/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/soul-land-awakening-world/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/soul-land-awakening-world/popup-bright-v1.webp"
  },
  "aniimo": {
    "horizontal": "/media/creatives/2026-11-08/aniimo/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/aniimo/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/aniimo/popup-bright-v1.webp"
  },
  "three-kingdoms-strategy-for-the-world": {
    "horizontal": "/media/creatives/2026-11-08/three-kingdoms-strategy-for-the-world/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/three-kingdoms-strategy-for-the-world/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/three-kingdoms-strategy-for-the-world/popup-bright-v1.webp"
  },
  "zenless-zone-zero": {
    "horizontal": "/media/creatives/2026-11-08/zenless-zone-zero/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/zenless-zone-zero/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/zenless-zone-zero/popup-bright-v1.webp"
  },
  "genshin-impact": {
    "horizontal": "/media/creatives/2026-11-08/genshin-impact/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/genshin-impact/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/genshin-impact/popup-bright-v1.webp"
  },
  "wuthering-waves": {
    "horizontal": "/media/creatives/2026-11-08/wuthering-waves/horizontal-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/wuthering-waves/vertical-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/wuthering-waves/popup-bright-v1.webp"
  },
  "star-trek-fleet-command": {
    "horizontal": "/media/creatives/2026-11-08/star-trek-fleet-command/horizontal-bright-v1.webp",
    "popup": "/media/creatives/2026-11-08/star-trek-fleet-command/popup-bright-v1.webp",
    "vertical": "/media/creatives/2026-11-08/star-trek-fleet-command/popup-bright-v1.webp"
  }
};
export function gameCreative(game:string,format:CreativeFormat){
  return gameCreatives[game]?.[format];
}
