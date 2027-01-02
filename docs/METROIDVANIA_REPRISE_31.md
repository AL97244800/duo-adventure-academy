# D31 — Contrat de reprise et de retour forêt / désert

Base auditée a34a91d6695745e8d95ca9dfbc8d95ae03acfa98 : moteur 0.8u, export/import de partie, profils, catalogue, géométrie, tests historiques et atlas31. Le contrat ci-dessous n'est **pas chargé dans index.html** et ne migre aucun profil réel. Toutes les fixtures sont fictives. Budget supplémentaire 0 €. La validation d'atlas n'autorise ni remplacement de la version stable, ni import réel automatique.

## Pourquoi séparer progression et état dynamique

- worldSnapshot() contient seulement le niveau actif, le héros, les objets, les tirs et les plateformes indexées autrement qu'au futur repère XY. Il conserve le numéro historique du monde et graphRev. La restauration vérifie révision, identité des plates-formes, ennemis, gemmes et loot ; toute incompatibilité doit renvoyer à une position sûre, jamais à une valeur mécanique supposée.
- load(i) reconstruit actuellement la zone, visited:i et les crédits/rewards déjà connus ; le sélecteur de niveaux et la carte permettent une revisite, mais pas un véritable raccord géographique ni une restauration multi-zone exacte.
- makeSavePayload() enregistre monnaie, minerais, artefacts, forge, arme, pouvoirs, grimpe, difficulté, crédits, récompenses, historique scolaire. Un compte profil et sa clé de sauvegarde sont liés via AcademyProfiles (legacy ou UUID), séparément du monde. Le profil legacy a aussi un ancien historique école ; utiliser le **vrai export complet** transferData() qui a effectué le chargement/agrégation existants, pas lire ou copier la seule clé brute academy-game04.
- AcademySaves.validateTransfer valide le format .academy v1 et le monde historique ; la forme ancienne hero.on peut être normalisée par ce validateur lorsqu'elle est reconnue. writeSave sépare l'état du monde du progrès et tente de garder un secours valide. Ces garanties sont nécessaires mais ne rendent pas les coordonnées du graph XY compatibles.

## Contrat pur expérimental

Module modules/saves/metro-fixture.js, API autonome navigateur/CommonJS. Aucun stockage, aucune lecture de données, pas de requête, aucun appel de chargement dans le jeu, aucun push depuis ce lot. **L'étiquette fictif n'est pas une barrière d'authentification** ; ne pas exposer cette API comme fonction d'import réelle.

| Appel | Contrat |
|---|---|
| projectFixture({fictive:true,profileId,transferJson}) | Reçoit uniquement un fichier synthétique « Fictif… », identité legacy/UUID concordante et format .academy complet validé par le vrai module. Refuse format, schéma/niveau ou champs durables non couverts. Garde le texte source exact, produit une projection figée, avec état durable identique, world:null et ancre symbolique forest:A ou desert:west-refuge. Une vieille position n'est jamais utilisée dans les nouveaux reliefs. |
| crossingPlan(state,edgeId,observedSource) | Contrat logique d'éligibilité : depuis la forêt vers le désert ou retour, seulement bonne frontière, Plume et drapeau historique cleared:0. Aucun droit accordé, aucune clé ajoutée. Pas une preuve de contact ; au runtime le moteur devra établir que le héros se trouve réellement au raccord. |
| crossFixture(state,edgeId,observedSource) | Produit nouvelle projection de niveau et ancre, ni paiement ni récompense, sans mutation source. Seuls save.level et l'ancre changent ; le monde reste null. |
| reloadFixture(serialized) | Restaure la projection fictive après vérification stricte des champs durables identiques à la source. Refus de gain modifié : le graybox ne simule pas encore l'édition de progression. |
| rollbackFixture(state) | Rend le texte source exact, jamais une écriture. Ce retour démonstratif ne fusionne **pas** de progrès expérimentaux ; le fichier source et la projection restent distincts. |
| forestLedger(credited) | Catalogue immuable 56 IDs de gemmes 0:j, 38 IDs loot 0:kind:j (30 permanents, 8 soins temporaires). Ne déduit aucun crédit permanent d'un ancien loot.got ; pas de solde calculé, pas de duplication ni de renumérotation. |

Le manifeste correspond à 0.8u, gelé comme référence de migration. La preuve teste indépendamment les règles d'émission des loots du moteur à partir de la géométrie actuelle. Une future géométrie doit conserver cet inventaire historique même si une entrée devient un objet déplacé, invisible ou réservée ; le manifeste historique ne doit plus être produit à partir des indices des nouvelles plateformes. Les récompenses historiques numériques 3, 5, 9 sont préservées, les entrées hors forêt également.

## Retour physique futur : deux ancres, un seul droit

| Sens | Entrée de frontière proposée | Arrivée symbolique |
|---|---|---|
| Forêt → désert | forest:E, extrémité du chemin oriental après D1, Gardien déjà vaincu | desert:west-refuge (ouest du désert, avant les ravins) |
| Désert → forêt | desert:west-refuge | forest:E (refuge est, côté libre après ancienne victoire) |

La première sortie garde exactement le contrôle historique Plume + sceau/clé + Gardien en runtime. **Le drapeau cleared:0 doit avoir été obtenu par ce contrôle réel** avant passage, jamais par le helper de projection. Pour les profils historiques déjà terminés, on ne réclame ni nouvelle victoire ni nouvelle acquisition. Pas de cleared:1 ou Cristal requis pour revenir à la forêt depuis le désert. La traversée ne donne aucune monnaie, aucune nouvelle gemme ou preuve pédagogique. Avant d'implanter le raccord, vérifier physiquement zone d'arrivée, marge/collisions, caméra et checkpoint des deux côtés. Les points symboliques ne sont pas des positions de respawn autorisées par eux-mêmes.

Réserves de véritables sous-zones de revisite (programme à détailler après validation physique de la carte, pas de simple niche ou verrou isolé) :
- **Cristal après le désert** : réseau des ravins et courants en C1, corridor latéral découvert dès la première forêt, plusieurs traversées aérodynamiques de profils différents, retours par galerie basse, énigme de courant et secrets. Réinvestir ruée de base puis Cristal amélioré et Plume sans rendre obligatoire cette réserve dans le trajet historique.
- **Plongeon** : réseau de galeries stratifiées sous G, plusieurs dalles identifiées et différents obstacles, passages traversables seulement depuis les hauteurs, enchaînement d'impacts, énigme de contrepoids/sols fragiles, alcôves et secrets. Boucles réversibles (remontée Plume, accès latéral activé de l'autre côté), aucune chute piégeante ni soin économiquement comptabilisé.
- **Grimpe historique Jungle** : sous-zone des troncs creux et de l'écorce haute en H, plusieurs parois, ressauts, galeries verticales et voies alternatives, énigmes d'ancrage signalées par le décor, secrets et raccourci de retour. Ne pas avancer le déblocage, pas de reset infini.
- **Paravoile** : réseau suspendu de courants ascendants et branches, si la mécanique gagne son test de plaisir/complémentarité ; plusieurs couloirs aux vents différents, énigmes d'orientation aérienne, secrets et atterrissages accessibles. Retour sûr au refuge, aucune branche obligatoire ou acquisition réelle maintenant.
- Contenu plus riche : dans chacune, l'usage de la capacité se répète **plusieurs fois, en situations variées**, se combine avec les acquis précédents, offre des secrets et énigmes, et transforme une vraie boucle d'exploration antérieure. La taille et la densité se décident après mesure de jeu, pas à l'aide d'un quota arbitraire. Ne pas construire ni imposer ces sous-zones tant que leurs possibilités ne sont pas agréées. 

## Intégration par étapes (non réalisée)

1. Compiler un manifeste immuable terrain/ancres avec clés de récompense explicites, validateurs de géométrie et tests anticollision. Ne pas relire snapshot révision 7 comme si c'était le nouveau monde. Ancres sûres vérifiées à partir de la géométrie, pas du dessin.
2. Graybox entièrement séparé : clé namespace expérimentale et dev/play distinctes, aucune lecture de clé stable. Tester fixture in-memory puis export/import volontaire fictif **via** l'interface et AcademySaves.validateTransfer. Mettre la nouvelle révision hors validateurs anciens ou conclure world:null dans un export de compatibilité réservé au test.
3. Étendre un jour le runtime : entrée réelle à chaque frontière, verrou vérifié par moteur, même profil actif, même ledger global, enregistrement atomique de l'état de destination après résolution (aucune sauvegarde intérimaire de niveau sans position sûre). Préserver le droit de retour même après mort ou fermeture du jeu. Option de retour conservée à proximité du refuge et carte/journal.
4. Si snapshot multi-zones devient utile : nouveau stockage versionné propre au namespace, chaque état borné, révision et identité contrôlées, reset des seuls ennemis et soins selon politique explicite ; ni perte des crédits ni paiement du retour. Des profils réels ne doivent jamais être migrés automatiquement. Validation indépendante du mécanisme de séparation des profils, export/rollback et sauvegarde avant autorisation.
5. Preuves futures : profil fictif neuf, Plume acquise réellement, victoire du Gardien -> désert -> retour -> revisite -> désert aller-retour, complet sans dev/injection de progression. Deux profils distincts et legacy, anciennes clés/racine/apercus sentinelles intacts, reload avant/après traversée, mort, mauvais fichier, stockage quota/conflit, remap, clavier CDP, WebKit simulé ; matériel humain séparé. Échange d'export en **copie**, jamais remplacement historique. Si gains de la nouvelle version doivent revenir à l'ancienne, concevoir une exportation volontaire explicite limitée aux acquis reconnus et tester sans réinitialiser la source ; non implémenté ici. Ne jamais prétendre qu'un rollback a fusionné les changements non représentables.

## Preuves de ce lot

node --test tests/metro-fixture.test.cjs : **8/8** (manifestes, projet/rollback texte exact ancien et moderne legacy/UUID, cinq allers-retours/reloads sans gain, retour depuis ancien désert, refus verrous/frontières, crédit vs soins, refus altération/malformed, VM navigateur avec vrai validateur et stockage interdit). Tests logiques ; aucun vrai voyage ou placement ni import interface, aucun profil réel, aucun iPhone/PC/manette physique, aucune version publique.

Suite de non-régression : script historique npm test, 94/94 (aucune modification de package.json ni du runtime).
