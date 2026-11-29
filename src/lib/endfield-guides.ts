export const ENDFIELD_GUIDE_LANGUAGES = ['en', 'pl', 'it', 'zh-TW', 'ja'] as const;
export type EndfieldGuideLanguage = typeof ENDFIELD_GUIDE_LANGUAGES[number];
export const endfieldLanguageNames = {en:'English', pl:'Polski', it:'Italiano', 'zh-TW':'繁體中文', ja:'日本語'};
export const endfieldGuidePath = (language: EndfieldGuideLanguage) => `/${language.toLowerCase()}/guides/endfield-pc-installation`;
export const endfieldGuideUrl = (language: EndfieldGuideLanguage) => `https://nexrivium.com${endfieldGuidePath(language)}`;
export const endfieldAlternates = [
  ...ENDFIELD_GUIDE_LANGUAGES.map(lang => ({lang, href:endfieldGuideUrl(lang)})),
  {lang:'x-default', href:endfieldGuideUrl('en')},
];

/** Only the neutral entry point chooses a locale. Explicit language URLs stay stable. */
export function endfieldVisitorLanguage(country: string, acceptLanguage: string): EndfieldGuideLanguage {
  const countryLanguage: Record<string, EndfieldGuideLanguage> = {PL:'pl',IT:'it',TW:'zh-TW',HK:'zh-TW',MO:'zh-TW',JP:'ja'};
  if (countryLanguage[country.toUpperCase()]) return countryLanguage[country.toUpperCase()];
  const preferences = acceptLanguage.split(',').map((entry,index) => {
    const [tag,...parameters] = entry.trim().split(';');
    const quality = parameters.find(value => value.trim().startsWith('q='));
    return {tag:tag.toLowerCase(), q:quality ? Number(quality.trim().slice(2)) : 1, index};
  }).filter(item => Number.isFinite(item.q) && item.q > 0 && item.q <= 1)
    .sort((a,b) => b.q-a.q || a.index-b.index);
  for (const {tag} of preferences) {
    if (/^zh-(tw|hk|mo|hant)(-|$)/.test(tag)) return 'zh-TW';
    const base = tag.split('-')[0];
    if (['en','pl','it','ja'].includes(base)) return base as EndfieldGuideLanguage;
  }
  return 'en';
}
