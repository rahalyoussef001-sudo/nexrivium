export const NTE_CAMPAIGN_COUNTRIES = ['JP', 'KR', 'US', 'DE', 'AT', 'CH'];
export const NTE_GUIDE_LANGUAGES = ['en', 'de', 'ja', 'ko', 'fr', 'it'] as const;
export type NteGuideLanguage = typeof NTE_GUIDE_LANGUAGES[number];
export const nteGuideUrl = (lang: string) => `https://nexrivium.com/${lang}/guides/nte-steam-windows`;
export const nteAlternates: {lang: string; href: string}[] = [...NTE_GUIDE_LANGUAGES.map(lang => ({ lang, href: nteGuideUrl(lang) })), {lang:'x-default', href:nteGuideUrl('en')}];
export const nteLanguageNames = { en: 'English', de: 'Deutsch', ja: '日本語', ko: '한국어', fr: 'Français', it: 'Italiano' };
