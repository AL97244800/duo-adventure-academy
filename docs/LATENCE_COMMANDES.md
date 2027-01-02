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

### Vérification version intégrée directive25–26 (0.8p candidat) en concurrence

Comparaison **0.8o contre version intégrée** (rendu Clairière, HUD, caméra et latence modifiés), deux serveurs servant chacun ses modules, 844×390 CDP, ordre A/B/B/A, deux essais par action. Ne permet pas d'isoler le cache et le culling. Plusieurs agents/captures Chromium simultanés : les deux références A sont elles-mêmes très différentes. Ne pas utiliser comme preuve de seuil.

| Série | FPS | rAF q95 | CPU callback q50 / q95 | Max move / retour face / vx | Max saut / attaque / simultané | Mutations HUD / score / Examiner |
|---|---:|---:|---:|---:|---:|---:|
| avant A1 | 12.4 | 200.1 | 13.9 / 88 | 23.1 / 10.4 / 10.4 | 63.1 / 32.5 / 164.5 | 236 / 236 / 372 |
| après B1 | 6.2 | 583.4 | 25.2 / 242.7 | 471.2 / 26.7 / 26.7 | 89.3 / 172.3 / 225.3 | 15 / 1 / 12 |
| après B2 | 14.1 | 216.6 | 13.7 / 79.2 | 32.4 / 17.5 / 51.9 | 88.7 / 397.4 / 36.7 | 2 / 1 / 2 |
| avant A2 | 7.7 | 400 | 13.8 / 174.2 | 112.6 / 23.9 / 23.9 | 19.3 / 66.9 / 139.5 | 255 / 255 / 288 |

3/3 tests ciblés sur copie intégrée en deux exécutions. Premier passage : PC HUD/inversion/B-Y et tactile B-Y verts, 3e test timeout strict 30s durant fermeture navigateur ; retest 3e avec délai d'exécution de 90s sous charge (33,6s effectifs, assertions inchangées) vert. Test deterministe ne valide pas 60FPS ou <50ms réels. Le candidat ne doit pas être annoncé validé pour le confort ni publié à ce stade uniquement sur ces mesures.

## Prochaine tranche performance (pas activée automatiquement)

Proposer d'abord une option locale « Effets graphiques : standard / légers » (persistante séparément du profil pédagogique), puis mesurer les effets optionnels un par un. En léger : réduire densité d'ornements animés et particules, désactiver halos/ombres décoratifs coûteux, conserver textures statiques mises en cache et **toutes** télégraphies/indices/états d'objets, collisions, échelle et dimensions du champ. Le mode « mouvement réduit » garde son intention d'accessibilité distincte. Un mode automatique adaptatif ne doit être envisagé qu'après un choix manuel éprouvé : mesurer une fenêtre de plusieurs secondes, seuils/hystérésis pour ne pas osciller, aucune variation intempestive de zoom, pas de dégradation silencieuse du rendu essentiel ; toujours possibilité de verrouiller un niveau. Le travail de rendu ne doit jamais augmenter le temps entre lecture des entrées et intégration du tick. Vérifier également l'impact du stockage synchrone sur gros profils fictifs et sur appareils propriétaires, avant toute modification d'architecture de sauvegarde.

### Retest séquentiel sans les autres navigateurs Noki, A/B/B/A 844×390 (soir même)

Après fermeture des navigateurs de tous les autres agents, mesurer de nouveau en horloge réelle (hôte cloud potentiellement partagé avec infrastructure externe). Même navigateur Chromium headless, deux essais par action et condition, versions A 0.8o et B intégrée 0.8p (index du candidat identique hors deux caractères du titre de version, module forest-art identique). Mesure du CPU du callback rAF complet et du dessin seul ; appel `saveAcademy` enveloppé uniquement dans le HTML d'observation, temps synchrone complet (pas la durée du stockage seul). Aucune correction de sauvegarde mise en jeu.

| Série | FPS | rAF q95 | CPU callback q50/q95 | Dessin q50/q95 | Nb saves ; médiane/max ms | Max move/face/vx | Max saut/attaque/simultané |
|---|---:|---:|---:|---:|---:|---:|---:|
| avant A1 | 38.8 | 50.1 | 5.1/17.7 | 4.4/15.4 | 6 ; 6.4/22.7 | 14.6/6/18.7 | 15.1/12.7/10.8 |
| après B1 | 46 | 33.4 | 5.1/14.4 | 4.1/11.9 | 5 ; 4.5/32.6 | 11/11/11 | 13.9/12.4/11.7 |
| après B2 | 48.6 | 33.3 | 4.2/12.3 | 3.4/10.9 | 5 ; 4.7/44.8 | 39.2/10.6/27.4 | 44.6/11.1/17.7 |
| avant A2 | 47.3 | 49.9 | 5.5/14.4 | 4.8/12.6 | 5 ; 3.6/8.1 | 7.3/4.5/21 | 15.5/18.9/25.4 |

Résultats indicatifs : les séries B ont des cadences 46–48,6 fps vs A 38,8–47,3 fps, intervalles q95 ~33 ms vs ~50 ms ; pas de dégradation temporelle mise en évidence dans ce petit test local. Le callback CPU q95 candidat 12,3–14,4 ms respecte ici le budget **CPU** de 16,7 ms, mais ce n'est pas le budget complet navigateur/écran. La cadence cible 60 FPS n'est pas atteinte. Les 20 actions de B échantillonnées ont toutes une réaction dessinée <50 ms (max 44,6 ms), comme celles de A max 25,4 ms ; petit échantillon de deux essais par action et série, aucune amélioration de latence générale revendiquée, aucune mesure physique doigt→écran. Correction objectivée spécifique : tap directionnel bref auparavant perdu (0/10→10/10) et travail de rendu/DOM éliminé.

Les sauvegardes médianes de profils fictifs courts sont de 3,6 à 6,4 ms, quelques appels dépassent ponctuellement un budget 16,7 ms et jusqu'à 44,8 ms. Cela démontre qu'une sauvegarde synchrone peut occuper le thread principal assez longtemps pour retarder un frame, sans prouver qu'elle explique la latence perçue par Anthony ou les pics d'une action particulière. Ne pas réduire fréquence ni protections : mesurer la corrélation frame/sauvegarde et de vrais profils fictifs plus lourds sur les appareils adultes.

Aucun P0/P1 de commande démontré dans le clone corrigé par tests fonctionnels ; validation physique indispensable. Pas de test enfant ni donnée réelle ni nouvelle dépense.

### 0.8q (11) — comparaison ABBA exacte avec aperçu 10, 844×390 Chromium Linux
Têtes séquentielles, autres navigateurs Noki arrêtés, deux essais par action/série. Exact 10 et 11 hors instrumentation d'observation. Cibles reçue→dessin, jamais latence doigt-écran réelle. Départ A1/A2 (10) : 47,4/54,4 i/s, rAF q95 33,4/33,3 ms, callback CPU q95 13,6/12,6 ms, dessin q95 11,1/10,6 ms. B1/B2 (11) : 57,4/53,1 i/s, rAF q95 16,8/33,3 ms, callback 9,0/12,8 ms, dessin 7,6/11,1 ms. 20/20 réactions dessinées <50 ms dans chacune des versions (max 10=15,9 ms, 11=16,2 ms ; inversion vitesse max 28,3→19,7). Aucun ralentissement cohérent objectivé au départ, pas de 60 FPS ni <50 ms matériel garantis. Les deux séries en arène active fictive : 10 44,7/54,6 i/s, callback q95 16,6/10 ; 11 55,8/44,1 i/s, 14,4/35,8 ms (pic isolé à surveiller et tester physiquement), dessin q95 12,8/14,2 vs 13,1/8,6. Boutique intérieur 10 60/49 i/s callback q95 4,2/6,3 ; 11 55,1/56,7 et 5,3/6,8. Cache arène raster 430×420 ~0,69 Mio, construction JS 7,4/1 ms ; portail atelier 132×126 deux rasters max ~0,13 Mio, construction 0,4/1,4 ms. Prologue actif 106/101 callbacks et **aucun dessin jeu**, pause CPU q95 2,5/5,9 ms. 0 JS. La mesure ne prouve pas GPU/compositeur, Safari/iPhone, confort ou l'absence de tout ralentissement en combat ; continuer mesures et essais physiques adulte. Aucun recours ressource facturée, aucune modification sauvegarde pour benchmark.

30 décembre : première option manuelle légère, voir EFFETS_GRAPHIQUES_LEGERS. ABBA calme intégré 844×390: Standard35,9/35,7 FPS, Légers39,7/43,9 FPS ; rAF q95 66,7/83,3→50,0/33,4 ms et CPU q95 19,7/23,7→19,1/12,5. Résolution logique 800×460 constante, 0 JS, scènes/horloge navigateur simulées. Quatre fenêtres courtes de 3,5 s, effets décoratifs réduits, pas de 60 FPS ni <50 ms matériel prouvés. Ne pas activer automatiquement sans mesure réelle plus large.

## 30 décembre après aperçu 12 : terrain hors champ
En forêt, découplage strict du dessin des plateformes/murs hors champ de simulation, marge horizontale 64 unités. Comparaison exacte Canvas + état en 7 salles : 7/7 PNG/états identiques, −51,9 % d'appels beginPath, −61,1 % fill, −48,5 % stroke sur sept échantillons de 300 ms (instrumentation, pas des FPS). 4/4 scénarios Chromium ciblés. ABBA 844×390 : départ A1/A2 27,8/53,9 FPS, B1/B2 47,2/52,5 ; arène 27,8/54,6→54,5/55,9 ; boutique témoin inchangée 33,8/54,5→59,4/58,9 donc dérive de charge et causalité FPS non établie. 20/20 réactions dessinées B <50 ms (max 21,9), inversion non améliorée de manière concluante ; profil fictif petit, sauvegardes inchangées. Aucun 60 FPS ou latence doigt-écran réelle prouvés. Voir PERFORMANCE_TERRAIN_30.md.
