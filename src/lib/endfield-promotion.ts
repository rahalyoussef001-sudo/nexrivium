// The 140-pull claim is supplied by the campaign owner; current country-wide
// availability has not been independently confirmed. Keep the qualification
// beside every display of the claim, rather than promising an instant credit.
export const endfieldPromotion = {
 en: {platform:'WINDOWS PC · GRYPHLINK',lead:'Windows PC · GRYPHLINK',reward:'Up to 140 free pulls*',cta: "PLAY FREE",terms:'*Advertised new-player promotion. Availability, eligibility and claiming conditions: check the current in-game notices. Not credited by clicking this link.',art:'Arknights: Endfield Steam character artwork'},
 pl: {platform:'WINDOWS PC · GRYPHLINK',lead:'Windows PC · GRYPHLINK',reward:'Do 140 darmowych losowań*',cta: "PLAY FREE",terms:'*Reklamowana promocja dla nowych graczy. Dostępność, uprawnienia i warunki odbioru sprawdź w aktualnych komunikatach w grze. Kliknięcie linku nie przyznaje nagród.',art:'Grafika postaci Arknights: Endfield na Steam'},
 it: {platform:'WINDOWS PC · GRYPHLINK',lead:'Windows PC · GRYPHLINK',reward:'Fino a 140 evocazioni gratuite*',cta: "PLAY FREE",terms:'*Promozione pubblicizzata per nuovi giocatori. Verifica disponibilità, requisiti e modalità di ottenimento negli avvisi aggiornati del gioco. Il clic sul link non assegna ricompense.',art:'Illustrazione dei personaggi di Arknights: Endfield su Steam'},
 'zh-TW': {platform:'WINDOWS PC · GRYPHLINK',lead:'Windows PC · GRYPHLINK 暢玩',reward:'最多 140 次免費抽卡*',cta: "PLAY FREE",terms:'*新玩家宣傳優惠。供應情況、資格與領取條件請以遊戲內最新公告為準。點擊此連結不會直接獲得獎勵。',art:'明日方舟：終末地 Steam 角色美術'},
 ja: {platform:'WINDOWS PC · GRYPHLINK',lead:'Windows PC · GRYPHLINK',reward:'最大140連無料*',cta: "PLAY FREE",terms:'*新規プレイヤー向けの告知キャンペーンです。実施状況・対象条件・受取方法はゲーム内の最新のお知らせをご確認ください。リンクのクリックだけでは報酬は付与されません。',art:'アークナイツ：エンドフィールド Steam キャラクタービジュアル'},
} as const;
export function promotionFor(language: string) {
 return endfieldPromotion[language as keyof typeof endfieldPromotion] || endfieldPromotion.en;
}
