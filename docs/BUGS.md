# Registre des anomalies
Aucune nouvelle anomalie reproduite lors de la création de ce registre. Risques ouverts : reprise détaillée, isolation profils, QR mobile, validation import partielle, compatibilité tactile. Voir TEST_PLAN.
Modèle : ID ; version ; appareil/navigateur ; étapes ; attendu ; observé ; gravité (bloquant/majeur/mineur) ; statut ; commit correctif ; résultat du retest. Ne jamais joindre de sauvegarde enfant ou de données personnelles au dépôt public.
## CI-001 — installation Chromium impossible
20/12/2026, run 50642566065, job 156265817071. Ubuntu latest = 26.04, Playwright 1.56.1 non compatible. Tests statiques 2/2 réussis ; navigateur non exécuté. Correction 9805317528345412f0249bfa7c2f71a7c05b4c8e : ubuntu-24.04 explicite. Retest en attente.
