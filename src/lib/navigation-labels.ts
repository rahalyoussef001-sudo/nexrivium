const labels: Record<string, Record<string,string>> = {
 pl: {
  Guides:'Poradniki',Hardware:'Sprzęt',Reviews:'Recenzje',News:'Aktualności','Main navigation':'Menu główne','Search articles (Command+K)':'Szukaj artykułów (Command+K)','SEARCH ⌘K':'SZUKAJ ⌘K','Follow Updates':'Śledź aktualności',
  'PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.':'Poradniki do gier na PC, opisy gier i objaśnienia dotyczące sprzętu. Źródła, zakres i ograniczenia znajdziesz w poszczególnych artykułach.',
  Editorial:'Redakcja','Strategy Guides':'Poradniki do gier','Hardware & GPU Benchmarks':'Sprzęt i testy GPU','PC Game Reviews':'Recenzje gier na PC','Industry & Tech News':'Wiadomości z branży i technologii',Explore:'Odkrywaj','Game Catalog':'Katalog gier','Performance Benchmarks':'Testy wydajności','Intel Briefing':'Biuletyn','RSS Feed':'Kanał RSS','Trust & Legal':'Informacje i zasady','About Nexrivium':'O Nexrivium',Contributors:'Autorzy','Editorial Policy':'Zasady redakcyjne','Review Methodology':'Metodyka recenzji','Legal Notice':'Informacje prawne','Privacy Policy':'Polityka prywatności','Cookie Preferences':'Ustawienia plików cookie','Editorial Contact':'Kontakt z redakcją','All rights reserved.':'Wszelkie prawa zastrzeżone.','INDEPENDENT PC GAMING INTELLIGENCE':'NIEZALEŻNE INFORMACJE O GRACH NA PC',SITEMAP:'MAPA STRONY',
 },
 it: {
  Guides:'Guide',Hardware:'Hardware',Reviews:'Recensioni',News:'Notizie','Main navigation':'Navigazione principale','Search articles (Command+K)':'Cerca articoli (Command+K)','SEARCH ⌘K':'CERCA ⌘K','Follow Updates':'Segui gli aggiornamenti',
  'PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.':'Guide ai giochi per PC, panoramiche dei giochi e approfondimenti hardware. Consulta ogni articolo per fonti, ambito e limiti.',
  Editorial:'Redazione','Strategy Guides':'Guide strategiche','Hardware & GPU Benchmarks':'Hardware e benchmark GPU','PC Game Reviews':'Recensioni di giochi PC','Industry & Tech News':'Notizie su industria e tecnologia',Explore:'Esplora','Game Catalog':'Catalogo giochi','Performance Benchmarks':'Benchmark delle prestazioni','Intel Briefing':'Notiziario','RSS Feed':'Feed RSS','Trust & Legal':'Trasparenza e informazioni legali','About Nexrivium':'Chi è Nexrivium',Contributors:'Collaboratori','Editorial Policy':'Politica editoriale','Review Methodology':'Metodologia delle recensioni','Legal Notice':'Note legali','Privacy Policy':'Informativa sulla privacy','Cookie Preferences':'Preferenze cookie','Editorial Contact':'Contatti della redazione','All rights reserved.':'Tutti i diritti riservati.','INDEPENDENT PC GAMING INTELLIGENCE':'INFORMAZIONE INDIPENDENTE SUI GIOCHI PC',SITEMAP:'MAPPA DEL SITO',
 },
 zh: {
  Guides:'指南',Hardware:'硬體',Reviews:'評測',News:'最新消息','Main navigation':'主要導覽','Search articles (Command+K)':'搜尋文章 (Command+K)','SEARCH ⌘K':'搜尋 ⌘K','Follow Updates':'追蹤更新',
  'PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.':'提供 PC 遊戲指南、遊戲介紹與硬體說明。各篇文章均列出資料來源、涵蓋範圍與限制。',
  Editorial:'編輯內容','Strategy Guides':'攻略指南','Hardware & GPU Benchmarks':'硬體與顯示卡效能測試','PC Game Reviews':'PC 遊戲評測','Industry & Tech News':'產業與科技新聞',Explore:'探索','Game Catalog':'遊戲目錄','Performance Benchmarks':'效能測試','Intel Briefing':'情報摘要','RSS Feed':'RSS 訂閱','Trust & Legal':'透明度與法律資訊','About Nexrivium':'關於 Nexrivium',Contributors:'作者群','Editorial Policy':'編輯政策','Review Methodology':'評測方法','Legal Notice':'法律聲明','Privacy Policy':'隱私權政策','Cookie Preferences':'Cookie 設定','Editorial Contact':'聯絡編輯團隊','All rights reserved.':'保留所有權利。','INDEPENDENT PC GAMING INTELLIGENCE':'獨立 PC 遊戲情報',SITEMAP:'網站地圖',
 },
};
export function navigationLabel(label: string, lang: string) {
 return labels[lang.toLowerCase().split('-')[0]]?.[label] || label;
}
