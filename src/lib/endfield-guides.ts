export const ENDFIELD_GUIDE_LANGUAGES = ['en', 'pl', 'it', 'zh-TW', 'ja'] as const;
export type EndfieldGuideLanguage = typeof ENDFIELD_GUIDE_LANGUAGES[number];
export type TranslatedEndfieldLanguage = Exclude<EndfieldGuideLanguage, 'ja'>;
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

type GuideCopy = {
  title:string; description:string; label:string; languages:string; guides:string;
  heading:string; intro:string; benefits:string[]; cta:string; disclosure:string;
  unavailable:string; official:string; video:string; videoCredit:string;
  contents:string; requirements:string; requirementsNote:string; storageNote:string;
  columns:string[]; rows:string[]; equivalent:string; storage:string; performance:string;
  download:string; steps:string[]; oldLauncher:string;
  firstLaunch:string; firstLaunchText:string; help:string; helpText:string;
  faq:string; questions:string[]; answers:string[];
  sources:string; sourceLink:string; support:string; editorialNote:string; officialLocale:string;
};

export const endfieldGuides: Record<TranslatedEndfieldLanguage, GuideCopy> = {
 en: {
  title:'Arknights: Endfield on PC — Windows download and installation guide',
  description:'Prepare your Windows PC for Arknights: Endfield. Check the requirements, download through GRYPHLINK and follow the installation and first-launch steps.',
  label:'WINDOWS PC · INDEPENDENT GUIDE', languages:'Choose a language', guides:'Game guides',
  heading:'Explore, fight and build on Talos-II.',
  intro:'This independent Arknights: Endfield guide covers the Windows PC route, from checking your computer to installing the game through GRYPHLINK. Check the current launcher for available storage and account conditions before downloading.',
  benefits:['Explore Talos-II with your operators.','Combine your team’s skills in combat.','Build production lines and develop your base.'],
  cta:'PLAY FREE ↗',
  disclosure:'Ad / affiliate link: Nexrivium may earn a commission when the offer’s conditions are met. Check the destination’s platform and terms before proceeding.',
  unavailable:'The partner offer is not available in your current region. You can still read this guide and check the official game website.',
  official:'Official game website', video:'Arknights: Endfield gameplay footage', videoCredit:'Footage: GRYPHLINE. This is not a Nexrivium PC performance test.',
  contents:'On this page', requirements:'Windows PC requirements',
  requirementsNote:'The requirements below are from the official download notice dated January 20, 2026. Updates can change storage needs; follow the current launcher’s instructions.',
  storageNote:'16 GB refers to RAM, not the download size. The official notice lists at least 50 GB of free storage plus an additional 40 GB for extracting files.',
  columns:['Component','Minimum','Recommended'], rows:['Operating system','Processor','Graphics card','Memory (RAM)','DirectX','Free storage'], equivalent:'or equivalent',
  storage:'At least 50 GB, plus 40 GB for extracting files. Installation on an SSD is recommended.',
  performance:'Meeting these requirements does not guarantee a specific frame rate or resolution. Check laptop graphics hardware and cooling as well.',
  download:'Download and install Arknights: Endfield on Windows',
  steps:['Open the Windows download instructions using the game link above or the official game website.','Install GRYPHLINK if you do not already have it, following the instructions shown by the installer.','Open GRYPHLINK and select Arknights: Endfield. If needed, check the launcher’s list of games.','Choose the installation drive and confirm that it has enough free space for the game, extraction and updates.','Start the download and wait for installation and updates to finish before launching the game.'],
  oldLauncher:'The official release notice says that old test versions of GRYPHLINK cannot download the release client. If you used a beta launcher, check the official instructions before reinstalling.',
  firstLaunch:'First launch and your account', firstLaunchText:'Check the account, server and terms shown by the game. If you already play on another device, confirm your existing login method and server before creating a new account. The support pages explain account and progress-sharing conditions.',
  help:'If the game does not start', helpText:'Note the error message, check Windows, your processor, graphics card, RAM, free storage and launcher updates. Use the official support articles for your specific problem. Avoid unofficial repair downloads or disabling security protections without a clear reason.',
  faq:'Frequently asked questions', questions:['How much storage do I need?','Is an SSD recommended?','Does this guide cover the Steam version?'],
  answers:['The January 2026 notice lists at least 50 GB, plus 40 GB for extracting files. Check the current launcher for updated requirements.','Yes. The official notice recommends installing on an SSD. Check the actual installation drive, not just your computer’s total free space.','This guide follows the GRYPHLINK route for Windows. It does not promise a Steam key or provide instructions for another launcher.'],
  sources:'Official sources', sourceLink:'Official download notice — January 20, 2026', support:'Official technical support',
  editorialNote:'Nexrivium is an independent guide site, not the publisher. This guide summarises official instructions; it is not a report of an installation or benchmark performed by Nexrivium.', officialLocale:'en-us',
 },
 pl: {
  title:'Arknights: Endfield na PC — pobieranie i instalacja w Windows',
  description:'Przygotuj komputer z Windows do Arknights: Endfield. Sprawdź wymagania, pobierz grę przez GRYPHLINK i przejdź przez instalację oraz pierwsze uruchomienie.',
  label:'WINDOWS PC · NIEZALEŻNY PORADNIK', languages:'Wybierz język', guides:'Poradniki do gier',
  heading:'Odkrywaj, walcz i buduj na Talos-II.',
  intro:'Ten niezależny poradnik do Arknights: Endfield opisuje wersję na PC z Windows: od sprawdzenia komputera po instalację gry przez GRYPHLINK. Przed pobraniem sprawdź w aktualnym programie uruchamiającym wymagane miejsce i warunki dotyczące konta.',
  benefits:['Odkrywaj Talos-II ze swoją drużyną operatorów.','Łącz umiejętności członków drużyny w walce.','Buduj linie produkcyjne i rozwijaj bazę.'],
  cta:'Graj za darmo na Steam ↗',
  disclosure:'Reklama / link afiliacyjny: Nexrivium może otrzymać prowizję po spełnieniu warunków oferty. Przed przejściem dalej sprawdź platformę i warunki na stronie docelowej.',
  unavailable:'Oferta partnerska nie jest dostępna w Twoim obecnym regionie. Nadal możesz przeczytać poradnik i sprawdzić oficjalną stronę gry.',
  official:'Oficjalna strona gry', video:'Materiał z rozgrywki Arknights: Endfield', videoCredit:'Materiał wideo: GRYPHLINE. Nie jest to test wydajności PC przeprowadzony przez Nexrivium.',
  contents:'Na tej stronie', requirements:'Wymagania sprzętowe wersji na PC z Windows',
  requirementsNote:'Poniższe wymagania pochodzą z oficjalnego komunikatu o pobieraniu z 20 stycznia 2026 r. Aktualizacje mogą zmieniać wymagane miejsce; stosuj się do bieżących instrukcji programu uruchamiającego.',
  storageNote:'16 GB oznacza pamięć RAM, a nie rozmiar pobierania. Oficjalny komunikat podaje co najmniej 50 GB wolnego miejsca oraz dodatkowe 40 GB na rozpakowanie plików.',
  columns:['Podzespół','Minimum','Zalecane'], rows:['System operacyjny','Procesor','Karta graficzna','Pamięć RAM','DirectX','Wolne miejsce'], equivalent:'lub odpowiednik',
  storage:'Co najmniej 50 GB oraz dodatkowe 40 GB na rozpakowanie plików. Zalecana instalacja na dysku SSD.',
  performance:'Spełnienie wymagań nie gwarantuje określonej liczby klatek na sekundę ani rozdzielczości. W laptopie sprawdź również układ graficzny i chłodzenie.',
  download:'Pobierz i zainstaluj Arknights: Endfield w Windows',
  steps:['Otwórz instrukcje pobierania wersji na Windows, korzystając z powyższego linku do gry lub z jej oficjalnej strony.','Zainstaluj GRYPHLINK, jeśli jeszcze go nie masz, postępując zgodnie z instrukcjami instalatora.','Uruchom GRYPHLINK i wybierz Arknights: Endfield. W razie potrzeby sprawdź listę gier w programie.','Wybierz dysk instalacyjny i upewnij się, że wystarczy na nim miejsca na grę, rozpakowanie plików i aktualizacje.','Rozpocznij pobieranie i poczekaj na zakończenie instalacji oraz aktualizacji przed uruchomieniem gry.'],
  oldLauncher:'Oficjalny komunikat dotyczący premiery informuje, że stare testowe wersje GRYPHLINK nie mogą pobrać pełnej wersji gry. Jeśli korzystasz z programu z testów beta, sprawdź oficjalną instrukcję przed ponowną instalacją.',
  firstLaunch:'Pierwsze uruchomienie i konto', firstLaunchText:'Sprawdź konto, serwer i warunki wyświetlane przez grę. Jeśli grasz już na innym urządzeniu, przed utworzeniem nowego konta potwierdź dotychczasową metodę logowania i serwer. Strony pomocy wyjaśniają warunki korzystania z konta i współdzielenia postępów.',
  help:'Jeśli gra się nie uruchamia', helpText:'Zapisz komunikat o błędzie, sprawdź Windows, procesor, kartę graficzną, RAM, wolne miejsce oraz aktualizacje GRYPHLINK. Skorzystaj z oficjalnych artykułów pomocy dotyczących danego problemu. Unikaj nieoficjalnych plików naprawczych i wyłączania zabezpieczeń bez wyraźnego powodu.',
  faq:'Najczęstsze pytania', questions:['Ile wolnego miejsca potrzebuję?','Czy dysk SSD jest zalecany?','Czy poradnik dotyczy wersji Steam?'],
  answers:['Komunikat ze stycznia 2026 r. podaje co najmniej 50 GB oraz 40 GB na rozpakowanie plików. Sprawdź aktualne wymagania w programie uruchamiającym.','Tak. Oficjalny komunikat zaleca instalację na SSD. Sprawdź miejsce na konkretnym dysku instalacyjnym, a nie tylko łączne wolne miejsce na komputerze.','Ten poradnik opisuje instalację przez GRYPHLINK w Windows. Nie obiecuje klucza Steam ani nie opisuje instalacji w innym programie.'],
  sources:'Oficjalne źródła', sourceLink:'Oficjalny komunikat o pobieraniu — 20 stycznia 2026 r.', support:'Oficjalna pomoc techniczna',
  editorialNote:'Nexrivium to niezależny serwis z poradnikami, a nie wydawca gry. Poradnik podsumowuje oficjalne instrukcje; nie jest relacją z instalacji ani testem wydajności wykonanym przez Nexrivium.', officialLocale:'en-us',
 },
 it: {
  title:'Arknights: Endfield per PC — download e installazione su Windows',
  description:'Prepara il tuo PC Windows per Arknights: Endfield. Controlla i requisiti, scarica il gioco tramite GRYPHLINK e segui i passaggi di installazione e primo avvio.',
  label:'WINDOWS PC · GUIDA INDIPENDENTE', languages:'Scegli la lingua', guides:'Guide ai giochi',
  heading:'Esplora, combatti e costruisci su Talos-II.',
  intro:'Questa guida indipendente ad Arknights: Endfield descrive la versione per PC Windows, dalla verifica del computer all’installazione tramite GRYPHLINK. Prima del download controlla nel launcher aggiornato lo spazio richiesto e le condizioni dell’account.',
  benefits:['Esplora Talos-II con la tua squadra di operatori.','Combina le abilità della squadra in combattimento.','Crea linee di produzione e sviluppa la tua base.'],
  cta:'Gioca gratis su Steam ↗',
  disclosure:'Pubblicità / link di affiliazione: Nexrivium può ricevere una commissione quando vengono soddisfatte le condizioni dell’offerta. Controlla la piattaforma e le condizioni della destinazione prima di proseguire.',
  unavailable:'L’offerta del partner non è disponibile nella tua regione attuale. Puoi comunque leggere la guida e consultare il sito ufficiale del gioco.',
  official:'Sito ufficiale del gioco', video:'Filmato di gioco di Arknights: Endfield', videoCredit:'Filmato: GRYPHLINE. Non è un test delle prestazioni su PC realizzato da Nexrivium.',
  contents:'In questa pagina', requirements:'Requisiti per PC Windows',
  requirementsNote:'I requisiti riportati provengono dall’annuncio ufficiale sul download del 20 gennaio 2026. Gli aggiornamenti possono modificare lo spazio necessario: segui le istruzioni del launcher attuale.',
  storageNote:'16 GB indica la memoria RAM, non la dimensione del download. L’annuncio ufficiale richiede almeno 50 GB liberi più altri 40 GB per l’estrazione dei file.',
  columns:['Componente','Minimi','Consigliati'], rows:['Sistema operativo','Processore','Scheda grafica','Memoria RAM','DirectX','Spazio libero'], equivalent:'o equivalente',
  storage:'Almeno 50 GB, più 40 GB per estrarre i file. È consigliata l’installazione su SSD.',
  performance:'Soddisfare questi requisiti non garantisce una risoluzione o un numero di fotogrammi al secondo specifici. Sui portatili controlla anche la GPU e il raffreddamento.',
  download:'Scaricare e installare Arknights: Endfield su Windows',
  steps:['Apri le istruzioni di download per Windows dal link al gioco qui sopra oppure dal sito ufficiale.','Se non lo hai già, installa GRYPHLINK seguendo le istruzioni del programma di installazione.','Apri GRYPHLINK e seleziona Arknights: Endfield. Se necessario, consulta l’elenco dei giochi nel launcher.','Scegli il disco di installazione e verifica lo spazio disponibile per il gioco, l’estrazione dei file e gli aggiornamenti.','Avvia il download e attendi il completamento dell’installazione e degli aggiornamenti prima di aprire il gioco.'],
  oldLauncher:'L’annuncio ufficiale di lancio indica che le vecchie versioni di prova di GRYPHLINK non possono scaricare il client definitivo. Se usavi un launcher della beta, consulta le istruzioni ufficiali prima di reinstallarlo.',
  firstLaunch:'Primo avvio e account', firstLaunchText:'Controlla l’account, il server e le condizioni mostrati dal gioco. Se giochi già su un altro dispositivo, verifica il metodo di accesso e il server esistenti prima di creare un nuovo account. Le pagine di assistenza spiegano le condizioni relative ad account e condivisione dei progressi.',
  help:'Se il gioco non si avvia', helpText:'Annota il messaggio di errore e controlla Windows, processore, scheda grafica, RAM, spazio libero e aggiornamenti del launcher. Consulta gli articoli ufficiali dedicati al problema. Evita file di riparazione non ufficiali o la disattivazione delle protezioni senza un motivo chiaro.',
  faq:'Domande frequenti', questions:['Quanto spazio libero serve?','È consigliato un SSD?','Questa guida riguarda la versione Steam?'],
  answers:['L’annuncio di gennaio 2026 indica almeno 50 GB più 40 GB per estrarre i file. Verifica i requisiti aggiornati nel launcher.','Sì. L’annuncio ufficiale consiglia l’installazione su SSD. Controlla il disco scelto per l’installazione, non soltanto lo spazio libero totale del computer.','Questa guida segue il percorso GRYPHLINK per Windows. Non promette una chiave Steam e non descrive l’installazione tramite altri launcher.'],
  sources:'Fonti ufficiali', sourceLink:'Annuncio ufficiale sul download — 20 gennaio 2026', support:'Assistenza tecnica ufficiale',
  editorialNote:'Nexrivium è un sito di guide indipendente, non l’editore del gioco. Questa guida riassume le istruzioni ufficiali; non documenta un’installazione o un benchmark eseguiti da Nexrivium.', officialLocale:'it-it',
 },
 'zh-TW': {
  title:'明日方舟：終末地 PC 版下載與 Windows 安裝指南',
  description:'準備在 Windows PC 遊玩《明日方舟：終末地》？查看系統需求、GRYPHLINK 下載方式、安裝步驟與首次啟動注意事項。',
  label:'WINDOWS PC · 獨立指南', languages:'選擇語言', guides:'遊戲指南',
  heading:'探索、戰鬥，在塔衛二打造基地。',
  intro:'這份《明日方舟：終末地》獨立指南說明 Windows PC 的安裝流程，從檢查電腦配備到透過 GRYPHLINK 安裝遊戲。下載前，請先查看目前啟動器顯示的儲存空間需求與帳號條件。',
  benefits:['帶領幹員小隊探索塔衛二。','在戰鬥中搭配隊員技能。','規劃生產線並發展基地。'],
  cta:'在 Steam 上免費暢玩 ↗',
  disclosure:'廣告／聯盟行銷連結：當符合優惠條件時，Nexrivium 可能獲得佣金。繼續前請確認目的地網站的適用平台與條款。',
  unavailable:'合作優惠目前不適用於您所在的地區。您仍可閱讀本指南，並查看遊戲官方網站。',
  official:'遊戲官方網站', video:'《明日方舟：終末地》遊戲畫面', videoCredit:'影片來源：GRYPHLINE。這不是 Nexrivium 製作的 PC 效能測試。',
  contents:'本頁內容', requirements:'Windows PC 系統需求',
  requirementsNote:'以下規格取自 2026 年 1 月 20 日的官方下載公告。更新可能改變所需空間，請以目前啟動器的說明為準。',
  storageNote:'16 GB 指的是 RAM 記憶體，不是下載大小。官方公告列出至少 50 GB 可用儲存空間，解壓縮時另需 40 GB。',
  columns:['項目','最低需求','建議配備'], rows:['作業系統','處理器','顯示卡','RAM 記憶體','DirectX','可用儲存空間'], equivalent:'或同等級配備',
  storage:'至少 50 GB，解壓縮時另需 40 GB。建議安裝於 SSD。',
  performance:'符合這些規格不代表能保證特定幀率或解析度。使用筆記型電腦時，也請確認顯示晶片與散熱條件。',
  download:'在 Windows 下載並安裝《明日方舟：終末地》',
  steps:['透過上方遊戲連結或遊戲官方網站，開啟 Windows 版下載說明。','若尚未安裝 GRYPHLINK，請依照安裝程式的指示完成安裝。','開啟 GRYPHLINK，選擇《明日方舟：終末地》。如有需要，請查看啟動器中的遊戲清單。','選擇安裝磁碟，確認有足夠空間容納遊戲、解壓縮檔案與後續更新。','開始下載，等待安裝與更新完成後再啟動遊戲。'],
  oldLauncher:'官方上市公告說明，舊測試版本的 GRYPHLINK 無法下載正式版遊戲用戶端。若曾使用測試版啟動器，請先查看官方說明再重新安裝。',
  firstLaunch:'首次啟動與帳號確認', firstLaunchText:'請確認遊戲畫面顯示的帳號、伺服器與使用條款。若已在其他裝置遊玩，建立新帳號前請先確認原本的登入方式與伺服器。官方支援頁面提供帳號及進度共用的相關條件。',
  help:'遊戲無法啟動時', helpText:'先記下錯誤訊息，並檢查 Windows、處理器、顯示卡、RAM、可用儲存空間與啟動器更新。請依問題查閱官方支援文章，避免使用非官方修復檔案，或在沒有明確原因的情況下停用安全防護。',
  faq:'常見問題', questions:['需要多少可用儲存空間？','建議使用 SSD 嗎？','這份指南適用於 Steam 版本嗎？'],
  answers:['2026 年 1 月的官方公告列出至少 50 GB，解壓縮時另需 40 GB。最新需求請查看目前啟動器。','是。官方公告建議安裝於 SSD。請確認實際安裝磁碟的空間，而不只是整台電腦的可用空間總量。','這份指南說明 Windows 的 GRYPHLINK 安裝流程，不保證提供 Steam 金鑰，也不涵蓋其他啟動器的安裝方式。'],
  sources:'官方資料來源', sourceLink:'官方下載公告 — 2026 年 1 月 20 日', support:'官方技術支援',
  editorialNote:'Nexrivium 是獨立指南網站，並非遊戲發行商。本指南整理官方操作說明，不是 Nexrivium 實際進行安裝或效能測試的報告。', officialLocale:'zh-tw',
 },
};
