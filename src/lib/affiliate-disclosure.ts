/** Shared affiliate disclosure copy for pages with PLAY FREE / partner CTAs. */
export const AFFILIATE_DISCLOSURE_HREF = '/legal-notice#affiliate';

export const affiliateDisclosureCopy: Record<string, string> = {
  en: 'This page contains partner links. Nexrivium may receive compensation for qualifying activity. <a href="/legal-notice#affiliate">Affiliate disclosure</a>.',
  fr: 'Cette page contient des liens partenaires. Nexrivium peut percevoir une rémunération pour une activité éligible. <a href="/legal-notice#affiliate">Mention d’affiliation</a>.',
  de: 'Diese Seite enthält Partnerlinks. Nexrivium kann für qualifizierende Aktivitäten eine Vergütung erhalten. <a href="/legal-notice#affiliate">Affiliate-Hinweis</a>.',
  es: 'Esta página contiene enlaces de socios. Nexrivium puede recibir una compensación por actividad cualificada. <a href="/legal-notice#affiliate">Declaración de afiliados</a>.',
  it: 'Questa pagina contiene link partner. Nexrivium può ricevere un compenso per attività idonee. <a href="/legal-notice#affiliate">Informativa di affiliazione</a>.',
  ja: 'このページにはパートナーリンクが含まれます。条件を満たす場合、Nexriviumが報酬を受け取ることがあります。<a href="/legal-notice#affiliate">アフィリエイト表記</a>。',
  ko: '이 페이지에는 파트너 링크가 포함되어 있습니다. 조건을 충족하면 Nexrivium이 보상을 받을 수 있습니다. <a href="/legal-notice#affiliate">제휴 고지</a>.',
  pl: 'Ta strona zawiera linki partnerskie. Nexrivium może otrzymać wynagrodzenie za kwalifikującą się aktywność. <a href="/legal-notice#affiliate">Ujawnienie afiliacji</a>.',
  pt: 'Esta página contém links de parceiros. A Nexrivium pode receber compensação por atividade elegível. <a href="/legal-notice#affiliate">Divulgação de afiliados</a>.',
  'zh-tw': '本頁包含合作夥伴連結。符合條件時，Nexrivium 可能獲得報酬。請參閱我們的<a href="/legal-notice#affiliate">聯盟行銷揭露</a>。',
  'zh-cn': '本页包含合作伙伴链接。符合条件时，Nexrivium 可能获得报酬。请参阅我们的<a href="/legal-notice#affiliate">联盟营销披露</a>。',
  zh: '本页包含合作伙伴链接。符合条件时，Nexrivium 可能获得报酬。请参阅我们的<a href="/legal-notice#affiliate">联盟营销披露</a>。',
  nl: 'Deze pagina bevat partnerlinks. Nexrivium kan een vergoeding ontvangen voor kwalificerende activiteiten. <a href="/legal-notice#affiliate">Affiliateverklaring</a>.',
  sv: 'Denna sida innehåller partnerlänkar. Nexrivium kan få ersättning för kvalificerande aktivitet. <a href="/legal-notice#affiliate">Information om affiliatelänkar</a>.',
  da: 'Denne side indeholder partnerlinks. Nexrivium kan modtage kompensation for kvalificerende aktivitet. <a href="/legal-notice#affiliate">Affiliate-oplysning</a>.',
  fi: 'Tämä sivu sisältää kumppanilinkkejä. Nexrivium voi saada korvauksen ehdot täyttävästä toiminnasta. <a href="/legal-notice#affiliate">Kumppanuusilmoitus</a>.',
  no: 'Denne siden inneholder partnerlenker. Nexrivium kan motta kompensasjon for kvalifiserende aktivitet. <a href="/legal-notice#affiliate">Opplysning om partnerlenker</a>.',
  cs: 'Tato stránka obsahuje partnerské odkazy. Nexrivium může získat odměnu za kvalifikovanou aktivitu. <a href="/legal-notice#affiliate">Informace o affiliate spolupráci</a>.',
  ro: 'Această pagină conține linkuri partenere. Nexrivium poate primi o compensație pentru activitățile eligibile. <a href="/legal-notice#affiliate">Divulgare afiliere</a>.',
  hu: 'Ez az oldal partnerlinkeket tartalmaz. A Nexrivium jutalékot kaphat a jogosult tevékenységek után. <a href="/legal-notice#affiliate">Partneri tájékoztató</a>.',
  tr: 'Bu sayfa iş ortağı bağlantıları içerir. Nexrivium uygun etkinlikler için komisyon alabilir. <a href="/legal-notice#affiliate">Satış ortaklığı açıklaması</a>.',
  ru: 'Эта страница содержит партнёрские ссылки. Nexrivium может получать вознаграждение за квалифицированные действия. <a href="/legal-notice#affiliate">Раскрытие партнёрских отношений</a>.',
  uk: 'Ця сторінка містить партнерські посилання. Nexrivium може отримувати винагороду за відповідні дії. <a href="/legal-notice#affiliate">Розкриття партнерських відносин</a>.',
  th: 'หน้านี้มีลิงก์พันธมิตร Nexrivium อาจได้รับค่าตอบแทนจากกิจกรรมที่เข้าเงื่อนไข <a href="/legal-notice#affiliate">การเปิดเผยข้อมูลพันธมิตร</a>',
  vi: 'Trang này có chứa liên kết đối tác. Nexrivium có thể nhận hoa hồng cho hoạt động đủ điều kiện. <a href="/legal-notice#affiliate">Tiết lộ liên kết tiếp thị</a>.',
  id: 'Halaman ini berisi tautan mitra. Nexrivium dapat menerima kompensasi atas aktivitas yang memenuhi syarat. <a href="/legal-notice#affiliate">Pengungkapan afiliasi</a>.',
  ar: 'تحتوي هذه الصفحة على روابط شركاء. قد تتلقى Nexrivium عمولة مقابل الأنشطة المؤهلة. <a href="/legal-notice#affiliate">إفصاح الشراكة</a>.',
  nb: 'Denne siden inneholder partnerlenker. Nexrivium kan motta kompensasjon for kvalifiserende aktivitet. <a href="/legal-notice#affiliate">Opplysning om partnerlenker</a>.',
  ms: 'Halaman ini mengandungi pautan rakan kongsi. Nexrivium mungkin menerima pampasan untuk aktiviti yang layak. <a href="/legal-notice#affiliate">Pendedahan gabungan</a>.',
};

export function affiliateDisclosureHtml(lang = 'en'): string {
  const key = String(lang || 'en').toLowerCase();
  return affiliateDisclosureCopy[key] || affiliateDisclosureCopy[key.split('-')[0]] || affiliateDisclosureCopy.en;
}
