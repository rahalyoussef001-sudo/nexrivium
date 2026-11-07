import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
const out='audits/nexrivium/paid-audit/2026-10-08/launch-pack';
mkdirSync(out,{recursive:true});
const prior=JSON.parse(readFileSync('audits/nexrivium/paid-audit/2026-10-07/six-market-keywords.json','utf8'));
const japan=JSON.parse(readFileSync('audits/nexrivium/paid-audit/2026-10-07/search-test-draft.json','utf8'));
const copy={
 en:{headlines:['Neverness to Everness','NTE Steam Windows Guide','Check PC Requirements','Before Your First Start','Independent NTE Guide','Steam and Game Accounts'],descriptions:['Read our NTE Steam guide for Windows. Check PC requirements and account information.','Nexrivium explains the steps and account checks. Independent guide with affiliate links.']},
 de:{headlines:['Neverness to Everness','NTE auf Steam für Windows','PC-Anforderungen prüfen','Vor dem ersten Spielstart','Unabhängiger NTE-Guide','Steam und Spielkonto'],descriptions:['NTE auf Steam für Windows: PC-Anforderungen und Kontohinweise im Guide prüfen.','Nexrivium erklärt die Schritte vor dem Start. Unabhängiger Guide mit Affiliate-Links.']},
 fr:{headlines:['Neverness to Everness','Guide NTE Steam Windows','Vérifiez votre configuration','Avant votre première partie','Guide indépendant NTE','Compte Steam et compte de jeu'],descriptions:['Découvrez notre guide NTE sur Steam pour Windows : configuration et comptes à vérifier.','Nexrivium explique les étapes avant de jouer. Guide indépendant avec liens affiliés.']},
 it:{headlines:['Neverness to Everness','Guida NTE Steam per Windows','Verifica i requisiti PC','Prima del primo avvio','Guida indipendente NTE','Account Steam e di gioco'],descriptions:['Guida NTE su Steam per Windows. Verifica i requisiti PC e le informazioni sugli account.','Nexrivium spiega i passaggi prima di giocare. Guida indipendente con link affiliati.']},
 ko:{headlines:['Neverness to Everness','이환 스팀 Windows 가이드','PC 요구 사양 확인','시작 전 계정 확인','NTE 스팀 가이드','Nexrivium 게임 가이드'],descriptions:['Windows PC에서 이환 스팀 버전을 시작하기 전 요구 사양과 계정 정보를 확인하세요.','Nexrivium의 독립적인 게임 가이드입니다. 제휴 링크가 포함되어 있습니다.']}
};
const width=s=>[...s].reduce((n,ch)=>n+(/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\uff01-\uff60\uffe0-\uffe6]/u.test(ch)?2:1),0);
const daily={JP:8,KR:6,US:6};
const guideKeywords={
 en:['nte steam guide','neverness to everness pc requirements','nte steam account','neverness to everness windows guide'],
 ja:['NTE Steam ガイド','NTE PC 必要スペック','NTE Steam アカウント','Neverness to Everness Windows ガイド'],
 ko:['이환 스팀 가이드','이환 PC 요구 사양','이환 스팀 계정','NTE Windows 가이드']
};
const endfieldKeywords=['エンドフィールド PC ガイド','エンドフィールド 必要スペック','エンドフィールド PC 始め方','アークナイツ エンドフィールド Windows','arknights endfield pc guide','arknights endfield pc requirements'];
const restrictedTerms=/download|install|télécharg|herunterlad|scaric|설치|다운로드|ダウンロード|インストール/i;
const campaigns=prior.campaigns.filter(c=>['JP','KR','US'].includes(c.country)).map(c=>{
 const isEnd=c.name.includes('Endfield');
 const ad=c.language==='ja'?japan.campaigns.find(x=>x.name===c.name).variants[0]:copy[c.language];
 const budget=isEnd?10:daily[c.country];
 for(const h of ad.headlines)if(width(h)>30)throw Error('Headline too long: '+h);
 for(const d of ad.descriptions)if(width(d)>90)throw Error('Description too long: '+d);
 const keywords=(isEnd?endfieldKeywords:guideKeywords[c.language]).map(keyword=>({keyword,matchType:'EXACT'}));
 if(restrictedTerms.test([...ad.headlines,...ad.descriptions,...keywords.map(k=>k.keyword)].join(' ')))throw Error('Restricted copy or positive keyword term');
 return {...c,keywords,status:'PAUSED',adGroup:'Windows_Start',budgetDailyUsdProposed:budget,bidStrategy:'MAXIMIZE_CLICKS',maxCpcUsdProposed:1,
  network:'GOOGLE_SEARCH_ONLY',searchPartners:false,displayNetwork:false,deviceExclusions:['MOBILE','TABLET'],
  locationTargeting:'PRESENCE',audiences:[],aiMax:false,automaticTextCustomization:false,
  ad:{...ad,headline1Pinned:'HEADLINE_1',finalUrl:c.finalUrl,path1:isEnd?'endfield':'nte',path2:isEnd?'pc-guide':'steam-guide'},
  finalUrlSuffix:'utm_source=google&utm_medium=cpc&utm_campaign='+c.name+'&utm_content={creative}&utm_term={keyword}',
  startDate:null,endDate:null};
});
if(campaigns.reduce((n,c)=>n+c.budgetDailyUsdProposed,0)!==30)throw Error('Budget sum');
const manifest={status:'LOCAL_PREPARATION_NOT_ACCOUNT_READY',createdDate:'2026-10-08',brand:'Nexrivium',
 totalBudgetUsdProposed:150,durationDays:5,accountCurrency:'USD',accountId:null,accountTimezone:'UTC-04:00 (observed account display)',
 budgetApproval:true,budgetApprovalScope:'20 USD/day NTE total (JP 8, KR 6, US 6); 10 USD/day Endfield JP',cpcApproval:false,scopeApproval:true,selectedScope:'NTE JP KR US; Endfield JP',platformConnected:true,
 cpcNote:'1 USD is a proposed test guardrail, not an auction estimate or profitable CPC. Low delivery is possible.',
 totalCapNote:'Average daily budgets do not guarantee a 150 USD cap in five days. Confirm native campaign total-budget availability or implement a verified spending control before activation; a delayed pause rule is not a hard cap.',
 conversionPrimary:'Nexrivium (web) go2offer — observed GA4 import, primary, count one, 90-day window; current event delivery unverified',
 transactions:'Deferred by owner; no invented revenue assigned to clicks',
 affiliatePermission:'NTE PPC allowed in provider UI; Endfield PPC and brand bidding specifically authorized according to owner despite conflicting public offer fields',
 blockers:['CPC cap final setting','actual start/end dates','Google policy eligibility and ad review','current go2offer event delivery','total spend control','native language review'],campaigns,
 deferredMarkets:['DE','AT','CH']};
writeFileSync(out+'/launch-manifest.json',JSON.stringify(manifest,null,2)+'\n');
const csv=(name,headers,rows)=>writeFileSync(out+'/'+name,'\ufeff'+[headers,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
csv('campaigns.csv',['Campaign','Campaign type','Campaign status','Budget','Budget type','Networks','Bid strategy type'],campaigns.map(c=>[c.name,'Search','Paused',c.budgetDailyUsdProposed,'Daily','Google Search','Maximize clicks']));
csv('ad-groups.csv',['Campaign','Ad group','Ad group status'],campaigns.map(c=>[c.name,c.adGroup,'Paused']));
csv('keywords.csv',['Campaign','Ad group','Keyword','Match type','Status'],campaigns.flatMap(c=>c.keywords.map(k=>[c.name,c.adGroup,k.keyword,k.matchType==='EXACT'?'Exact':'Phrase','Paused'])));
csv('negative-keywords.csv',['Campaign','Keyword','Match type'],campaigns.flatMap(c=>c.negatives.map(k=>[c.name,k.keyword,k.matchType==='EXACT'?'Negative exact':'Negative phrase'])));
const adHeaders=['Campaign','Ad group','Ad type','Status','Final URL','Path 1','Path 2',...Array.from({length:6},(_,i)=>'Headline '+(i+1)),'Headline 1 position','Description 1','Description 2','Final URL suffix'];
csv('ads.csv',adHeaders,campaigns.map(c=>[c.name,c.adGroup,'Responsive search ad','Paused',c.finalUrl,c.ad.path1,c.ad.path2,...Array.from({length:6},(_,i)=>c.ad.headlines[i]||''),'1',...c.ad.descriptions,c.finalUrlSuffix]));
csv('targeting-settings.csv',['Campaign','Country','Language','Presence only','Exclude mobile','Exclude tablet','Max CPC USD proposed','AI Max','Automatic text customization'],campaigns.map(c=>[c.name,c.country,c.language,true,true,true,1,false,false]));
console.log(JSON.stringify({campaigns:campaigns.length,keywords:campaigns.reduce((n,c)=>n+c.keywords.length,0),negatives:campaigns.reduce((n,c)=>n+c.negatives.length,0),dailyBudgetProposed:30,adLengthChecks:'passed',platformWrites:0}));

