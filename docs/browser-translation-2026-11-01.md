# Langue du navigateur et traduction locale — 1 novembre 2026

Version finale du Worker blog : `16af7ecc-d7ad-4d27-8b46-2b63a97f9f49` (versions intermédiaires `6994a989-02f3-4607-b3f6-4641ec338d55` et `c5e7ba96-01bd-46a2-a227-6b06cdb9fc40`). Retour arrière avant cette fonctionnalité : `a66f4d68-6ad0-408d-b6b3-b4d45be9da9a`.

Le propriétaire a demandé la traduction de tout le site, y compris les articles sans traduction publiée, puis a explicitement refusé tout service facturable. L’intégration utilise donc exclusivement l’API Translator locale du navigateur. Aucun binding Workers AI, API payante, abonnement ou proxy de traduction ajouté.

## Fonctionnement

- Mode automatique par défaut, basé sur `navigator.languages` ; préférence manuelle mémorisée localement. Le pays ne décide pas de la langue du lecteur.
- Sélecteur en haut de page : automatique, original ou choix manuel. Le retour à l’original restaure les textes et les langues déclarées des éléments.
- Lorsqu’un article possède une variante publiée correspondant à la langue demandée, elle est utilisée en priorité. Les paramètres d’URL et l’ancre sont conservés. Les versions d’un même guide ne s’affichent plus comme autant de cartes différentes sur l’accueil ; la langue du navigateur est préférée, puis l’anglais.
- Les autres textes sont traduits sur l’appareil lorsque l’API et la paire de langues sont disponibles. Les noms de marque/jeux, auteurs et PLAY FREE sont protégés. Le DOM, les liens commerciaux, les identifiants d’offre et les attributs de suivi ne sont pas reconstruits.
- Les textes ajoutés dynamiquement sont pris en charge. Les sources multilingues conservent leur langue d’origine en mémoire pour éviter les retraductions d’un texte déjà traduit et les clignotements au changement de slide.
- Les robots ne déclenchent pas la traduction ; les sources, canonical et hreflang restent ceux des pages publiées. Aucun contenu éditorial D1 n’est réécrit.

## Limite essentielle de la solution gratuite

L’API n’existe pas dans tous les navigateurs/appareils. Le premier téléchargement d’une langue peut nécessiter une activation explicite ; le navigateur peut consommer cette activation pour une seule nouvelle paire à la fois. L’interface demande alors d’activer la langue suivante. Les langues déjà disponibles permettent ensuite le mode automatique. En cas d’indisponibilité ou d’échec, le site conserve l’original et affiche son état réel ; aucun relais payant n’est appelé.

Référence technique : https://developer.chrome.com/docs/ai/translator-api ; https://learn.microsoft.com/en-us/microsoft-edge/web-platform/translator-api.

## Vérification

- Traduction native réelle dans Chrome 156 : « PC gaming guide » devient « Guide de jeu sur PC » ; paragraphe et contenu dynamique traduits ; retour à l’original validé. Href et ID d’offre inchangés, PLAY FREE inchangé.
- Accueil réellement publié traduit en français, cartes et pied de page compris, sans débordement. Sources et texte traduits consignés dans `audits/nexrivium/browser-translation-2026-11-01/`.
- API absente : original conservé et message explicite, sans exception bloquant la page.
- Tests : priorité du navigateur, poids Accept-Language, polonais/chinois, valeurs invalides, repli ; une carte par famille traduite et bonne variante dans les cas FR/EN/JA.
- Suite du projet et build Node 22 réussis ; Astro check sans erreur ni avertissement (15 hints).
- Recette des largeurs existantes : aucun débordement ; vidéos, popup et bannière flottante préservées. Contrôle HTTP/SEO/contenu des 74 articles.

Paquet figé final : `scratch/browser-translation-release-20261101-reviewed`. Fichiers publics antérieurs conservés, seuls les modules générés nécessaires sont ajoutés. Secrets et brouillon admin exclus. Projet et Worker LP non modifiés.
