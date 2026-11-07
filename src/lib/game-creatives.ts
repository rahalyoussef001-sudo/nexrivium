/** Homepage promotion chosen by the owner; article placements always use their own game. */
export const homepagePromotionGame = 'arknights-endfield';
type CreativeFormat = 'horizontal' | 'vertical' | 'popup';
const root='/media/creatives/2026-11-07/arknights-endfield/';
const gameCreatives:Record<string,Partial<Record<CreativeFormat,string>>>={
  'arknights-endfield':{horizontal:root+'horizontal-bright-v1.webp',vertical:root+'vertical-bright-v1.webp',popup:root+'popup-bright-v1.webp'},
};
export function gameCreative(game:string,format:CreativeFormat){
  return gameCreatives[game]?.[format];
}
