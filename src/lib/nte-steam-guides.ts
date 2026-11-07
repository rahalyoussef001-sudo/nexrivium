export const NTE_CAMPAIGN_COUNTRIES = ['JP', 'KR', 'US', 'DE', 'AT', 'CH'];
export const NTE_GUIDE_LANGUAGES = ['en', 'de', 'ja', 'ko', 'fr', 'it'] as const;
export type NteGuideLanguage = typeof NTE_GUIDE_LANGUAGES[number];
export const nteGuideUrl = (lang: string) => `https://nexrivium.com/${lang}/guides/nte-steam-windows`;
export const nteAlternates: {lang: string; href: string}[] = [...NTE_GUIDE_LANGUAGES.map(lang => ({ lang, href: nteGuideUrl(lang) })), {lang:'x-default', href:nteGuideUrl('en')}];
export const nteLanguageNames = { en: 'English', de: 'Deutsch', ja: '日本語', ko: '한국어', fr: 'Français', it: 'Italiano' };

export const nteGuides = {
 en: {
  title: 'Neverness to Everness (NTE) on Steam: Windows PC guide',
  description: 'Start Neverness to Everness on Steam for Windows. Check the game page, PC requirements, account steps and first launch in this independent NTE guide.',
  label: 'STEAM · WINDOWS PC · INDEPENDENT GUIDE',
  intro: 'Looking for Neverness to Everness Steam download or NTE Steam installation guidance? This guide walks you through preparing a Windows PC, choosing the Steam edition and checking the first launch. It covers the Steam route for Windows; other PC launchers and mobile editions have separate instructions.',
  partnerHeading: 'Explore Neverness to Everness on Steam',
  disclosure: 'This is an affiliate link for the Windows Steam offer. Nexrivium may receive a commission when qualifying conditions are met. Read the destination details before proceeding.',
  cta: 'Play NTE free on Windows ↗',
  availability: 'Game availability can vary by region. Check the official Steam page for your country before downloading.',
  prepare: 'Before you start on Windows',
  prepareText: 'Check the current Steam system requirements against your Windows version, processor, graphics card, memory and free storage. Leave room for updates. A supported PC does not guarantee a particular frame rate; compare the current requirements rather than relying on an old benchmark.',
  account: 'Steam and the game account',
  accountText: 'Steam lists a Perfect World Games account as a requirement. Your Steam sign-in and your game sign-in are separate steps. If you already play NTE, check your existing login method and server before creating another account. This guide does not promise automatic progress transfer or account merging.',
  stepsHeading: 'How to get started with NTE Steam on Windows',
  steps: ['Open the Windows Steam client and sign in with the Steam account you want to use.', 'Find “NTE: Neverness to Everness” and confirm that you are on its Steam product page. Check the platform and current requirements.', 'Use the play option shown by Steam, choose the storage location and follow the prompts. Button names may differ by language.', 'Wait for the game and any updates to finish. Launch it from your Steam library and follow the game account instructions.'],
  troubleshooting: 'If NTE does not launch or you cannot sign in',
  troubleshootingText: 'Check that Steam has completed its updates and that your PC meets the current requirements. Note the error message and distinguish a Steam connection issue from a game account issue. Use the official support options on the Steam page or in the game if the issue persists.',
  faq: 'Common questions',
  questions: ['Does this guide cover a separate PC launcher?', 'Can I use my existing game progress?', 'Is this a Steam Deck or Linux guide?'],
  answers: ['No. This page is about the Steam edition on Windows.', 'Check your game login, server and the official account-linking instructions. Do not assume that a new account will contain your old progress.', 'No. The partner offer and this guide target Windows PC.'],
  source: 'Sources and scope', sourceText: 'Steam product information checked on October 7, 2026. This is an independent editorial guide, not a report of a Nexrivium installation or account-migration test. Follow the current product and account instructions.', sourceLink: 'Official NTE Steam page', related: 'More NTE guides', relatedLink: 'Neverness to Everness beginner guide (English)', languages: 'Read in another language', date: 'Updated October 7, 2026'
 },
 de: {
  title: 'Neverness to Everness (NTE) auf Steam: Windows-PC-Guide',
  description: 'Neverness to Everness auf Steam für Windows: Spieleinstieg, Systemanforderungen, Konten und erster Start. Unabhängiger NTE-Guide auf Deutsch.',
  label: 'STEAM · WINDOWS-PC · UNABHÄNGIGER GUIDE',
  intro: 'Du möchtest Neverness to Everness über Steam herunterladen und auf Windows installieren? Hier findest du die Schritte vom vorbereiteten PC bis zum ersten Spielstart. Der Guide behandelt die Steam-Version für Windows. Er eignet sich für deutschsprachige Leser in Deutschland, Österreich und der Schweiz.',
  partnerHeading: 'Neverness to Everness auf Steam entdecken', disclosure: 'Dieser Affiliate-Link führt zum Angebot für Steam auf Windows. Nexrivium kann bei erfüllten Bedingungen eine Provision erhalten. Prüfe die Angaben auf der Zielseite.', cta: 'NTE kostenlos auf Windows spielen ↗',
  availability: 'Die Verfügbarkeit kann je nach Region variieren. Prüfe vor dem Download die offizielle Steam-Seite für dein Land.',
  prepare: 'Windows-PC vor dem Start prüfen', prepareText: 'Vergleiche deine Windows-Version, CPU, Grafikkarte, Arbeitsspeicher und freien Speicherplatz mit den aktuellen Steam-Systemanforderungen. Plane Platz für Updates ein. Die Mindestanforderungen garantieren keine bestimmte Bildrate.',
  account: 'Steam-Konto und Spielkonto', accountText: 'Steam nennt ein Perfect-World-Games-Konto als Voraussetzung. Die Anmeldung bei Steam und die Anmeldung im Spiel sind zwei Schritte. Wenn du NTE bereits spielst, prüfe zuerst deinen bisherigen Anmeldeweg und Server. Eine automatische Übernahme oder Zusammenführung von Konten wird hier nicht zugesichert.',
  stepsHeading: 'NTE über Steam herunterladen und auf Windows starten', steps: ['Öffne Steam auf Windows und melde dich mit dem gewünschten Steam-Konto an.', 'Suche nach „NTE: Neverness to Everness“. Prüfe die richtige Produktseite, Plattform und aktuellen Systemanforderungen.', 'Nutze die von Steam angezeigte Spieloption, wähle den Speicherort und folge den Anweisungen. Die Beschriftungen können je nach Sprache abweichen.', 'Warte auf den Abschluss und mögliche Updates. Starte das Spiel aus der Steam-Bibliothek und beachte die Hinweise zur Anmeldung.'],
  troubleshooting: 'Probleme beim Start oder bei der Anmeldung', troubleshootingText: 'Prüfe zuerst den Update-Status in Steam und die Anforderungen deines PCs. Notiere die Fehlermeldung und unterscheide Probleme mit Steam von Problemen mit dem Spielkonto. Nutze bei anhaltenden Fehlern den offiziellen Support auf der Produktseite oder im Spiel.',
  faq: 'Häufige Fragen', questions: ['Geht es hier um einen eigenständigen PC-Launcher?', 'Kann ich meinen bisherigen Fortschritt verwenden?', 'Gilt der Guide für Steam Deck oder Linux?'], answers: ['Nein. Dieser Guide behandelt Steam auf Windows.', 'Prüfe Anmeldeweg, Server und die offiziellen Hinweise zur Kontoverknüpfung, bevor du ein neues Konto erstellst.', 'Nein. Guide und Partnerangebot richten sich an Windows-PCs.'],
  source: 'Quellen und Umfang', sourceText: 'Steam-Produktinformationen am 7. Oktober 2026 geprüft. Unabhängiger redaktioneller Guide, kein eigener Installations- oder Kontomigrationstest von Nexrivium. Aktuelle Produkt- und Kontohinweise haben Vorrang.', sourceLink: 'Offizielle NTE-Seite auf Steam', related: 'Weitere NTE-Guides', relatedLink: 'Neverness to Everness: Einsteiger-Guide (Englisch)', languages: 'Andere Sprache wählen', date: 'Aktualisiert am 7. Oktober 2026'
 },
 ko: {
  title: '이환 Neverness to Everness (NTE) 스팀 Windows PC 가이드',
  description: '이환 Neverness to Everness 스팀 버전을 Windows PC에서 시작하는 방법. 요구 사양, 게임 계정, 첫 실행을 확인하는 한국어 NTE 가이드.',
  label: 'STEAM · WINDOWS PC · 독립 가이드',
  intro: '이환 스팀 다운로드 또는 Neverness to Everness 스팀 설치 방법을 찾고 있나요? 이 가이드는 Windows PC 준비부터 스팀 버전 선택, 첫 실행까지의 흐름을 정리합니다. 스팀을 사용하는 Windows 버전이 대상이며, 별도 PC 런처와 모바일 버전은 다른 절차를 사용합니다.',
  partnerHeading: 'Neverness to Everness 스팀 버전 살펴보기', disclosure: '아래 링크는 Windows 스팀 버전의 제휴 링크입니다. 조건을 충족하면 Nexrivium이 수수료를 받을 수 있습니다. 이동한 페이지의 플랫폼과 조건을 확인하세요.', cta: 'Windows에서 NTE 무료 플레이 ↗',
  availability: '게임 이용 가능 여부는 지역에 따라 다를 수 있습니다. 다운로드 전에 해당 국가의 공식 스팀 페이지를 확인하세요.',
  prepare: 'Windows PC에서 시작하기 전', prepareText: 'Windows 버전, CPU, 그래픽 카드, 메모리와 여유 저장 공간을 현재 스팀 요구 사양과 비교하세요. 업데이트에 필요한 공간도 고려하세요. 최소 사양을 충족해도 특정 프레임률이 보장되는 것은 아닙니다.',
  account: '스팀 계정과 게임 계정 확인', accountText: '스팀 제품 페이지는 Perfect World Games 계정이 필요하다고 안내합니다. 스팀 로그인과 게임 로그인은 별도 단계입니다. 이미 플레이 중이라면 새 계정을 만들기 전에 기존 로그인 방법과 서버를 확인하세요. 이 가이드는 진행 상황의 자동 이전이나 계정 통합을 보장하지 않습니다.',
  stepsHeading: '이환 스팀 설치부터 Windows 첫 실행까지', steps: ['Windows에서 스팀 클라이언트를 열고 사용할 스팀 계정으로 로그인합니다.', '“NTE: Neverness to Everness” 제품 페이지를 찾고 플랫폼과 현재 요구 사양을 확인합니다.', '스팀에 표시되는 플레이 옵션을 선택하고 저장 위치 등 화면의 안내를 따릅니다. 버튼 이름은 표시 언어에 따라 다를 수 있습니다.', '게임과 업데이트가 완료되면 스팀 라이브러리에서 실행하고 게임 계정 안내를 확인합니다.'],
  troubleshooting: '실행 또는 로그인 문제가 생겼을 때', troubleshootingText: '스팀 업데이트 완료 여부와 PC 요구 사양을 먼저 확인하세요. 오류 문구를 기록하고 스팀 연결 문제인지 게임 계정 문제인지 구분하세요. 문제가 계속되면 스팀 제품 페이지나 게임 내 공식 지원 안내를 이용하세요.',
  faq: '자주 묻는 질문', questions: ['별도 PC 런처도 다루나요?', '기존 진행 상황을 사용할 수 있나요?', '스팀덱이나 Linux 가이드인가요?'], answers: ['아니요. 스팀을 통한 Windows 버전만 다룹니다.', '게임 로그인, 서버, 공식 계정 연동 안내를 확인하세요. 새 계정에 기존 데이터가 자동으로 표시된다고 가정하지 마세요.', '아니요. 이 가이드와 제휴 제안은 Windows PC 대상입니다.'],
  source: '출처와 범위', sourceText: '2026년 10월 7일 스팀 제품 정보를 확인했습니다. 독립적인 편집 가이드이며 Nexrivium의 실제 설치 또는 계정 이전 테스트 보고서가 아닙니다. 현재 제품 및 계정 안내를 우선하세요.', sourceLink: '공식 NTE 스팀 페이지', related: '관련 NTE 가이드', relatedLink: 'Neverness to Everness 초보자 가이드 (영어)', languages: '다른 언어로 읽기', date: '2026년 10월 7일 업데이트'
 },
 fr: {
  title: 'Neverness to Everness (NTE) sur Steam : guide PC Windows',
  description: 'Commencer Neverness to Everness sur Steam avec un PC Windows : préparation, compte de jeu et premier lancement. Guide NTE indépendant en français.',
  label: 'STEAM · PC WINDOWS · GUIDE INDÉPENDANT',
  intro: 'Vous cherchez à télécharger Neverness to Everness sur Steam ou à installer NTE sur Windows ? Ce guide présente la préparation du PC et les étapes du premier lancement. Il accompagne notamment les lecteurs francophones en Suisse et se concentre sur la version Steam Windows.',
  partnerHeading: 'Découvrir Neverness to Everness sur Steam', disclosure: 'Ce lien affilié concerne la version Steam sur Windows. Nexrivium peut percevoir une commission lorsque les conditions sont remplies. Vérifiez la plateforme et les modalités sur la page de destination.', cta: 'Jouer à NTE gratuitement sur Windows ↗',
  availability: 'La disponibilité du jeu peut varier selon la région. Consultez la page Steam officielle pour votre pays avant de télécharger.',
  prepare: 'Préparer votre PC Windows', prepareText: 'Comparez votre version de Windows, processeur, carte graphique, mémoire et espace libre avec la configuration actuelle indiquée sur Steam. Prévoyez de la place pour les mises à jour. La configuration minimale ne garantit pas un nombre précis d’images par seconde.',
  account: 'Compte Steam et compte de jeu', accountText: 'Steam indique qu’un compte Perfect World Games est nécessaire. La connexion à Steam et celle au jeu sont deux étapes distinctes. Si vous jouez déjà, vérifiez votre méthode de connexion et votre serveur avant de créer un autre compte. Ce guide ne garantit pas le transfert automatique de votre progression.',
  stepsHeading: 'Télécharger NTE sur Steam et commencer sur Windows', steps: ['Ouvrez Steam sur Windows et connectez-vous avec le compte souhaité.', 'Recherchez « NTE: Neverness to Everness ». Vérifiez la fiche du jeu, la plateforme et la configuration actuelle.', 'Utilisez l’option de jeu affichée par Steam, choisissez l’emplacement et suivez les indications. Le nom des boutons peut varier selon la langue.', 'Attendez la fin du processus et des mises à jour. Lancez le jeu depuis la bibliothèque Steam, puis suivez les instructions du compte de jeu.'],
  troubleshooting: 'En cas de problème de lancement ou de connexion', troubleshootingText: 'Vérifiez les mises à jour Steam et la configuration de votre PC. Notez le message d’erreur et distinguez un problème Steam d’un problème lié au compte de jeu. Utilisez les options d’assistance officielles sur Steam ou dans le jeu si nécessaire.',
  faq: 'Questions fréquentes', questions: ['Ce guide concerne-t-il un autre lanceur PC ?', 'Puis-je retrouver ma progression existante ?', 'Est-ce un guide Steam Deck ou Linux ?'], answers: ['Non, il concerne la version Steam sur Windows.', 'Vérifiez votre connexion, le serveur et les instructions officielles de liaison de compte avant de créer un nouveau compte.', 'Non. Le guide et l’offre partenaire ciblent les PC Windows.'],
  source: 'Sources et portée', sourceText: 'Informations Steam vérifiées le 7 octobre 2026. Guide éditorial indépendant, sans test d’installation ou de migration de compte réalisé par Nexrivium. Les indications actuelles du produit et du compte font référence.', sourceLink: 'Page officielle NTE sur Steam', related: 'Autres guides NTE', relatedLink: 'Guide débutant Neverness to Everness (anglais)', languages: 'Choisir une autre langue', date: 'Mis à jour le 7 octobre 2026'
 },
 it: {
  title: 'Neverness to Everness (NTE) su Steam: guida PC Windows',
  description: 'Inizia Neverness to Everness su Steam per Windows: requisiti del PC, account di gioco e primo avvio. Guida NTE indipendente in italiano.',
  label: 'STEAM · PC WINDOWS · GUIDA INDIPENDENTE',
  intro: 'Vuoi scaricare Neverness to Everness su Steam e installare NTE su Windows? Questa guida spiega come preparare il PC e procedere fino al primo avvio. È pensata anche per i lettori di lingua italiana in Svizzera e riguarda la versione Steam per Windows.',
  partnerHeading: 'Scopri Neverness to Everness su Steam', disclosure: 'Questo link affiliato riguarda la versione Steam per Windows. Nexrivium può ricevere una commissione quando vengono soddisfatte le condizioni previste. Controlla piattaforma e condizioni nella pagina di destinazione.', cta: 'Gioca a NTE gratis su Windows ↗',
  availability: 'La disponibilità del gioco può variare in base alla regione. Controlla la pagina Steam ufficiale per il tuo paese prima di scaricare.',
  prepare: 'Prepara il PC Windows', prepareText: 'Confronta la versione di Windows, CPU, scheda video, memoria e spazio libero con i requisiti attuali indicati su Steam. Lascia spazio per gli aggiornamenti. Soddisfare i requisiti minimi non garantisce un determinato frame rate.',
  account: 'Account Steam e account di gioco', accountText: 'Steam indica che è necessario un account Perfect World Games. L’accesso a Steam e quello al gioco sono due passaggi distinti. Se giochi già a NTE, controlla metodo di accesso e server prima di creare un altro account. Questa guida non garantisce il trasferimento automatico dei progressi.',
  stepsHeading: 'Scaricare NTE su Steam e iniziare su Windows', steps: ['Apri Steam su Windows e accedi con l’account che vuoi utilizzare.', 'Cerca “NTE: Neverness to Everness” e controlla pagina del gioco, piattaforma e requisiti attuali.', 'Usa l’opzione di gioco mostrata da Steam, scegli la posizione e segui le istruzioni. I nomi dei pulsanti possono cambiare in base alla lingua.', 'Attendi il completamento e gli aggiornamenti. Avvia il gioco dalla libreria Steam e segui le indicazioni per l’account di gioco.'],
  troubleshooting: 'Problemi di avvio o accesso', troubleshootingText: 'Controlla gli aggiornamenti di Steam e i requisiti del PC. Annota il messaggio di errore e distingui un problema di Steam da uno relativo all’account di gioco. Se il problema continua, usa il supporto ufficiale sulla pagina Steam o nel gioco.',
  faq: 'Domande frequenti', questions: ['La guida riguarda anche un launcher PC separato?', 'Posso usare i progressi esistenti?', 'È una guida per Steam Deck o Linux?'], answers: ['No, riguarda Steam su Windows.', 'Verifica metodo di accesso, server e istruzioni ufficiali sul collegamento degli account prima di creare un nuovo account.', 'No. Guida e offerta partner sono rivolte ai PC Windows.'],
  source: 'Fonti e ambito', sourceText: 'Informazioni Steam controllate il 7 ottobre 2026. Guida editoriale indipendente, non un test di installazione o migrazione di account eseguito da Nexrivium. Segui le indicazioni attuali del prodotto e degli account.', sourceLink: 'Pagina NTE ufficiale su Steam', related: 'Altre guide NTE', relatedLink: 'Guida iniziale Neverness to Everness (inglese)', languages: 'Leggi in un’altra lingua', date: 'Aggiornato il 7 ottobre 2026'
 }
};
