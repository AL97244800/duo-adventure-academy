# Second courant du désert — essai du 30 décembre (suite)
Base `38840d55e644b177a2818e624baad4a6b8bd7e17` (0.8r). Le jeu n'est pas modifié : la même suite de non-régression ajoute une variante clavier, issue du même départ fictif rive gauche x2040, y388, avec forêt terminée et historique futur simple préparé. La preuve porte sur la géométrie réellement parcourue, pas sur l'acquisition autonome des connaissances.

Le parcours achète le Cristal par l'interface et franchit le premier courant x2320 comme les deux scénarios précédents. À partir de l'atterrissage réel de rive droite, déplacements, sauts et double saut conduisent au plateau x3550. Le Cristal seul ne permet pas de franchir le second courant x3620 à pied : le héros s'arrête à x3606 (centre x3619). Il doit s'élancer en l'air et activer la ruée. Exemples observés en Chromium pendant la mise au point :

| Geste | x/y observés |
|---|---|
| Marche bloquée, Cristal possédé | x3606, y318 |
| Saut et ruée vers l'est | x4009, y190 |
| Atterrissage à l'est | x4029, y278 |
| Retour après recharge, saut puis ruée vers l'ouest | x3482, y147 |
| Atterrissage à l'ouest | x3462, y238 |
| Nouveau franchissement vers l'est | x4000, y187 |
| Atterrissage | x4020, y278 |

Le second courant ne constitue pas un nouveau mécanisme de récompense : le marqueur `trial:dash` appartient au premier passage x2320 et reste unique ; la monnaie provient des vrais objets collectés. Le code confirme que le test d'accès requiert la ruée renforcée **en vol** et sa direction compatible, dans les deux sens. Aucun nouveau pouvoir, prix, verrou ni géométrie.

Aucun échantillon de l'enfant, donnée réelle ou dépense. Le départ avant le premier ravin est fictif : ce n'est pas une validation du désert dès son entrée, du plaisir, de la maîtrise scolaire, du second courant au tactile ou du matériel physique.

**Validation finale 1/1 Chromium** (41,1 s) : reprise fictive x2040, achat réel, premier courant, second courant bloqué à pied puis traversé aller-retour-aller grâce aux ruées en vol, terrasses restantes et sortie réelle vers le niveau 2 (`cleared:1` et `visited:2` constatés). Contrôles de possession, de comptabilité des collectes, d'identité de l'historique fictif et du flag unique, rechargement réussi et aucune erreur JS. Les deux tests historiques premier courant sont inchangés ; relancer l'intégralité via `npx playwright test tests/desert-crystal-current.spec.cjs --workers=1`. Une preuve supplémentaire clavier depuis le premier ravin, pas une généralisation du cycle acquisition à d'autres pouvoirs ni validation exhaustive du désert.
