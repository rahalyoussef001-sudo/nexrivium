export const CONSENT_COUNTRIES = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','GB','IS','LI','NO','CH']);
export function consentRequired(country: string): boolean {
  return !/^[A-Z]{2}$/.test(country) || country === 'XX' || CONSENT_COUNTRIES.has(country);
}
export function attributionConsent(country: string, cookie: string): boolean {
  const choice = cookie.match(/(?:^|;\s*)rp-consent=(granted|denied)(?:;|$)/)?.[1];
  return choice === 'granted' || !choice && !consentRequired(country);
}
export function advertisingConsent(cookie: string): boolean {
  return /(?:^|;\s*)rp-consent=granted(?:;|$)/.test(cookie);
}
