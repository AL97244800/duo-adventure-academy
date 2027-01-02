# Convergence interne D52 (2 janvier 2027)

Deux correctifs limités, déjà indépendamment vérifiés :
- garde chronologique Jan15 `628c53c9281d7888d30966c5e0a625ec524f5dff` : [CI 53270607308](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53270607308) 247/247 ; [audit indépendant 5/5](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53270723732) ;
- qualité des contrôles `b4dba88fc197420b1a5b76c0a8cf290aacff6ede` : [CI 53270822726](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53270822726) 28 Node +6 Chromium.

La convergence conserve exactement les deux modules modifiés, le builder gated `__ACADEMY_EXAM_QUALITY52__` et les ancres de la garde au niveau de l'interface. Deux tests existants sont rejoués dans le builder combiné au lieu de leurs builders séparés, sans modifier la Forge. Un scénario croisé démarre un contrôle d'identification, introduit un journal fictif daté plus tard, puis soumet une réponse correcte : aucune trace, aucune réponse comptabilisée, pas de monnaie ni d'acquis modifiés, message explicite d'horloge.

Nouveau pilote interne uniquement ; toutes les publications, les sauvegardes réelles, les formats, le programme du 15 janvier et l'isolement Lab demeurent inchangés. Aucun nouveau système NAL ni généralisation Forge ; tests techniques et données fictives, aucune conclusion de maîtrise ni preuve physique iPhone. 0 €.

## Relecture indépendante : exposition homographe de la source

[CI 53271140167](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53271140167) P1 reproduit sur b4dba88 : question contextualisée présente « il cueille », l'identifiant impératif « cueille » n'était pas exposé. Après report sans réponse et retour à l'entraînement, une réponse immédiate « cueille » pouvait être créditée autonome, +3 pièces/objectif Plume. Le pilote de convergence étend **uniquement** l'exposition des réponses canoniques contenues lexicalement dans la forme fléchie réelle (mêmes mots NFC que le contrôle), y compris hors programme si visibles, sans marquer tout le verbe ou son lemme. Même garde pour les questions de reconnaissance ordinaires/contextuelles et pour la pratique/révision guidée sous le drapeau examQuality52. Toutes les formes effectivement révélées doivent être persistées avant leur affichage ; un refus de sauvegarde laisse l'état complet inchangé et empêche la révélation. Aucune réécriture rétroactive, aucun nouveau schéma, aucun crédit autonome immédiat. Tests ciblés sur « il cueille »/« cueille », contrôle hors programme, retour à la pratique et quota.
