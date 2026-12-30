# Effets graphiques manuels — première tranche

Le réglage **Paramètres > Effets graphiques > Standard / Légers** est identique dans le menu et l'onglet Paramètres du Grimoire (mêmes éléments déplacés, sans copie). Standard reste le défaut. La valeur locale `academy-graphics-v1` est indépendante du profil, des préférences tactiles et du réglage d'accessibilité Mouvement et animations. L'adaptateur de stockage existant isole jeu/dev et chaque aperçu. Aucune modification du schéma de sauvegarde, profil, export, QR ou NAL ; aucune donnée réelle. Une valeur inconnue retombe sur Standard. En cas d'échec d'écriture, la préférence reste active pour cette session seulement, signalée dans le menu.

En léger, omet uniquement l'atmosphère de 19 motes de la clairière, le halo radial et 3 satellites décoratifs de Noki ; limite les gerbes à environ un tiers (au moins 3, jamais plus que le nombre original) et les éclats de coffre à 2 au lieu de 5, sans masquer le message de gain. Noki lui-même, ses couleurs/états, les animations du héros et des ennemis, les télégraphies du Gardien, les indications de danger, les collisions et la caméra ne changent pas. Les caches des décors restent identiques. Les particules conservées continuent à signaler les impacts et actions. Le réglage Mouvement réduit garde intacte sa fonction d'accessibilité. Pas d'adaptation automatique, pas de variation de zoom/échelle.

## Contrôle local du 30 décembre

- 94/94 Node et construction locale autonome 21 modules. Chromium 141 headless : 2/2 nouveaux tests (`tests/graphics-light.spec.cjs`), incluant menu/Grimoire, persistance rechargement, séparation mouvement réduit, valeur invalide et quota fictif avec retour au jeu ; résolution et rectangle Canvas identiques. Même déplacement, saut, stèle, +10 pièces unique, pouvoirs et récompenses préservés.
- Même scène de départ instrumentée dans Chromium, deux fenêtres de 400 ms d'horloge simulée : appels ellipse 716→223, création de gradient radial 25→0, arc 5941→5823. Les nombres ne constituent pas une mesure de temps, de GPU ou de cadence matérielle (les frontières de fenêtres peuvent compter un frame supplémentaire). La baisse des commandes décoratives est démontrée, pas la réalisation de 60 images/s ni une latence doigt-écran <50 ms.
- Essais physiques, appréciation de la lisibilité et mesures temporelles A/B/B/A au calme sur matériel compatible restent nécessaires avant toute adaptation automatique. Budget supplémentaire 0 €, aucun test enfant, aucune publication par ce chantier.

## Mesure temporelle séquentielle sur intégration 0.8r (30 décembre, calme)
Même source et scène de départ 844×390 (DPR2), seul choix Standard/Légers diffère ; quatre fenêtres de 3,5 s à horloge réelle Chromium, autres navigateurs Noki arrêtés. Observateur local (script graphics-light-performance.manual.cjs), résolution de rendu 800×460 inchangée, zéro JS.
| Série | FPS | rAF q95 (ms) | CPU q50/q95 (ms) | Dessin q50/q95 (ms) |
|---|---:|---:|---:|---:|
| A1 Standard | 35,9 | 66,7 | 5,1 / 19,7 | 4,2 / 15,2 |
| B1 Léger | 39,7 | 50,0 | 4,6 / 19,1 | 4,0 / 15,4 |
| B2 Léger | 43,9 | 33,4 | 3,8 / 12,5 | 3,1 / 8,6 |
| A2 Standard | 35,7 | 83,3 | 4,4 / 23,7 | 3,9 / 19,9 |
Les deux passages légers ont une cadence supérieure aux deux standards, mais mesures courtes et VM variable, pas attribution causale de chaque écart, ni preuve 60 FPS ou latence doigt-écran. Les indices essentiels restent testés sans distinction de qualité. Avant adaptation automatique, mesurer appareils réels et scènes de combat actives.
