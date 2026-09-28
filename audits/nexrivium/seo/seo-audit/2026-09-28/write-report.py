import json,pathlib
p=pathlib.Path('audits/nexrivium/seo/seo-audit/2026-09-28'); d=json.loads((p/'crawl.json').read_text(encoding='utf-8')); rs=d['results']; sm=[r for r in rs if r.get('inSitemap')]
def save(n,s): (p/n).write_text(s.strip()+'\n',encoding='utf-8')
save('00-input.md','''# Audit SEO et GEO — Nexrivium — 28 septembre 2026
Site : https://nexrivium.com — média gaming PC anglophone avec affiliation. GEO signifie ici visibilité et citabilité dans les réponses génératives, pas ciblage géographique des offres.
Périmètre : HTML public des 55 URL du sitemap, 23 URL supplémentaires issues de llms.txt ou de sondes, robots.txt, llms.txt, code local des gabarits, échantillon éditorial approfondi. Aucune modification du site.
Le dossier local du 26 septembre sert de contexte historique, pas de mesure actuelle. Aucun profil de marque actif trouvé au chemin standard ; contexte déduit du site. Résultats bruts horodatés dans crawl.json ; reproduction avec crawl.mjs depuis la racine du projet.
Limites : pas de nouveaux exports Search Console/GA4, de backlinks, de logs robots ni de mesures Core Web Vitals. Le crawl HTTP ne remplace pas un rendu mobile, un test de résultats enrichis ou la validation d’indexation. Les liens externes et médias ne sont pas tous testés. Pas de mesure de citations réelles dans les assistants.
Contexte algorithme : le tableau Google consulté indique la September 2026 spam update active depuis le 24 septembre. Ce n’est pas une core update. Ne pas attribuer une variation récente au site sans séries comparables ; attendre la fin du déploiement et une période de stabilisation avant conclusions de classement. Les erreurs factuelles et techniques confirmées peuvent être corrigées maintenant.
Source : https://status.search.google.com/
''')
rows=['# Inventaire du crawl','',f"Capture : {d['checkedAt']}",'','55/55 URL du sitemap en HTTP 200 : couverture 100 %. 78 URL testées au total : 68 réponses 200, 4 redirections 301, 6 réponses 404. Les 404 incluent des sondes volontaires : elles ne constituent pas six liens internes cassés. Les quatre destinations de redirection sont présentes dans le crawl et répondent 200.','','| URL | HTTP | Sitemap | Robots | Destination |','|---|---:|---|---|---|']
for r in sorted(rs,key=lambda r:r['url']):rows.append(f"| {r['url']} | {r.get('status','erreur')} | {'oui' if r.get('inSitemap') else 'non'} | {r.get('robots','index par défaut')} | {r.get('location') or ''} |")
save('01-crawl-inventory.md','\n'.join(rows))
save('02-technical-scorecard.md','''# Technique — 8/10 sur les contrôles observés
Note éditoriale provisoire, pas une note Google ; performances et indexation effective exclues.
- 55/55 pages sitemap en 200, canoniques identiques aux URL demandées, aucun noindex sur ces pages.
- Titres, descriptions et H1 présents ; exactement un H1 par page.
- JSON-LD parsable sur toutes les pages du sitemap. Aucun nœud Review détecté dans cet échantillon : pas de preuve de validation Google, ni de promesse d’étoiles.
- Les 10 fiches noindex découvertes via llms.txt sont absentes du sitemap : séparation cohérente côté SEO.
- Deux URL inexistantes testées retournent 404 avec noindex ; les quatre anciennes routes testées retournent 301 vers des pages 200.
- robots.txt permet l’exploration publique. Cela ne prouve pas que le pare-feu accepte les robots réels.
- Le gabarit article local émet private, no-store et Vary: CF-IPCountry. Mesurer le coût avant toute optimisation ; ne pas mettre en cache globalement des offres géociblées sans préserver leur éligibilité.
- Core Web Vitals, rendu mobile, ressources cassées et redirections www/HTTP : non mesurés. Prévoir CrUX/Search Console et tests mobile sur accueil, guide, fiche jeu.
Priorité technique confirmée : qualification des liens commerciaux dans le HTML initial (03).
''')
rows=['# On-page — 8/10 provisoire','','55 titres uniques, 55 descriptions uniques, aucun descriptif inférieur à 60 caractères, un H1 par page. Aucun attribut alt manquant dans les images extraites (qualité descriptive non validée pour chaque image). Les anciennes descriptions très courtes ne sont plus observées. Une longueur de titre seule ne constitue pas une pénalité.','','## Liens commerciaux non qualifiés dans le HTML initial','28 occurrences sur 13 pages du sitemap ne portent ni sponsored ni nofollow. Le script du layout ajoute ces attributs côté navigateur ; les émettre aussi côté serveur évite cette dépendance. Google recommande sponsored pour les liens rémunérés, et accepte nofollow.','Source : https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links','','| Page | Occurrences |','|---|---:|']
for r in sm:
 a=[l for l in r['links'] if ('/go/' in l['href'] or 'afb.nex' in l['href']) and not any(t in l.get('rel','').split() for t in ['sponsored','nofollow'])]
 if a:rows.append(f"| {r['url']} | {len(a)} |")
rows+=['','## Cohérence des gabarits','Le comparatif handheld utilise ROG Ally X et Legion Go 2 dans son titre/H1, mais ROG Ally 2 et Legion Go S dans le corps. Deux signatures coexistent : Alex Mercer dans le contenu et Marcus Vance dans la boîte auteur. Aligner les entités et supprimer les signatures copiées après validation éditoriale.','Les hubs gagneraient des titres décrivant leur utilité. Décider des priorités CTR avec de nouvelles données Search Console, pas avec une longueur arbitraire.']
save('03-onpage-findings.md','\n'.join(rows))
save('04-content-quality.md','''# Qualité éditoriale — 5/10 provisoire
Revue approfondie ciblée, pas fact-check exhaustif des 50 articles. Les comptages incluent parfois la boîte auteur et des CTA : ce sont des repères approximatifs. 28/50 corps extraits ont moins de 350 mots ; ce n’est ni un seuil Google ni une preuve de faible qualité.

## Priorités élevées
1. https://nexrivium.com/reviews/review : page générique indexable incluse au sitemap ; corps contenant surtout promotion, biographie, trois commentaires génériques et pros/cons sans véritable sujet testé. Ressemble à un reliquat de modèle. Vérifier l’origine des commentaires, dépublier ou noindex tant qu’aucun contenu réel n’est fourni. Ne pas rediriger artificiellement vers un jeu sans équivalence.
2. https://nexrivium.com/hardware/8000hz-mouse-input-lag-benchmark : tableau de latences 1,42/0,68/0,31 ms et charges CPU présenté comme empirique, sans protocole, nombre d’essais, modèle de souris ni fichier de mesures dans le corps examiné. Publier les preuves ou reformuler en explication théorique ; ne pas déclarer les mesures inventées sans vérification. La différence d’intervalles 1−0,125 = 0,875 ms ne démontre pas un gain identique de latence de bout en bout. Sous hypothèse d’arrivée uniforme, l’attente moyenne liée au seul intervalle passerait de 0,5 à 0,0625 ms ; ne pas la présenter comme mesure réelle.
3. https://nexrivium.com/hardware/steam-deck-2-vs-rog-ally-legion-go-2026 : modèles différents entre titre et contenu, auteurs différents, promesse de comparaison sans protocole visible. Vérifier chaque fiche produit et chaque chiffre avec les fabricants avant republication ; cet audit ne conclut pas sur l’existence commerciale de tous ces modèles.

## Exemple à généraliser
https://nexrivium.com/reviews/neverness-to-everness distingue guide documentaire et benchmark, identifie son illustration, fournit trois sources officielles et une date de vérification au 28 septembre. Cette structure est plus vérifiable. Les sources elles-mêmes n’ont pas toutes été fact-checkées ici.

## Couverture utile
Consolider les hubs NTE, Once Human, Endfield et Where Winds Meet avec version du jeu, réponse courte, progression, problèmes fréquents et liens vers les guides réellement maintenus. Produire des mesures originales seulement lorsqu’un protocole reproductible existe. Ne pas gonfler les textes pour atteindre un nombre de mots.
Référence : https://developers.google.com/search/docs/fundamentals/creating-helpful-content
''')
save('05-link-profile.md','''# Liens entrants — non mesuré
Aucun export récent de backlinks ou de Search Console Links disponible dans ce périmètre. Impossible de noter honnêtement autorité, domaines référents, ancres, qualité ou évolution. La note provisoire de 2026-09-26 n’est pas reconduite.
Prochaine étape : export des principaux domaines/pages et ancres, analyse des liens réellement éditoriaux, pertinence gaming/hardware et évolution. Aucun désaveu ou achat de liens recommandé sur la base de cet audit.
Opportunités : mesures reproductibles, tableaux originaux et guides datés susceptibles d’être cités. Les liens sortants rémunérés sont traités dans 03, séparément de l’autorité entrante.
''')
save('06-eeat-evaluation.md','''# Expertise et confiance — 4/10 provisoire
Jugement éditorial, pas une métrique Google.
Points positifs : signatures, biographies, mentions légales, contact via /legal-notice#contact, disclosures d’affiliation et sources sur plusieurs fiches révisées.
Lacunes : /about, /editorial-policy et /review-methodology renvoient 404 aux chemins sondés ; aucune route dédiée d’auteur repérée dans le code examiné. Cela ne signifie pas que le site pointe vers ces 404. /contact.html est aussi 404 mais le footer utilise la page légale existante.
Le gabarit affiche un badge Verified author sans lien vers une méthode de vérification. Les biographies et knowsAbout ne prouvent pas l’expérience. llms.txt revendique un laboratoire et des mesures LDAT sans page de méthode liée.
Actions : profils des véritables contributeurs, rôle précis, sources d’expérience vérifiables, méthode de test, politique de corrections et gestion des affiliations. Ne pas inventer de biographies ou de certifications. Harmoniser le signataire visible, le corps importé et les données structurées ; ajouter une URL stable de profil à Person.
Responsable : direction éditoriale ; 1–3 jours pour les pages de confiance, hors collecte des preuves.
''')
save('07-local-seo.md','''# SEO local — non applicable
Le périmètre observé est un média gaming PC anglophone, pas un établissement servant une zone physique. Aucun besoin établi de fiche locale, NAP ou LocalBusiness. Le ciblage pays des campagnes affiliées est un sujet distinct du SEO local et du GEO génératif.
''')
save('10-geo-audit.md','''# GEO — préparation à la citation : 5/10 provisoire
Cette note évalue la préparation éditoriale observée, pas la présence réelle dans ChatGPT, Perplexity ou Google AI.

Atouts : contenu textuel fourni par le serveur, maillage de clusters, blocs de réponses, tableaux, canoniques, données Article/Organization et sources sur certaines fiches. robots.txt autorise OAI-SearchBot et PerplexityBot ; l’accès réel par ces robots n’a pas été confirmé par logs.

Priorités :
- Corriger les réponses chiffrées insuffisamment étayées avant d’en améliorer la présentation. Un bloc nommé AI Answer Block ne rend pas une affirmation fiable.
- Aligner auteurs, noms de produits, versions et dates entre H1, corps et données structurées.
- llms.txt liste les 10 fiches actuellement noindex, car sa requête locale filtre draft=0 mais pas noindex=0. Ce n’est pas une contradiction de protocole ni une levée du noindex ; pour un catalogue éditorial sélectif, filtrer les pages non prêtes. Le sitemap applique déjà le bon filtre.
- Remplacer dans llms.txt les affirmations de tests généralisées par une description fidèle des méthodes réellement utilisées ; lier la méthode et les sources.
- Ajouter sur les guides importants une réponse autonome, conditions d’application, version/date, sources primaires et limites. Sur les benchmarks, joindre configuration, scénario, répétitions et données brutes.

Google indique qu’aucun fichier IA ni balisage spécial n’est requis pour AI Overviews/AI Mode ; une page doit être indexée et éligible à un extrait. llms.txt reste secondaire. Autoriser un robot ne garantit pas une citation.
Source : https://developers.google.com/search/docs/appearance/ai-features

Mesure proposée : panel fixe de 15–20 questions non marquées par sujet, langue et marché ; noter chaque semaine modèle, date, formulation, URL citée et fidélité de la réponse. Suivre aussi les visites référentes et conversions quand le référent est transmis. Les réponses varient et le trafic sans clic échappe aux analytics. Search Console regroupe les fonctionnalités IA Google dans le trafic Web : ne pas prétendre les isoler sans donnée spécifique.
''')
actions=[('P1','Mettre /reviews/review hors index tant que générique','Élevé','Éditeur + développeur','1–2 h','Absente du sitemap, noindex visible ou dépublication cohérente'),('P1','Vérifier puis corriger le benchmark 8000Hz','Élevé','Responsable hardware','0,5–2 j, plus mesures si nécessaires','Protocole et données accessibles, ou chiffres non étayés retirés'),('P1','Réconcilier le comparatif handheld','Élevé','Responsable hardware','0,5–1 j','Modèles, auteurs et sources cohérents'),('P1','Qualifier les 28 liens commerciaux au rendu serveur','Élevé','Développeur','2–4 h','0 lien commercial non qualifié dans le HTML initial'),('P1','Publier profils et méthode éditoriale vérifiables','Élevé','Direction éditoriale','1–3 j','Profils liés aux articles et méthode conforme aux pratiques'),('P2','Aligner llms.txt avec le catalogue éditorial validé','Moyen','Développeur + éditeur','1–2 h','Pas de pages non prêtes listées ; revendications justifiées'),('P2','Auditer les guides courts selon leur promesse','Moyen','Éditeur','2–5 j','Chaque guide résout sa question et cite ses sources'),('P2','Mesurer CWV et expérience mobile','Potentiellement élevé','Développeur','0,5–1 j','LCP/INP/CLS documentés ; plan selon résultats'),('P2','Actualiser Search Console et GA4','Moyen','Analyste','2–4 h','Périodes comparables, indexation et conversions documentées'),('P2','Établir un panel de citations IA','Moyen','Responsable contenu','0,5 j puis suivi','Questions et résultats datés reproductibles'),('P3','Analyser les backlinks réels','À déterminer','SEO','0,5–1 j','Export vérifié et opportunités documentées')]
save('09-prioritised-actions.md','# Actions prioritaires\n\nResponsables proposés par fonction, à attribuer en interne. Estimations indicatives.\n\n| Priorité | Action | Impact | Responsable | Effort | Validation |\n|---|---|---|---|---|---|\n'+'\n'.join('| '+' | '.join(a)+' |' for a in actions))
save('08-quality-scorecard.md','''# Qualité et limites de l’audit
Statut : audit public terminé ; données complémentaires nécessaires pour un audit complet. Ne pas marquer ready.

| Porte | Résultat | Preuve |
|---|---|---|
| Couverture sitemap ≥90 % | PASS | 55/55, 100 % |
| Dimensions complètes | INCOMPLET | Backlinks non mesurés ; CWV et données privées manquants ; local N/A |
| Actions à fort impact attribuables | PASS | Responsables et efforts dans 09 |
| Contexte mise à jour Google | PASS | Spam update active, distinction avec core update dans 00 |

| Dimension | Note indicative /10 |
|---|---:|
| Technique observée, hors CWV/indexation réelle | 8 |
| On-page | 8 |
| Qualité éditoriale échantillonnée | 5 |
| E-E-A-T | 4 |
| Préparation GEO | 5 |
| Backlinks | Non mesuré |
| Local | N/A |

Pas de score global : les dimensions manquantes et le changement de méthode rendraient trompeuse une comparaison au 69/100 historique. Notes subjectives de priorisation, pas probabilités de classement.
''')
save('PLAN.md','''# Nexrivium — audit SEO + GEO du 28 septembre 2026
**Conclusion : fondations techniques solides ; priorité à la fiabilité éditoriale et aux preuves de test.**

55/55 pages du sitemap en HTTP 200 ; titres/descriptions uniques, une canonique conforme et un H1 par page. Les descriptions très courtes relevées le 26 septembre ne sont plus présentes. Aucun score global artificiel : backlinks, CWV et performances privées non remesurés.

## À traiter d’abord
1. **Page /reviews/review** : publication générique encore indexable, à dépublier ou noindex en attendant un vrai contenu. Éditeur + développeur, 1–2 h.
2. **Benchmark 8000Hz** : chiffres précis sans protocole ou données accessibles dans le corps examiné. Vérifier les preuves ou retirer les affirmations non étayées. Responsable hardware, 0,5–2 j hors nouvelles mesures.
3. **Comparatif handheld** : noms de modèles et signatures incohérents. Aligner titre, corps, auteurs et sources fabricants. Responsable hardware, 0,5–1 j.
4. **Affiliation** : 28 liens sur 13 pages sans sponsored/nofollow dans le HTML initial. Corriger côté serveur. Développeur, 2–4 h.
5. **Confiance** : publier profils d’auteurs, méthode et politique éditoriale vérifiables. Direction éditoriale, 1–3 j.

## GEO : rendre le contenu fiable et citable
Réutiliser la structure de la fiche NTE : portée du travail, sources officielles, limites et date de vérification. Aligner llms.txt avec les pages prêtes : il liste aujourd’hui 10 fiches noindex et revendique un laboratoire sans méthode liée. Aucun fichier IA ne remplace un contenu fiable ; Google ne demande pas de llms.txt pour ses fonctions IA.

## Validation suivante
Mesurer CWV mobile, actualiser Search Console/GA4 et backlinks ; suivre un panel daté de questions IA. Ne pas présenter les chiffres du 26 septembre comme des résultats actuels. Une spam update Google est active depuis le 24 septembre : éviter les conclusions de classement pendant le déploiement, puis observer la stabilisation. Corriger les défauts confirmés dès maintenant.

**Livrables :** [inventaire](01-crawl-inventory.md), [on-page](03-onpage-findings.md), [contenu](04-content-quality.md), [GEO](10-geo-audit.md), [actions et validation](09-prioritised-actions.md), [limites](08-quality-scorecard.md). Preuves : crawl.json.

Références : [IA et SEO — Google](https://developers.google.com/search/docs/appearance/ai-features), [liens commerciaux](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links), [état des mises à jour](https://status.search.google.com/).
''')
print('Written',len(list(p.glob('*.md'))),'reports')
