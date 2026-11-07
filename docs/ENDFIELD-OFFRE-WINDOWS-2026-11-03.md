# Endfield : offre Windows directe uniquement

Demande : retirer l’offre Steam 20333 et conserver l’offre Windows directe 20331.

Publié sur le blog : version Worker `184d4812-723e-4d60-af08-3b986cc5110a`.
Package isolé issu de la version approuvée `16af7ecc-d7ad-4d27-8b46-2b63a97f9f49`, avec trois modules serveur modifiés. Aucun asset modifié. LP exclue.

- Sélection Endfield limitée à 20331, même après une synchronisation du catalogue.
- Anciens liens 20116 et 20333 migrés vers 20331, sous réserve du pays et de Windows.
- Aucun repli sur Steam si l’offre directe est indisponible.
- Articles D1 63–67 : offer_id remplacé par 20331.
- Libellés promotionnels Windows / GRYPHLINK, bouton PLAY FREE ; styles conservés.
- Les informations éditoriales expliquant aussi l’installation Steam restent dans les guides ; elles ne constituent plus une offre Steam.

Validation : tests de routage avec destinations simulées, sélection source et module publié, cinq pages HTTP 200 sans CTA 20333, cinq associations D1 vérifiées. La région de la vérification HTTP ne présentait aucun CTA partenaire : le parcours affilié réel n’a pas été déclenché.

Sauvegardes et preuves : `scratch/endfield-direct-20261103/` (articles-before.json, catalog-before.json, offers-live.json, verification.json).
