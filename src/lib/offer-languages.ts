const multilingual: Record<string,string[]>={
 CA:['en','fr'],CH:['de','fr','it'],BE:['nl','fr','de'],LU:['fr','de','lb'],
 HK:['zh-tw','en'],MO:['zh-tw','pt'],TW:['zh-tw'],SG:['en','zh','ms','ta'],
 US:['en'],GB:['en'],IE:['en','ga'],NZ:['en','mi'],FI:['fi','sv'],
 IN:['hi','en'],ZA:['en','af','zu','xh'],MY:['ms','en'],PH:['fil','en'],
};
/** Planning suggestions from CLDR likely subtags; not a claim about every official language. */
export function suggestedOfferLanguages(country: string): string[] {
 const region=country==='UK'?'GB':country.toUpperCase();
 if(['WW','ALL','XX'].includes(region))return [];
 if(!/^[A-Z]{2}$/.test(region))return [];
 if(multilingual[region])return multilingual[region];
 try {const language=new Intl.Locale(`und-${region}`).maximize().language;return language==='und'?[]:[language];}catch{return [];}
}
