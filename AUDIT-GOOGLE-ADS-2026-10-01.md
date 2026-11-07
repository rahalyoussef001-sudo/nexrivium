# Audit Nexrivium avant Google Ads — 1 octobre 2026

## Verdict

Ne pas lancer une campagne large. Le projet est un portail éditorial d'affiliation de jeux PC avec AFBooster, et non une activité de génération de devis. Préparer un test sur un jeu et un pays après validation de l'éligibilité et de la mesure des installations rémunérées.

## Périmètre

Inspection du code local des pages, du catalogue, des redirections, du consentement, des postbacks et du modèle GTM. L'audit du 17 septembre sert uniquement de contexte historique. Les données D1, les conditions commerciales actuelles, le conteneur GTM publié et le compte Google Ads n'ont pas été consultés. Aucun clic affilié, installation ni événement de revenu n'a été généré. Aucune modification du site.

## Constats et priorités

1. **P0 — Éligibilité à établir.** Les CTA proposent des téléchargements gratuits desktop via des redirections partenaires. Google réserve la publicité pour les logiciels desktop gratuits aux sites de distribution faisant autorité ayant obtenu l'approbation requise. L'autorisation PPC du réseau ne démontre pas cette approbation. Vérifier l'annonce, le jeu et la destination exacte. Sources : https://support.google.com/adspolicy/answer/13528034 et https://support.google.com/adspolicy/answer/16427718 . Une page éditoriale ne garantit pas l'éligibilité.

2. **P0 — Mesure Google Ads incomplète dans les fichiers fournis.** `public/gtm-container-nexrivium.json` déclenche la conversion Google Ads sur `go2offer`, un clic sortant. Le label est encore `REPLACE_WITH_YOUR_CONVERSION_LABEL`. `src/pages/api/postback/afbooster.ts` enregistre les conversions en base, mais n'exporte pas ces événements vers Google Ads. Aucune intégration d'import Google Ads trouvée dans `src`. Une configuration externe reste possible, non vérifiée. Définir la conversion rémunérée comme objectif principal et le clic comme indicateur secondaire, puis vérifier la chaîne complète.

3. **P1 — Offres pas suffisamment qualifiées pour une campagne Search.** `isOfferUsable` dans `src/lib/offer-geo.ts` exclut certains statuts et les conflits, mais accepte un statut inconnu ou absent ; `isOfferAvailable` vérifie le pays sans vérifier une permission PPC/SEM positive. Le catalogue lu en D1 n'a pas de contrôle d'ancienneté dans ce module. Constituer une liste explicitement autorisée pour la campagne avec statut actif, pays, plateforme, canal Search, restrictions de marque, événement payable et rémunération confirmés. Ne pas interdire globalement les autres canaux du site.

4. **P1 — Mauvaise destination possible depuis le carrousel.** `src/pages/index.astro` remplace tout lien AFBooster non reconnu dans les slides personnalisées par `/go/nte`. Une carte d'un autre jeu peut donc envoyer vers NTE. Supprimer cette substitution générique et associer chaque carte à son offre réelle.

5. **P1 — Attribution fragile si l'enregistrement du clic échoue.** `/go/` enregistre le clic en arrière-plan et poursuit la redirection même si l'écriture échoue ; le postback rejette un clic absent avec 404. Une installation peut alors ne pas être rapprochée. Vérifier la persistance, les reprises et la surveillance des erreurs avant le test payant.

6. **P2 — Statut agrégé incorrect avec plusieurs transactions.** Le postback met `click_logs.converted` à la valeur du dernier événement reçu. Si un clic possède plusieurs transactions et que l'une est rejetée, le drapeau peut être remis à zéro malgré une autre transaction approuvée. Calculer le statut à partir de l'ensemble des transactions approuvées du clic. Impact conditionnel au modèle de conversion AFBooster.

7. **P2 — Parcours publicitaire à simplifier.** Une popup sponsorisée peut s'ouvrir après sept secondes quand une campagne correspond (`SponsoredPopup.astro`). La page d'accueil mélange jeux, actualités et matériel. Pour le test : page dédiée au jeu, informations utiles et originales, compatibilité PC, éditeur et rôle du partenaire clairement expliqués, un CTA pertinent et pas de popup concurrente. La mention `Official download` du CTA doit être justifiée par la destination réellement utilisée.

## Points positifs confirmés dans le code

- Canonicals, métadonnées et pages de transparence présents.
- Identifiant unique de clic et transmission dans `sub1`.
- Stockage des identifiants gclid/gbraid/wbraid prévu.
- Authentification du postback, validation du montant/statut et déduplication par transaction.
- Contrôle de pays sur les offres AFBooster avant redirection.
- Consent Mode initialisé et CAPI Meta conditionné au consentement publicitaire.
- Le statut fournisseur et les conflits de trafic sont désormais conservés à l'import : ne pas reprendre l'ancien constat de statut systématiquement actif. Les totaux affichés restent cependant calculés comme si toutes les offres reçues étaient actives.

## Plan de lancement

1. Valider une offre actuelle, son autorisation Search et l'éligibilité Google de la destination.
2. Corriger les destinations et préparer une page dédiée dans la langue du pays.
3. Vérifier consentement, identifiant publicitaire, clic enregistré, postback approuvé et remontée Google Ads, sans polluer les revenus réels avec des simulations.
4. Fixer le CPC plafond : revenu net par installation approuvée × taux clic annonce → installation approuvée. Tenir compte des annulations et des écarts de devise.
5. Lancer un test Search limité sur un jeu/un pays et la plateforme compatible. Séparer la marque si elle est autorisée. Définir une limite de perte et attendre la fenêtre de validation des conversions avant de conclure.

Le choix du jeu et le budget ne peuvent pas être justifiés avec les seuls anciens montants du catalogue. Les confirmer avant tout engagement de dépenses.
