# Application du plan — 28 septembre 2026

## En ligne et vérifié
- 28 liens commerciaux initialement non qualifiés : qualification côté serveur par transformation HTML en flux. Après contrôle des 62 URL du sitemap, zéro lien commercial non qualifié détecté.
- /reviews/review : remis en brouillon, noindex en base, HTTP 404 public, retiré du sitemap et de llms.txt. Contenu conservé en base et sauvegardé.
- Article 8000Hz : réécrit en explication théorique, chiffres empiriques non étayés retirés, hypothèses et source explicites, note de correction datée.
- Comparatif handheld : modèles réconciliés (Steam Deck OLED, ROG Ally X 2024, Legion Go S 8ARP1), caractéristiques sourcées, avantage FPS non étayé retiré, signature copiée supprimée. URL conservée.
- Pages About, Editorial Policy et Review Methodology ; répertoire des contributeurs et 4 profils issus des signatures existantes, sans ajout de qualifications.
- Liens auteur et entités Person reliés aux profils ; badge Verified author supprimé ; revendications générales de laboratoire retirées du footer, de llms.txt et de l’introduction à la disclosure.
- llms.txt filtre draft=0 et noindex=0 ; les 10 fiches noindex n’y sont plus listées. Liens ajoutés vers la politique et la méthode.
- Titres des hubs plus descriptifs ; ancre de contact corrigée ; nouvelles pages et profils ajoutés au sitemap.

## Vérification
- Vérification Astro : 0 erreur, 0 avertissement, 13 indications non bloquantes.
- Compilation : réussie.
- Tests de reconnaissance des liens : destinations internes et partenaires reconnues, domaine trompeur rejeté, attributs existants préservés, transformation idempotente.
- Tests locaux : accueil, pages éditoriales, profils, contenus, sitemap et llms.txt ; page retirée en 404.
- Contrôle public : 62/62 URL du sitemap en HTTP 200, canoniques cohérentes, un H1 par page, JSON-LD parsable, zéro lien commercial non qualifié détecté.
- Rendu mobile vérifié sur l’article 8000Hz, sans débordement horizontal ; méthodologie vérifiée sur le site public.

## Suivi actualisé
GSC : 24 clics / 2 248 impressions / 25 impressions IA (données au 25 septembre). GA4 : 25 sessions sur 31 août–27 septembre. GSC Links : 0 lien externe signalé, 427 liens internes ; il s’agit du rapport Google, pas d’un inventaire exhaustif du Web. Aucun désaveu justifié.
Voir 12-measurement-baseline.md et les captures textuelles de preuve.

## Reste à faire
- Exécuter la revue documentaire des 25 autres pages courtes listées dans content-review-queue.md ; leur faible longueur seule ne justifie ni réécriture ni dépublication.
- Collecter de véritables données et qualifications avant d’étendre les affirmations de tests ou les biographies.
- Mesurer les performances : GSC sans données CWV ; API PageSpeed en erreur de quota 429. Aucun score inventé.
- Exécuter le panel de 20 questions IA, puis comparer les citations dans le temps. Le fichier est prêt, aucun suivi récurrent n’a été activé.
- Approfondir la qualité du tracking GA4 et développer des ressources originales susceptibles de recevoir des liens. Aucun contact externe envoyé.

## Traçabilité et retour arrière
Version Cloudflare publiée : 38966fdc-3de0-4693-8357-e2f50350e5d0.
Version précédente : 65c0d635-b7d3-4de0-9c1d-ea50cf493908.
Les trois anciennes lignes éditoriales sont sauvegardées dans before-content.json ; rollback-content.sql restaure les champs modifiés. Un retour arrière de contenu doit vérifier les changements survenus depuis pour ne pas écraser de nouvelles éditions. Les deux réécritures ont été appliquées sous condition que le corps précédent corresponde exactement à la sauvegarde.

## Complément PageSpeed reçu
Capture Desktop fournie : performance 89, accessibilité 94, bonnes pratiques 100, SEO 100 ; LCP 1,0 s, CLS 0, TBT 230 ms. Voir 12-measurement-baseline.md. La mesure Mobile reste à obtenir.
