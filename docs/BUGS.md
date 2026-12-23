# Registre des anomalies
Aucune nouvelle anomalie reproduite lors de la création de ce registre. Risques ouverts : reprise détaillée, isolation profils, QR mobile, validation import partielle, compatibilité tactile. Voir TEST_PLAN.
Modèle : ID ; version ; appareil/navigateur ; étapes ; attendu ; observé ; gravité (bloquant/majeur/mineur) ; statut ; commit correctif ; résultat du retest. Ne jamais joindre de sauvegarde enfant ou de données personnelles au dépôt public.
## CI-001 — installation Chromium impossible
20/12/2026, run 50642566065, job 156265817071. Ubuntu latest = 26.04, Playwright 1.56.1 non compatible. Tests statiques 2/2 réussis ; navigateur non exécuté. Correction 9805317528345412f0249bfa7c2f71a7c05b4c8e : ubuntu-24.04 explicite. Retest en attente.

CI-001 : retest 50643142551, installation Chromium réussie ; incident environnement résolu.
## GAME-001 — profils et export bloqués
Run 50643142551 : deux tests navigateur échoués. Menu ajouté à document.body mais sélecteur $ limité à root ; initialisation interrompue. Correction 1e6106ee1e81e0f4447b3a228b987711d83803a2 : menu dans root, saisie clavier isolée. Tests renforcés a67e45b01bf2aad45a8598da20f4a2843cbdcf77. Retest requis.

GAME-001 : retests 50643412408 et 50643432785 réussis. Résolu dans development, non publié sur main.

## SAVE-001 — sauvegarde principale invalide et secours
Une sauvegarde JSON syntaxiquement valide, mais avec historique invalide, pouvait masquer puis écraser une copie de secours valide. Correction 0.7t : validation des champs de progression et rotation du secours conditionnelle. 9 tests statiques et 15 Chromium réussis localement; CI à confirmer. Test quota simulé, pas appareil physique.

## SAVE-002 — récompenses de boss numériques
Les boss historiques enregistrent un identifiant numérique; les filtres de récompenses appelaient des méthodes de chaîne et l’import le refusait. Correction 0.7t : conserver les valeurs numériques historiques et sécuriser les filtres. Reprise, inventaire et copie d’import vérifiés localement avec données fictives. Combat réel à vérifier séparément.

CI SAVE-001/SAVE-002 : [run 51442549248](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51442549248) 9/9 statiques et 15/15 Chromium; correctifs vérifiés pour les scénarios ci-dessus, pas migration exhaustive.
