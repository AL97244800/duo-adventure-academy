# Licences et provenance
Vérification 24 décembre 2026. Ce registre concerne les composants effectivement utilisés, pas des assets proposés. Aucune nouvelle bibliothèque externe ni ressource graphique/audio ajoutée au lot P0. `modules/saves/profiles.js` et `modules/saves/qr.js` sont du code du projet et utilisent les API standard du navigateur.

| Composant | Version et usage | Licence vérifiée | Source et obligations |
|---|---|---|---|
| qrcodejs | 1.0.0, génération QR chargée à la demande | MIT | Paquet npm exact `qrcodejs-1.0.0.tgz`, fichier `package/LICENSE`: copyright (c) 2012 davidshimjs. [Dépôt déclaré](https://github.com/llyys/qrcodejs). Si redistribution locale, inclure licence et notice copyright. |
| jsQR | 1.4.0, lecture QR chargée à la demande | Apache-2.0 | Paquet npm exact `jsqr-1.4.0.tgz`, fichier `package/LICENSE`; [dépôt](https://github.com/cozmo/jsQR). Si redistribution locale, inclure licence, notices applicables, signaler modifications. |
| Playwright Test | 1.56.1, test de développement uniquement | Apache-2.0 | Paquet npm installé, métadonnées `@playwright/test/package.json`; [dépôt](https://github.com/microsoft/playwright). Pas livré dans le ZIP du jeu. |

Les deux scripts QR distants étaient déjà utilisés et restent épinglés à leurs versions. Aucun fichier de jeu personnel ne doit être envoyé aux services de ressources. L'import/export par fichier fonctionne sans caméra et ne dépend pas de ces scripts. L'étude de mise en cache/hébergement local est à faire en P4, en respectant les notices. Pour tout asset externe futur, relever auteur, URL exacte, version et licence, conditions attribution/modification/redistribution et preuve avant intégration; refuser les licences inconnues ou incompatibles.

### Ambiance du prologue (30 décembre 2026)

Composition et oscillateurs originaux dans `modules/ui/prologue.js`, générés localement avec l'API WebAudio standard du navigateur. Aucun enregistrement, thème reconnaissable d'un tiers, échantillon, téléchargement ou dépendance supplémentaire. Code et notes intégrés au projet selon ses règles de distribution actuelles. Aucun coût.
