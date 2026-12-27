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

## SAVE-003 — monde malformé et plateformes réordonnées
Correction 0.7v : validation imbriquée, fallback durable, remappage des références, migration documentée des snapshots historiques. Test local du retour sur contrepoids avec ordre permuté, anciens héros et profil fictif corrompu. CI en attente.

## SAVE-004 — profil principal et secours illisibles
Reproduit dans Chromium avec deux copies fictives; les autosaves remplaçaient les deux données par une partie neuve. Correction 0.7v : sauvegarde suspendue pour ce profil, export de récupération brut et ouverture d'un autre profil. Test local sur plusieurs cycles d'autosave, export et nouvelle aventure. CI en attente.

## SAVE-005 / QR-001 — suivi P0
Audit parallèle du 24 décembre : conflits d'index entre onglets et collisions d'identifiants simulées, annulation pendant décodage QR reproduites. Correction suivante à isoler et tester. Décompression bornée et indépendance de l'export vis-à-vis du quota à vérifier. Les détails d'implémentation et essais fictifs seront consignés après correction.

CI SAVE-003/SAVE-004 : [run 51550534772](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51550534772) vert, 34 tests. Aucun test avec sauvegarde réelle.

SAVE-005 / QR-001 : correction 0.7w implémentée, revue indépendante et tests locaux concluants sur collisions, conflit d'onglets observable, quota et annulation pendant décodage. Contrôle optimiste (pas de garantie atomique entre onglets), caméra réelle/Safari toujours ouverts. CI finale à confirmer.

CI SAVE-005 / QR-001 : [run 51551846635](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51551846635), 60 tests réussis. Limite de concurrence optimiste et appareils physiques inchangée.

## FOREST-001 / SAVE-006 — verrou physique et IDs gemmes
Reproduit sans dev : passage avant Plume par saut+dash, y125 seul également franchi avec Bottes/Cristal depuis l'appui haut. Correction 0.7x : plateau y125 + appui y310, sans réordre. Les tests de parcours normal valident le blocage des deux trajectoires et le double saut après apprentissage et achat, aller/retour. Changement de génération décale 54 gemmes : table des 56 IDs historiques gelée et trois positions adaptées, tests d'objets déjà crédités et nouvel ID. CI à confirmer.

FOREST-001 / SAVE-006 : CI 0.7x verte 41 Node + 42 Chromium, parcours intégral en profil neuf sans injection réussi deux fois (sortie niveau1), échange ancien↔nouveau synthétique vérifié. Révision géométrique 7 reprend à un point sûr si position incompatible; aucune perte d'acquis vérifiée dans les scénarios. Ne pas généraliser à toutes sauvegardes ni matériel réel. Les deux tests temporels initialement échoués sont désormais déterministes et CI verts.

## UI-002 — journal/atelier ouvert derrière l'accueil
Reproduit indépendamment en 0.7x : depuis l'accueil, focus Jouer, J ouvre le journal devant l'accueil. Puis Commencer l'entraînement ouvre l'atelier derrière l'accueil, bouton reprise inaccessible. Correction 0.7y `bf5919e37a87fab9ef01ab9d424ed723b472c4b7` : garder les raccourcis et les ouvertures de panneaux inactifs à l'accueil; test Chromium normal sans autoplay, puis J/M actifs après Jouer. Retest local vert; rendu iOS réel à vérifier. L'aperçu adulte 01 existant garde volontairement son code durant le test : lancer Jouer avant les raccourcis.

## UI-003 — HUD tactile trop serré / zone de jeu portrait minuscule
Audit Chromium 5 dimensions (320×568, 390×844, 667×375, 844×390, 1024×768). Commandes essentielles tactiles accessibles au départ, mais HUD 19–35 px (cible ≥44 px), canvas effectif 390×224 en portrait 390×844 et héros ~13×16 px. Bouton reprise départ ambigu, jouxtant profils; correction 0.7y : confirmation et libellé, preuves Chrome; texte de carte et aide paysage améliorés. Reste à remanier HUD/menu compact, échelle logique de rendu portrait et contrastes, puis vérifier absence de masquage/superposition et vrai Safari iPad/iPhone. Pas de garantie confort actuel.
CI UI-002 et partie corrigée UI-003 : [run 51601620246](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51601620246), 103 tests verts. UI-003 reste ouverte pour confort tactile et portrait.

UI-003, lot 0.7z : HUD compact, 12 cibles principales de ≥44×44 px, test de centre/viewport et interactions tactiles CDP sur cinq tailles Chromium; réglages secondaires dans menu. Mode portrait conserve le ratio logique 800×460 (héros petit), vrai Safari et confort humain encore ouverts. Ne pas déclarer la résolution complète d'UI-003.

## PED-001 — rappel précoce et calendrier
Révisions immédiates pouvaient repousser les échéances et faire monter stage; repli sans carte éligible proposait des verbes futurs. 0.7z : conservation échéance/rappel anticipé, priorité aux rappels dus, date civile locale et absence explicite d'exercices de conjugaison avant calendrier. Secteurs dictée/remédiation existants maintenus; NAL non raccordé. Tests Node, navigateur et agents de relecture; poids historique après erreur conservé, pouvoirs jamais révoqués.

UI-003, lot 0.8a : loupe secondaire (non masquante) en portrait disponible si bande vide suffisante; aucune refonte caméra. Vue principale reste petite, Safari réel/cadre de jeu à vérifier. Zone Noki sortie du canvas (haut droit en paysage, overlay modeste mais non nul). Réduction optionnelle de certains effets visuels; pas de conformité globale démontrée.

## UI-004 — santé et recharge HUD inexactes, gardiens confondus
Le HUD affichait un maximum fixe de 100 PV alors que 115 PV sont accessibles, et le taux de recharge ne tenait pas compte énergie/rune; inventaire comptait le gardien principal comme secret. Corrigé 0.8a (barres bornées, max réel, formule partagée, comptes distincts; capacité de runes historique non diminuée). Scénario Chromium fictif 115/115, un secret, principal vaincu, recharge améliorée 0,70s et taux observable. CI intégrée à confirmer.
CI UI-004 et mesures UI-003 du 0.8a : [141 tests verts](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51797481190). UI-003 reste ouverte pour confort humain et appareils physiques.

## Retour d'essai adulte du 27 décembre
Les régressions/risques d'expérience constatés (ruptures de caméra, texte tronqué et masqué, mauvais centrage PC, stèle opaque, objets non identifiés, accès carte, excès de boutons et redondance de l'atelier dans un défi) sont suivis dans [QA_UTILISATEUR.md](QA_UTILISATEUR.md). Ne pas les marquer corrigés sur la seule base de tests anciens ; reproduire précisément et joindre captures/tests spécifiques. Toute perte de sauvegarde ou blocage de progression reste veto.

### UI-004 (QA-001/006/030) — zoom involontaire PC
Signalé par Anthony en essai réel de 04 le 27 décembre 16h57. Reproduction indépendante sur bundle 04, déplacement clavier normal : Examiner apparaît/disparaît, barre passe de 62 à 83 px (1366×768, 1440×900) ou de 83 à 102 px (1024×768), canvas réduit de 21/19 px, perception zoom/dézoom 3,8–4,9 %. Priorité haute. Cause : hauteur flexible du cadre de jeu dépend de la barre contextuelle, plutôt qu'une différence physique/caméra. Correction à valider : réserver taille stable pour affichage, sans troncature des messages ni régression tactile, plein écran et boutique.
Statut : corrigé techniquement en 0.8h, CI 197/197 et bundle 05 vérifié. Réserve : fenêtre PC réduite à 390px avec avertissement long + Examiner peut déborder; 480px et plus vérifiés, tactile non concerné. Attendre validation Anthony sur 05.
