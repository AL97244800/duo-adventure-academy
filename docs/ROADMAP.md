# Feuille de route
0.4.9 Free Studio Foundation : branches, tests, documentation, extraction progressive sans changement de gameplay.
0.4.x : corriger et valider sauvegardes avant publication.
0.5 : français adaptatif, carnet erreurs, dictées inédites.
0.6 : pouvoirs, runes, puzzles, économie.
0.7 : vertical slice Forêt des ruines (30–60 min cible), carte, retour avec pouvoirs, donjon, boss, Noki.
0.8 : production des autres royaumes via données et outils réutilisables.
0.9 : alpha, histoire et quêtes ; 0.95 : bêta ; 1.0 : stable ; 1.x : extensions.
Chaque tranche : critères, code, tests, correction, validation, historique. Pas de production massive avant vertical slice validée.
V0.4.9 : CI run 50643898004 réussie, prototypes mode dev/atelier validés par tests Chromium. Modularisation profonde et essais appareils restent ouverts. V0.5a–b implémentées sur development : atelier français, révisions et liens équipements. Validation CI et extension pédagogique avant V0.6. Aucun déploiement public.

Jalon candidat 0.6 : test humain ciblé des quatre piliers après CI. Stèle logique et coffre verrouillé par équipement, non pas encore passage physique. Ne pas présenter comme vertical slice complète. Suite : portes physiques, carte, donjon, boss mécanique, diversité pédagogique et ergonomie selon retours.

## Refonte V0.7 — priorité actualisée
Voir [METROIDVANIA.md](METROIDVANIA.md) : architecture de salles interconnectées, verticalité, exploration évolutive, carte progressive et forêt prototype avant extension aux autres royaumes. Les objectifs de densité ne sont pas encore implémentés. La version V0.6.23 reste le jalon de test actuel.

## Duo Parent–Aventurier et Noki Adaptive Learning (orientation stratégique)
Après le premier aperçu adulte de la forêt, mener les jalons NAL : taxonomie/évaluation locale, historique et maîtrise par compétence, révisions et exercices personnalisés, dictées/tableau Parent et quêtes. Préparer en parallèle le contrat d'import hybride versionné : le Parent choisit et minimise les productions/observations qu'il soumet volontairement à ChatGPT, examine les hypothèses, exporte seulement les résultats pédagogiques structurés, valide/corrige/supprime dans l'espace Parent; le moteur local propose des missions dans l'espace Aventurier. Aucune API payante, aucune collecte automatique, aucune pièce scolaire brute dans GitHub ou le jeu, aucune progression automatiquement modifiée par un diagnostic IA. Étude IA locale et OCR ultérieure après preuves techniques, budget 0 €. Ne pas retarder la première forêt. Voir DUO_PARENT_AVENTURIER.md, NOKI_ADAPTIVE_LEARNING.md.

## Jalon qualité révisé — 27 décembre
Après essai adulte : prioriser expérience et apprentissage dans la forêt, via [QA_UTILISATEUR.md](QA_UTILISATEUR.md). Tranches courtes, estimations conditionnelles fin décembre/début janvier pour première UX et étalon, puis animation et parcours Plume amélioré ; nouvelle validation adulte avant toute candidate enfant. Aucun développement massif des autres royaumes avant qualité de la forêt validée.
