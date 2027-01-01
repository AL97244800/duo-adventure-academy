# Lot 1 — Diagnostic de conjugaison D42, candidat Académie03 interne

Ce chantier intègre le pilote D37–38 dans une **nouvelle** édition exactement identifiée `conjugaison-defis-academie-03`, stockage play/dev disjoint. Les éditions antérieures, la stabilité et les sauvegardes sources ne sont pas modifiées. Pas de publication, ni données d'enfant, ni coût supplémentaire.

## Parcours

Après une mauvaise réponse d'entraînement sur les 196 formes prioritaires, le premier message reste générique et encourage une nouvelle tentative sans aide. La catégorie ne s'affiche qu'à la demande via « Comprendre mon erreur » (bouton d'indice existant). Cet indice ciblé explique le point observable sans donner la forme complète. Le corrigé volontaire montre le modèle vérifié. Les diagnostics ambigus restent « à revoir » et ne prétendent pas identifier une cause. Une réponse exacte acceptée par Jan15 conserve sa réussite. Les évaluations blanches ne consultent pas ce parcours d'indices et aucune correction n'est révélée pendant une évaluation.

Une vraie aide demandée est enregistrée avec les mécanismes D34 : 10 points/3 pièces au premier essai autonome, 6/2 après une première erreur sans aide, 4/1 au troisième, 3/1 si indice explicite, 2/1 pour correction. Pour le périmètre prioritaire D42 exclusivement, après trois erreurs, l'ancienne révélation forcée est désactivée : la correction reste volontaire. Une réussite après trois erreurs ou plus reste accompagnée (2/1 maximum) et ne prouve pas l'autonomie. Pas d'augmentation des plafonds. Le comportement historique est inchangé dans Académie01 et 02.

## Trace locale minimale et limites

L'état additif `diagnostic42State` (version 1) est sauvegardé dans la même opération de sauvegarde applicative que la réponse et les gains. Il ne contient que les 196 identifiants de carte autorisés, une catégorie attestée, un compteur borné à 99 jours observés et le dernier jour civil. Le même couple carte/catégorie est compté au plus une fois par jour ; retour arrière de l'horloge ne crée pas une observation. Un éventuel échec de sauvegarde restaure l'état RAM précédent. Aucun texte de réponse ou donnée libre, aucun ajout aux événements historiques Jan15. Les champs inconnus ou les valeurs hors bornes sont écartés. Le bilan Parent filtre sur le programme courant et présente jusqu'à huit observations, sans score de maîtrise ni qualification de « difficulté durable ». Historiques anciens restent lisibles ; l'état absent est vide. Avant une copie de profil Académie03 future, vérifier le schéma additif explicitement (pas de copie de cet état implémentée ici).

Le diagnostic ne couvre encore que les quatre verbes prioritaires. Une présentation valide au sens grammatical mais différente du format du catalogue n'est pas interprétée comme erreur durable. La classification n'est pas une analyse de copie libre ni une preuve scolaire. Le parent doit pouvoir discuter les observations avec l'enfant ; une validation didactique indépendante demeure nécessaire. Pas de données personnelles réelles dans l'aperçu.

## Tests

`tests/diagnostic-state42.test.cjs` : agrégat borné, idempotence jour, rétrogradation temporelle, filtrage, valeurs injectées et champs inconnus, comportement d'aide sans révélation par défaut D42 et rétrocompatibilité D34. `tests/conjugaison-diagnostic37.test.cjs` : exactitude du catalogue, cas morphologiques, variantes et ambiguïtés. `tests/directive42-diagnostic.spec.cjs` : réponse fausse puis correction sans indice, indice demandé, correction volontaire après trois erreurs, réussite autonome, comportement D39 inchangé et vérification d'isolation. Les vrais appareils, la compréhension humaine et la rétention différée ne sont pas validés par les simulations.

## Revue indépendante D42
Les deux pilotes sont compatibles. Le contrôle contextualisé ne déclenche pas le diagnostic d'entraînement et ne crée aucune récompense. Limite : la normalisation actuelle du journal diagnostique écarte les entrées incohérentes, sans signaler leur perte au parent ; à traiter avant tout usage comme registre durable de preuves. Le pont NAL commun reste dans une branche de laboratoire distincte.
