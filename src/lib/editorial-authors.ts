/** The owner confirmed these four bylines are editorial pseudonyms (2026-11-17). */
const pseudonymSlugs = new Set(['alex-mercer', 'david-chen', 'elena-rostova', 'marcus-vance']);
const pseudonymNames = new Set(['alex mercer', 'david chen', 'elena rostova', 'marcus vance']);

export function isEditorialPseudonym(name?: string | null, slug?: string | null): boolean {
  return pseudonymSlugs.has(String(slug || '').toLowerCase())
    || pseudonymNames.has(String(name || '').trim().toLowerCase());
}

export function pseudonymCopy(language = 'en') {
  const copy: Record<string, {label: string; bio: string}> = {
    en: {label:'Editorial pseudonym', bio:'This is an editorial pen name used by Nexrivium, not a personal expert profile. Check each article for its sources, scope and any verified test method.'},
    fr: {label:'Pseudonyme éditorial', bio:'Ce nom est un pseudonyme utilisé par la rédaction Nexrivium, pas un profil personnel d’expert. Consultez chaque article pour ses sources, son périmètre et son éventuel protocole de test vérifié.'},
    de: {label:'Redaktionelles Pseudonym', bio:'Dieser Name ist ein redaktionelles Pseudonym von Nexrivium, kein persönliches Expertenprofil. Quellen, Umfang und gegebenenfalls überprüfte Testmethoden stehen im jeweiligen Artikel.'},
    it: {label:'Pseudonimo editoriale', bio:'Questo nome è uno pseudonimo della redazione Nexrivium, non un profilo personale di esperto. Fonti, ambito e metodi di prova verificati sono indicati nei singoli articoli.'},
    es: {label:'Seudónimo editorial', bio:'Este nombre es un seudónimo de la redacción de Nexrivium, no un perfil personal de experto. Consulte las fuentes, el alcance y los métodos de prueba verificados en cada artículo.'},
    pt: {label:'Pseudónimo editorial', bio:'Este nome é um pseudónimo da redação Nexrivium, não um perfil pessoal de especialista. Consulte as fontes, o âmbito e os métodos de teste verificados em cada artigo.'},
    pl: {label:'Pseudonim redakcyjny', bio:'To pseudonim redakcji Nexrivium, a nie osobisty profil eksperta. Źródła, zakres i zweryfikowane metody testów podano w poszczególnych artykułach.'},
    ja: {label:'編集用ペンネーム', bio:'この名前はNexrivium編集部のペンネームであり、個人の専門家プロフィールではありません。出典、対象範囲、検証済みのテスト方法は各記事をご確認ください。'},
    ko: {label:'편집부 필명', bio:'이 이름은 Nexrivium 편집부의 필명이며 개인 전문가 프로필이 아닙니다. 출처, 다루는 범위와 검증된 테스트 방법은 각 기사에서 확인하세요.'},
    'zh-tw': {label:'編輯筆名', bio:'此名稱為 Nexrivium 編輯部使用的筆名，並非個人專家簡介。請查看各文章的來源、範圍及經確認的測試方法。'},
    'zh-cn': {label:'编辑笔名', bio:'此名称为 Nexrivium 编辑部使用的笔名，并非个人专家简介。请查看各文章的来源、范围及经确认的测试方法。'},
    zh: {label:'编辑笔名', bio:'此名称为 Nexrivium 编辑部使用的笔名，并非个人专家简介。请查看各文章的来源、范围及经确认的测试方法。'},
    nl: {label:'Redactioneel pseudoniem', bio:'Deze naam is een redactioneel pseudoniem van Nexrivium en geen persoonlijk expertprofiel. Raadpleeg elk artikel voor bronnen, reikwijdte en geverifieerde testmethoden.'},
    sv: {label:'Redaktionell pseudonym', bio:'Detta namn är en redaktionell pseudonym som används av Nexrivium, inte en personlig expertprofil. Se varje artikel för källor, omfattning och verifierade testmetoder.'},
    da: {label:'Redaktionelt pseudonym', bio:'Dette navn er et redaktionelt pseudonym brugt af Nexrivium, ikke en personlig ekspertprofil. Se den enkelte artikel for kilder, omfang og verificerede testmetoder.'},
    fi: {label:'Toimituksellinen nimimerkki', bio:'Tämä nimi on Nexriviumin toimituksellinen nimimerkki, ei henkilökohtainen asiantuntijaprofiili. Tarkista lähteet, laajuus ja varmistetut testimenetelmät kustakin artikkelista.'},
    no: {label:'Redaksjonelt pseudonym', bio:'Dette navnet er et redaksjonelt pseudonym brukt av Nexrivium, ikke en personlig ekspertprofil. Se hver artikkel for kilder, omfang og verifiserte testmetoder.'},
    cs: {label:'Redakční pseudonym', bio:'Toto jméno je redakční pseudonym používaný redakcí Nexrivium, nikoli osobní profil odborníka. Zdroje, rozsah a ověřené testovací postupy najdete v jednotlivých článcích.'},
    ro: {label:'Pseudonim editorial', bio:'Acest nume este un pseudonim editorial folosit de Nexrivium, nu un profil personal de expert. Verificați fiecare articol pentru surse, domeniu de aplicare și metode de testare verificate.'},
    hu: {label:'Szerkesztőségi álnév', bio:'Ez a név a Nexrivium szerkesztőségi álneve, nem személyes szakértői profil. A forrásokat, a vizsgálat körét és az ellenőrzött tesztmódszereket az egyes cikkekben találja.'},
    tr: {label:'Editöryal mahlas', bio:'Bu ad, kişisel bir uzman profili değil, Nexrivium tarafından kullanılan editöryal bir mahlastır. Kaynaklar, kapsam ve doğrulanmış test yöntemleri için her makaleyi inceleyin.'},
    ru: {label:'Редакционный псевдоним', bio:'Это редакционный псевдоним Nexrivium, а не личный профиль эксперта. Источники, охват и проверенные методики тестирования указаны в каждой статье.'},
    uk: {label:'Редакційний псевдонім', bio:'Це редакційний псевдонім Nexrivium, а не особистий профіль експерта. Джерела, межі огляду та перевірені методики тестування наведено в кожній статті.'},
    th: {label:'นามปากกาของกองบรรณาธิการ', bio:'ชื่อนี้เป็นนามปากกาของกองบรรณาธิการ Nexrivium ไม่ใช่โปรไฟล์ผู้เชี่ยวชาญส่วนบุคคล โปรดตรวจสอบแหล่งที่มา ขอบเขต และวิธีทดสอบที่ยืนยันแล้วในแต่ละบทความ'},
    vi: {label:'Bút danh biên tập', bio:'Tên này là bút danh biên tập được Nexrivium sử dụng, không phải hồ sơ chuyên gia cá nhân. Vui lòng xem từng bài viết để biết nguồn, phạm vi và phương pháp thử nghiệm đã xác minh.'},
    id: {label:'Nama pena redaksi', bio:'Nama ini adalah nama pena redaksi yang digunakan oleh Nexrivium, bukan profil pakar pribadi. Periksa setiap artikel untuk sumber, cakupan, dan metode pengujian yang terverifikasi.'},
  };
  const key = language.toLowerCase();
  return copy[key] || copy[key.split('-')[0]] || copy.en;
}

export function articleAuthorSchema(author: {authorName?: string; authorSlug?: string; authorRole?: string; authorAvatar?: string}, site: string | URL) {
  const siteUrl = new URL('/', site).href;
  if (!author.authorName || isEditorialPseudonym(author.authorName, author.authorSlug)) {
    return {'@type':'Organization', '@id':`${siteUrl}#org`, name:'Nexrivium', url:siteUrl};
  }
  const url = author.authorSlug ? new URL(`/authors/${encodeURIComponent(author.authorSlug)}`, siteUrl).href : undefined;
  return {
    '@type':'Person', name:author.authorName,
    ...(url ? {'@id':`${url}#person`,url} : {}),
    ...(author.authorRole ? {jobTitle:author.authorRole} : {}),
    ...(author.authorAvatar ? {image:new URL(author.authorAvatar, siteUrl).href} : {}),
    worksFor:{'@id':`${siteUrl}#org`},
  };
}
