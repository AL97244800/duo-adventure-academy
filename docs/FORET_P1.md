# Forêt des ruines — graphe P1 et évolutions
Revue indépendante du 24 décembre 2026, base 0.7u. Conserver moteur Canvas, niveaux 1–11 et économie historique; la première forêt est un seul royaume avec sept salles. La géométrie exacte à tester, pas de promesse de durée.

| Salle | Carte | Coordonnées initiales (x) | Fonction |
|---|---|---|---|
| A clairière | 0,0 | 0–680 | Stèle, coffre, orientation, marchand |
| R ruines centrales | 1,0 | 680–2200 | Carrefour, lecture des accès futurs |
| C falaise | 1,1 | 2200–3840 | Franchissement physique par Plume |
| H canopée | 2,1 | 5940–6740 | Hautes plateformes, gardien secret, raccourci |
| G grottes | 1,-1 | 7540–8340, profondeur 460 | Exploration basse, niche fissurée |
| S sanctuaire | 3,0 | 9140–9940 | Deux mécanismes, coopération avec Noki |
| D donjon | 4,0 | 3840–5140 | Épreuve finale, sortie |

P1-A1 : module de données du graphe, `id`, coordonnées, bounds/entrées, état des sorties et détection de liens. Conserver géométrie/révision 6 et les trois entrées actuelles au premier lot. Les tests statiques contrôlent destinations, réciprocité, arrivées sûres et identifiants uniques. A2 : `roomId` et `graphRev` additifs dans le snapshot; changer de salle par transitions explicites, caméra locale adaptée si salle <800 px, checkpoints dans la salle, retour marchand et carte sans réinitialiser monde. A3 : carte des salles révélées et obstacles; pas de téléportation vers une destination inconnue. Préserver simulation actuelle avant d'optimiser.

P1-B : reconfigurer les portes de G (accessible depuis R), H (après Plume) et S (depuis C/H) dans des positions vérifiées par la physique. A↔R libre, R↔G libre, R↔C via vraie falaise de 225–245 px sans contournement par simple saut ou dash de base; C↔H libre après accès haut, H↔R raccourci ouvert depuis H; H↔S pont restauré par levier, G↔S accès optionnel, S↔D porte mécanique enseignée. Ne pas imposer dash/plongeon pour le chemin principal; niche et défi secret optionnels. Les anciens drapeaux `branch:0:2:mechanism` et `regionRestored` restent distincts de la clé principale. Le boss réel et les puzzles combinés arrivent après validation du graphe (P2). 8–12 collectibles choisis, sans remplissage artificiel.

Migration : conserver `puzzle:forest`, `secret:forest`, `secret:skyforest`, `branch:0:*`, IDs des gemmes et minerais/coffres `0:<j>`, `0:ore:<j>`, `0:chest:<j>` et récompenses uniques. Ne pas réordonner L.p/G/loot en A. Avant toute réorganisation B, geler table legacy ID→objet; utiliser IDs stables pour nouveautés. `cleared:0` historique conserve l'accès au désert. Ancien snapshot sûr mappé par position, incompatible revient à entrée sûre sans perdre acquis. Aucune nouvelle exigence pédagogique rétroactive.

Preuves : graphe libre sans Plume atteint marchand, Noki et G; graphe avec Plume atteint D. Tests par commandes normales : découverte, échec accès haut avec et sans dash/boots, ≥8 réponses autonomes pour maîtriser et achat Plume (20 pièces), montée et retour, raccourcis bilatéraux, aller-retour G sans plongeon, mort/reprise/checkpoints, boutique, deux profils + transfert, anciennes sauvegardes. Contrôler source de pièces accessible si dépensées prématurément. Récompenses non duplicables. Durée envisagée 5–8 min découverte + 6–10 atelier + 10–15 exploration C/H + 8–12 S/D + 8–15 secrets facultatifs; hypothèse à chronométrer, pas une mesure.

## Premier graphe adulte implémenté en 0.7x (24 décembre)
Cette proposition initiale a donné lieu à une variante `AcademyForest.adult` explicitement intégrée au moteur. Révision géométrique 7 nécessaire pour corriger le contournement critique de la falaise; table de 56 IDs de gemmes historiquement gelée, 38 butins non réordonnés. Les sept salles utilisent encore les coordonnées et le moteur physique existants. G libre depuis R, H/S depuis C avec Plume, D après mécanisme principal, anciens accès terminés conservés. Donjon initial sans boss dédié, mécanismes simples, pas de finition P4. Vérifications par parcours normal et fixtures synthétiques segmentées; ne pas assimiler à 30–60 min de jeu humain ni à un parcours intégral validé sur appareil réel. Voir FORET_GRAPH_API.md et PROTOCOLE_ADULTE_01.md pour l'aperçu.

## Gardien du donjon — lot 0.7y
Le donjon initial est complété en development par un gardien maîtrisable avec la Plume et l'attaque de base : onde au sol annoncée, récupération vulnérable, clé de sanctuaire et victoire durable. Les anciens `cleared:0` restent exemptés; retour avant combat possible. Aucun changement de géométrie ni de crédit historique dans ce lot. Ce n'est pas encore un donjon complexe ni une preuve de plaisir/durée. Voir CHANGELOG pour preuves et limites.

## Balises des messagers — 0.8b (26 décembre)
Trois lanternes optionnelles sur les plateformes existantes de H, à activer au sol avec R ou le bouton contextuel, sans minuterie ni ordre imposé. Les fragments de récit (Aube, Vent, Ciel) évoquent les anciens messagers. Chaque balise est durable via `forest:beacon:{aube,vent,ciel}`; les trois allumées donnent une seule récompense de 10 pièces (`puzzle:forest:beacons`). Aucun verrou, changement de géométrie, prérequis nouveau ou réorganisation d'identifiants. Le journal et Noki indiquent progression et indices; le retour reste libre. Scénario navigateur depuis profil fictif neuf, Plume seule et commandes habituelles; aucune preuve de durée ou d'agrément humain.

## Le Carnet des racines — 0.8c (26 décembre)
Récit de la bibliothèque et des messagers par les conseils contextuels de Noki, toujours assortis d'indices concrets; après Écho et balises, messages de réussite et libre retour. Six découvertes dans le journal cochées d'après les identifiants historiques exacts, compteur balises, reliques et objectif principal séparés. Les anciens profils ayant fini gardent la fin principale mais ne reçoivent pas de secrets par déduction; aucun nouvel état ni gain. Les quatre salles restaurées montrent l'effet des gestes par des fonds statiques, voir CHARTE_FORET. Aucune nouvelle exigence d'accès, ni preuve de durée ou d'agrément humain.

## Prisme du souvenir — 0.8d (26 décembre soir)
En S, terminal optionnel x9600 au sol : quatre dalles orientables relient la source au livre, diagramme et directions écrites, deux indices gradués, vérification sans sanction ni minuterie, rayon doré après succès. +12 pièces uniques `puzzle:forest:prism`, aucune clé ou condition d'accès nouvelle; le chemin principal du sanctuaire reste inchangé. Le Carnet suit la réussite exacte. Test normal profil neuf (Plume, entrée S, résolution avant la clé, reset/reload et retour libre), test tactile simulé et revue indépendante. Pas de nouvel asset ni géométrie.
