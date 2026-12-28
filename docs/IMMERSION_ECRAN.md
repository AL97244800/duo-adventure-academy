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
