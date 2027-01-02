# Surface immersive — directive 21 (28 décembre)

## Mesure et architecture
Calculer la vraie image : pour le viewport CSS W×H et le rectangle accueillant le Canvas, échelle isotrope s = min(rect.width/800, rect.height/460); largeur réelle = 800s, hauteur = 460s; occupation = largeur réelle × hauteur réelle / (W×H). Ne pas compter les bandes noires ou la surface du conteneur. Les pixels physiques dépendent du DPR. Conserver les dimensions logiques 800×460 (caméra, collision, portails, labels et projection des touches historiques); le rendu est original et vectoriel/procédural en Canvas, mais le tampon bitmap reste 800×460. Le ratio 800:460 limite mathématiquement une image non recadrée à 80,52 % sur 1365×632, 97,83 % sur 16:9. Pour dépasser ce plafond sur un écran large, il faudrait élargir le champ logique ou recadrer le haut/bas (ce dernier peut cacher obstacles et indications). L'élargissement exige de réviser tous les calculs caméra, zones visibles, bounds art/étiquettes, hit-testing et tests de parcours; ne pas le faire par simple étirement ou agrandissement artificiel. Choix de première tranche : récupérer l'espace perdu par l'interface, conserver proportions/champ et gameplay, tester le vrai résultat. Une étude de tampon haut-DPI et largeur logique adaptative reste distincte et conditionnée à preuve de performance/hit-testing.

## Avant : aperçu officiel 06, V0.8j
Empreinte Git 8160dfb87142e2754fa21b0839ea84e587dab507, main a1bd96a184ddc1a5ddf9b6035c8527d256f7614c. Anthony rapporte ≈561×323 sur capture 1365×632, 21 % ; l'essai Chromium avec viewport exact n'a pas reproduit ce rectangle pixel à pixel (dimensions de fenêtre, capture ou contexte potentiellement différents). Mesures indépendantes de la vraie image, pas d'injection, mêmes conditions de comparaison :

| Viewport CSS | Image 06 | Occupation |
|---|---:|---:|
| 1365×632 | 430,19×247,36 | 12,34 % |
| 1366×768 | 666,71×383,36 | 24,36 % |
| 1920×1080 | 889,32×511,36 | 21,93 % |
| 2560×1440 | 889,32×511,36 | 12,34 % |
| 390×844 tactile portrait | 390×224,25 | 26,57 % |
| 320×568 tactile portrait | 320×184 | 32,39 % |
| 844×390 tactile paysage | 678,26×390 | 80,36 % |
| 667×375 tactile paysage | 652,17×375 | 97,78 % |

Plein écran navigateur 1365×632 activé : 527,58×303,36 (18,55 %). Resize 1024×700 =548,45×315,36 puis retour exact. 92–97 frames stables à apparition Examiner ; 0 JS, 0 réseau externe. Cause : conteneur plafonné à 1120px et soustraction de hauteur des barres/titres/contrôles et messages. La stabilité technique existait, mais au prix d'espace perdu. En portrait, limiter la taille naturelle de la scène (largeur physique) et réutiliser l'espace libre pour loupe/contrôles plutôt que crop vertical.

Directive 22 et 23 : la scène agrandie doit aussi être moins encombrée; priorités et audit PNJ coordonnés, voir QA_UTILISATEUR et ERGONOMIE_GRIMOIRE. Les captures sont des captures du jeu original Duo Adventure Academy, pas de ressources d'Ori ou Hollow Knight.

## Après : V0.8l locale, même ratio et scène
Le conteneur PC paysage (pointeur fin, largeur ≥600 CSS px) occupe le viewport ; HUD compact en superposition, cinq raccourcis et état sauvegarde, messages/didacticiel dans une zone supérieure hors plancher et bas alternative si héros en hauteur (hystérésis), aucune réservation de hauteur qui change à l'apparition de commandes. Le titre de salle ne concurrence plus un bandeau ; il reste dans le Journal et la Carte. Commandes tactiles Auto/Afficher/Masquer (préférence de séance), périphérique actif réel, pas de masquage pendant geste capturé et secours tactile si mapping inconnu et dernier périphérique tactile. Le plein écran réel reste disponible via Menu. Portrait et paysage tactiles conservent leur géométrie stable et la loupe optionnelle, atteignent le plafond géométrique du ratio (l'espace hors scène portrait reste utile). Aucun changement de champ de vision, physique, collisions ni sauvegardes. Rendu bitmap à 800×460 mis à l'échelle isotrope; un vrai tampon haute densité reste à évaluer, aucun faux gain HD.

| Viewport CSS | Image 0.8l | Occupation |
|---|---:|---:|
| 1365×632 | 1099,13×632 | 80,52 % |
| 1366×768 | 1335,65×768 | 97,78 % |
| 1920×1080 | 1878,26×1080 | 97,83 % |
| 2560×1440 | 2504,35×1440 | 97,83 % |
| 390×844 tactile portrait | 390×224,25 | 26,57 % |
| 320×568 tactile portrait | 320×184 | 32,39 % |
| 844×390 tactile paysage | 678,26×390 | 80,36 % |
| 667×375 tactile paysage | 652,17×375 | 97,78 % |

Plein écran réel 1365×632 80,52 %, resize 1024×700 84,11 % puis retour exact ; 94–108 frames invariantes à apparition Examiner, 0 JS/réseau externe. Mesures du bundle comparatif après retouche titre et coffre ; une micro-correction de priorité essence près de Lys ne modifie pas le layout. Occupation ≥85 % sur trois PC de proportions compatibles, 1365×632 est une exception documentée (80,52 % = maximum sans changer FOV). Le petit écran portrait ne peut remplir la hauteur avec un champ horizontal fixe. Aucun test appareil réel ni garantie de confort/qualité graphique à 2,5K ; captures à même viewport simulé DPR 1.

## Étude séparée DPR / champ horizontal — 29 décembre
Le prototype local (non intégré ni publié) conserve le repère logique 800×460, porte le tampon scène à 1600×920 en appliquant une transformation 2× au contexte et adapte le rectangle source de la loupe (coordonnées et taille ×2). Les projections CSS de Noki et de la scène restent indépendantes du tampon. Le dessin des personnages, obstacles vectoriels, détails et labels bénéficie de pixels supplémentaires sans changer taille apparente ni caméra. Les décors cachés `forest-art`, les raccords et la brume sont toujours des rasters 1×; ils ne deviennent donc pas HD par magie. Le tampon principal RGBA double sur chaque axe (1,40→5,62 Mio), tandis qu'un passage des sept caches de décor à 2× ferait ~11,2→44,9 Mio hors raccords, sans compter textures et buffers internes.

À 1365×632, le prototype 1×/2× conserve le rectangle CSS exact et la vraie occupation 80,52 %. Les deux essais Chromium DPR1 (120 intervalles rAF, contexte **cloud partagé et chargé**, non comparable à une machine adulte) ont produit respectivement 9,3 et 7,2 FPS, p95 383 et 467 ms. Un essai DPR2 au tampon 1× donne déjà 24,9 FPS (p95 100 ms), illustrant la forte variabilité de la charge. Il serait injustifié d'en déduire une baisse de performance intrinsèque ou d'activer par défaut la HD sur cette seule base; les mesures lourdes ont été arrêtées pour libérer les ressources. À 1365 DPR1 le clic Noki réel, ouverture/fermeture Académie, déplacement vers Examiner et stabilité du rectangle étaient vrais aux deux tampons, sans erreur JS.

Recommandation : future tranche dédiée, option de qualité explicite et tampon borné (1×/2×, ou densité adaptative bornée) ; ne réallouer que lors d'un changement durable de taille/densité, jamais à l'apparition d'une indication ni par oscillation frame à frame. Éviter la hausse des caches tant que tests de performance dédiés PC/mobiles et pression mémoire n'ont pas montré un avantage net. Les tests sondant les dessins doivent distinguer l'identité du canvas principal de sa dimension bitmap et convertir les coordonnées physiques en coordonnées logiques ; préserver les assertions d'art/labels, tester loupe, pointage et commandes, captures/route, reprise et plein écran. Le champ horizontal est une question distincte : à 1365×632 il faudrait ≈845×460 pour atteindre 85 %, et ≈994×460 pour 100 %. Élargir le repère impose de réviser limites caméra et split, arrière-plans et raccords, centres 400, bords 800 et barre 760, bounds des labels et interactions ; aucune simple mise à l'échelle ne peut accroître cette occupation sans recadrage/déformation. Ne pas développer cet élargissement avant preuve de confort et de parcours.

Vérification légère supplémentaire sous horloge contrôlée Chromium : **7/7** pour le tampon 1600×920, DPR1 et 2 aux tailles 1365×632, 1920×1080, 2560×1440, plus portrait tactile simulé 390×844 DPR2. Chaque essai : clic/tap du dessin réel Noki, Académie visible puis fermée, déplacement clavier réel jusqu'à Examiner, rectangle CSS et transformation identiques avant/après, aucune erreur JS ; loupe activée et pixels non transparents en portrait (preuve d'affichage, pas mesure de qualité de recadrage). Pas de mesure de performance sur ces essais accélérés, ni de preuve de plein parcours ou matériel. Prototype local non livré.
