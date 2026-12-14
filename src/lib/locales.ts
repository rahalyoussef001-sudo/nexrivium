const CATEGORIES = ['guides', 'hardware', 'reviews', 'news'] as const;

export const NON_DEFAULT_LOCALES = [
  'ar', 'cs', 'da', 'de', 'es', 'fi', 'fr', 'id', 'it', 'ja', 'ko', 'ms',
  'nb', 'nl', 'pl', 'pt', 'ro', 'ru', 'sv', 'th', 'tr', 'uk', 'vi', 'zh-tw',
] as const;

export const SITE_LOCALES = ['en', ...NON_DEFAULT_LOCALES] as const;

/**
 * Tier-1 locales kept indexable and submitted in sitemap.xml / hreflang clusters
 * to concentrate crawl budget on markets with proven organic traction (EN + CJK).
 * Other SITE_LOCALES (including de/es/fr/it/pl) remain live for human visitors
 * and paid traffic with `noindex, follow`.
 */
export const INDEXABLE_NON_DEFAULT_LOCALES = [
  'ja', 'ko', 'zh-tw',
] as const;

export const INDEXABLE_LOCALES = ['en', ...INDEXABLE_NON_DEFAULT_LOCALES] as const;

/** Categories that currently have localized editions; English-only categories link to `/<cat>`. */
export const LOCALIZED_HUB_CATEGORIES = new Set<string>(['guides', 'reviews']);

export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];
export type SiteLocale = (typeof SITE_LOCALES)[number];

export interface LocaleMeta {
  code: SiteLocale;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  hreflang: string;
}

export const LOCALE_META: Record<SiteLocale, LocaleMeta> = {
  en: { code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr', hreflang: 'en' },
  ar: { code: 'ar', nativeName: 'العربية', shortLabel: 'AR', dir: 'rtl', hreflang: 'ar' },
  cs: { code: 'cs', nativeName: 'Čeština', shortLabel: 'CS', dir: 'ltr', hreflang: 'cs' },
  da: { code: 'da', nativeName: 'Dansk', shortLabel: 'DA', dir: 'ltr', hreflang: 'da' },
  de: { code: 'de', nativeName: 'Deutsch', shortLabel: 'DE', dir: 'ltr', hreflang: 'de' },
  es: { code: 'es', nativeName: 'Español', shortLabel: 'ES', dir: 'ltr', hreflang: 'es' },
  fi: { code: 'fi', nativeName: 'Suomi', shortLabel: 'FI', dir: 'ltr', hreflang: 'fi' },
  fr: { code: 'fr', nativeName: 'Français', shortLabel: 'FR', dir: 'ltr', hreflang: 'fr' },
  id: { code: 'id', nativeName: 'Bahasa Indonesia', shortLabel: 'ID', dir: 'ltr', hreflang: 'id' },
  it: { code: 'it', nativeName: 'Italiano', shortLabel: 'IT', dir: 'ltr', hreflang: 'it' },
  ja: { code: 'ja', nativeName: '日本語', shortLabel: 'JA', dir: 'ltr', hreflang: 'ja' },
  ko: { code: 'ko', nativeName: '한국어', shortLabel: 'KO', dir: 'ltr', hreflang: 'ko' },
  ms: { code: 'ms', nativeName: 'Bahasa Melayu', shortLabel: 'MS', dir: 'ltr', hreflang: 'ms' },
  nb: { code: 'nb', nativeName: 'Norsk bokmål', shortLabel: 'NB', dir: 'ltr', hreflang: 'nb' },
  nl: { code: 'nl', nativeName: 'Nederlands', shortLabel: 'NL', dir: 'ltr', hreflang: 'nl' },
  pl: { code: 'pl', nativeName: 'Polski', shortLabel: 'PL', dir: 'ltr', hreflang: 'pl' },
  pt: { code: 'pt', nativeName: 'Português', shortLabel: 'PT', dir: 'ltr', hreflang: 'pt' },
  ro: { code: 'ro', nativeName: 'Română', shortLabel: 'RO', dir: 'ltr', hreflang: 'ro' },
  ru: { code: 'ru', nativeName: 'Русский', shortLabel: 'RU', dir: 'ltr', hreflang: 'ru' },
  sv: { code: 'sv', nativeName: 'Svenska', shortLabel: 'SV', dir: 'ltr', hreflang: 'sv' },
  th: { code: 'th', nativeName: 'ไทย', shortLabel: 'TH', dir: 'ltr', hreflang: 'th' },
  tr: { code: 'tr', nativeName: 'Türkçe', shortLabel: 'TR', dir: 'ltr', hreflang: 'tr' },
  uk: { code: 'uk', nativeName: 'Українська', shortLabel: 'UK', dir: 'ltr', hreflang: 'uk' },
  vi: { code: 'vi', nativeName: 'Tiếng Việt', shortLabel: 'VI', dir: 'ltr', hreflang: 'vi' },
  'zh-tw': { code: 'zh-tw', nativeName: '繁體中文', shortLabel: '繁體', dir: 'ltr', hreflang: 'zh-tw' },
};

const NON_DEFAULT_SET = new Set<string>(NON_DEFAULT_LOCALES);
const SITE_SET = new Set<string>(SITE_LOCALES);
const INDEXABLE_SET = new Set<string>(INDEXABLE_LOCALES);
const CATEGORY_SET = new Set<string>(CATEGORIES);
const HUB_SUBPATHS = new Set<string>([...CATEGORIES, 'games']);

export function isNonDefaultLocale(v?: string | null): v is NonDefaultLocale {
  return Boolean(v && NON_DEFAULT_SET.has(v.toLowerCase()));
}

export function isSiteLocale(v?: string | null): v is SiteLocale {
  return Boolean(v && SITE_SET.has(v.toLowerCase()));
}

export function isIndexableLocale(v?: string | null): boolean {
  const code = String(v || 'en').trim().toLowerCase();
  return INDEXABLE_SET.has(code);
}

function matchLocaleTag(v?: string | null): SiteLocale | null {
  const raw = String(v || '').trim().toLowerCase().replace(/_/g, '-');
  if (!raw || raw === '*') return null;
  if (raw === 'zh' || raw.startsWith('zh-')) return 'zh-tw';
  const primary = raw.split('-')[0];
  if (primary === 'no' || primary === 'nb' || primary === 'nn') return 'nb';
  if (primary === 'in') return 'id';
  if (SITE_SET.has(raw)) return raw as SiteLocale;
  if (SITE_SET.has(primary)) return primary as SiteLocale;
  return null;
}

export function normalizeLocale(v?: string | null): SiteLocale {
  return matchLocaleTag(v) || 'en';
}

export function localeDir(lang?: string | null): 'ltr' | 'rtl' {
  return /^(ar|he|fa|ur|dv)(?:-|$)/i.test(String(lang || '')) ? 'rtl' : 'ltr';
}

export function localizedPath(path: string, lang?: string | null): string {
  const locale = normalizeLocale(lang);
  const target = path || '/';
  const match = target.match(/^([^?#]*)(.*)$/);
  const basePath = match ? match[1] || '/' : '/';
  const suffix = match ? match[2] || '' : '';
  const cleanBase = basePath === '/' ? '/' : `/${basePath.replace(/^\/+|\/+$/g, '')}`;

  if (locale === 'en') {
    return `${cleanBase}${suffix}`;
  }
  if (cleanBase === '/') {
    return `/${locale}${suffix}`;
  }
  const seg = cleanBase.slice(1).toLowerCase();
  if (HUB_SUBPATHS.has(seg)) {
    return `/${locale}/${seg}${suffix}`;
  }
  return target;
}

export function siteLanguageFromPath(pathname: string): SiteLocale {
  const parts = String(pathname || '/').toLowerCase().replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length === 1 && isNonDefaultLocale(parts[0])) {
    return parts[0];
  }
  if (parts.length === 2 && isNonDefaultLocale(parts[0]) && HUB_SUBPATHS.has(parts[1])) {
    return parts[0];
  }
  if (parts.length === 3 && CATEGORY_SET.has(parts[1]) && isSiteLocale(parts[0])) {
    return parts[0];
  }
  return 'en';
}

export function parseAcceptLanguage(header?: string | null): SiteLocale | null {
  if (!header) return null;
  const parsed = header
    .split(',')
    .map((entry, idx) => {
      const [tagPart, ...params] = entry.split(';');
      const tag = (tagPart || '').trim();
      let q = 1;
      for (const param of params) {
        const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(param);
        if (m) {
          const num = Number.parseFloat(m[1]);
          if (Number.isFinite(num)) q = num;
        }
      }
      return { tag, q, idx };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.idx - b.idx));

  for (const item of parsed) {
    const matched = matchLocaleTag(item.tag);
    if (matched) return matched;
  }
  return null;
}

export function readLocaleCookie(cookieHeader?: string | null): SiteLocale | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    if (name !== 'nx_lang') continue;
    try {
      const val = decodeURIComponent(part.slice(eq + 1).trim()).toLowerCase();
      if (isSiteLocale(val)) return val;
    } catch {
      continue;
    }
  }
  return null;
}

export function homeAlternatesFor(
  site: string | URL,
  subPath = '',
  allowedLocales?: ReadonlySet<string>,
): { lang: string; href: string }[] {
  const cleanSub = subPath && subPath !== '/' ? `/${subPath.replace(/^\/+|\/+$/g, '')}` : '';
  const defaultPath = cleanSub || '/';
  if (allowedLocales && allowedLocales.size === 0) return [];
  const normalizedAllowed = allowedLocales
    ? new Set([...allowedLocales].map((l) => l.toLowerCase()))
    : null;
  const list: { lang: string; href: string }[] = [];
  if (!normalizedAllowed || normalizedAllowed.has('en')) {
    list.push({ lang: 'en', href: new URL(defaultPath, site).href });
  }
  for (const locale of INDEXABLE_NON_DEFAULT_LOCALES) {
    if (normalizedAllowed && !normalizedAllowed.has(locale)) continue;
    const locPath = cleanSub ? `/${locale}${cleanSub}` : `/${locale}`;
    list.push({ lang: LOCALE_META[locale].hreflang, href: new URL(locPath, site).href });
  }
  const defaultHref = list.find((item) => item.lang === 'en')?.href || list[0]?.href;
  if (defaultHref) list.push({ lang: 'x-default', href: defaultHref });
  return list;
}
