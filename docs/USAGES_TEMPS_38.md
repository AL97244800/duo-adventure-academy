# Directive 38 — Comprendre les usages des temps verbaux (pilote)

## Pourquoi

Connaître une forme telle que « tins » ne suffit pas pour l'employer à bon escient dans un récit. Le pilote complète les tableaux D35 et les formulations renouvelées D36. Il distingue le choix du temps, lié au sens et au contexte, de la production exacte de la forme demandée (sujet, radical, terminaison, auxiliaire, accents).

Le périmètre est celui des quatre verbes prioritaires de l'objectif scolaire, non un cours exhaustif sur toutes les valeurs ou tout le programme de 6e. Les activités s'appuient sur les temps déjà étudiés : indicatif présent, imparfait, passé composé, passé simple, plus-que-parfait, futur simple et conditionnel présent. Les infinitifs, participes et impératif restent accessibles dans le grimoire existant ; ils ne sont pas un enjeu de cette première série de choix temporels.

## Références officielles consultées

- [BO n°16 du 17 avril 2025, programme de français pour le cycle 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A), applicable en sixième depuis la rentrée 2025-2026.
- [Annexe française, PDF officiel](https://www.education.gouv.fr/sites/default/files/programme-de-fran-ais-pour-le-cycle-3-439824.pdf), p. 16 et 21 du PDF : introduction en sixième de la valeur des temps à travers l'observation et la comparaison de textes et de phrases, distinction entre chronologie et temps grammaticaux, usages du discours puis du récit. Le programme invite aussi à mobiliser l'étude de la langue dans les activités d'écriture. La liste des quatre verbes provient de l'objectif scolaire familial, pas d'une affirmation que le BO impose précisément ce groupe.
- [Éduscol, La grammaire du français du CP à la 6e](https://eduscol.education.fr/document/45262/download?attachment=), chapitre 3, p.120–132 : distinction discours/récit, points de repère temporels et choix de représentation des actions (p.120–125), valeur d'hypothèse (p.126–128), modèles pédagogiques initiaux (p.128–132).

Les phrases, contrastes et explications du pilote sont originaux ; il n'y a pas de reproduction des exemples des sources. Les références justifient le principe, pas une preuve d'efficacité du jeu.

## Parcours court et activités

| Axe | Approche | Exercices |
|---|---|---:|
| Discours | Présent du locuteur et événement déjà accompli | 4 |
| Relief | Action en cours/habituelle et événement saillant dans un récit au passé simple | 4 |
| Registre | Choix selon le système adopté : conversation, narration littéraire, journal | 4 |
| Antériorité | Repères distincts, plus-que-parfait et succession au passé simple | 4 |
| Hypothèse | Projet futur ou conséquence d'une condition imaginée | 4 |
| Transformations | Modifier sujet ou temps, puis produire la forme exacte | 4 |
| Réinvestissement | Courte rédaction manuscrite avec relecture parentale | 1 activité hors score |

Chaque axe propose deux exemples comparés, une explication courte, puis des phrases contextualisées demandant d'abord de choisir entre deux temps, ensuite de saisir activement la forme manquante. Total 24 questions et 25 alternatives de correction exactes.

Les exemples délimitent le système temporel de l'activité plutôt que d'associer mécaniquement une expression comme « hier » à un seul temps. L'imparfait ne signifie pas toujours action longue ; un récit écrit peut se construire au passé composé. Pour un énoncé volontairement non contraint (« Hier, il ___ le dernier fruit du verger. »), le passé composé et le passé simple sont tous deux acceptés si associés à leur forme correcte. Les distinctions reposent ici sur des contextes explicites et deux choix bornés, pas sur un jugement universel de grammaticalité ; d'autres usages peuvent exister en expression libre.

Exemples originaux, toutes formes de correction conditionnées au catalogue scolaire D35, sans conjugaison générée ni dépendance externe. Le contenu nécessite encore une relecture pédagogique indépendante avant publication.

## API et intégration future

```js
// UMD, sans stockage ni réseau
const u = AcademyTimeUsage38.build(AcademySchool, AcademyJan15);
const q = u.get('d38-rel-03');
// Afficher q.context, q.verb, q.sentence, q.choices, q.instruction.
// L'apprenant choisit le temps et écrit sans recopier le sujet.
u.classify(q.id, 'passé simple', 'vîmes');
// {ok:true, tenseOk:true, formOk:true, rule:null}
// Ensuite seulement :
u.correction(q.id);
// {alternatives: [{tense,cardId,subject,form}], explanation}
```

- `u.lessons` : six fiches immuables `{id,title,idea,examples,contrast}` ; séparées de `u.questions` où seules figurent les consignes et les choix proposés, aucune solution.
- `u.questions` : 24 fiches immuables `{id,lessonId,verb,context,sentence,choices,instruction}`. Les IDs stables relient les exercices à leur famille de valeur du temps. Pas de génération arbitraire.
- `u.classify(id,tense,response)` : `tenseOk:false, formOk:null` si le choix ne correspond pas au contexte ; on ne prétend pas avoir évalué la forme. Si le choix convient, la forme est évaluée séparément via D35, avec distinction du résultat formel. Les corrections de la forme restent exactes (accent, cédille, terminaison, auxiliaire) ; sujet répété refusé. Ne jamais présenter la correction avant la réponse.
- `u.correction(id)` : alternatives acceptées (une ou deux) et explication contextuelle. L'interface ne doit pas remplacer l'explication par un simple « faux ».
- `u.writing` : une mission manuscrite hors score, avec petite grille de relecture en quatre critères pour le parent/enseignant. Le module ne lit, ne stocke et ne note aucun écrit libre ou scolaire réel.

Un exercice suivant immédiatement une explication ou un exemple résolu est une activité d'apprentissage et non une preuve autonome de maîtrise. À terme une évaluation distincte pourra réutiliser les familles avec d'autres contextes réellement inédits et sans aide. Un score de sélection ou de forme ne peut pas démontrer une rédaction autonome : l'activité manuscrite nécessite une observation humaine sans automatisme de récompense ou de compétence.

## Validation du pilote

```sh
node --test tests/time-usage38.test.cjs
```

7 tests réussis : 24 exercices avec 25 alternatives exactes, 6 axes/4 verbes, choix temporel et production séparés, réponse plurielle avec accent, forme composée, deux temps admissibles en l'absence de genre imposé, antériorité/postériorité, distinction futur-conditionnel, refus des entrées invalides, activité manuscrite non scorée et UMD isolé. Pas de tests d'efficacité à ce stade. Aucune modification du moteur, de l'économie, des sauvegardes, ni publication.
