# Cristal de foudre — validation du trajet physique au Ravin du vent (30 décembre)

Base : `d9240873b42dc93bcd787063fec3343df0355ac4` (0.8q). Cette tranche ajoute seulement une preuve de non-régression, pas de changement de collision, économie, seuils, interface ni sauvegarde.

Le test `tests/desert-crystal-current.spec.cjs` reprend un profil **fictif** avec forêt terminée, Plume et historique futur simple préparé (pas une preuve de maîtrise scolaire). Le snapshot valide est placé une seule fois à x2040, y388, rive gauche de la géométrie historique. Tout le trajet qui suit est observé sans injection : pression réelle au clavier ou CDP multitouch (joystick+B puis joystick+X), horloge simulée, aucune commande dev. Le retour après un échec passe par le dispositif de secours existant. L'achat est effectué par l'interface, le tactile via Journal et raccourci Merlin ; retour au même lieu. Deux variantes Chromium réussies (2/2).

| Événement | Clavier / tactile simulé |
|---|---|
| Plume seule, saut puis ruée ordinaire | x2306, centre x2319 à gauche du courant x2320 ; aucun `trial:dash` |
| Après chute | retour x1980/y388, vivant, même argent |
| Acheter le Cristal | 40→22 pièces, historique inchangé, `shop:merlin:seen:1` unique, retour à la rive |
| Ruée renforcée après saut | x≈2505/y246 en vol, courant traversé, `trial:dash` unique |
| Atterrissage à droite | x≈2564/y318, véritable plateforme surélevée ; +1 pièce naturellement collectée |
| Retour après recharge : saut et ruée vers gauche | x≈2103/y182 en vol, puis sol x≈1940–1960/y388, même flag unique |
| Rechargement | acquisition et flag historiques conservés, aucune erreur JavaScript |

Les observations intermédiaires bornent la hauteur au-dessus du seuil de chute, et les deux ruées atteignent l'autre côté avant tout retour de secours. La comptabilité finale distingue les crédits d'objets effectivement collectés du coût de 18 pièces. Aucun changement de monnaie/score par la traversée. Cette preuve couvre le premier courant dans les deux sens avec Cristal et son blocage depuis la gauche sans Cristal. Elle ne constitue pas un parcours intégral du désert, un test sans Cristal depuis une rive droite normalement inaccessible, une preuve de plaisir humain, ni une validation manette physique/iOS réel. Le second courant (x3620) reste à vérifier dans un parcours complet. Budget supplémentaire 0 €, sans enfant ni données réelles.

Exécution : `npx playwright test tests/desert-crystal-current.spec.cjs --workers=1` (port du test adapté localement pour isolement ; aucune modification de configuration de CI).
