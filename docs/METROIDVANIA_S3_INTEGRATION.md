# D31 — intégration S3 (sanctuaire, Gardien, retour forêt/désert)

Note d'audit séparée, code effectivement lu S1 4cb0636163c5cb45315a504c302737046330b194, sources index.html, modules/combat/enemies.js et contrat METROIDVANIA_REPRISE_31. S2 en cours d'intégration, S3 données de conception communiquées par mapreview31, pas de test physique ni modification du runtime dans ce lot. Les coordonnées S3 ci-dessous sont provisoires jusqu'à tests (repère monde). Budget 0 €. Ne pas remplacer stable ni publier avant preuves.

## A. Clé du sanctuaire : conserver la vraie séquence existante

Fonctions/règles historiques :
- forestGateOpen() = devMode ou forest:gate:opened ou cleared:0 ou branch:0:2:mechanism. Cette dernière entrée est l'ancien vrai mécanisme Plongeon : alias de **compatibilité**, jamais à créer lors d'une attaque normale. Ne pas exiger une nouvelle épreuve si une ancienne progression l'autorise. En production, la collision de la porte et l'engagement du boss doivent vérifier la même condition (pas simplement la présence à x).
- update() dans le bloc L.branches utilise b.id===2, key branch:0:2, b.base+95 (caisse initiale), b.base+260 (cible), b.base+175 y330 (plaque), b.base+345 y220 (cristal). Poids au sol, direction effective du déplacement vers caisse, position du centre proche <29, cible <19, clamp, puis add weight et saveAcademy. Plaque si poids, joueur au sol, pieds ±12 de y330 et centre ±35, Bas press ou tenu; add plate et save. Puis cristal si plaque, centre horizontal et vertical à <65, slash réel ; add forest:gate:opened, save. **Aucune pièce sur le poids, la plaque ou la clé.**
- Le bloc facultatif mécanisme Plongeon ajoute branch:0:2:mechanism mais ne rémunère pas directement. La relique S distincte branch:0:2:relic +25, branch:0:2:vitality +5 PV max si conditions historiques ; ne pas inventer ce détour si S3 ne le met pas encore en scène. Le prisme (openPrismPuzzle, puzzle:forest:prism) +12 une seule fois est facultatif et indépendant du verrou principal. Aucun de ces succès n'est accordé par cleared:0.
- syncRestoredPlatforms() ajoute une plateforme dynamique counter lorsque weight est vrai ; world() dessine plaque/caisse/contrepoids au sol et cristal. S3 doit repositionner leurs visuels à leurs vraies collisions ; garder effet de restauration, pas une plateforme flottante affichée comme solide si elle n'existe pas. Si plaque atteignable avant poids, condition logique empêche son activation ; pas de nouvelle obligation Plongeon ou exercice scolaire.

Ancres proposées par cartographie S3 (à vérifier dans le moteur) :
| Objet/condition | Repère |
|---|---|
| Sol S et zone caisse | y780, espace sol x2910–3700 |
| Départ caisse (ancien 95) | [3395,780] |
| Butée (ancien 260) | [3560,780] ; écart 165 unités |
| Plaque Noki | [3475,690], corniche [3425,690,100,22] |
| Cristal/action | [3645,580], pedestal [3600,605,85,24] |
| Contrepoids/restauré | x3575, y725 si équivalent fonctionnel retenu par géométrie, sinon mécanisme visuel honnête lié à weight |
| Prisme facultatif | aux environs [2950,780] |
| Porte | x3700, passage plafond bas y670 et sol780, collision complète bloquée avant clé |

Pousser la caisse en jouant : le nouveau moteur collision peut annuler vx à la rencontre, ne pas introduire une boîte solide qui empêcherait l'ancien geste sans logique de poussée. Réutiliser la séquence après mouvement accepté, vérifier poussée limitée au couloir non piégeant, collision de la caisse avec reliefs/limites, aucun déplacement à distance. Poids permanent matérialise la caisse à la butée après recharge. Avant poids, crateRoom/ crateX sauvegardés seulement si même révision et x valide, sinon reprise caisse initiale sans perte d'acquis. Après poids, plaque doit être réellement pressée par joueur au bon pied/zone ; Noki la maintient après départ. Les coordonnées du cristal forcent une montée (pas un clic à distance). Une frappe échouée peut être répétée sans pénalité. Porte clé active à réouverture et dans les deux sens, aucune téléportation ancienne de S/C.

## B. Gardien : translation exacte des règles combat

Le code historique modules/combat/enemies.js contient forestGuardian x4970,y374, range145, cycle156, warning54, impact14, max(scale)=max(3,round(6*scale)), period156 ou312 à demi-vie, pattern canopy après 156 à demi-vie. Expert max8, découverte4, aventure6, légendaire10. Onde: abs(centreX−4970)<158 et pieds>380. Ronces: même largeur, tête<348 et pieds>240. A 60Hz: 0,9s avertissement/0,233s impact/1,467s récupération. Dégâts bruts onde18/ronces14 via hurt(), multiplicateur difficulté et protection déjà existants. Slash vulnérable uniquement phase recovery, coups face/portée et hauteur existants ; p.bossHit interdit double coup d'une animation. Plongeon optionnel (4 dégâts slam), aucun pouvoir supplémentaire obligatoire. Ne pas remplacer ce comportement par l'ancien mini-boss secret ou le boss de niveau générique.

Translation de référence mapreview31 ΔX −520, ΔY +1030 (sol420→1450) :
| Ancre | Ancien | S3 |
|---|---|---|
| D1 | x4750–5140, seuil | region x4200–4630, activation réelle dès x4230 |
| Refuge D0 | foot [4680,420], checkpoint [4667,388] | foot [4160,1450], checkpoint [4147,1418] |
| Cœur/centre | [4970,374] | [4450,1404] |
| Onde | plage y380–420 | y1410–1450 |
| Ronces | y240–348 | y1270–1378 |
| Bande dégâts | x4970 ±158 | x4450 ±158 |
| Sortie/approche | x5105 | x4585 : indice seulement dans D1 ; E commence x4630 |

L'arène doit conserver plafond autour de y1100, surface suffisamment dégagée, paliers de saut et réception permettant onde en l'air ET ronces au sol. Ne pas contraindre le joueur sous une corniche lors de l'esquive. Les fonctions purement relatives de temps/phase restent inchangées ; transposer le corps du héros en repère historique pour hitsGround/hitsCanopy OU dériver ces zones d'une ancre, sans modifier la règle. Pas de test X seul : exiger D1 XY, limite d'engagement, gate véritablement ouverte, mode play, héros vivant.

Points d'adaptation index.html:
- forestArenaActive, forestRetryActive, forestRetryMarked, markForestRetry, nearForestRest, fightForestGuardian : le guard metroActive actuel est désactivation volontaire de S1, l'enlever seulement si S3 peut engager dans D1 valide. Définir les ancres dans données existantes, lire mêmes règles dans calcul et rendu. Checkpoint est coin supérieur gauche, ancres pieds centre : −13/−32.
- drawForestArenaBackdrop (cache petite toile, origin floor−420, retailler/cadrer si nécessaire), drawForestGuardian (altar post-victoire, refuge, télégraphie top/bottom), drawRootSpirit (déjà relative), drawForestArenaHUD (indicatif opposé au héros), drawForestSigns (combat room D1, pas D0). Appels world() sont actuellement uniquement !metroActive; les réactiver seulement dans la vraie zone et bonnes coordonnées. L'anticipation caméra dissociée de réactivité et HUD restent stables. Ne pas agrandir les zones de dégâts en agrandissant l'art.
- hurt() tue avec p.dead=180, invulnérabilité habituelle, respawn() remet HP au max et safe120, bossHP/Clock reset. Mark refuge à l'engagement sans téléporter héros vivant. metroMove() marque les refuges géométriques avant fightForestGuardian : le point de reprise combat doit prévaloir, aucune sauvegarde automatique sur un refuge D1 non gagné. Repli hors zone reset HP/Clock du seul Gardien ; anciennes positions mortes en arène reprennent au refuge, aucune retribution.
- Fin du combat : forest:donjon:guardian +25 et saveAcademy une fois, même si reload au moment d'une phase. forestGuardianDone considère aussi cleared:0 ; ancien profil ne reçoit pas +25 sans nouvelle victoire et n'est pas forcé à combattre. Ne pas créditer artefact/boss n=0 générique. Autel mémoire persistante, animation victoire volatile.
- Le compteur/HP partiel peut rester au reload si même révision et état bien formé ; phase clock recommence warning, pas de coup gratuit. Un ancien snapshot rev7/rev31 différent doit revenir à ancre sûre et préserver ledger/école/pouvoirs, jamais coordonnées.

## C. Continuité : E après victoire, pas saut automatique à la boutique

E commence x4630. x4585 n'est **pas** le trigger effectif du désert : ce serait sauter la zone E. Collisions de fermeture à la frontière D1→E vérifient victoire + clé + Plume. Vrai raccord est en extrémité E (à établir par géométrie, par ex. centre5065 si approprié), ancre retour E de l'autre côté d'une zone anti-rebond.

- canVisit de S1 limite actuellement prototype à niveau0/11 : S3 doit autoriser n1 seulement avec cleared:0+jump, sans purger les acquis. canExit historique exige Plume, gate, Gardien ; au raccord véritablement franchi seulement, inscrire cleared:0. Ne pas inscrire ce flag sur simple vue du boss ou au passage de la porte, ne pas reproduire gain.
- Éviter la séquence update mode next qui attend 100 frames puis charge automatiquement niveau+1 et boutique. Utiliser load(1), position sûre et checkpoint dans désert ouest (près de x38 pieds420, distance d'au moins une largeur héros de la frontière). Ne pas forcer achat Cristal ni ouvrir Merlin automatiquement : enseigne existante x500, futur simple 20 pts et 18 pièces restent réutilisés.
- Retour depuis frontière ouest désert vers E : exige jump + cleared:0 déjà acquis, pas cleared:1 ni Cristal. Appeler load(0) puis poser héros à ancre E sûre, orienter vers intérieur, reset vx/vy/dash/attaque/portalCD sans ôter aucun acquis, ni nouveau crédit. Pas de marque d'arrivée à l'intérieur du Gardien. Se servir de l'ancien mode de jeu sur désert, pas d'un système parallèle ni réécriture du niveau 1.
- Reconnaître vraie intention de franchissement depuis le côté accessible et une zone d'entrée pieds; cooldown/anti-rebond et dégagement physique. Une entrée arrière ou glissement latéral ne doit pas téléporter tant que côté non valide. E doit servir de zone de respiration et de point d'intérêt. Ne pas présenter un bouton voyage rapide comme la première preuve de continuité.
- Conserver unique profil/monnaie/école/credited/rewards global dans le même namespace expérimental, refuser import/export ordinaire. Stockage de position après découverte d'une destination complète, pas un état transitoire boutique/mode next. L'ancien saveAcademy renvoie true même si writeSave a dégradé world en null ; valider snapshot de destination avant écriture pour ne pas afficher « position sauvegardée » à tort. En cas conflit/quota, pas de transfert de profil ni écrasement ; état de reprise sûr, message clair, conserver source sur disque. Un crash avant écriture peut reprendre dernier refuge sans duplication de gain.
- restoreAcademy et resumeWorld : niveau1 legacy validé par ses révisions; niveau0 nouvelle géométrie révision dédiée distincte de 31/S2, graphRev, roomId XY et mode play, identité terrain/ancres. Ne pas réinterpréter un ancien monde comme nouveau. Autorisation de reprendre n1 ne signifie pas ouvrir n2+ dans le prototype. Géométrie du désert et sauvegarde héritée ne changent pas. Carte/journal indiquent retour et progression réelle, pas secrets révélés.

## D. Preuves à faire, en trois tranches sans activation dans ce lot

**S3a sanctuaire :** entrée par C/G/H selon S2 véritables chemins, Plume réellement acquise, poids d'abord (poids poussé à pied, caisse sans traverser relief), plaque réellement maintenue, attaque normale du cristal. Échec si poids ou plaque absent ou attaque loin; aucun gain financier à clé. Reload après poids, après plaque, après clé ; sauvegarde position sûre, ancien branch:0:2:mechanism ou cleared:0 accepté en fixtures sans recréditer prisme/clé. Blocage deux sens réels avant clé avec saut, ruée améliorée, Plongeon et combinaisons; sortie G2 service fermée tant que non ouverte côté D0, retour réciproque après activation réelle. Prisme facultatif +12 unique, pas un prérequis.

**S3b boss :** D0 refuge valide et soignable sans rétribution ; entrée D1 à x4230/XY, warning54, impact14, recovery, onde/ronces dans mêmes zones visuelles et dégâts historiques. Seules attaques accepted dans vraie fenêtre font baisser HP; démontrer phase2, esquive saut/au sol, retrait reset, mort 180/reprise refuge, reload vivant HP/clock warning, recharge ancienne morte, victoire +25 unique, retour D1 n'attribue rien. Tester casque léger/mouvement réduit sans disparition télégraphie. Aucun checkpoint létal, caméra stable, reprise depuis bord gauche et droit.

**S3c continuité :** vrai profil neuf sans dev/injection, Plume/clé/Gardien/approche E ; E bloquée avant victoire, passage après victoire réel au désert, achats Cristal/entraînement futur simple si désiré ; retour naturel sans Cristal ET avec Cristal, aller-retour plusieurs fois. Ancres sol, héros libre, invulnérabilité raisonnable, position sauvegardée des deux côtés; même argent/acquis/école/forge/ledger (56 gemmes, 38 loots identités réservées dont 8 soins temporaires) et anciens flags. Reload aux deux frontières, mort près du raccord, fermeture pendant franchissement, fichier inconnu, quota/conflit. Vérifier anciennes sentinelles root/apercus/dev et absence de réseau. Tester navigateur Chromium PC et CDP tactile, WebKit simulé, manette API standard, puis matériel réel/adulte séparément.

Sous-zones riches et combinaison Cristal/Plongeon/Grimpe/Paravoile restent chantier ultérieur autorisé après premier parcours. Aucun test enfant, donnée réelle ou dépense. Ceci n'est pas un test moteur ni une preuve de plaisir.
