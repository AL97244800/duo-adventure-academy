# Historique Academy
Statut : code publié, validation navigateur non effectuée pour 0.4.4–0.4.8.
| Version | Commit | Modification |
|---|---|---|
| 0.4 | 08cce21ffe69f5518ae0e8d3d467152e33c9ad52 | Sauvegarde initiale et sections |
| 0.4.1 | 7fed10f2ecd9b776faa55f817f48eb58a80ab529 | Boutique actualisée, accents |
| 0.4.2 | 70baa82b0f2505a0b8e527f8a5af62c0be671649 | Raccourcis accents |
| 0.4.3 | 631d9bd4c6924cbeade120a0a14a8418b0b2497d | Cristaux bleus, pièces, coffres |
| 0.4.4 | fd72ff51c9e802681df9818eb2cad92018f40dd6 | État monde et secours |
| 0.4.5 | 7ecf9a923bf428c2bbba942056989ccbd0192204 | Profils locaux |
| 0.4.6 | bf7bda3c6ac19e5fcb2fc8f30dce0ae631e60281 | Fichiers versionnés, import en copie |
| 0.4.7 | 71adf0e35f29450512e2b788fe4ab15048822a00 | QR compressé en plusieurs codes, caméra |
| 0.4.8 | ef864500587bfc19ce807c8f64edef10c6a8c019 | Suppression confirmée profil secondaire inactif, syntaxe JS vérifiée |

## Architecture et limites
- index.html : moteur et interface ; modules/lumea/school.js : contenu scolaire.
- localStorage : academy-game04 pour profil historique, suffixe UUID pour autres, -backup pour secours ; academy-profiles-v1 et academy-active-v1 pour index et sélection.
- Import crée toujours une copie indépendante ; export JSON format duo-adventure-academy version 1, état schema 2. Validation structurelle partielle, pas de garantie contre toutes les données malformées.
- QR ACA1 : UUID, compression gzip si disponible, index, total, base64 ; 650 caractères par morceau, 300 maximum. Bibliothèques CDN jsdelivr qrcodejs 1.0.0 et jsQR 1.4.0 ; aucun envoi volontaire de sauvegarde. Caméra et connexion requises pour charger les bibliothèques. Repli fichier. Pas de transfert automatique par application caméra native.
- Profil historique protégé contre suppression ; profil actif non supprimable.
- Reprise hors boutique. Anciennes sauvegardes sans état détaillé reprennent au début du niveau.
- Pas de test navigateur automatisé réalisé ; compilation syntaxique du script inline réussie.
## Tests de régression à effectuer
1. PC/Mac/iOS/iPadOS/Android : lancement, clavier, tactile, paysage, Noki, accents, boutique.
2. Créer deux profils ; comparer pièces, pouvoirs, résultats scolaires ; changer puis recharger.
3. Fermer au milieu d'un niveau et d'un boss ; vérifier position, PV, checkpoint, ennemis, loot.
4. Exporter et importer ; comparer état, vérifier original intact ; refuser fichier invalide.
5. Scanner tous les QR PC vers iPhone puis inversement avec webcam ; tester doublons, refus caméra, annulation et repli fichier.
6. Supprimer profil secondaire inactif après confirmation ; vérifier autres profils.
7. Tester migration depuis 0.4.3, stockage saturé, sauvegarde corrompue, secours.
8. Ne pas considérer V0.4 validée avant tests réels. Pour chaque anomalie noter version, appareil, navigateur, étapes, résultat attendu/observé, commit correctif.

## 0.4.9 — Free Studio Foundation (development)
Branches development/testing créées depuis main. Guides, décisions, roadmap, backlog, registre bugs, plan tests et architecture ajoutés. Workflow tests : fb218d1065b1194f67b5b12204459c2dd09fcc81. Exécution CI non vérifiée. Aucun changement gameplay ni migration. Extraction moteur et aperçu isolé restent à faire. Publication après validation.

## 0.4.9b — Assurance qualité
Run initial 50642566065 : 2 tests statiques réussis, installation Chromium échouée (Ubuntu 26.04 incompatible). Correction CI-001 : 9805317528345412f0249bfa7c2f71a7c05b4c8e, runner Ubuntu 24.04. Run de retest 50643142551 en cours lors de la rédaction. Aucune fusion ni modification du jeu public. Validation navigateur et sauvegardes encore requise.

### 0.4.9b — suite
CI-001 résolu (installation Chromium confirmée). GAME-001 : deux échecs navigateur, correction rattachement menu profils et saisie, tests renforcés. Commits 1e6106e et a67e45b. Validation en attente ; main inchangée.

## 0.4.9c — première extraction
GAME-001 validé par CI (runs 50643412408 et 50643432785). Filtre docs/** pour push/PR (1bf5ab4). Module modules/saves/storage.js (cc31eef), intégration (176d42c), tests unitaires (f47975a). Clés historiques conservées ; lecture secours refuse tableaux invalides et monnaie négative. CI nouvelle extraction à confirmer. Aucun changement main.

## 0.4.9c–e — fondations supplémentaires
CI sauvegardes validée run 50643622628. Catalogues niveaux, ennemis, progression extraits (75e4de9, 20d6346, 3af2c0c, intégration 13abe70). Mode dev isolé par préfixe academy-dev: (a971603). Atelier plateformes JSON (8a5d23e). Tests catalogues et navigateur (75ada42, a3f2cbf). Artefact aperçu CI (89e0424). Tests nouveaux en attente. Physique, rendu, combat actif, Noki et UI restent dans index ; atelier ne modifie pas le jeu. Main intacte.

## 0.5a–b — atelier français
Fondations CI validées run 50643898004 (aperçu ZIP créé). Corpus générique 42 cartes, 7 thèmes, règles, dictées phrases, répétition 1/3/7/14/30 jours (0535bc5, 7b24801). Tests 76a3d60/e098aa3. Trois liens grimoire : accords nominaux → aimant, sujet-verbe → épée de feu, homophones → lanterne (f9a87d4). Acquis conservés. Tests en attente. Aucun document personnel publié. Main inchangée.

## 0.6 — prototype orientations clés
V0.5a–b CI réussie 50647872509. Stèle des trois runes (df6a029), interaction forêt et coffre conditionné à la Plume (bd23673), tests e6e9e04/df1b8da. Récompenses uniques via rewards existant, pas de perte en cas d'erreur. Prototype de verrou d'objet, pas encore zone physique inaccessible. CI en attente. Main intacte.

## Jalon 0.6 — candidat humain
CI 50648525909 réussie. Copie autonome publiée dans main/test-jalon-06/index.html (ab3397f), scripts intégrés, stockage préfixé academy-jalon06: (dev séparé). Jeu racine inchangé. Syntaxe vérifiée, déploiement Pages et essais réels non vérifiés. URL https://al97244800.github.io/duo-adventure-academy/test-jalon-06/ . Ne pas importer de sauvegarde réelle pour le test.

## 0.6.1 candidat correctif
Guidage Noki, indication R, journal et entraînement ciblé, raccourcis E/R/B/J/I/Echap, stèle stylisée et illumination, sortie sans obligation de cristaux, protections zoom (viewport et gestes). Stockage du jalon conservé. Pas de carte ni inventaire dédié, I ouvre le journal. Pas de bouton de réinitialisation du zoom ni validation iOS. Syntaxe vérifiée, CI et publication Pages à confirmer. Source e340f5f.

## 0.6.2 développement
CI 0.6.1 réussie (50654790551). Inventaire I, carte M (sélection directe des niveaux existants, pas carte géographique), journal stèle/coffre, guidage unique par découverte, sons si audio actif, ajustements tactiles. Source 48fe164. Nouveau test navigateur menus et accès entraînement. CI à confirmer avant publication. Pas de validation iOS ni réinitialisation zoom.

## 0.6.3 développement
CI 0.6.2 réussie (50655098644). Plateforme haute x445 y95, relique céleste +25 pièces une fois, interaction exige Plume et proximité verticale. Migration de l'ancien tableau de plateformes forêt. Carte limite les destinations aux niveaux visités (sélecteur historique reste accessible). Bouton affichage sauvegarde puis recharge, efficacité zoom iOS à tester. Source 1a38089. Tests navigateur supplémentaires, pas encore validés. Géométrie du double saut à confirmer en jeu.

## Publication du jalon 0.6.3
CI 50655255356 réussie. Aperçu autonome publié dans test-jalon-06/ avec préfixe de sauvegarde inchangé. Inclut inventaire, carte, relique, bouton secours affichage. Syntaxe du bundle vérifiée ; déploiement Pages et essais réels non confirmés. Jeu principal inchangé.

## 0.6.4 développement
Corrections pédagogiques : règle générale, application, correction et nouvelle tentative (a65c485, 0b14214). Grimoire : fiche du coffre découvert, emplacement, état et lien journal ; emplacement aussi dans journal et carte. Syntaxe vérifiée, tests navigateur à confirmer. Pas encore publié.

## 0.6.5 prototype progression obligatoire
Source 93a4cd8. Expert par défaut, quatre réglages PV/dégâts, sauvegarde du choix. Barrière forêt avant acquisition Plume, sorties et sélecteur verrouillés, neuf capacités existantes liées aux sections, journal contextualisé, compteur connaissances. Anciennes sauvegardes avancées sans prérequis repartent au niveau 0 (inventaire conservé). Prototype distinct : pas de nouveaux royaumes, boss spécifiques, ni nouveaux pouvoirs physiques. Tests ajoutés, CI à confirmer.

## 0.6.6
Accueil avant jeu, pause simulation, profil actif, gestion profils, difficulté persistante, musique session, aide et retour menu. Mode dev et autoplay de tests sans accueil. Source 18daba4. Tests adaptés, CI à confirmer.

## 0.6.7 prototype géométrie
Forêt : falaise de 250 px à x460, suppression des marches de contournement, suppression barrière magique. Désert : ravin élargi de x350 à x720, plateforme de réception y350. Guidage Noki. Faisabilité et absence de contournement non vérifiées en navigateur ; autres niveaux inchangés. Nouvelle sauvegarde de test recommandée.

## 0.6.8 prototype complet des épreuves
Épreuves de bouclier, lanterne, plongeon, orbe et soin avec états persistants ; Titan : épée et attaque haute ; Gardien : aimant et fenêtre de déplacement ; boss final : plongeon, orbe, épée. Certains obstacles restent des sceaux déclenchés par capacité, pas des simulations physiques. Syntaxe vérifiée ; équilibrage et parcours complet non validés. Publication isolée test-progression-068.

## 0.6.9
Prototype Gamepad API : paire Joy-Con détectée par identifiant, contrôleur standard combiné, état accueil, commandes jeu. Mapping brut dépend du pilote ; non testé sur matériel. Publication isolée test-joycon.

## 0.6.10
Navigation menus par stick, A valider, B retour, sélection des listes, répétition directionnelle, vibrations optionnelles (dégâts, mort, plongeon, boss, réussite), test vibrations. Matériel et mapping non vérifiés.

## 0.6.11
Forêt étendue à 5140 unités, falaise déplacée de 460 à 2200. Deux petits ravins, plateformes facultatives, ennemis et trésors générés, repères de mouvements. Révision géométrique : reprise de la forêt au départ si ancienne sauvegarde de position, acquis conservés. Syntaxe vérifiée, parcours réel non testé.

## 0.6.12
Désert étendu à 5450 unités, ravin à 2100, suppression du blocage invisible, retour sans dégâts après chute sans cristal dans le ravin, dash amélioré 23 frames. Quêtes explicites et bulles Noki multilignes, puzzle optionnel de deux miroirs (+12), descriptions équipement boutique et inventaire, animation +5 pièces des coffres ordinaires. Géométrie désert révisée, sauvegarde de position ancienne réinitialisée. Syntaxe vérifiée ; franchissement et ergonomie non testés.

## 0.6.13
Épreuves des zones 3,5,7,8,9 déplacées vers x1390–1530 ; indications de quête et commandes pour ces zones et les trois boss. Huit mini-énigmes à choix près des entrées, récompense unique +12. Descriptions arcanes et animation coffre des ailes. Les épreuves restent des sceaux et les nouvelles énigmes des QCM, pas des puzzles physiques. Syntaxe vérifiée, parcours non validé.

## 0.6.14
Personne et nombre agrandis, consigne pronom obligatoire dans un encadré contrasté, genre explicite sans donner le pronom attendu. Impératif sans pronom. Corpus et sauvegardes inchangés. Syntaxe vérifiée, affichage mobile non testé.

## 0.6.15
Maîtrise pondérée par type et longueur, seuils par pouvoir, couverture minimale être/avoir et personnes, priorité erreurs et révisions, bonus de révision espacée plafonné, progression affichée en points. Historique existant conservé, pouvoirs acquis non retirés. Dictées de phrases intégrées à la quête soin. Barème initial estimé, pas de chronométrage réel ni test navigateur.

## 0.6.16
22 cartes supplémentaires (dont paragraphe), durée indicative moyenne des réussites autonomes enregistrée localement, bilan par thème et échéances. Prototype plaque au sol activant un pont avec Noki, récompense unique, teinte Noki selon équipements. Tolérance déclenchement soin. Syntaxe vérifiée ; tests navigateur et parcours, ergonomie et calibrage à faire.

## 0.6.17
Bouton principal Valider / Réessayer / Suivant, maintien du thème et de la section, focus sur réponse suivante, Entrée au clavier, suppression du bouton Autre défi éloigné. Syntaxe vérifiée, essais mobiles à faire.

## 0.6.18
Barre de maîtrise au-dessus des exercices ciblés, points, pourcentage, récompense et distinction entre seuil atteint et couverture validée. Mise à jour à chaque réponse. Syntaxe vérifiée, rendu mobile à confirmer.

## 0.6.19
Temple des miroirs SVG interactif, rayon continu, cristal lumineux, orientations visibles et état résolu restauré. Courant du ravin bloque la traversée sans cristal (hors dev), conserve les tentatives de saut. Syntaxe vérifiée ; tests physiques et mobile nécessaires.

## 0.6.20
Ravin : exige dash amélioré actif vers la droite en vol au franchissement du courant. Échec renvoie au bord sans perte de vie, réinitialise tentative. Sortie exige validation du passage. Anciennes positions au-delà du courant sans validation replacées avant le ravin. Syntaxe vérifiée, physique à tester.

## 0.6.21
Courant permanent dans les deux sens, exige dash actif à chaque traversée indépendamment du drapeau de progression. Animation permanente. Retour après chute selon côté du courant. Syntaxe vérifiée ; essais physiques à effectuer.

## 0.6.22
Dictée : écoute à côté de la consigne, liste identifiée, typographie dédiée, réécoute libre. Cavernes : blizzard animé en premier plan, brume progressive et neige oblique, effet atténué après validation. Mécanique du bouclier inchangée. Syntaxe vérifiée, rendu à tester.

## 0.6.23
Deuxième falaise forestière, texture procédurale roche/mousse/racines sur blocs hauts. Courants de dash récurrents dans désert, glace, jungle, volcan, archipel et ombres, couleurs et noms thématiques. Géométrie forêt révision 3 : position ancienne réinitialisée, acquis conservés. Première étape de progression cumulative ; autres pouvoirs et parcours à tester.

## 0.7a
Prototype transversal : 21 branches (3 par région exploratoire), accès par Bas conditionnés aux pouvoirs, plateformes étagées, reliques uniques, retour rapide après découverte, suivi des branches dans la carte. Arènes conservées. Moteur horizontal existant, pas encore caméra verticale ni donjons complets. Révision géométrique : reprise au début de la région, acquis conservés. Syntaxe vérifiée, parcours non validés.

## 0.7b
Connexions cycliques entre les trois branches de chaque région après relique, accès conditionnés, carte schématique progressive, compteur reliques et défis expérimentaux. Vérification exécutée des 21 entrées et points de connexion sur plateformes, syntaxe JS. Pas de validation de parcours navigateur ; caméra verticale et donjons restent à réaliser.

## 0.7c
Sept branches basses étendues de 460 unités, caméra verticale, décor souterrain thématique, plateformes de retour, Noki suit la caméra. Vérification des coordonnées de chaque entrée, relique, défi et connexion sur plateforme et syntaxe. Pas encore de test navigateur ni de publication.

## 0.7d
Sept sanctuaires : plaque maintenue par Noki puis cristal à frapper, relique conditionnée à la résolution. Fragment unique +5 PV maximum par sanctuaire, persisté via rewards, soins et réapparition adaptés. Syntaxe vérifiée ; tests navigateur nécessaires. Mécanisme à états, pas encore simulation physique de caisses.

## 0.7e
Sanctuaires : activation finale thématique selon pouvoir (plongeon, miroir interactif, bouclier prêt, lanterne, magie, soin). Sept fragments énergie uniques dans les branches profondes, recharge dash amélioré de 45 à 24 frames, inventaire actualisé. Syntaxe vérifiée ; mécanismes à tester en jeu. Pas de simulation optique ou physique complète.

## 0.7f
Sept gardiens secrets optionnels dans les branches hautes : déplacement oscillant, attaque télégraphiée, PV selon difficulté, victoire unique persistée, 35 pièces et marque de collection. Prototype commun, pas encore IA distincte ni objet équipable. Syntaxe vérifiée, tests navigateur requis.

## 0.7g
Sept sanctuaires : caisse poussable horizontalement au sol, plaque de contrepoids, état résolu persistant, préalable au mécanisme Noki et à la relique. Pont visuel uniquement, pas de collision physique de pont ni simulation gravité de caisse. Syntaxe vérifiée, tests navigateur requis.

## 0.7h
Contrepoids ajoute une plateforme collisionnable persistante dans chaque sanctuaire. Trois runes équipables (racines, soleil, braise), une seule à la fois, effets PV/dash/dégâts gardiens. Syntaxe vérifiée ; plateforme non indispensable au parcours actuel, reprise exacte des snapshots avec plateforme dynamique à vérifier, tests navigateur requis.

## 0.7i
Sept runes, coûts 1–2, capacité 3 puis 4/5 après 3/6 gardiens. Effets bouclier, soin, magie, résistance ajoutés. Attaque magique marque désormais son activation même sans cible pour sanctuaire. Syntaxe vérifiée ; équilibrage et tests navigateur nécessaires.

## 0.7j
Sept mémoires narratives débloquées après gardien secret et mécanisme de sanctuaire, particules visibles à l’entrée de branche haute, interaction Bas, récompense unique 15 pièces, archives dans inventaire. Syntaxe vérifiée. Transformation locale visuelle seulement, pas encore nouvelles routes ou populations évolutives. Tests navigateur requis.

## 0.7k
Deux plateformes supplémentaires par branche après restauration régionale (42 au total), synchronisation au chargement et en jeu, sauvegarde référence plateforme du héros par index. Correction garde désert pour ne pas déplacer un héros en sous-zone. Syntaxe vérifiée ; anciennes sauvegardes dynamiques peuvent reprendre à l’entrée, parcours et collisions à tester.

## 0.7l
Sept PNJ à proximité du départ, interaction Bas, quêtes optionnelles liées aux découvertes existantes, état accepté/à rendre/terminé, récompense unique 30 pièces, suivi inventaire. Syntaxe vérifiée ; positions, dialogues et interactions tactiles à tester.

## 0.7m
Sept patterns de gardiens, zones de danger télégraphiées, invulnérabilité pendant attaque, phase accélérée sous 50 % PV. Syntaxe vérifiée ; équilibrage, accessibilité et collisions à tester.

## 0.7n
Audit CI : 5/6 tests statiques passaient, assertion corpus obsolète (42 au lieu de 64). Mise à jour des deux assertions et ajout contrôle géométrique des 21 branches. Nouvelle exécution à vérifier avant publication.

## 0.7o
CI 0.7n : étape statique réussie (7 tests). Ajout scénario navigateur avec sauvegarde préparée : sept plateformes dynamiques, rune racines, capacité, rechargement et erreurs JS. Résultat navigateur en attente.

## 0.7p
Audit code : ennemis et projectiles ne disparaissent plus à la limite verticale de surface dans les galeries profondes ; caisse suit la poussée et limite le chevauchement ; affichage recharge dash inclut rune. Syntaxe vérifiée, tests navigateur en cours.

## 0.7q
CI 0.7o : 7/7 statiques, 9/11 navigateur, restauration/runes réussie. Deux sélecteurs obsolètes corrigés : difficulté exacte et #profileClose (libellé Reprendre le jeu). Assertions fonctionnelles conservées. Nouvelle CI en attente.

## 0.7r
Deux scénarios Chromium tactile portrait 390×844 et paysage 844×390 : canvas dans viewport, ouverture/fermeture atelier, champ éditable et absence d'erreurs JS. Ne remplace pas Safari iOS ni clavier virtuel réel. CI en attente.

## Publication expérimentale 0.7r
CI 51432895914 réussie : 7 tests statiques et 13 navigateur. Aperçu autonome publié dans main/test-metroidvania-07/index.html, préfixe stockage academy-metroidvania07:, commit ec0e4e65f692620f092befdff5cfae125aa35576. Déploiement Pages non confirmé. Parcours intégral, équilibrage, Safari et manettes physiques non validés.

## 0.7s
Audit parcours : sortie de secours au fond des galeries, génération aérienne limitée au parcours principal, seuil de chute adapté hors lave, chute fatale avec réapparition 3 secondes même avec bonus de vitalité. Syntaxe vérifiée ; CI à confirmer. Aperçu 0.7r inchangé.

## Passation Noki — 23 décembre 2026
Ajout AGENTS.md et docs/PASSATION_NOKI.md, PLAN_NOKI.md, PEDAGOGIE_NOKI.md. Aucun changement de gameplay ou de publication. Reprise à la validation 0.7s puis vertical slice forêt. Dot/Codex à configurer par propriétaire ; aucune exécution autonome confirmée.

## 0.7t — P0 : reprise Noki et sécurité des sauvegardes (23 décembre 2026)
- Base development `ce7ff208cb780d46c3e50c63d13758ea527d6d79` : six commits purement documentaires après `cd13d7f213c2b2bcfc94d39d24a60ea2812ad4f0`. CI 0.7s run [51434298819](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51434298819) vérifiée dans les logs : 7/7 statiques, 13/13 Chromium. Aperçu 0.7r HTTP 200, empreinte identique au blob de main, préfixe `academy-metroidvania07:`. Main `ec0e4e65f692620f092befdff5cfae125aa35576` inchangée.
- Correction : ne plus remplacer un secours valide par une sauvegarde principale corrompue; détecter une progression invalide avant import. Conserver les identifiants numériques historiques des récompenses de boss (3, 5, 9), qui pouvaient provoquer des erreurs d’inventaire et de vitalité, et autoriser leur transfert. Aucune modification des clés ou du format versionné.
- Tests locaux exécutés réellement : 9/9 statiques et 15/15 Chromium (dont secours corrompu, quota simulé, récompense de boss préparée, import refusé puis copie distincte). Aucun profil réel. CI de 0.7t à confirmer avant publication. Le parcours et les combats de boss réels, la reprise exacte d’un monde malformé, le QR/caméra et le rollback physique n'ont pas été validés par ces tests.
- Reprise suivante : lire la CI du prochain commit de development; audit P0 des snapshots de monde et import malformé en profondeur, puis parcours normal des chutes et checkpoints, lave, portes, boss et retour marchand. Vérifier migration/rollback et absence de perte de progression avant P1. Ne pas solliciter l’enfant. Ne modifier ni main, ni les dépôts originaux.
- Confirmation CI de 0.7t : commit `51e6f8fdb5feabc8415576593d5ce820506341f4`, run [51442549248](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51442549248), logs : 9/9 statiques et 15/15 Chromium, aperçu ZIP généré. Aperçu 0.7r public téléchargé (HTTP 200, empreinte Git vérifiée), puis exécuté depuis une copie locale : profil fictif, aucune erreur JS, clés isolées exclusivement `academy-metroidvania07:`. Le navigateur distant direct a renvoyé ERR_EMPTY_RESPONSE; aucun essai iOS réel.

## 0.7u — P0 : chutes et secours des galeries
Rétablir la pénalité historique non fatale de 25 PV (35 dans la lave du volcan), sans retirer le seuil de chute adapté à la profondeur; une chute reste mortelle si la vitalité ne suffit pas. Retour checkpoint, annulation de la ruée/plongeon en cas de chute non létale. Ajouter le panneau visible « Bas · Sortie de secours » au fond de chaque galerie profonde, en conservant la sortie ajoutée par 0.7s. Tests locaux 9/9 statiques et 19/19 Chromium (47,9 s navigateur); quatre nouveaux cas : chute avec vitalité bonus, chute létale puis réapparition, lave et sortie de secours par commande Bas. Les snapshots sont fictifs et préparés, pas un parcours intégral. CI de 0.7u à vérifier. Ne pas publier. Prochain lot P0 : validation profonde des snapshots/import et reprise dynamique, migration/rollback, portes/combats/économie par parcours sans dev; puis P1.
- CI de 0.7u confirmée : commit `5420e0a9137e62bf1a3c8cf7f857a80316253378`, [run 51443282847](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51443282847), logs 9/9 statiques, 19/19 Chromium (47,8 s) et ZIP créé. Inspection visuelle locale du panneau au fond de la galerie : texte présent, Noki peut en masquer une partie; lisibilité à améliorer lors de P4. Main vérifiée inchangée. Aucun candidat enfant.

## 0.7v — P0 : reprise des snapshots et protection des profils illisibles (24 décembre 2026)
- Validation séparée des données durables et de l'état dynamique (héros, plateformes, ennemis, objets, boss, projectiles, compteurs). Un snapshot local invalide ne doit pas annuler l'argent, les pouvoirs, l'historique ou les récompenses. Refus des imports récents malformés avant création de copie. Reconstruction du monde depuis la géométrie connue; remappage des références par identité des plateformes, y compris réordonnancement des plateformes restaurées et anciennes géométries incompatibles. Les contrôles et couleurs ne sont plus écrasés par le fichier importé, le trésor s'affiche en texte. Migration documentée des anciens snapshots sans onIndex (plateforme embarquée), retour sûr si incompatible.
- Conservation du dernier secours positionnel valide même après répétition de sauvegardes dégradées. Si les deux copies sont illisibles, arrêter toute écriture de ce profil et de la clé scolaire historique; proposer export de récupération brut et profil distinct. Aucun changement de format d'export normal, aucune clé supprimée.
- Relecture indépendante du lot et audit QR/profils, en parallèle de la conception du graphe forêt. Voir STUDIO_NOKI.md et FORET_P1.md. Tests locaux : 10/10 statiques et 24/24 Chromium (1,4 min), puis scénarios ciblés après les derniers ajustements de récupération/migration. Dix snapshots fictifs de niveaux 0 à 9 générés dans le navigateur et acceptés par le validateur. CI à vérifier; aucune publication.
- Prochain lot P0 : collisions UUID/profils et concurrence des onglets (reproduites), annulation QR asynchrone, limites de décompression, doublons, export lorsque quota saturé. Puis parcours normal et P1. Les tests de migration sont synthétiques; compatibilité physique et rollback vers anciennes versions restent à vérifier.
- CI de 0.7v confirmée : commit `4d9bd66bc4c098fe7097d98dd97cfe2f90bcf3a4`, [run 51550534772](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51550534772), logs 10/10 statiques et 24/24 Chromium (1,4 min), ZIP généré. Derniers scénarios de récupération/migration inclus.

## 0.7w — P0 : profils, transferts et QR (24 décembre 2026)
Deux modules autonomes développés en parallèle dans deux espaces distincts, puis intégrés et relus : `modules/saves/profiles.js` (allocation UUID sans collision connue, détection des index/états obsolètes, garde des écritures primaire/secours et historique legacy) et `modules/saves/qr.js` (ACA1 inchangé, fragments désordonnés, doublons idempotents, rejet contradictions, décompression bornée à 2 Mo UTF-8 strict). L'annulation QR reste prise en compte après décodage, arrêt de caméra et garde de session après chaque attente. Les exports en mémoire ne dépendent plus d'une écriture locale réussie; ordre primaire puis historique séparé, erreur de quota transitoire non confondue avec un conflit. Les contrôles localStorage sont optimistes, pas une transaction atomique : une course exacte entre check et write reste possible. Aucun nouveau composant externe; licences QR existantes vérifiées, voir LICENCES.md.
Tests locaux 29/29 Node, 28/28 Chromium sur le lot intégré avant derniers scénarios, puis 5/5 ciblés après revue (dont quota transitoire, gestion profil, historique scolaire). Scénarios de collision et onglets reproduits puis corrigés, export malgré quota, annulation QR simulée; un véritable QR photo/caméra et Safari iOS restent à tester. CI de la révision finale à vérifier (31 scénarios Chromium attendus). Main intacte, aucun candidat enfant. Reprise : contrôle de la CI, parcours P0 par commandes normales et migration/rollback, puis graphe P1-A selon FORET_P1.md.
- CI 0.7w confirmée verte : commit `eefea15c82e7459281238e952d120ed7a9bd0e05`, [run 51551846635](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51551846635), logs 29/29 Node, 31/31 Chromium (2,0 min) et ZIP créé. Main `ec0e4e65f692620f092befdff5cfae125aa35576` inchangée. Exploratoire supplémentaire sans mode dev ni injection : profil neuf, accueil→journal→atelier, 8 réponses autonomes correctes via UI (réponses automatisées depuis le corpus), achat de Plume, sortie marchand, reload : Plume conservée, 8 connaissances, 14 pièces, 0 erreur JS. Durée de simulation non représentative d'un joueur. À transformer en scénario navigateur permanent, puis vérifier géométrie des falaises, retours, portes et boss. Reprise programmée matin et après-midi selon disponibilité, un bilan utilisateur par jour au plus.

## 0.7x — premier graphe adulte de la forêt (24 décembre 2026)
- P0 critique : un saut + ruée contournait la falaise à x2200 sans Plume; séquence reproduite en jeu normal, y125 seul également franchissable avec Bottes + Cristal depuis x1540/y250. Falaise relevée à y125 et appui x1540 abaissé y310, testés sans pouvoir et avec dash amélioré + bottes puis double saut Plume seul et retour. Pas de mur invisible ajouté pour cette falaise. Révision géométrique forêt 6→7, indices des plateformes/38 butins conservés; table des 56 gemmes historiques gelée (deux gemmes du plateau relocalisées et une abaissée), pour éviter décalage d'IDs et double crédit. Snapshot incompatible reprend à l'entrée avec progression durable intacte. Retour/échange ancien aperçu↔nouveau testé sur données fictives, limites boss numérique ancien format.
- Graphe P1 adulte : sept salles A/R/C/H/G/S/D, passages explicites, carte progressive et caméra locale, checkpoints par salle, stockage additif roomId/graphRev, anciens drapeaux préservés. Grottes depuis ruines sans pouvoir, canopée et sanctuaire avec Plume, raccourcis facultatifs. Sanctuaire : caisse, plaque Noki et attaque basique donnent la clé du donjon indépendante du vieux sceau; porte visible, retour ouest libre, anciens profils `cleared:0`/sceau restent ouverts. Donjon initial sans boss dédié. Aucun état de salle importé dans le vide inter-slots ne doit passer, fallback sûr. Étiquettes, consignes et carte adaptées; pas de finition graphique/sonore.
- Trois agents indépendants pour QA route, graphe et empaquetage; retours intégrés après tests. Préparation adulte et stratégie Noki Adaptive Learning documentées séparément. Générateur aperçu autonome avec stockage play/dev et namespace propre, aucune réécriture source, QR désactivé dans l'aperçu isolé pour éviter scripts distants. Protocole PROTOCOLE_ADULTE_01.md. Tests statiques locaux 41/41; premier passage complet Chromium 40/42 (timing sous concurrence sur simulation volcan et sanctuaire), assertions maintenues, horloge virtuelle et observation immédiate ajoutées, 2/2 retests ciblés verts. Scénarios normal depuis profil neuf (économie/Plume, grottes, falaises, porte canopée et retour) et fixtures fictives pour portail sanctuaire, caisse/plaque/frappe réelle, porte/clé et sortie. CI finale à vérifier avant publication. Le parcours humain complet, la durée/plaisir, Safari/manettes/caméra réels et QA de l'ensemble des autres royaumes restent ouverts. Aucun enfant, aucune modification stable.
- CI 0.7x confirmée : commit testé `3ae332061696ad75ae705201a23299d2d44760c5`, [run 51585748687](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51585748687) : 41/41 Node, 42/42 Chromium, générateur 10 modules et artefact. Relecture indépendante suivie du **parcours intégral sans dev/injection** sur profil fictif Expert : A/R/G (descente et retour secours), 8 réussites autonomes via UI et achat Plume, C/H/retour, S (caisse, plaque Noki, attaque réelle), C, D, sortie niveau 1; `cleared:0`, `forest:gate:opened`, 7 salles, Plume seule et 38 pièces, aucune erreur JS. Rejoué localement avec assertions, résultat concordant. Script manuel reproductible `docs/forest-full.manual.cjs` (serveur local port 8091, Playwright, horloge virtuelle, non inclus dans CI), aucune mesure humaine.
- Premier [aperçu adulte 01](https://al97244800.github.io/duo-adventure-academy/test-foret-adulte-01/) publié le 24 décembre après tests. Bundle régénéré du commit CI, blob SHA `1e1a01e44156c94af4cf2a3e877faf10b81c7cc2`. Test local mobile simulé 390×844, réseau externe bloqué : 7 salles, 0 erreur JS, clés stable/ancien/dev inchangées, namespace `academy-preview:foret-adulte-01:play:` et QR désactivé. Test échange/retour local synthétique 1/1 vert. Commit main `acabb586c5664456eedeb2d4bd0021ace3f1cfe9` ajoute uniquement `test-foret-adulte-01/index.html` et `LIRE-MOI.txt`; racine stable blob `168bb58576f1047fc7a2c563f6a092ff7b2e8af9` inchangé. HTTP 200 vérifié avec empreinte identique. Lien adulte transmis avec limitations et protocole. Ne pas remplacer cet aperçu pendant l'essai; poursuivre sur development et publier futures versions sous dossiers/namespaces distincts. Aucune version enfant ni nouvelle dépense.

## 0.7y — Donjon : premier gardien et socles NAL (24 décembre, session après-midi)
- P2 : Gardien des racines dédié à la dernière salle, anticipation de l'onde 54 frames (~0,9 s à 60 fps), impact et récupération visibles, saut pour esquiver puis attaque classique lorsque le cœur s'ouvre. Plume seule suffisante; retrait libre, mort et retrait réinitialisent le combat, reload partiel conserve les PV et redonne l'avertissement. Victoire persistante `forest:donjon:guardian`, +25 pièces uniques; sortie exige la victoire sauf `cleared:0` historique, préserver accès acquis. Dessins Canvas originaux, aucun média ajouté. Relecture indépendante a identifié décalage d'une frame collision/rendu, corrigé; journal explique le gardien.
- QA ergonomie indépendante : raccourci J avant lancement reproduit, atelier masqué derrière accueil. Corrigé par garde du menu et des panneaux. Texte de carte clarifié, reprise départ confirmée et étiquetée, pictogrammes accessibles et conseil paysage. L'écran portrait reste trop petit et certaines cibles tactiles de HUD trop étroites : chantier P4, non réglé par ce lot.
- NAL : deux prototypes purs non raccordés : `modules/lumea/adaptive/mastery.js` (preuves autonomes, aidées, révisions et transfert) et `import-schema.js` (brouillon Parent v1 strict, huit familles pilotes). Quinze tests ajoutés (10 maîtrise + 5 proposition), revues indépendantes et essais adverses. Aucune écriture, connexion, import en jeu, changement de sauvegarde ou de seuil des pouvoirs. Voir `NAL_MASTERY_PILOTE.md`, `DUO_PARENT_AVENTURIER.md`. Aucune donnée réelle ni nouvelle dépendance.
- Travail en parallèle sur espaces distincts, intégration et vérification. Le premier aperçu adulte 01 et la racine stable demeurent inchangés. Ne pas solliciter l’enfant. Vérifier parcours intégral et CI du lot intégré avant tout nouvel aperçu isolé; prochaine tranche puzzles/ergonomie, charte, retour adulte et adaptateur des identifiants NAL sans collision.
- Rejeu intégré du parcours complet sans dev ni injection (horloge virtuelle, profil fictif Expert) : 7 salles, Plume seule, clé S, Gardien vaincu, `cleared:0`, niveau 1, 62 pièces, aucune erreur JS. Les tests de laboratoire du gardien ont observé dégâts si l’onde n’est pas évitée, invulnérabilité pendant garde, attaque pendant récupération, reload avant et après victoire, défaite/reprise et sortie historique sans récompense nouvelle. `npm test` intégré : 57/57. CI et test navigateur complet à confirmer; pas de mesure humaine.
- Tests Chromium intégrés : 46/46 (2,1 min, trois workers); 103 tests automatisés locaux au total. Contrôle séparé de transfert/retour avec données fictives : variante temporaire de `tests/preview-rollback.manual.cjs` ciblant `test-foret-adulte-01/index.html`, préfixe `academy-preview:foret-adulte-01:play:` et fixture `forest:donjon:guardian`, `cleared:0`; 1/1 vert, 83 pièces, Plume et récompenses/historique/crédits conservés, sept clés stables intactes et aucune erreur JS. C'est une preuve de conservation durable synthétique, pas de capacité de la version 0.7x à reprendre exactement un combat 0.7y. Main vérifiée `acabb586c5664456eedeb2d4bd0021ace3f1cfe9`; aperçu adulte 01 recontrôlé HTTP 200 et blob `1e1a01e44156c94af4cf2a3e877faf10b81c7cc2` intact. Aucun aperçu 02 publié.
- CI 0.7y confirmée : [run 51601620246](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51601620246), job 159491542906, commit testé `bf5919e37a87fab9ef01ab9d424ed723b472c4b7` : logs réels 57/57 Node, 46/46 Chromium (2,1 min), générateur 10 modules et artefact expérimental 17774392742. Pas de nouvelle publication publique; l'adulte garde le lien 01. Le prochain lot doit privilégier lisibilité/ergonomie et énigmes, puis NAL progressif. Les warnings Node des Actions sont non bloquants; évaluer leurs mises à jour gratuites par lot séparé, sans élargir les permissions.

## 0.7z — Forêt : identité, exploration, confort et calendrier (25 décembre matin)
- Direction « Les Carnets des Racines » : 7 fonds Canvas originaux distincts par salle et décor de grotte à deux profondeurs. Cache paresseux (environ 11,2 Mio RGBA hors surcharge), un drawImage/frame pour le fond, pas de média externe, modification de collision ou nouvelle animation. Captures Chromium de toutes les salles/390×844 et 844×390 par agent art, tests de fonds distincts; la qualité humaine et FPS réel restent ouverts. Palette mate à contraste amélioré, pas conformité d'accessibilité totale.
- Écho des racines : énigme optionnelle dans G où l'eau passe de pluie vers racines puis feuilles; trois panneaux, deux indices gradués, essai/échec sans perte, +12 pièces uniques `puzzle:forest:water`, rejouable et retour possible sans pouvoir. Test en commandes normales depuis profil neuf A→R→G→fond, erreur, indices, succès, reload et retour R. Ne touche ni crédits anciens ni géométrie.
- HUD tactile compact, commandes ≥44×44 px ; cinq tailles simulées, vérification des centres/occlusions et accès école, journal, carte, inventaire, profil, boutique, menu et stèle par maintien tactile. Réglages regroupés dans menu; reprise départ confirmée, choix direct des régions déverrouillées conservé (y compris déjà débloquées non visitées), destinations verrouillées refusées. Portrait conserve ratio 800×460, héros encore petit; confort Safari/appareils réels à vérifier, pas de changement de caméra.
- Pédagogie existante : sélectionner révisions réellement dues, ne pas reporter une échéance par répétition précoce; pas de bonus avant rappel différé. Révisions historiques ne sont pas effacées à cause d'un import; règle historique de remise à zéro du bonus de révision après erreur maintenue (pouvoir acheté jamais retiré). Jour civil local et pas de repli sur conjugaisons futures avant première échéance ou section hors date; mots/remédiation existants inchangés hors intervalle corrigé. Les deux historiques `stage/due` et `masteryReviews/masteryDue` restent distincts avant convergence NAL. Tests unitaires et interface; seuils/économie Plume inchangés. Nouvelle date additive de dernière preuve/erreur; format de sauvegarde reste compatible.
- NAL : `skills.js` pilote non raccordé : 1517 IDs exacts réversibles, sans collision (max 58 caractères), catalogue d'éligibilité des 1297 conjugaisons J-1/J, 156 mots (choix parent explicite) et 64 remédiations facultatives. Taxonomie pilote 8 compétences d'import et familles conservatrices. Voir NAL_SKILLS_PILOTE.md, aucune preuve fabriquée depuis historique, aucune API/donnée réelle ou dépendance. Relecture indépendante du calendrier et des 11 tests purs ajoutés.
- Vérification locale et CI à confirmer sur lot intégré. L'aperçu adulte 01, version stable et autres dépôts ne sont pas modifiés. Travailler par nouvelles versions isolées seulement; préserver les profils. Planning communiqué le 25/12 : deuxième aperçu adulte souhaité 27–30/12 ou plus tôt après preuves, candidate enfant 8–15/01 uniquement si validée humainement.
- Rejeu intégré du parcours complet normal (horloge virtuelle, profil fictif Expert) : 7 salles, Plume seule, clé S, Gardien vaincu, `cleared:0`, niveau 1, 74 pièces, aucun JS. La nouvelle énigme n'est pas exigée; scénario dédié 1/1 vert. QA indépendante intégrée : 2/2 Chromium (320×568, 667×375), parcours neuf G au clavier et commandes de l’énigme par taps, gain unique, reload et retour R. Le contrôle date civile a passé deux fuseaux additionnels; aucun matériel réel ni plaisir/durée humaine mesurés. Node intégré 68/68.
- Suite intégrée Chromium 57/57 (2,1 min), total 125 tests locaux. Relecture indépendante intégrée : 6 contrôles tactiles supplémentaires (deux tailles), y compris puzzle et menu secondaire. Échange synthétique 01↔02 (variante temporaire de tests/preview-rollback.manual.cjs avec préfixe 01 et les drapeaux `puzzle:forest:water`, `forest:donjon:guardian`, `cleared:0`) : 1/1 vert, historique/83 pièces/pouvoirs/drapeaux préservés, 7 clés stables intactes. Rejoué aussi sur HTML autonome 02 (réseau extérieur bloqué, profil fictif, horloge virtuelle) à sept salles + Plume + Gardien jusqu'au niveau 1; zéro JS. Mobile Chromium 390×844, 7 salles, QR désactivé, quatre clés sentinelles stable/ancien/dev intactes. Blob du bundle `21475124b05a4ba7e7a0a8916c8b96ed303321f4`, namespace `academy-preview:foret-adulte-02:play:` et `:dev:`.
- CI 0.7z confirmée : [run 51751795700](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51751795700), job 159986160718 et commit testé `a3843c3839fd5b9d40ff8fc55913d92f3bea9df6`, logs réels 68/68 Node, 57/57 Chromium (2,3 min), générateur 11 scripts et artefact 17835830035. Nouveau commit main `4c1ac449ba6e9d830f7d7297f1f3fef33ccbcfe7` : diff comparé avant écriture, n'ajoute que `test-foret-adulte-02/index.html` et `LIRE-MOI.txt`, sans modification de racine ni anciens aperçus. Déploiement Pages à vérifier avant annonce.
- Aperçu adulte 02 publié et URL effective [test-foret-adulte-02](https://al97244800.github.io/duo-adventure-academy/test-foret-adulte-02/) : HTTP 200 et blob conforme `21475124b05a4ba7e7a0a8916c8b96ed303321f4` le 25/12, 9h05 France. 01 HTTP 200 et blob inchangé `1e1a01e44156c94af4cf2a3e877faf10b81c7cc2`; racine main `168bb58576f1047fc7a2c563f6a092ff7b2e8af9` inchangée par comparaison des deux commits main. Protocole PROTOCOLE_ADULTE_02.md. Les deux aperçus ont namespaces indépendants, préserver leurs URL et profils. Aucune version enfant ni nouvelle dépense.

## 0.8a — Confort, lisibilité et combat alterné (25 décembre après-midi)
- Gardien : deuxième phase à mi-vie alternant l'onde au sol (saut) et les ronces hautes (rester au sol), annonce et chevrons haut/bas, mêmes 54 frames avertissement, 14 impact, 88 récupération, pas de PV supplémentaires; ronces 14 dégâts contre 18 onde avant difficulté. Aucun nouvel objet ni champ de sauvegarde; retrait/mort/reload conservent comportement précédent (reprise PV partiels, clock redémarre avec annonce). Les anciens `cleared:0` exemptés et récompense unique. Équipement puissant peut raccourcir la phase, volontairement. Tests ciblés réels : garde/attaque, esquive et mauvaise décision, reload, historique, mort/reprise. Le plaisir/équilibrage humain restent ouverts.
- Noki : paroles de forêt déplacées du canvas vers zone de message, conseils de salle contextuels; plus d'invitations périodiques à l'école dans la forêt ni félicitations répétitives qui masquent une consigne. Journal distingue objectif principal et découvertes facultatives, deux niveaux d'indice révélés sur demande et adaptés aux états de salle; aucun élève étiqueté, aucun changement de récompense ou de route. Les messages en paysage se placent en haut à droite sous HUD (aucun masquage tactile ni du sol observé sur deux tailles; ils peuvent couvrir un décor haut droit). Zone de statut annoncée poliment. Aucun changement de sauvegarde.
- Portrait : loupe secondaire facultative, dans bande vide sous la vue principale (240×100 montrés jusqu'à 300×125 à 390×844, grossissement mesuré ~2,56× dans état initial); vue principale, collisions, caméra logique, coordonnées et commandes conservées. Masquée sans place (320×568), PC et paysage. Test de pixels, Noki, déplacement, toggle et non-recouvrement; ce n'est pas un zoom du monde et le confort physique reste à valider.
- Accessibilité : choix local automatique/appareil, mouvement réduit ou standard, clé additive `academy-motion-v1` isolée par générateur. Réduction des effets décoratifs (particules, bonus animé, flottement/étincelles Noki, clignotement d’invulnérabilité remplacé par anneau stable); aucune animation de combat utile supprimée, pas de garantie globale sur tout mouvement/flashes. Préférences et gain de pièces testés via atelier. HUD affiche vrais PV max et pourcentage, recharge réelle partage la fonction `dashRecharge`, bars bornées; inventaire distingue gardien principal et secrets (capacité de runes historique non diminuée). Test synthétique 115 PV/énergie, compte secrets et cooldown observé.
- NAL : `modules/lumea/adaptive/assessment.js` pilote non raccordé, observation explicable de différences (homophones/terminaisons, accords, temps/personne si non ambigu, accents), `review`/`unassessed` en cas d'incertitude; sorties immuables code/indice, jamais texte brut, note, diagnostic ou mise à jour de maîtrise. 1517 corrigés vérifiés, tests variantes et navigateur scripts classiques; voir `NAL_ASSESSMENT_PILOTE.md`. Aucune copie réelle, API, dépendance ou coût. Relecture indépendante du module et de l'intégration.
- 75 tests Node locaux, tests navigateur intégrés et replay à confirmer. Aucune publication supplémentaire : 01 et 02 restent volontairement inchangés durant l'essai adulte. Ne pas solliciter l’enfant. Prochaine tranche : variété de l'exploration, articulation quêtes/énigmes et rythme; retours adultes avant toute candidate enfant. Sans retour humain, aucun score de plaisir ni durée annoncés.
- Rejeu intégré du parcours complet normal (horloge virtuelle, profil fictif Expert) : 7 salles, Plume seule, clé S, Gardien avec alternance vaincu, `cleared:0`, niveau 1, 62 pièces, aucune erreur JS. 8/8 tests ciblés UX initiaux puis 4/4 retest renforcé portrait (tap direct Noki et contrôle message lors d’apparition de la stèle). 75/75 Node, générateur 11 scripts local vert; aucune preuve humaine ni publication.
- Suite navigateur intégrée 66/66 (2,3 min), 141 tests locaux au total; dernier retest renforcé portrait 4/4. Échange synthétique 02↔0.8a (variante tests/preview-rollback.manual.cjs, préfixe 02 et flags du gardien/énigme) 1/1 vert : historique/83 pièces/pouvoirs/drapeaux préservés, sept clés stables intactes et zéro erreur JS. Main `4c1ac449ba6e9d830f7d7297f1f3fef33ccbcfe7` intacte, aperçus 01 et 02 HTTP 200 et empreintes d'origine vérifiées. Code development `66bc1ef68e0e0edba2288237126dd83f3ad690ee`, CI 51797481190 en cours. Ne pas publier 0.8a seul.
- CI 0.8a confirmée dans logs : [run 51797481190](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51797481190), job 160132744238, 75/75 Node, 66/66 Chromium (2,6 min), générateur 11 scripts et artefact 17853561199. Development uniquement, aucun nouveau dossier public. Preuves de replay et échange synthétique ci-dessus; confort, difficulté, plaisir et durée non validés humainement. NAL observation reste pure non raccordée.

## 0.8b — Exploration facultative et accueil de la Plume (26 décembre matin)
- Canopée : trois balises à réactiver sur les plateformes existantes, dans n'importe quel ordre, sans minuterie; indices Noki et fragments de récit, état durable via 3 drapeaux additifs dans les récompenses existantes et gain unique de 10 pièces. Aucun changement de géométrie, passage principal ou exigence. Test depuis profil fictif neuf avec clavier et atelier normaux, Plume seule, répétition et reload sans double gain. Les anciennes sauvegardes n'ont pas besoin de cette découverte.
- Accueil : mission Plume directement depuis l'atelier Noki, sans popup ni obligation; journal explicite compétence, prix, portefeuille et double saut; entraînement fractionnable et maîtrise conservée (indication après une réponse puis reload). Correction du message annonçant prématurément la forêt terminée. Seuils et progression historique inchangés.
- NAL : sélecteur pur `modules/lumea/adaptive/selection.js` (rappels dus, consolidation, transfert inédit candidat, calendrier strict, pause/changement après deux difficultés, exclusion facultative). Non raccordé au jeu, aux sauvegardes et au Parent; ne fournit aucune preuve, note, récompense ou accès. Relecture indépendante et 29 tests NAL verts (7 nouveaux), voir NAL_SELECTION_PILOTE.md. Une compétence en consolidation peut dominer le choix; prévoir diversité/rythme lors de l'intégration humaine. Aucun réseau/dépendance/production scolaire réelle.
- Premier échantillonnage de cadence 0.8a : ~59,6–59,8 fps à l'arrêt sur trois dimensions Chromium et 46,6 fps portrait CPU ralenti ×4 (p95 33,4 ms), script réutilisable et limites dans CHARTE_FORET.md. Pas une mesure matérielle iPhone/iPad. Aucun média externe ajouté ni coût.
- Suite locale 82/82 Node + 68/68 Chromium (2,3 min), puis 1/1 test canopée renforcé (reload intermédiaire après deux balises, toucher simulé CDP 390×844, cible ≥44 px, gain unique et reload final). Générateur 11 scripts vert. Replay intégral normal sans dev ni injection : sept salles, Plume seule, clé S, Gardien vaincu, sortie niveau 1, 75 pièces, aucun JS. L'outil de rollback a maintenant le mode reproductible `ACADEMY_PREVIEW_MODE=adult02` ; 1/1 vert, échange synthétique 02↔0.8b, 83 pièces, historique, drapeaux balises et gardien, 7 clés stables intactes. Main 4c1ac449ba6e9d830f7d7297f1f3fef33ccbcfe7, racine et deux aperçus (HTTP 200 + empreintes) inchangés. CI à confirmer. Aucune publication supplémentaire.
- CI finale 0.8b confirmée dans logs : [run 51919627412](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51919627412), job 160523549842, commit `45fde584a15900012d0eb1ea1e190239603a6264` : 82/82 Node, 68/68 Chromium (2,6 min), générateur 11 scripts et artefact 17900694661. Total 150 tests CI. Répétition cadence 0.8b dans CHARTE_FORET, aucun résultat humain inféré. Préserver les deux aperçus publics; le 02 reste l'aperçu adulte à tester. Suite : restauration visible et récit du Carnet des racines, puis ajustements aux retours adultes.

## 0.8c — La forêt se souvient (26 décembre après-midi)
- Les restaurations de G/H/S/D deviennent visibles : eau lumineuse dans les parois, silhouettes d'oiseaux, rosace gravée et feuilles/fleurs du donjon. Booléen dérivé des gains/drapeaux existants et un canvas par salle, régénéré seulement à la bascule, mouvement réduit inchangé. Aucun changement de collision/fichier d'assets. Test hash et cache avant/après/inversion et G profonde; Écho G joué normalement, rendu restauré et reload. Relecture indépendante sans P0/P1 concret.
- Récit contextualisé par Noki, conseils après succès, Carnet des racines à six lignes de découvertes dérivées uniquement des récompenses exactes, aucun état supplémentaire ni gain. `cleared:0` historique conserve fin et accès, sans attribuer de secrets. Contrôles indépendants des indices et du défilement/retour tactile 320×568, 667×375 et 390×844 : 3/3. Aucun changement d'exigences pédagogiques.
- NAL : module pur `parent-journal.js`, revue locale explicitement confirmée, sélection/correction avant approbation, provenance, journal borné 100 lots/1000 lignes sans éviction, dédup à nouvel ajout, suppression exacte ligne/lot/tout, sans stockage, réseau ou preuve de maîtrise. 16 tests combinés (11 nouveaux); relecture indépendante, limite 1000 lignes vérifiée. Aucune donnée réelle, aucun formulaire branché au jeu. Les appels JS locaux supposés de confiance, validation de forme ne prouve pas l'authenticité d'une approbation. Voir NAL_PARENT_JOURNAL_PILOTE.md.
- Premier smoke WebKit 26.0 Linux simulé 2/2 (390×844 / 844×390), commandes ≥44 px, journal/carte, mission Plume avec une réponse, sauvegarde après reload, aucune erreur JS. Installation locale temporaire via paquets Debian officiels, sans privilège, coût ou dépendance du jeu. Ce n'est pas Safari sur appareil réel, détails et script dans CHARTE_FORET.
- Suite locale Node 93/93; premier passage Chromium 69/70 (ancien libellé minuscule « coffre des ailes » remplacé par « Coffre des ailes » dans le Carnet, assertion exact réadaptée sans l'affaiblir), retest 4/4 (journal et 3 tailles tactiles), total 73 tests navigateur après ajout mobile. Échange synthétique 02↔0.8c 1/1 vert (historique, 83 pièces, drapeaux et 7 clés stables préservés), génération 11 scripts et empreintes HTTP de 01/02 et racine main intactes. Rejouer parcours intégral et vérifier CI finale. Protocole préparatoire PROTOCOLE_ADULTE_03.md, aucun 03 publié à ce stade.
- Replay intégral sans dev/injection Chromium (7 salles, Plume seule, clé S, Gardien, niveau 1, 75 pièces, zéro JS). Première exploration WebKit Linux complète : arrêt du script au seuil du Gardien après mort sous faible vie, pas de régression de sauvegarde identifiée. Script manuel paramétré `ACADEMY_BROWSER=webkit` et reprise normale prévue si mort à l'approche, sans injection ni changement des assertions finales. Rejoué sur Chromium et WebKit : tous deux verts, WebKit 63 pièces, 7 salles et mêmes acquis/clef/victoire/sortie, zéro JS. Ce succès ne démontre ni stabilité statistique des combats ni confort réel iOS.
- CI finale 0.8c confirmée dans logs : [run 51959195120](https://github.com/AL97244800/duo-adventure-academy/actions/runs/51959195120), job 160648329827, commit `18b0b0121305d5f490f760a2dcd00026826411e9`, 93/93 Node, 73/73 Chromium (2,6 min), générateur 11 scripts et artefact 17916333478. Total 166 tests CI. Aucun nouvel aperçu publié ce soir; préparation 03, priorité prochaine reprise : obtenir bundle autonome 03, preuve hors réseau et namespace puis publier chemin isolé si preuve complète; intégrer retours adultes. NAL Parent non raccordé, aucun test enfant, budget zéro.
