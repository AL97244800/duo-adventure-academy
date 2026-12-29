# Réactivité des commandes — directive 26, premier lot technique

## Périmètre et mécanismes relevés

- Boucle rAF / accumulateur à pas fixe de 1000/60 ms. Les transitions du héros sont intégrées par `update` avant `draw` ; le lissage caméra de `draw` ne retarde pas les entrées. Le rAF réel, le rendu et l'éventuel blocage du thread principal peuvent cependant dépasser 16,7 ms.
- Clavier : événement `keydown` → `syncKey` et état `press` ; manette standard : polling avant l'intégration physique ; tactile : `pointerdown/move/up` et capture par identifiant, `touchstart` accepté annulé (correctif WebKit 0.8o), réinitialisations focus/interruption conservées. Aucun temporisateur volontaire de déplacement. Joystick numérique : zone morte 30 %, hystérésis 20 %, conservée pour éviter dérive et mouvements accidentels ; analogique manette seuil 45 %. Ne pas assimiler ces choix à un test de confort physique.
- Inversion : visage orienté dès le tick où la direction change ; vitesse au sol `vx = .62*vx + .38*v` (hors glace) ; à vitesse maximale 4,3, la première frame conserve un faible vx dans l'ancienne direction et la seconde le retourne. Modifier ce lissage affecterait accélération, freinage, distances de saut et équilibre. Les attaques ont un engagement intentionnel de 23 ticks et une fenêtre active historique de 13 ticks ; ne pas supprimer ces valeurs. Saut et attaque ont une impulsion mémorisée (press) jusqu'au prochain tick ; la Plume conserve sa condition réelle de second saut.
- Défaut certain : HUD recréait l'intégralité de ses nœuds chaque rAF par `innerHTML`, même avec PV/pièces/équipement/jauges identiques ; score et bouton Examiner réécrits y compris hors proximité. Cela ajoute des mutations, du travail de style/disposition et de lecture des hints, sans valeur visuelle.
- Correctif 1 : cache de chaîne HUD par élément, réécriture seulement si contenu change ; score et libellé/état Examiner sont actualisés uniquement sur différence. Pas de délai artificiel ni de réduction du rythme du rendu. Lorsque l'énergie/PV changent, l'indicateur doit rester juste, sans perte de précision.
- Correctif 2 : culling des gemmes et objets hors champ de la forêt **uniquement dans la boucle de dessin**, marge de 48 unités couvrant bobbing, ombres et dépassements. Aucune exclusion de la boucle physique, collision, collecte, indices, récompenses ou sauvegarde ; aucune modification d'un autre royaume. En cas d'évolution du FOV, étendre les bornes du rectangle au champ logique réel avant d'intégrer.
- Correctif 3 : une impulsion directionnelle initiale déjà mémorisée par `press` n'était pas utilisée si relâchée avant le tick ; un tap de joystick complet pendant le délai entre deux frames était donc perdu. Dans la forêt seulement, consommer une fois l'arête gauche/droite non ambiguë si **aucune** direction n'est tenue, avec priorité à la source maintenue. Les deux arêtes opposées s'annulent ; tous les resets `clear` et cancel existants libèrent press. Pas de modification du coefficient vitesse/inertie, des cooldowns ou du saut et aucune fenêtre transitoire persistée.
- Sauvegarde : `setInterval(saveAcademy,2000)` et sauvegardes événementielles, sérialisation + localStorage synchrones sur thread principal. Risque de pauses ponctuelles sur données volumineuses ou appareil lent ; ne modifier ni fréquence, ni mécanisme de protection, ni écritures prioritaires sans preuve spécifique. Isoler la durée réelle du stockage par appareil lors du prochain audit.
- Les effets graphiques et la loupe portrait optionnelle peuvent coûter davantage en dessin (second drawImage). Le code existant dispose déjà de mouvement réduit ; ce n'est pas un mode performance ni une garantie de cadence. Le chantier de qualité graphique doit conserver une option légère (densité ornementale, particules, ombres purement décoratives), jamais retirer télégraphies, obstacles, indices ou éléments pédagogiques.
- Coyote Time / Jump Buffer : deux fenêtres ergonomiques à étudier en nombre de ticks, par exemple 4–6 (67–100 ms) après quitter un sol / avant un atterrissage. Ne pas les activer maintenant : l'ancien garde `p.ground || has(jump) && p.jumps<2` et reset à l'atterrissage déterminent l'accès Falaise ; l'ajout pourrait permettre une impulsion supplémentaire, changer le franchissement des ravins et les preuves de Plume, ou déclencher saut après une interaction/menu. Leur prototype doit distinguer coyote avant premier saut d'un vrai deuxième saut, annuler les buffers lors dash/grimpe/mort/porte/menu/blur et rejouer le graphe (sans pouvoir → falaise impossible ; Plume → accès normal), sans sauvegarder les fenêtres transitoires.

## Protocole reproductible

`docs/control-latency.manual.cjs` mesure les durées entre événement clavier/tactile reçu par la page (ou changement d'état Gamepad API simulée) et **fin du premier dessin d'un état réactif** : x > 0,8 pour démarrage, orientation face pour inversion et vx négatif séparé, y plus haut de 2 unités et vy négatif pour saut, slash non nul pour attaque ; deux critères simultanés pour B/Y. Fenêtre de 500 ms, compter les mesures absentes, trois essais par action, q50 et maximum (q95 de trois points = maximum), rAF, temps CPU du callback et mutations DOM. Ne pas mesurer le délai matériel entre le doigt et le navigateur, ni entre draw et le photon/compositeur. Le Gamepad API est simulée, aucune Joy-Con physique. Hôte partagé avec tâches parallèles : les comparaisons wall-clock sont exploratoires et ne permettent pas d'attribuer une différence de FPS au seul correctif.

`tests/control-latency.spec.cjs` : validation déterministe de la consommation de commandes en 1–2 ticks à horloge contrôlée (PC, vrai multitouch simulé CDP), inversion et B/Y, zéro mutation du HUD/score/Examiner au repos, jauge énergie réellement mise à jour lors de la ruée. Ce sont des tests de comportement, pas des mesures de cadence réelle.

`docs/forest-culling.manual.cjs` : PNG logique à temps contrôlé, comparaison des empreintes et comptage `fill/stroke/translate` Canvas sur 60 ticks. Pas de mesure de la durée du GPU ni d'appareil physique.

## Mesures


### Cache DOM seul, chronométrage réel Chromium headless partagé — 29 décembre

Chaque ligne : trois essais par action et condition. Cadences <60 et latences >50 constatées ; hôte partagé fortement variable (les agents ont exécuté d'autres navigateurs et rendus simultanément). Ne pas attribuer les écarts de temps au seul cache ; ne pas promettre une amélioration de latence ou un appareil compatible sur ces chiffres. En revanche le nombre d'écritures inutiles est directement objectivé.

| Simulation | FPS avant→après | Intervalle rAF q95 (ms) | CPU callback q50 (ms) | Mutations HUD avant→après | Score | Examiner |
|---|---:|---:|---:|---:|---:|---:|
| PC clavier | 28.6→20.2 | 83.3→150 | 5.2→5 | 416→0 | 416→0 | 434→1 |
| Téléphone paysage tactile | 22→10.1 | 133.4→316.6 | 7.5→17.1 | 485→43 | 485→1 | 670→14 |
| Tablette paysage tactile | 23.1→43.8 | 133.3→50 | 6.1→3.3 | 495→0 | 495→0 | 543→1 |
| Manette standard simulée | 23.2→16.8 | 100→183.3 | 8.7→10.8 | 321→0 | 321→0 | 439→2 |
| Téléphone CPU x4 simulé | 6.3→6 | 483.3→500 | 30.3→29.8 | 313→12 | 313→1 | 428→14 |

Délai maximum de 3 essais (q95 de 3 points = maximum), événement reçu → fin du dessin de l'état réactif, en ms ; 3/3 actions mesurées pour chaque groupe. Inversion « face » distinguée de la vitesse physique :

| Simulation | Démarrage | Inversion face | Inversion vx | Saut | Attaque | Saut+attaque |
|---|---:|---:|---:|---:|---:|---:|
| PC clavier | 54.5→25.6 | 15→21.9 | 20.3→31.2 | 11.5→73.4 | 40.4→45.2 | 124.2→135 |
| Téléphone paysage tactile | 8.1→30.4 | 17.1→96.8 | 35.4→96.8 | 72.9→123.6 | 54.9→123.8 | 22.8→143 |
| Tablette paysage tactile | 17.8→14.3 | 18.7→7.4 | 49.8→43.8 | 53.8→6.7 | 27→26.5 | 27.8→12.8 |
| Manette standard simulée | 19.4→60.8 | 70.2→92.8 | 70.2→92.8 | 27.4→34.4 | 21.7→72 | 75.5→31.2 |
| Téléphone CPU x4 simulé | 121→212.6 | 372.4→59.2 | 372.4→59.2 | 192.7→136.1 | 98.9→198.2 | 71.3→365.2 |

Les seules actions de la tablette simulée ont toutes un maximum <50 ms après cache (dans ce petit échantillon) ; téléphone après cache et throttling montrent des délais nettement hors cible. Répéter en charge calme/physique. Le cache ne masque pas les changements de jauge : les mutations durant collecte/effets restent possibles et intentionnelles.

### Culling visuel, 60 dessins précisément alignés

Comparaison du cache seul et cache + culling à phase Noki120, tick114, x25/y388 et caméra identique dans chaque format. 3/3 empreintes PNG du Canvas logique strictement égales, y compris paysage/portrait. Un premier essai non aligné (nombre de dessins différent) n'était pas comparativement valide ; le retest synchronisé ci-dessous est le résultat retenu.

| Format simulé | fill avant→après | stroke avant→après | translate avant→après |
|---|---:|---:|---:|
| 1366×768 | 59061→47481 | 43072→35452 | 5098→1498 |
| 844×390 | 57579→45279 | 41160→33420 | 4920→1260 |
| 390×844 | 57579→45279 | 41160→33420 | 4920→1260 |

Réduction fill PC ~19,6 %, stroke ~17,7 %, translate ~70,6 % ; sur téléphone ~21,4 %, ~18,8 %, ~74,4 %. Cela prouve moins de commandes Canvas sur cette scène, pas un FPS matériel ni la même réduction dans toute salle.

### Tap directionnel perdu (preuve RED/GREEN)

- Horloge contrôlée : tap droite CDP start+end avant le tick, rouge x25 restait x25 ; vert après latch, déplacement puis arrêt. Tests renforcés sur cancel CDP, vrai départ du focus jeu, reset orientation simulé, opposition ambiguë et source maintenue ; 3/3 tests ciblés incluant démarrage/inversion et B/Y.
- Horloge réelle, viewport mobile 844×390, événements CDP `isTrusted` : 10/10 taps avant entièrement entre deux ticks (durées reçues 1–7ms), **0/10 mouvements**. Après correctif 10/10 taps entre deux ticks (0,9–30,4 ms sous contention), **10/10 mouvements**, déplacement observé 4,21–4,29 unités incluant le freinage historique. Observation après attente 130 ms, donc ces valeurs ne mesurent pas la latence de la première image. Script `docs/control-short-tap.manual.cjs`. Aucun vrai doigt ou manette.

Cibles 60 FPS et <50 ms conditionnelles, **non validées matériellement**. Un vrai test adulte avec iPhone/tablette/manette et une répétition calme de la mesure instrumentée restent nécessaires, ainsi qu'une estimation de la durée sauvegarde et un profil de qualité graphique légère avant d'activer des effets lourds. 0 €, aucune donnée enfant.
