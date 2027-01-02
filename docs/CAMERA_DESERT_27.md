# Directive 27 — premier pilote caméra commune sur le Désert

La caméra protégée de la forêt est réutilisée par le Désert : un seul calcul du couloir tactile réel, une fonction de suivi horizontal et une fonction de clamp, alimentées par des limites de zone. La forêt garde le graphe A/R/C/D et ses salles isolées ; le Désert garde `mainWidth=5450` et les trois anciennes branches de 800 unités. Aucune duplication de contenu, changement des portails/positions, collision, économie, cadence de jeu ou schéma de sauvegarde. En boutique et dans les autres royaumes la caméra historique reste utilisée. La caméra sérialisée du Désert est bornée à son segment, jamais la marge visuelle hors terrain ; reprise des profils précédents conservée. Le recadrage horizontal de sécurité fonctionne au changement de périphérique et après retour/respawn, le suivi vertical legacy des branches reste inchangé.

Le rendu du monde est **clippé aux limites physiques de la zone courante** et ne montre ni objet, ennemi, porte ni terrain d'une autre branche. Les marges affichent seulement le fond désert historique non jouable ; dans la Crypte, son dégradé profond se prolonge au-delà de la zone afin d'éviter une cassure sombre, sans dessiner une seconde fois le monde ou révéler un autre niveau. FOV réel 800×460 inchangé : l'étude largeur du 29 décembre existe séparément, ne pas l'activer sans mesure latence/performance et QA.

## Mesure avant/après, même profil fictif et scène
| Viewport simulé | Centre héros CSS avant→après | Bord droit zone joystick | Surface de scène inchangée |
|---|---:|---:|---:|
| 844×390 | 115,09→283,63 px | 164,97 px | 678,26×390 |
| 667×375 | 38,39→200,46 px | 140 px | 652,17×375 |
| 390×844 | 18,53→115,44 px | 140 px, mais pad hors image verticalement | 390×224,25 |

Le centre du héros se retrouve hors de la zone tactile latérale en paysage alors qu'il était sous joystick au départ ; en portrait, hors superposition verticale et dans le couloir logique. Captures avant/après `comparatif-camera27.png`. Même échelle, pas d'étirement ni nouveau décor/charte du Désert.

## Preuves Chromium
4/4 nouveaux tests `tests/desert-camera.spec.cjs` : PC 1366×768 et tactiles 844×390, 667×375, 390×844. Profil fictif, positions forcées **uniquement** pour atteindre les bords/portes, entrée réelle de chacune des 3 branches et retour clavier Bas en PC ; Crypte entrée et sortie de fond réellement au tactile A tenu 85 ms, saut/déplacement aux bords, clip observable du segment réel à chaque étape, rectangle/tampon stables, caméra enregistrée dans le segment et reload fictif, pouvoirs conservés, 0 JS. Pas de test humain, matériel, manette ou validation de durée/latence physique.

## Correctif input facultatif séparé — A bref portail legacy
La détection legacy utilisait uniquement `K.s` au tick de simulation, donc un appui A suffisamment bref (CDP touchStart+End avec horloge suspendue, aucun tick consommé) était perdu. RED : au portail Crypte, après cancel sans entrée, héro x2697 au lieu de x≥7850. Correctif une seule condition dans les portes historiques n!==0 : accepter `K.s || press.s` (sans modifier la garde `!p.portalCD`). La transition, les verrous, destinations, délais et récompenses restent identiques. GREEN sur le même scénario : cancel ne déclenche rien, A bref ouvre Crypte, visite unique, tap suivant ignoré pendant cooldown, retour après >1100 ms, monnaie et flag inchangés, 0 JS. `tests/desert-portal-tap.spec.cjs`, à intégrer séparément après preuve. Le moteur historique commun est corrigé, mais les autres royaumes ne sont pas déclarés intégralement testés : validation pilote Désert uniquement. Budget supplémentaire 0€ ; aucun déploiement.

Régressions caméra seule 11/11 Chromium : 4 tests UI/PNJ/Miroirs/sauvegarde Désert (dont commandes remappées), 4 caméra forêt PC (mouvement réduit inclus, continuité et Grottes), 3 camera protégée forêt tactile 844/667/390. Porte brève 1/1 séparé, RED avant correction et GREEN après correction. Intégration du code final et CI globale à vérifier par la racine.
