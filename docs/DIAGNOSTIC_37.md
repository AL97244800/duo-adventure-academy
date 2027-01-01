# D37–38 — Diagnostic morphologique local (socle isolé)

**Statut :** module pur testé sur corpus existant. Non activé dans le jeu, aucun changement de sauvegarde, aucune donnée scolaire réelle. Les identifiants sont ceux du catalogue historique.

## Contrat et intégration progressive

`AcademyDiagnostic37.build(AcademySchool, AcademyJan15, AcademyStudyContent).classify(cardId, response)` renvoie un objet immuable `{ok, rule, category, feedback}`. Le verdict et la règle historique proviennent exactement de `AcademyJan15.buildAcademy`: une variante déjà admise reste admise. `category` décrit l'écart observable, ou reste `a-revoir` si indéterminé. `feedback` ne contient jamais la réponse saisie : uniquement une règle courte et le corrigé vérifié. Afficher après une tentative d'entraînement ; en évaluation sans aide, ne présenter qu'au bilan. Ne jamais montrer ce feedback pendant une évaluation en cours. Aucun accès réseau, journal, récompense ou état de maîtrise.

Le vocabulaire nouveau n'est **pas** injecté dans `jan15.record`, qui filtre les règles historiques. Alimenter ce dernier exclusivement par `rule` et le verdict, l'assistance restant explicitement mesurée par l'interface et non déduite d'un diagnostic. Pour conserver les observations fines, définir un format versionné borné et validé, sans réponse libre, et une migration testée indépendamment ; ni somme de points, ni fréquence brute, ni un seul écart ne prouvent une difficulté durable. Ne pas modifier le journal NAL historique (`mastery.js` attend huit champs exacts et distingue autonomie, aide, premier essai). `selection.js` peut ultérieurement utiliser un agrégat validé de manifestations répétées pour recommander un **autre exemple contrôlé**, sans le confondre avec une preuve de transfert.

`assessment.js` reste l'évaluateur des autres exercices (homophones, dictées et remédiation). Dans une future façade NAL, déléguer seulement les cartes de conjugaison prioritaires à ce module, puis projeter le verdict vers le statut NAL existant ; préserver les résultats sensibles à la casse/orthographe hors conjugaison. Ne pas convertir automatiquement une réponse grammaticalement valide mais hors format en « erreur de connaissance » ; `presentation` identifie notamment les pronoms équivalents, la ponctuation finale, un pronom manquant ou répété. Le verdict historique est préservé pendant ce pilote ; une éventuelle nouvelle politique d'acceptation doit être explicite, testée et rétrocompatible.

## Catégories et limites

- **accent** : seule différence graphique diacritique (inclut cédille). Elle reste significative, sans supposer la cause.
- **personne / temps** : une forme attestée du même verbe dont tous les candidats identifiés par Jan15 concordent sur un seul écart.
- **radical / terminaison** : segmentation attestée par le grimoire et une région inchangée, autre région différente par une variation très limitée ou issue du catalogue ; si deux lectures correspondent, ne choisir ni l'une ni l'autre.
- **auxiliaire** : participe exact, auxiliaire différent mais attesté ; la forme de base demandée pour ces quatre verbes emploie avoir. Une élision incohérente peut rendre l'écart indéterminé.
- **participe-passe** : auxiliaire exact lorsque composé, participe différent mais identifiable dans le corpus ou variation graphique minimale.
- **accord** : variante de genre/nombre du participe exact dans une consigne au masculin singulier ou une conjugaison isolée avec avoir, sans COD antéposé fourni. Ne pas généraliser à une dictée ou à une phrase qui impose un autre accord.
- **pronom** : différence de pronom ou d'élision à forme verbale inchangée, hors équivalence manifeste de présentation.
- **presentation** : format de réponse distinct du modèle, sans préjuger d'une erreur de conjugaison.
- **a-revoir** : tout cas ambigu, combinaison de différences, réponse inconnue ou forme concurrente dont la personne et le temps ne sont pas univoques. Les retours expliquent le modèle attendu, sans prétendre diagnostiquer l'origine de l'écart.

L'évaluation fine concerne cueillir, tenir, voir et recevoir, les douze catégories et 196 formes prioritaires. Les autres verbes conservent le verdict/catégorie historique. Les formes exactes du catalogue et les variantes acceptées par Jan15 ne sont pas redéfinies ici. Source interne : `school.js` et `study-content.js`, déjà vérifiés dans la livraison D35 ; les sources de conjugaison et leurs références figurent dans `GRIMOIRE_CONJUGAISON_35.md` et `PEDAGOGIE_NOKI.md`. Aucune nouvelle forme générée pour évaluer.

## Validation

`node --test tests/conjugaison-diagnostic37.test.cjs` : corpus complet 1297 formes (dont 196 prioritaires), compatibilité des variantes et des historiques, cas explicites couvrant les quatre verbes et toutes les catégories, ambiguïtés et saisies invalides, absence de texte libre dans le résultat et journal historique. Les tests sont des scénarios techniques internes ; ils ne sont ni les scénarios externes PED-T01…T12 non fournis ni une mesure de maîtrise réelle. Un audit didactique indépendant doit encore examiner les retours et les cas grammaticalement acceptables avant activation durable.
