# Noki Studio — production accélérée, 24 décembre 2026

## Organisation
Objectif unique de la tranche actuelle : forêt jouable, plaisante et éducative de 30–60 min, avant multiplication des royaumes. P0 (sauvegardes, sécurité, parcours) est un veto de publication. Budget supplémentaire nul : jamais d'achat de crédit, API facturée, service payant ou runner payant. Travailler dans Academy uniquement.

- Direction et intégration : définir chaque petite tranche avec critères de sortie, contrôler le diff et les conflits, exécuter les tests, lire la CI réelle, consigner le résultat.
- Moteur / gameplay : physique, caméra, états, combats et transitions; conserver les composants existants lorsqu'ils conviennent.
- Level design / énigmes : parcours, graphe et géométrie, raccourcis, solvabilité et indices gradués. Voir FORET_P1.md (spécification proposée, non livrée).
- Pédagogie : corpus exact, exercices contextualisés, révision indépendante et espacée, économie sans blocage. Aucun contenu scolaire personnel dans GitHub.
- Art / audio / ergonomie : définir une charte originale cohérente, contraste, mouvement, commandes et lisibilité mobile. Pour chaque asset extérieur, documenter source, auteur, licence/version, conditions d'attribution/modification et preuve de compatibilité. Refuser ressource sans licence vérifiable. Aucun achat ni ressource musicale protégée non autorisée.
- QA indépendante : revue des changements et tests reproductibles; chercher régressions et états de blocage. Ne jamais confondre simulation, preuve navigateur, CI et validation adulte.

## Travail parallèle
Lorsque capacités et quotas permettent, en parallèle uniquement les lots indépendants; les agents de relecture et conception peuvent travailler en lecture seule. Pour les modifications, partir du HEAD identifié, utiliser branches/espaces distincts et ne jamais modifier simultanément le même module sans coordination. Un seul intégrateur assemble les changements, après revue indépendante et tests de l'ensemble, sans force-push ni fusion main. Le propriétaire n'a pas à valider chaque modification réversible; décisions majeures, matériel et autorisations restent à solliciter.

Employer les capacités les plus économiques adaptées, réserver les raisonnements avancés aux problèmes complexes, éviter doublons et sur-ingénierie. Ne pas augmenter le niveau de service ni contourner les quotas; reprendre au renouvellement. Ce document ne promet pas l'exécution simultanée permanente.

## Accélérateurs et mesure
Données structurées et validations pures avant éditeurs complexes : graphe de salles, règles d'ennemis/boss, puzzles et dialogues, exercices; réutiliser l'éditeur existant et enrichir seulement lorsqu'un lot répétitif le justifie. Scénarios navigateurs par commandes réelles, fixtures synthétiques pour états rares, vérification géométrique statique, traces/captures à l'échec, mesure de durée de test et performance sur appareils. L'artefact ZIP CI est expérimental; aucun nouveau site public sans validation technique. Le gain de productivité se mesure par tests de non-régression utiles, lots livrés et temps de cycle comparables, pas par lignes de code ou nombre d'agents. Aucun score de plaisir inventé.

## Première organisation appliquée
24 décembre : intégration directe du lot P0 snapshots, trois travaux parallèles en lecture seule (QA snapshots, audit profils et QR, level design forêt). La QA a identifié des régressions réelles de migration et de réordonnancement des plateformes; le correctif est testé avant intégration. L'audit QR et profils a reproduit avec des données fictives des collisions, concurrence d'onglets et import tardif après annulation. Prochains lots à corriger avant publication. Le level design a produit une base structurée de sept salles, sans modifier la géométrie avant validation P0. Aucun gain chiffré de temps ni de qualité humaine n'est encore établi.

Deux modules autonomes ont ensuite été développés en parallèle dans deux espaces distincts, puis intégrés dans development : `modules/saves/profiles.js` (contrôles de collision et concurrence observable) et `modules/saves/qr.js` (format historique, assemblage et décompression bornée). Tests Node dédiés, revue d'intégration, tests de parcours via interface. Licence des bibliothèques QR existantes vérifiée sur les paquets exacts, voir LICENCES.md. Les tests de concurrence ne prétendent pas transformer localStorage en base transactionnelle.
La charte originale de la forêt est proposée dans CHARTE_FORET.md (« Les Carnets des Racines »). Elle sera appliquée et évaluée en P1/P4; aucune image ni audio externe ajouté.

Objectif accéléré actualisé le 24 décembre : viser un premier aperçu adulte jouable de sept salles du 27 au 30 décembre, voire avant, après validation critique P0, sans attendre la finition graphique et sonore. Informer le propriétaire dès que le lien isolé est vérifié puis continuer les améliorations. Noki Adaptive Learning fait partie de la stratégie pédagogique; voir NOKI_ADAPTIVE_LEARNING.md. Étude et spécification en parallèle sans bloquer la première forêt; aucune nouvelle dépendance avant preuve de valeur.
