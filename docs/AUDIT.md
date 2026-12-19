# Audit technique initial — Duo Adventure Academy

## Sources figées (empreintes des fichiers)
- Duo Adventure 2.1 : https://github.com/AL97244800/duo-adventure/blob/main/index.html — blob `1eccece84bfddc7187b32bb5c8415ef8b40e0033`.
- Luméa, code avec améliorations V10 : https://github.com/AL97244800/lumea/blob/main/index.html — blob `3804afa367b349eb8f5b9575b7892eb9e8239170`.

## Constats
- Deux fichiers HTML monolithiques, chacun avec un script intégré.
- Duo Adventure : Canvas, boucle à 60 Hz, deux joueurs instanciés systématiquement, économie commune, boutiques Merlin et marchand des arcanes, boss, plateformes, commandes clavier et pointer events. Pas de localStorage identifié dans index.html.
- Luméa : calendrier scolaire, listes, génération de cartes de conjugaison, synthèse vocale, suivi local séparé (lumea06 et lumea-school07), dictées avec tolérance des espaces typographiques. Les missions montrent systématiquement la réponse avant la saisie ; la dictée sélectionne une phrase selon le monde. Plusieurs redéfinitions successives des fonctions d'interface et de jeu.

## Architecture cible
- engine/ : adaptation du moteur Duo Adventure, mode libre préservé.
- modules/lumea/ : données scolaires, exercices, correction, planification, stockage et interface Noki indépendants du moteur graphique.
- app/ : sélection du mode, orchestration, pause/reprise et récompenses.
- tests/ : tests de non-régression et validation des données.

## Priorités
1. Préserver les dépôts sources ; ne travailler que dans Academy.
2. Adapter réellement le moteur au solo : création des joueurs, économie, équilibrage, caméra, conditions de victoire, arène finale et interface. Ne pas simplement masquer J2.
3. Définir une interface pause/reprise et récompenses, libérer les touches pendant les exercices.
4. Extraire les données pédagogiques et vérifier les conjugaisons et listes ; distinguer rappel autonome, apprentissage et réponse aidée. Varier les dictées ; ne pas bloquer sur les espaces typographiques.
5. Sauvegardes Academy distinctes et versionnées ; ne pas écraser les sauvegardes des jeux existants.
6. Tester clavier, multitouch, boutique, boss, reprise, audio, progression sur iPhone/iPad/Android/ordinateur avant publication et avant test par l'enfant.

## Limites
Audit statique ciblé des index.html, sans exécution navigateur ni validation exhaustive des données. Aucun jeu intégré ni déploiement à ce stade. Les dossiers ci-dessus sont une cible, pas des composants déjà livrés.
