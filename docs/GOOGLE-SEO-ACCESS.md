# Google SEO — accès Nexrivium

Vérification directe du 17 novembre 2026 :

- GA4 propriété `553024370`, nom Nexrivium, flux `https://nexrivium.com/` : Admin API et Data API HTTP 200.
- GSC propriété URL `https://nexrivium.com/` : rôle `siteFullUser`, sites et Search Analytics HTTP 200 avec le compte de service du projet.
- Le token OAuth Google Ads est limité au scope Ads ; il ne doit pas être employé pour GSC.

La configuration claude-seo globale préexistante utilisait un autre compte de service et une autre propriété. Elle n'a pas été remplacée. Nexrivium utilise un profil séparé dans `C:/Users/HP/.config/claude-seo-nexrivium/google-api.json`, hors du dépôt, qui référence le compte de service existant du projet sans dupliquer sa clé privée.

Utiliser le lanceur du projet, jamais le profil global pour les données Google de ce site :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/seo-nexrivium.ps1 run google_auth.py --check --json
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/seo-nexrivium.ps1 run gsc_query.py --domain nexrivium.com --json
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/seo-nexrivium.ps1 run ga4_report.py --domain nexrivium.com --json
```

Une réponse `siteUnverifiedUser` obtenue avec une autre identité n'établit pas l'absence d'accès du projet. Les preuves sans secrets sont dans `audits/nexrivium/google-access-2026-11-17/`. Aucun droit de compte, objectif Ads, GTM ou pixel n'a été modifié.
