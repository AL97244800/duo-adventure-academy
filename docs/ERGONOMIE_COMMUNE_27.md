# Directive 27 — un socle d’ergonomie commun

L'objectif est de réemployer les améliorations de la forêt dans le désert des temples avant d'étendre ou de retoucher les autres royaumes. Il ne s'agit pas de généraliser leur géométrie, leur progression ou leur graphisme.

## Tranche 1 : présentation et commandes

| Mécanisme de 0.8p | Réemploi | Garde-fou |
|---|---|---|
| HUD mobile compact | Capacité `soloAdventure()` ; les trois accès principaux restent visibles, le Grimoire contient les accès secondaires | Bouton Examiner réapparaît si clavier/manette, commandes masquées ou mode de secours. La boutique et l'arène conservent leurs interfaces. |
| Interaction A / touche réassignée | Priorité à l'interaction contextuelle existante ; sinon équivaut à Bas (PNJ et portes historiques) | Aucune action automatique, aucun déverrouillage ou chemin modifié. |
| Réactivité directionnelle | Une impulsion sans ambiguïté acceptée entre deux ticks ; maintien prioritaire, annulations inchangées | Pas de changement de vitesse, accélération, saut, collision ni cadence moteur. |
| Retours de récolte | Canal discret, déjà utilisé dans la forêt, réutilisé sans modifier gains ni historique ; accumulation limitée au même royaume | Feedback historique dans les contextes non-solo. |
| Messages de Noki / texte | Canal unique à priorité et expiration ; indications épisodiques plutôt que bulle + titre + bandeau permanents | Portée liée à la salle dans la forêt, royaume/sous-zone ailleurs. Les indices du décor historique restent en place, ainsi que l'indication de secours du périphérique inconnu. |
| Doublons d'identité | Retrait des bandeaux permanents J1, Noki et double vie en solo | Entités, hitboxes, actions et pointeurs conservés ; duplications utiles des autres contextes conservées. |

Le modèle de sauvegarde (clés, portefeuille, inventaire, objectifs, flags, état du monde) n'est pas modifié. Cette tranche ne publie aucune donnée ni n'utilise d'asset externe.

## Limites / étapes suivantes

La caméra intelligente de la forêt n'est **pas** transposée aveuglément : les régions historiques ont une géométrie différente et leurs sous-zones n'ont pas le même graphe de salles. Le désert est le premier terrain d'étude pour le suivi horizontal/vertical et les marges, puis un test de parcours complet est requis avant de généraliser aux autres royaumes. La barre d'avancement extérieure à la forêt est maintenue : la carte de ces régions n'indique pas encore une position précise et son retrait ferait perdre de l'information. Les éléments d'interface de la pédagogie sont réutilisés et non redéveloppés. Le moteur d'interaction, les collisions, les récompenses et les indices pédagogiques propres à chaque région restent distincts des services communs.

Les tests Chromium en PC et mobile émulé ne valident ni la latence matérielle, ni Safari iOS réel, ni les manettes Nintendo physiques, ni l'ergonomie ou la qualité artistique perçues. Un parcours adulte du désert et de la forêt est nécessaire ; les autres royaumes ne sont pas déclarés validés au seul motif qu'ils utilisent le service commun.

## Vérification de la tranche

`tests/adventure-common.spec.cjs` : quatre scénarios réellement joués dans Chromium (port local, `index.html`, aucun profil réel) : deux tailles mobiles 844×390 et 390×844, bureau clavier, permutation A/B. Les deux parcours tactiles atteignent le PNJ historique du désert, puis les miroirs ; les deux boutons seuls résolvent l'énigme et créditent 12 pièces une seule fois. La carte et le journal utilisent le Grimoire, le menu Parent est atteignable et la bascule clavier restitue le bouton Examiner. Le rechargement conserve les flags, les pièces et la Plume fictives. On vérifie séparément l'expiration des messages au repos, une impulsion directionnelle avant le prochain tick et l'annulation d'un geste avant le tick ; les résultats avec horloge contrôlée ne constituent pas une mesure de latence matérielle.

Captures comparatives au même point de départ du désert : à 390×844 et 844×390 les cinq accès de la barre deviennent trois, sans déplacer/redimensionner le Canvas ; à 1366×768 les cinq accès clavier/souris sont conservés. Le contrôle visuel révèle toutefois des bandes sombres latérales et un héros partiellement sous le joystick au départ en paysage, malgré la boîte Canvas pleine largeur. C'est un défaut de **rendu et de caméra**, et non un problème réglé par cette tranche ; la demande de zone d'action protégée reste ouverte hors forêt.
