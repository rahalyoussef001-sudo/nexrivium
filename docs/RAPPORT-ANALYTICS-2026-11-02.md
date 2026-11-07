# Rapport Analytique Consolidé — Nexrivium (2 Novembre 2026)

> Ce rapport compile en temps réel les données issues des 3 composantes de mesure du projet : le **tracking interne d'affiliation (Cloudflare D1)**, les **sessions réelles & UX (Microsoft Clarity)** et les **campagnes publicitaires (Google Ads)**.

---

## 1. Suivi d'Affiliation & Tracking Interne (Cloudflare D1)

Le moteur de tracking interne enregistre les clics sortants sur les boutons d'offres partenaires (`/api/track/click` & go2offer) et consigne les postbacks de conversion reçus depuis le réseau d'affiliation Afbooster.

### Métriques Clés Globales
* **Total des clics qualifiés (humains)** : `2 374`
* **Requêtes de bots/scanners filtrées** : `2 092`
* **Volume brut total** : `4 466`
* **Conversions confirmées** : `6` approuvées (+ 1 annulée)
* **Chiffre d'affaires total généré** : `176,00 $ USD`

### Rythme et Tendance Récente
| Période | Clics Humains | Conversions | Revenu ($ USD) |
| :--- | :---: | :---: | :---: |
| **Dernières 24 heures** | 39 | 0 | 0,00 $ |
| **7 derniers jours** | 267 | 0 | 0,00 $ |
| **30 derniers jours** | 1 485 | 4 | 172,00 $ |
| **Historique global** | 2 374 | 6 | 176,00 $ |

### Détail des Conversions Enregistrées (Postbacks Afbooster)
| ID | Date (UTC) | Offre Partenaire | ID Offre | Payout | Devise | Statut | Pays |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **#242** | 2026-10-21 03:09 | Arknights: Endfield (Windows) | `20331` | **50,00 $** | USD | Approved | 🇯🇵 JP |
| **#241** | 2026-10-20 03:26 | Arknights: Endfield (Windows) | `20331` | **50,00 $** | USD | Approved | 🇯🇵 JP |
| **#240** | 2026-10-19 09:59 | Arknights: Endfield (Windows) | `20331` | **40,00 $** | USD | Approved | 🇯🇵 JP |
| **#6** | 2026-10-18 23:54 | Neverness to Everness (Steam) | `20246` | **32,00 $** | USD | Approved | 🇯🇵 JP |
| **#3** | 2026-10-09 13:54 | Neverness to Everness (Steam) | `20246` | 0,00 $ | USD | Cancelled | 🇲🇦 MA |
| **#2** | 2026-09-06 19:38 | Neverness to Everness (Legacy) | `nte` | **2,50 $** | USD | Approved | 🇲🇦 MA |
| **#1** | 2026-09-06 16:02 | Neverness to Everness (Legacy) | `nte` | **1,50 $** | USD | Approved | 🇲🇦 MA |

### Répartition par Offre / Slug de Destination
| Slug d'Offre | Clics Qualifiés | Conversions Validées | Taux de Conversion (CR) |
| :--- | :---: | :---: | :---: |
| `nte` | 1 581 | 2 | 0,13 % |
| `arknights-endfield` | 187 | 3 | **1,60 %** |
| `neverness-to-everness` | 124 | 1 | **0,81 %** |
| `where-winds-meet` | 114 | 0 | 0,00 % |
| `raid-shadow-legends` | 108 | 0 | 0,00 % |
| `enlisted` | 62 | 0 | 0,00 % |
| `war-thunder` | 62 | 0 | 0,00 % |
| `world-of-tanks-heat` | 60 | 0 | 0,00 % |
| `once-human` | 24 | 0 | 0,00 % |

### Répartition Géographique (Clics Sortants)
| Rang | Pays | Code Pays | Clics Humains | Conversions Validées | Revenu Cumulé ($) |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1 | 🇺🇸 États-Unis | `US` | 543 | 0 | 0,00 $ |
| 2 | 🇸🇬 Singapour | `SG` | 306 | 0 | 0,00 $ |
| 3 | 🇩🇪 Allemagne | `DE` | 295 | 0 | 0,00 $ |
| 4 | 🇵🇱 Pologne | `PL` | 198 | 0 | 0,00 $ |
| 5 | 🇫🇷 France | `FR` | 173 | 0 | 0,00 $ |
| 6 | 🇨🇦 Canada | `CA` | 161 | 0 | 0,00 $ |
| 7 | 🇬🇧 Royaume-Uni | `GB` | 85 | 0 | 0,00 $ |
| 8 | 🇧🇷 Brésil | `BR` | 65 | 0 | 0,00 $ |
| 9 | 🇯🇵 **Japon** | `JP` | **52** | **4** | **172,00 $** |
| 10 | 🇨🇳 Chine | `CN` | 48 | 0 | 0,00 $ |
| 11 | 🇲🇦 Maroc | `MA` | 36 | 2 | 4,00 $ |

---

## 2. Audience & Télémétrie UX (Microsoft Clarity — 30 Jours)

Analyse du comportement des visiteurs réels sur le site web entre le 3 octobre et le 2 novembre 2026.

### Métriques d'Audience Globales
* **Sessions distinctes (hors bots)** : `107` (dont `30` sur les 72 dernières heures)
* **Utilisateurs uniques** : `78`
* **Supports utilisés** :
  * **PC / Ordinateur** : `91,5 %` (98 sessions)
  * **Mobile** : `6,5 %` (7 sessions)
  * **Tablette** : `2,0 %` (2 sessions)

### Qualité d'Engagement & Ergonomie
* **Profondeur moyenne de défilement (Scroll Depth)** : **`57,7 %`**
* **Temps moyen de lecture active** : **`41,1 secondes`**
* **Rage Clicks** : **`0`** *(aucun clic de frustration ou d'élément bloqué)*
* **Dead Clicks** : **`9`**

### Top Pages Visités (par sessions uniques)
1. `/` *(Page d'Accueil)* : 37 sessions
2. `/hardware/rtx-5080-5090-best-settings` : 10 sessions
3. `/ja/guides/endfield-pc-installation` : 10 sessions
4. `/guides/once-human-stardust` : 5 sessions
5. `/zh-tw/guides/endfield-pc-installation` : 5 sessions
6. `/guides/where-winds-meet-fps-guide` : 5 sessions
7. `/hardware/dlss-4-vs-fsr-4-frame-generation-showdown` : 4 sessions
8. `/hardware/pc-gaming-performance-optimization` : 4 sessions

### Sources d'Acquisition (Referrers)
* **Accès direct** : 69 sessions
* **Navigation interne Nexrivium** : 16 sessions
* **Google Search** : 12 sessions
* **Bing Search** : 12 sessions
* **DuckDuckGo** : 10 sessions
* **Yahoo** : 1 session
* **ChatGPT** : 1 session

---

## 3. Performance Publicitaire (Google Ads — 30 Jours)

> Toutes les campagnes Google Ads sont actuellement en pause (0,00 $ dépensé aujourd'hui). Les chiffres couvrent le mois d'octobre 2026.

### Synthèse Globale du Compte (30j)
* **Impressions publicitaires** : `1 832`
* **Clics générés** : `201`
* **Taux de clic moyen (CTR)** : `10,97 %`
* **Coût par clic moyen (CPC)** : `1,74 $`
* **Budget total investi** : **`349,41 $ USD`**
* **Conversions mesurées (événements Tag)** : `45`

### Détail par Campagne sur la Période Active
| Campagne | Statut | Clics | Impressions | CTR | CPC Moyen | Dépense ($) | Conversions |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `NXRV_Search_JP_Endfield_PC` | PAUSED | 91 | 602 | 15,12 % | 1,89 $ | **171,72 $** | 24 |
| `NXRV_Search_TW_HK_MO_Endfield_PC` | PAUSED | 65 | 891 | 7,29 % | 1,39 $ | **90,19 $** | 12 |
| `NXRV_Search_NTE_JP_KR_US` | PAUSED | 45 | 334 | 13,47 % | 1,94 $ | **87,50 $** | 9 |
| `NXRV_Search_US_MechArena_Desktop` | PAUSED | 0 | 1 | 0,00 % | 0,00 $ | 0,00 $ | 0 |
| `NXRV_Search_StarTrek_US_DE` | PAUSED | 0 | 3 | 0,00 % | 0,00 $ | 0,00 $ | 0 |
| `NXRV_Search_JP_Genshin_Windows` | PAUSED | 0 | 1 | 0,00 % | 0,00 $ | 0,00 $ | 0 |
| **TOTAL** | — | **201** | **1 832** | **10,97 %** | **1,74 $** | **349,41 $** | **45** |

