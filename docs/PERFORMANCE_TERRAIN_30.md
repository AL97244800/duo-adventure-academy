# Réduction du travail de dessin du terrain forestier (30 décembre, Directive 26)
Dans le moteur 0.8r, les plateformes et murs sont dessinés intégralement à chaque frame, y compris les falaises lointaines à relief géométrique (nombreuses formes). Le clipping Canvas masque ce qui dépasse, mais ne supprime pas les appels JavaScript. Le correctif limite **le dessin seulement**, dans la forêt hors boutique, aux rectangles qui recoupent la vue horizontale 800 unités, élargie de 64 de chaque côté (vignes, fissures, traits et antialiasing). Les obstacles à la limite du champ restent dessinés. Les plateformes mobiles utilisent leur position réelle, non celle d'origine. Le champ logique, la caméra, les collisions, la physique, les ticks, les contrôles, le calendrier des sauvegardes, les IDs, les indices et les télégraphies ne changent pas. Le désert et les autres régions restent inchangés.

## Preuve déterministe (avant/après, 844×390, DPR2, mouvement réduit)
Le script d'observation local `docs/performance-terrain-parity.manual.cjs` sert les deux sources complètes (baseline HEAD 38840d55, candidat local), avec snapshots fictifs identiques, horloge contrôlée et image réelle de Canvas. Comparaison exacte PNG et état tick/position/caméra/phase à la fin de chaque scène. 7/7 identiques, dont Donjon combat actif (Gardien PV8, phase47) et Grottes (camY≈428). Les appels instrumentés sur une fenêtre virtuelle de 300 ms, tous contextes Canvas inclus (y compris les éventuels caches), donnent :

| Salle | beginPath avant | après | réduction |
|---|---:|---:|---:|
| A | 18414 | 7362 | 60,0% |
| R | 20197 | 8683 | 57,0% |
| C | 20672 | 15276 | 26,1% |
| D | 19399 | 7885 | 59,4% |
| H | 20121 | 8262 | 58,9% |
| G | 23161 | 11286 | 51,3% |
| S | 21904 | 10504 | 52,0% |

Total des sept échantillons : beginPath 143868→69258 (−51,9%), fill 100058→38933 (−61,1%), stroke 76295→39310 (−48,5%) ; roundRect 33872→13729, drawImage 848→445. Ce sont des comptes de méthodes et non des FPS, ni un taux de pixels retourné au GPU. Tests navigateur ciblés 4/4 (3 latence historique, nouvelle régression de dessin C/D par observation de vrais appels Canvas et sauvegarde des deux plateformes, Gardien réellement actif en D). Node 94/94. Les 7 images exactes ne couvrent pas tous les états (transitions, positions extrêmes, tous mouvements ou effets) ni Safari matériel.

## Mesure temporelle exploratoire ABBA (standard, horloge réelle)
Après arrêt des autres navigateurs Noki, même machine cloud potentiellement partagée, même Chromium headless, mobile paysage 844×390 DPR2, Standard. Baseline A et candidat B avec seuls changements de dessin ci-dessus, deux essais par action (départ réel neuf, joystick, inversion, saut, attaque et B/Y simultanés), puis arène active au même x4800 fictif (2,2 s) et boutique extérieure au périmètre du correctif (contrôle, 1,8 s). Mesure entrée reçue→fin du dessin de l'état réactif, pas le toucher physique ni GPU/compositeur. Durées CPU callback et dessin q95, en ms.

| Série | Départ FPS | rAF q95 | CPU q95 | Dessin q95 | Arène FPS / CPU q95 / dessin q95 | Boutique FPS / CPU q95 | Saves départ n/med/max ms | Plus longue réaction visible applicative ms |
|---|---:|---:|---:|---:|---|---|---|---:|
| A1 |27,8|83,3|29,9|24,8|27,8 / 21,9 / 17,2|33,8 / 13,7|8 / 10 / 24,8|74,5|
| B1 |47,2|33,4|13,9|12,3|54,5 / 11,8 / 10,7|59,4 / 5,6|5 / 3,3 / 8,5|21,9|
| B2 |52,5|33,3|12,0|9,9|55,9 / 6,6 / 6,3|58,9 / 6,0|5 / 2,7 / 7,1|13,1|
| A2 |53,9|33,3|12,5|10,9|54,6 / 11,8 / 10,2|54,5 / 7,5|5 / 2,9 / 7,3|15,6|

20/20 réactions dessinées B sous 50 ms, au moins une A1 au-dessus (74,5), toutes réagissent dans les deux conditions. Inversion vitesse max q95 des deux essais : A1/A2 38,1/20,5 ms ; B1/B2 23,0/39,5 ms (pas amélioration démontrée). Saves arène A1 2/11,3 max, A2 1/8,7 ; B1 1/6,3 et B2 1/2,0 ms. Mesure des sauvegardes **complètes** et synchrones, volume du profil initial fictif, aucune modification du stockage, ni grand historique testé. Tous les scénarios : 0 erreur JS, cache stable.

**Interprétation :** la variation A1/A2 est très forte, visible même à la boutique où le correctif n'est pas activé. Le gain de FPS n'est donc pas isolé de la charge de l'hôte ; pas de causalité temporelle affirmée. La réduction des appels de dessin avec images exactes demeure la preuve principale de suppression de travail inutile. Les mesures indicatives vers 50–56 FPS ne valident pas la cible 60 FPS ou la réactivité sur téléphone réel ; ni Android/iOS, ni manette physique, ni qualité humaine. Pour reproduire à partir de la racine du dépôt, servir sur 8097, puis utiliser :
```sh
ACADEMY_URL=http://127.0.0.1:8097 ACADEMY_LATENCY_FILTER='Téléphone paysage tactile' ACADEMY_ABBA=1 ACADEMY_TRIALS=2 ACADEMY_SCENES=1 ACADEMY_SCENE_SAVE_KEY=academy-game04 ACADEMY_SKIP_PROLOGUE=1 ACADEMY_LATENCY_BASELINE=/tmp/baseline.html node docs/performance-scenes-27.manual.cjs
```
Le script de mesure permet maintenant de spécifier une clé de sauvegarde source fictive (hors aperçu namespace) et d'omettre le prologue pour cette comparaison, tout en rapportant quantiles rAF et durée des sauvegardes pour chaque scène. Aucun coût supplémentaire.
