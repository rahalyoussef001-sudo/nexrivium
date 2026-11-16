import {visitorLanguage} from './visitor-language';
import {decodeHTML} from 'entities';

/** Locales that appear as URL prefixes. Unprefixed content URLs are English. */
const pageLanguages = new Set(['en', 'fr', 'de', 'it', 'pl', 'ja', 'ko', 'zh-tw', 'zh-cn', 'es', 'pt']);

/** Language of the requested page from its path — not from CF-IPCountry. */
export function pageLanguageFromPath(pathname: string): string {
  const first = pathname.toLowerCase().split('/').filter(Boolean)[0];
  if (first && pageLanguages.has(first)) return first;
  return 'en';
}

/** Keep the reader's chosen URL; do not country-302 English or locale-prefixed articles. */
export function keepRequestedArticleLanguage(pathname: string): boolean {
  const first = pathname.toLowerCase().split('/').filter(Boolean)[0];
  if (first && pageLanguages.has(first)) return true;
  return /^\/(?:guides|reviews|news|hardware)\//i.test(pathname);
}

// Fixed editorial interface strings; no article translation or external service.
export const entries=[
 ['Guides récents','Latest guides','Guides récents','Aktuelle Guides','最新ガイド','최신 가이드','最新指南'],
 ['Matériel et réglages PC','PC hardware and settings','Matériel et réglages PC','PC-Hardware und Einstellungen','PCハードウェアと設定','PC 하드웨어 및 설정','PC 硬體與設定'],
 ['Actualités PC','PC news','Actualités PC','PC-Neuigkeiten','PCゲームニュース','PC 게임 소식','PC 最新消息'],
 ['Voir tout →','View all →','Voir tout →','Alle ansehen →','すべて見る →','모두 보기 →','查看全部 →'],
 ['Les plus consultés','Most read','Les plus consultés','Meistgelesen','よく読まれている記事','많이 읽은 글','熱門文章'],
 ['Jeux à découvrir','Discover games','Jeux à découvrir','Spiele entdecken','ゲームを探す','게임 둘러보기','探索遊戲'],
 ['jeux PC','PC games','jeux PC','PC-Spiele','PCゲーム','PC 게임','PC 遊戲'],
 ['Découvrir le jeu →','Explore the game →','Découvrir le jeu →','Spiel entdecken →','ゲームを見る →','게임 알아보기 →','探索遊戲 →'],
 ['Découvrir le jeu','Explore the game','Découvrir le jeu','Spiel entdecken','ゲームを見る','게임 알아보기','探索遊戲'],
 ['PC gaming, clairement.','PC gaming, clearly.','PC gaming, clairement.','PC-Gaming, klar und verständlich.','PCゲームを、わかりやすく。','PC 게임을 명확하게.','清楚掌握 PC 遊戲。'],
 ['Guides','Guides','Guides','Guides','ガイド','가이드','指南'],
 ['Hardware','Hardware','Matériel','Hardware','ハードウェア','하드웨어','硬體'],
 ['Reviews','Reviews','Tests et jeux','Tests','レビュー','리뷰','評測'],
 ['News','News','Actualités','Neuigkeiten','ニュース','소식','最新消息'],
 ['Main navigation','Main navigation','Navigation principale','Hauptnavigation','メインナビゲーション','주요 탐색','主要導覽'],
 ['Suivre','Follow','Suivre','Folgen','フォロー','구독','追蹤'],
 ['Follow Updates','Follow updates','Suivre les actualités','Neuigkeiten verfolgen','更新情報を受け取る','업데이트 구독','追蹤更新'],
 ['Search articles (Command+K)','Search articles (Command+K)','Rechercher des articles (Command+K)','Artikel suchen (Command+K)','記事を検索 (Command+K)','글 검색 (Command+K)','搜尋文章 (Command+K)'],
 ['Le meilleur du PC gaming, sans le bruit.','The best of PC gaming, without the noise.','Le meilleur du PC gaming, sans le bruit.','Das Beste aus dem PC-Gaming, ohne Ablenkung.','PCゲームの情報を、すっきりと。','꼭 필요한 PC 게임 소식만.','精選 PC 遊戲資訊，沒有雜訊。'],
 ['Guides, découvertes et conseils pour mieux jouer sur PC.','Guides, discoveries and tips for better PC gaming.','Guides, découvertes et conseils pour mieux jouer sur PC.','Guides, Entdeckungen und Tipps für PC-Spieler.','PCゲームを楽しむためのガイドとヒント。','PC 게임을 위한 가이드와 팁.','PC 遊戲指南、新作介紹與實用技巧。'],
 ['Votre adresse e-mail','Your email address','Votre adresse e-mail','Deine E-Mail-Adresse','メールアドレス','이메일 주소','你的電子郵件地址'],
 ['Bientôt disponible','Coming soon','Bientôt disponible','Demnächst verfügbar','近日公開','곧 제공됩니다','即將推出'],
 ['Les inscriptions ne sont pas encore ouvertes. Aucune adresse e-mail n’est collectée.','Sign-ups are not open yet. No email addresses are collected.','Les inscriptions ne sont pas encore ouvertes. Aucune adresse e-mail n’est collectée.','Die Anmeldung ist noch nicht geöffnet. Es werden keine E-Mail-Adressen erfasst.','登録受付はまだ開始していません。メールアドレスは収集されません。','아직 구독 신청을 받지 않습니다. 이메일 주소는 수집되지 않습니다.','尚未開放訂閱，不會收集電子郵件地址。'],
 ['Un action RPG dans une ville surnaturelle. Découvrez le jeu en vidéo et préparez votre premier lancement sur PC.','An action RPG in a supernatural city. Discover the game on video and prepare for your first PC launch.','Un action RPG dans une ville surnaturelle. Découvrez le jeu en vidéo et préparez votre premier lancement sur PC.','Ein Action-RPG in einer übernatürlichen Stadt. Entdecke das Spiel im Video und bereite deinen ersten PC-Start vor.','超常現象が起きる街を舞台にしたアクションRPG。映像でゲームを知り、PCでの初回起動に備えましょう。','초자연적인 도시를 배경으로 한 액션 RPG. 영상으로 알아보고 PC에서 첫 실행을 준비하세요.','以超自然都市為舞台的動作 RPG。透過影片認識遊戲，準備在 PC 上首次啟動。'],
 ['Explorez un monde de survie, préparez votre équipement et choisissez le serveur de votre groupe.','Explore a survival world, prepare your equipment and choose your group’s server.','Explorez un monde de survie, préparez votre équipement et choisissez le serveur de votre groupe.','Erkunde eine Survival-Welt, bereite deine Ausrüstung vor und wähle den Server deiner Gruppe.','サバイバルの世界を探索し、装備を整え、仲間と同じサーバーを選びましょう。','생존 세계를 탐험하고 장비를 준비한 뒤 함께할 서버를 선택하세요.','探索生存世界、準備裝備，並選擇與隊友相同的伺服器。'],
 ['Découvrez cet action RPG de wuxia en vidéo et consultez les informations pour jouer sur PC.','Discover this wuxia action RPG on video and find out how to play on PC.','Découvrez cet action RPG de wuxia en vidéo et consultez les informations pour jouer sur PC.','Entdecke dieses Wuxia-Action-RPG im Video und erfahre, wie du auf dem PC spielst.','映像で武侠アクションRPGを知り、PCで遊ぶための情報を確認しましょう。','영상으로 무협 액션 RPG를 알아보고 PC 플레이 정보를 확인하세요.','透過影片認識這款武俠動作 RPG，並查看 PC 遊玩資訊。'],
 ['Editorial','Editorial','Rédaction','Redaktion','編集部','편집부','編輯內容'],
 ['Explore','Explore','Explorer','Entdecken','探す','둘러보기','探索'],
 ['Game Catalog','Game catalog','Catalogue de jeux','Spielekatalog','ゲーム一覧','게임 목록','遊戲目錄'],
 ['Trust & Legal','Trust & legal','Transparence et mentions légales','Transparenz und Rechtliches','透明性と法的情報','신뢰 및 법적 정보','透明度與法律資訊'],
 ['Privacy Policy','Privacy policy','Politique de confidentialité','Datenschutz','プライバシーポリシー','개인정보 처리방침','隱私權政策'],
 ['Cookie Preferences','Cookie preferences','Préférences des cookies','Cookie-Einstellungen','Cookie設定','쿠키 설정','Cookie 設定'],
 ['All rights reserved.','All rights reserved.','Tous droits réservés.','Alle Rechte vorbehalten.','無断転載を禁じます。','모든 권리 보유.','保留所有權利。'],
 ['Strategy Guides','Strategy guides','Guides de stratégie','Strategie-Guides','攻略ガイド','전략 가이드','攻略指南'],
 ['Hardware & GPU Benchmarks','Hardware & GPU benchmarks','Matériel et tests GPU','Hardware- und GPU-Benchmarks','ハードウェアとGPUベンチマーク','하드웨어 및 GPU 벤치마크','硬體與 GPU 效能測試'],
 ['PC Game Reviews','PC game reviews','Tests de jeux PC','PC-Spieletests','PCゲームレビュー','PC 게임 리뷰','PC 遊戲評測'],
 ['Industry & Tech News','Industry & tech news','Actualités du secteur et de la tech','Branchen- und Technik-News','ゲーム業界と技術のニュース','게임 업계 및 기술 소식','產業與科技新聞'],
 ['Performance Benchmarks','Performance benchmarks','Tests de performances','Leistungsbenchmarks','性能ベンチマーク','성능 벤치마크','效能測試'],
 ['Intel Briefing','Intel briefing','Bulletin d’information','Infobriefing','情報ダイジェスト','정보 브리핑','情報摘要'],
 ['RSS Feed','RSS feed','Flux RSS','RSS-Feed','RSSフィード','RSS 피드','RSS 訂閱'],
 ['About Nexrivium','About Nexrivium','À propos de Nexrivium','Über Nexrivium','Nexriviumについて','Nexrivium 소개','關於 Nexrivium'],
 ['Contributors','Contributors','Contributeurs','Mitwirkende','執筆者','기고자','作者群'],
 ['Editorial Policy','Editorial policy','Charte éditoriale','Redaktionsrichtlinien','編集方針','편집 정책','編輯政策'],
 ['Review Methodology','Review methodology','Méthodologie des tests','Testmethodik','レビュー方法','리뷰 방법론','評測方法'],
 ['Legal Notice','Legal notice','Mentions légales','Impressum','法的表示','법적 고지','法律聲明'],
 ['Editorial Contact','Editorial contact','Contacter la rédaction','Redaktionskontakt','編集部への連絡','편집부 연락처','聯絡編輯團隊'],
 ['INDEPENDENT PC GAMING INTELLIGENCE','INDEPENDENT PC GAMING INTELLIGENCE','INFORMATION INDÉPENDANTE SUR LE JEU PC','UNABHÄNGIGE PC-GAMING-INFORMATIONEN','独立したPCゲーム情報','독립적인 PC 게임 정보','獨立 PC 遊戲情報'],
 ['SITEMAP','SITEMAP','PLAN DU SITE','SITEMAP','サイトマップ','사이트맵','網站地圖'],
 ['PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.','PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.','Guides de jeux PC, présentations et explications sur le matériel. Consultez chaque article pour connaître ses sources, son périmètre et ses limites.','PC-Spielguides, Spieleübersichten und Hardware-Erklärungen. Quellen, Umfang und Einschränkungen stehen im jeweiligen Artikel.','PCゲームのガイド、ゲーム紹介、ハードウェア解説。各記事で出典、対象範囲、制約をご確認ください。','PC 게임 가이드, 게임 소개와 하드웨어 설명. 각 글의 출처, 범위 및 한계를 확인하세요.','提供 PC 遊戲指南、遊戲介紹與硬體說明。各篇文章均列出資料來源、涵蓋範圍與限制。'],
 ['Nexrivium — jeux PC, guides et actualités','Nexrivium — PC games, guides and news','Nexrivium — jeux PC, guides et actualités','Nexrivium — PC-Spiele, Guides und News','Nexrivium — PCゲーム、ガイド、ニュース','Nexrivium — PC 게임, 가이드와 소식','Nexrivium — PC 遊戲、指南與最新消息'],
 ['Jeux à la une','Featured games','Jeux à la une','Spiele im Fokus','注目のゲーム','주목할 게임','精選遊戲'],
 ['Choisir un jeu avec les flèches du clavier','Choose a game with the arrow keys','Choisir un jeu avec les flèches du clavier','Spiel mit den Pfeiltasten auswählen','矢印キーでゲームを選択','방향키로 게임 선택','使用方向鍵選擇遊戲'],
 ['Jeu précédent','Previous game','Jeu précédent','Vorheriges Spiel','前のゲーム','이전 게임','上一款遊戲'],
 ['Jeu suivant','Next game','Jeu suivant','Nächstes Spiel','次のゲーム','다음 게임','下一款遊戲'],
 ['Mettre le carrousel en pause','Pause carousel','Mettre le carrousel en pause','Karussell pausieren','カルーセルを一時停止','캐러셀 일시 정지','暫停輪播'],
 ['Pause','Pause','Pause','Pause','一時停止','일시 정지','暫停'],
 ['Games','Games','Jeux','Spiele','ゲーム','게임','遊戲'],
 ['Search guides and games','Search guides and games','Rechercher un guide ou un jeu','Guides und Spiele suchen','ガイドやゲームを検索','가이드 및 게임 검색','搜尋指南與遊戲'],
];
const column:Record<string,number>={en:1,fr:2,de:3,ja:4,ko:5,'zh-tw':6};
export function regionalLabel(text:string,language:string){
 text=decodeHTML(text);
 const trimmed=text.trim();const row=entries.find(entry=>entry.includes(trimmed));
 const count=trimmed.match(/^(\d+)\s+(?:jeux PC|PC games)$/);if(count)return text.replace(trimmed,count[1]+' '+entries[6][column[language]||1]);
 return row ? text.replace(trimmed,row[column[language]||1]) : text;
}
export async function regionalArticleRedirect(request:Request,db:any,language:string){
 const url=new URL(request.url);
 if(request.method!=='GET'||!db||/bot\b|crawler|spider|google-inspectiontool/i.test(request.headers.get('user-agent')||'')||!/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:guides|reviews|news|hardware)\/.+/.test(url.pathname))return null;
 // Explicit /en/, unprefixed English canonicals, and other locale-prefixed URLs stay put.
 if(keepRequestedArticleLanguage(url.pathname))return null;
 const row=await db.prepare(`SELECT COALESCE(b.route_path,'/' || bc.slug || '/' || b.slug) AS route_path
 FROM articles a JOIN categories ac ON ac.id=a.category_id
 JOIN articles b ON COALESCE(b.translation_group,'article:' || b.id)=COALESCE(a.translation_group,'article:' || a.id)
 JOIN categories bc ON bc.id=b.category_id
 WHERE COALESCE(a.route_path,'/' || ac.slug || '/' || a.slug)=? AND a.draft=0 AND b.draft=0
 AND lower(b.language) IN (?,'en')
 ORDER BY CASE WHEN lower(b.language)=? THEN 0 ELSE 1 END LIMIT 1`).bind(url.pathname.replace(/\/$/,''),language,language).first();
 if(!row?.route_path||row.route_path===url.pathname)return null;
 const destination=new URL(row.route_path,url);destination.search=url.search;
 return new Response(null,{status:302,headers:{Location:destination.href,'Cache-Control':'private, no-store','Vary':'CF-IPCountry'}});
}
export function regionalInterface(response:Response,language:string,home:boolean){
 if(!response.headers.get('content-type')?.includes('text/html'))return response;
 const handler={buffer:'',text(chunk:any){this.buffer+=chunk.text;if(chunk.lastInTextNode){chunk.replace(regionalLabel(this.buffer,language));this.buffer='';}else chunk.remove();}};
 const rewrite=new HTMLRewriter().on('.site-header,.site-footer',{element(e:any){e.setAttribute('lang',language);}}).on('.site-header,.site-footer,.v3-home h1,.v3-home h2,.v3-home h3,.v3-home p,.v3-home label,.v3-home button,.v3-home a.pill,.v3-home .section-head-title a,.v3-home .home-section-head span,.v3-home .coverflow-caption-actions span',handler)
 .on('.site-header [aria-label],.site-header [data-title],.v3-home [aria-label],.v3-home [placeholder]',{element(e:any){for(const attr of ['aria-label','data-title','placeholder']){const value=e.getAttribute(attr);if(value)e.setAttribute(attr,regionalLabel(value,language));}}});
 if(home)rewrite.on('html',{element(e:any){e.setAttribute('lang',language);}});
 return rewrite.transform(response);
}
export {visitorLanguage};
