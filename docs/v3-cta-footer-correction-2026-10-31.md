# Correction des CTA et du footer — 31 octobre 2026

Publié sur le Worker principal nexrivium : `a423106c-c9fb-45e7-810f-55d2861b4a2e`. Version précédente : `701b7905-fa1a-4eaa-bf6e-9ba231e2ee3d`.

## Changements

- PLAY FREE reste présent pour chaque carte et chaque slide du hero. L'offre AFBooster est utilisée uniquement lorsqu'elle est disponible pour le pays ; sinon le lien mène à la page officielle du jeu, sans data-offer-id ni data-tracking-slug. Les bannières partagent ce même repli.
- Correction de la sélection Endfield : les anciennes offres20331/20116 ne sont plus sélectionnées par défaut lorsqu'elles seraient réécrites vers une offre20333 indisponible. Un test a reproduit l'échec avant correction puis a réussi après correction.
- Retrait du texte visible « Changement toutes les3 secondes ». Rotation3000ms conservée avec commande Pause accessible.
- Footer : ancien logo bleu remplacé par le même symbole orange que le header, texte gris chaud et survol orange. Ancres des liens du catalogue et du matériel corrigées.

## Vérification

Node22.22.2 : build et suite du projet réussis. Astro check0 erreur/0 avertissement,20 hints. Test de23 jeux dans5 pays : destination présente pour chaque bouton ; aucune identité d'offre sur les liens officiels. HTML rendu après middleware vérifié pour XX, FR et US :23 cartes et3 boutons du hero conservés.

Recette navigateur locale et publique :23 jeux parcourus, tous les boutons visibles ; Once Human a bien un bouton même sans offre partenaire. Trois boutons du hero. Texte des3 secondes absent. Footer orange rgb(255,146,48), texte rgb(201,197,191), ancien logo absent. Aucun débordement à1440px et390px. Aucun clic partenaire ni conversion commerciale de test envoyé.

Paquet figé sous `scratch/v3-cta-correction-20261031/bundle-final`. Fichiers statiques conservés depuis le dernier paquet validé ; seuls les scripts compilés éventuels sont actualisés. Brouillon admin-v3 et secrets exclus, aucune intervention sur le Worker LP, D1, Ads ou GTM.

Les destinations ont été contrôlées sur les sites éditeurs ou stores officiels. Sources spécifiques retrouvées : https://www.foundation.game/en ; https://nikke-en.com/download.html ; https://newslg-kr.biligames.com/ ; https://www.37games.com/official_website/index.html?name=mudeofficial&store=1 ; https://gevents.37games.com/official_slmsea/index.html ; https://entropy-pc.funplus.com/ . Pour Ragnarok World Journey, le lien PC du compte officiel https://www.facebook.com/ROWorld.Gravity/ renvoie via https://pse.is/rowpc vers https://auto-page.gnjoy.hk/roworldxxnews/?cid=8 ; ce lien exact est utilisé plutôt qu'un autre jeu de la franchise.
