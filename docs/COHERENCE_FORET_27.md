# Directive 27 — audit des obstacles et de la cohérence des sept salles

29 décembre 2026 — audit sur le code 0.8p, commit de départ `44a7487`. Lot indépendant de la caméra, du bestiaire et de la future arène du Gardien. Budget supplémentaire : 0 €. Ressources graphiques originales dessinées par le moteur Canvas.

## Défaut signalé : pics dans les murs de la falaise

La donnée `[3480,420,64]` représente un piège de collision `[3480,402,64,18]`. Elle est intégralement contenue dans le mur plein et la plateforme de mêmes dimensions `[3370,185,400,275]`. Les pics étaient dessinés après les murs, donc visibles à travers la masse rocheuse. Le héros ne peut pas atteindre cet emplacement dans un trajet normal : la collision horizontale interdit l'entrée latérale dans le mur, et sa plateforme arrête le héros qui retombe sur son sommet à y=185.

Retrait **de la seule entrée redondante**, à la fois dans le rendu et dans sa collision. Ne pas simplement masquer un piège qui pourrait demeurer actif et devenir invisible. Les pièges véritablement atteignables restent à x=1120, 1640 et 4540 sur le sol y=420. Aucun mur, appui, point d'arrivée, verrou, collecte, identifiant, récompense ou révision de sauvegarde n'est modifié. Les règles du double saut et de retour par la falaise restent celles de la révision 7. Le filtre de génération du minerai élimine d'abord les positions dans le mur ; retirer le piège enfoui ne rend aucune de ces positions éligible.

Capture Chromium au même point de vue (1366×768, rendu logique 800×460, héros fictif x=3492, y=153 ; caméra x=3105, horloge contrôlée), avant/après : les 480 pixels de couleur de pics `#dfe6f2` dans le rectangle x=370..446, y=395..426 passent à zéro. La paroi redevient pleine et continue. Il ne s'agit pas d'une comparaison de performance.

Le minerai avait par ailleurs une silhouette proche des pièges : trois triangles gris pâle. Pour le fer de la forêt uniquement, dépôt rocheux compact, facettes vert-gris, petites veines chaudes ; dimensions au sol et position de récolte préservées, absence de pointes blanches alignées. Les autres royaumes ne sont pas modifiés. Ce dessin ne change ni l'attaque requise, ni la quantité, ni l'ID `0:ore:j`.

## Audit salle par salle

Revue des données effectives, non des seules définitions historiques des branches, et captures Chromium des sept salles. Les comptes de plateformes ci-dessous comptent les rectangles statiques qui intersectent la salle, y compris les intersections aux frontières ; le petit appui haut de la clairière est ajouté au chargement ; une plateforme mobile dans C est distincte.

| Salle | Appuis / cristaux | Résultat et action proposée |
|---|---:|---|
| A — Clairière | 3 + appui haut / 2 | Terrain de référence, stèle, coffre et Lys identifiables ; plateformes végétales cohérentes. Maintenir les lectures d'interaction et la progression. |
| R — Ruines | 7 / 10 | Deux véritables pièges de sol, visibles et correctement ancrés. Canopées/plateformes à enrichir sans déplacer le bord de saut. Rendre les dépôts de fer distincts des pièges. Portail des grottes et sortie de secours cohérents. |
| C — Falaise | 9 + mobile / 10 | Deux murs solides aux positions exactes `[2200,125,560,335]` et `[3370,185,400,275]`. Le seul piège enfoui est retiré. Le dessus de la falaise et la barrière directionnelle du donjon demeurent fonctionnels, ainsi que l'appui mobile. Priorité artistique : traiter les masses sombres/plates de la paroi comme une falaise, non comme un nouveau collider ; conserver une porte lisible et son retour permis. |
| H — Canopée | 7 / 8 | Balises, relique, retour et raccourci facultatif : pas de piège physique fixe. Appuis suspendus encore trop rectangulaires ; proposer branches/supports lisibles et créature de canopée originale. |
| G — Grottes | 11 / 10 | Descente verticale, ouverture latérale et arche d'urgence identifiables. Des appuis artificiels flottants et une verticale à mieux habiller avec roche/racines ; aucun piège fixe. Ne pas déplacer la sortie de secours ni supprimer un chemin remontant. |
| S — Sanctuaire | 7 / 8 | Caisse, plaque, contrepoids, cristal et porte du donjon lisibles et déjà liés aux mécanismes. Donner une logique architecturale aux étagères flottantes, garder les états visuellement distincts et les mêmes ancres de collision. |
| D — Donjon | 7 / 8 | Un vrai piège de sol, refuge et entrée identifiables. Le combat est encore situé dans la salle d'exploration historique : future arène dédiée (chantier séparé), reprendre sans perdre checkpoint/récompense unique. |

Ces captures sont une inspection à un point par salle, pas une preuve d'absence exhaustive de problèmes de décoration. Les futures modifications visuelles devront aussi être comparées au bord des ravins, aux zones d'atterrissage et à chaque état des mécanismes. Les captures n'ont pas servi à déclarer la forêt terminée.

## Preuves techniques

- Validateur de graphe `forest.adult.validate(level)` : succès avant et après. Les 56 identifiants/coordonnées des cristaux, plateformes, deux murs, branches et révision sont sérialisés dans le même ordre, SHA-256 identique `90cb86079fe6e564ab021b02f5ce05c8304217989ae8d5080e65e7a0d863fde0`. Aucun cristal à l'intérieur d'un mur.
- `node --test tests/forest.test.cjs` : 9/9, dont une nouvelle vérification exacte des trois pièges, de leur ancrage au sol, de l'absence de recouvrement mural et des deux murs toujours présents dans les plateformes.
- Les sept captures avant et la comparaison de la falaise ont été réalisées via l'entrée normale du jeu avec sauvegardes **fictives** positionnées (aucune donnée enfant), sans mode développeur. Aucune erreur JavaScript relevée durant les captures.
- Test navigateur ciblé : 1/1 réussi (37,4 s, Chromium local) dans `tests/forest-coherence.spec.cjs` : les positions de départ seules sont synthétiques, ennemis désactivés pour attribuer les dégâts aux pièges ; entrées réelles et rechargement. Identités des plateformes/ennemis/cristaux/minerais identiques après rechargements ; chacun des trois pièges fait passer les PV de 100 à 68 en Expert, sans récompense ; sommet de la falaise intact à 100 PV ; frappe du minerai : +1 Fer seulement, y compris après nouvelle frappe et rechargement. Aucune erreur JavaScript. Les tests de parcours `tests/route.spec.cjs` restent la preuve à utiliser sans injection en complément.

- Vérification Chromium complémentaire 2/2 (positions synthétiques, vraies commandes clavier) : avec Bottes et Cristal de foudre sans Plume, saut + ruée bloqué à x=2174, y=388, salle R ; avec Plume, second saut atteint x=2412,10, y=93, salle C, au sol ; aucune erreur JavaScript. Le parcours neuf intégral a aussi atteint x=2174, y=388 avec saut+ruée sans pouvoir, mais a dépassé son délai de 120 s avant le test d'achat en environnement parallèle chargé ; il n'est pas compté comme réussite intégrale. Le deuxième parcours neuf intégral, avec entraînement puis acquisition des Bottes et du Cristal de foudre sans Plume, réussit en 1,1 min (x=2174, y=388, 81 PV, salle R), aucune erreur JavaScript. Relancer le premier parcours complet en CI.

## Validation humaine restante

Vérifier sur appareil réel l'interprétation instantanée fer/piège, la lisibilité des hauteurs, des zones d'atterrissage et des obstacles aux extrémités de chaque salle. Aucun essai Safari, manette Nintendo physique ou enfant n'est fourni par cet audit. Les recommandations artistiques des autres salles et le boss de référence restent des chantiers à part ; aucune économie ni progression pédagogique n'est retouchée.
