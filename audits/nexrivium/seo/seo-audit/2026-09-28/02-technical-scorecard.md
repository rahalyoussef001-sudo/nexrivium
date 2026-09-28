# Technique — 8/10 sur les contrôles observés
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
