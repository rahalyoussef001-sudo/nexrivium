import {readFile,writeFile} from 'node:fs/promises';
const dir='audits/nexrivium/paid-audit/2026-10-07';
const phrase=(words,reason)=>words.map(keyword=>({keyword,matchType:'PHRASE',reason}));
const exact=(words,reason)=>words.map(keyword=>({keyword,matchType:'EXACT',reason}));
const common=phrase(['apk','mod apk','hack','hacks','cheat','cheats','チート','改造apk'],'Client modifié ou triche');
const lists={
 NXRV_Search_US_MechArena_Desktop:[...common,...phrase(['promo code','promo codes','redeem code','redeem codes','android','ios','test server'],'Intention hors guide desktop'),...exact(['mech arena tier list','mech arena best weapons','mech arena codes'],'Recherche générale de joueur existant')],
 NXRV_Search_JP_Endfield_PC:[...common,...phrase(['android','ios','壁紙'],'Autre plateforme ou fond écran'),...exact(['エンドフィールド ps5','エンドフィールド ps5 ダウンロード','エンドフィールド スマホ','エンドフィールド スマホ ダウンロード','エンドフィールド リセマラ','エンドフィールド ガチャ','エンドフィールド コード','エンドフィールド ティアリスト'],'Intention sans installation PC explicite')],
 NXRV_Search_JP_NTE_Steam:[...common,...phrase(['steam deck','steamdeck','linux','android','ios'],'Plateforme hors Steam Windows'),...exact(['nte スマホ','nte スマホ ダウンロード','nte リセマラ','nte ガチャ','nte コード','nte ティアリスト','nte tier list'],'Intention sans installation Steam explicite')]
};
const plan=JSON.parse(await readFile(`${dir}/search-test-draft.json`,'utf8'));
for(const campaign of plan.campaigns){campaign.negativeKeywordActions=lists[campaign.name];campaign.negatives=lists[campaign.name].map(x=>x.keyword);}
await writeFile(`${dir}/search-test-draft.json`,JSON.stringify(plan,null,2));
const mech=JSON.parse(await readFile(`${dir}/mech-arena-search-draft.json`,'utf8'));
mech.negativeKeywordActions=lists[mech.campaign];mech.negativeCandidates=lists[mech.campaign].map(x=>x.keyword);
await writeFile(`${dir}/mech-arena-search-draft.json`,JSON.stringify(mech,null,2));
await writeFile(`${dir}/negative-keywords.json`,JSON.stringify({status:'DRAFT_NOT_APPLIED',scope:'CAMPAIGN_ONLY',lists},null,2));
const csv=['Campaign,Keyword,Match type,Reason',...Object.entries(lists).flatMap(([name,actions])=>actions.map(a=>[name,a.keyword,a.matchType,a.reason].map(v=>'"'+v.replaceAll('"','""')+'"').join(',')))].join('\n');
await writeFile(`${dir}/negative-keywords.csv`,'\uFEFF'+csv);
let md='# Exclusions Search par campagne\n\nBrouillons du 7 octobre 2026, non appliqués au compte. Ces exclusions remplacent les premières listes génériques des autres notes. Listes au niveau campagne uniquement, pas au niveau compte. Le CSV documente les choix ; vérifier le mapping des colonnes avant import dans Google Ads Editor.\n\nMech Arena : promo code et ses variantes apparaissent réellement dans la recherche américaine. Les autres exclusions sont des hypothèses de lancement à contrôler dans le rapport des termes de recherche. Les requêtes de joueurs existants sont limitées en exact afin de conserver les recherches mixtes utiles.\n\nNe pas exclure free/gratuit/無料, download/ダウンロード, install/インストール, requirements/スペック, account/アカウント, login/ログイン, Plarium ou Steam : ces termes peuvent correspondre à une installation légitime. Mac reste autorisé pour Mech Arena. Aucun mot-clé pays ajouté : les pays sont gérés par le ciblage géographique.\n\nLes exclusions négatives ne couvrent pas automatiquement synonymes et pluriels. Les expressions bloquent les termes dans le même ordre ; les exclusions exactes bloquent seulement la requête correspondante sans mots supplémentaires. Pour le japonais, contrôler les termes réellement remontés et ne pas supposer une correspondance par simple sous-chaîne. Source : https://support.google.com/google-ads/answer/2453972?hl=fr .\n\n';
for(const [name,actions] of Object.entries(lists)){md+=`## ${name}\n\n| Exclusion | Correspondance | Motif |\n|---|---|---|\n`+actions.map(a=>`| ${a.keyword} | ${a.matchType} | ${a.reason} |`).join('\n')+'\n\n';}
md+='Après lancement : examiner régulièrement les termes de recherche, ajouter les requêtes clairement hors offre et suivre leur coût et leurs clics go2offer. Ne pas exclure automatiquement un terme après quelques clics sans conversion rémunérée : tenir compte du délai de validation AFBooster. Vérifier les conflits entre exclusions et mots-clés ciblés avant import.\n';
await writeFile(`${dir}/negative-keywords.md`,md);
console.log(JSON.stringify({campaigns:Object.keys(lists).length,negativeActions:Object.values(lists).flat().length,status:'draft'}));
