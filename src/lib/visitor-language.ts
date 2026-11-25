import geoLanguages from '../data/geo-languages.json';
const countryLanguages:Record<string,string>=geoLanguages.countries;

export function visitorLanguage(country: string, _acceptLanguage: string = ''): string {
  const code=country.toUpperCase()==='UK'?'GB':country.toUpperCase();
  return countryLanguages[code] || 'en';
}
