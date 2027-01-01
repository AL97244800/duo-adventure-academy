# D36 — pilote de valorisation des rappels espacés

**Statut : expérimentation technique, non activée dans le jeu ni dans les aperçus publics.** Ce mécanisme complète le barème D34, sans modifier `reward-policy.js`, les acquisitions, l'économie historique ou la définition des preuves de Noki Adaptive Learning. Il ne prouve ni plaisir, ni maîtrise réelle. Le choix des seuils ci-dessous est une hypothèse d'équilibrage réversible, pas une prescription scientifique.

## Trois registres distincts

- **Effort** : D34 reste inchangé, 10/6/4/3/2 points selon premier essai, tentatives et aide, plafonnés à 10 par forme. La valeur de la correction est préservée.
- **Progression ludique** : crédit initial maximal de 3 pièces par forme, puis proposition de deux primes additionnelles au plus de **+1 pièce** chacune. Aucune prime pour consultation, récitation guidée, correction, contrôle blanc ou simple répétition. Aucun retrait, aucune dette et aucun paiement de présence.
- **Preuves d'apprentissage** : le journal D33–D35 et `study-memory.js` restent les seules observations utilisées pour le suivi. Une prime ne transforme pas un exercice réussi en maîtrise certifiée, ne débloque pas de pouvoir par elle-même et n'est jamais un nouveau score d'efficacité. Les rappels plus rapprochés d'un contrôle scolaire restent conseillés, mais ne raccourcissent pas les seuils de prime.

## Règles proposées et intérêt

1. Un succès autonome actuel, réellement validé par le moteur de réponse et D34, constitue un point de départ **sans prime**. L'historique ancien n'est jamais payé rétroactivement ; une forme déjà acquise garde tous ses acquis et peut obtenir un nouveau point de départ.
2. Premier rappel : à la fois au moins 24 heures et un changement de jour civil depuis ce point de départ, formulation contextuelle vérifiée et jamais présentée, réussite autonome du premier essai lors d'une vraie activité de révision. +1 pièce (pas de point d'effort additionnel).
3. Deuxième rappel : au moins 72 heures et trois jours civils depuis le précédent rappel primé, nouvelle formulation contextuelle, même exigence. +1 pièce. Une erreur/assistance effective entre les deux remet à zéro le point de départ prospectif mais **ne reprend jamais les pièces** déjà attribuées ; un nouveau succès autonome sans prime permet de repartir. Observer ou réussir une restitution guidée n'est pas assimilé à un échec.
4. Plafond de deux pièces supplémentaires par forme, 3 pièces par jour civil **et** 3 sur 24 heures glissantes, 12 sur 168 heures glissantes par profil, tous verbes, temps et programmes confondus. Rien ne se réinitialise à l'échéance, à minuit (pour la fenêtre glissante), à un changement de programme, à une fermeture ou un changement d'onglet. Une révision effectuée trop tôt n'avance pas, ne repousse pas le seuil et n'ouvre pas de dette de monnaie.
5. Répéter une même formulation, y compris si elle n'a pas donné de prime, ne devient pas un nouveau succès primable : piste des identifiants effectivement évalués et confirmation du sélecteur de formulation sur l'exposition précédente. Si le catalogue de formes nouvelles est épuisé, la révision reste possible mais sans promesse de prime. En cas de cap global atteint, l'activité reste valorisée pédagogiquement, sans monnaie différée automatique ; l'interface future doit indiquer ce plafonnement **avant** une activité conçue pour la prime, afin d'éviter une récompense annoncée puis refusée.

| Scénario | Gain de base D34 | Prime D36 additionnelle | Total de pièces |
|---|---:|---:|---:|
| « je tins » premier essai autonome | 3 | 0 | 3 |
| Même forme, formulation A après 24 h et jour différent | 0 | 1 | 4 |
| Même forme, formulation B au moins 72 h + 3 jours après A | 0 | 1 | 5 |
| Vingt nouvelles répétitions, y compris variantes faciles répétées | 0 | 0 | 5 maximal |
| 12 rappels éligibles répartis sur quatre jours à 3/jour | variable | 12 | 12 primes sur la semaine au plus |
| Quatre rappels supplémentaires dès le cinquième jour | variable | 0 | 12 primes, sans dette ni sanction |

Le complément maximal de 12/semaine correspond à un prix de bottes (12 pièces), inférieur à un Cristal (18) ou à une Plume (20). Une forme ajoute 2 pièces au plus **sur plusieurs jours**, contre 3 obtenues au premier succès : l'intérêt de la variété et du progrès est conservé. Cette limite doit être testée sur des parcours fictifs complets et selon le retour humain ; ce n'est pas une simulation de plaisir ni un engagement du joueur à revenir tous les jours. Aucun partage d'évaluation ni de donnée réelle.

## API expérimentale et sûreté de l'intégration

`modules/lumea/adaptive/review-rewards36.js`, UMD `AcademyReviewRewards36` (CommonJS également). Fonction pure, aucune lecture/écriture automatique, aucun appel réseau. Exemple d'adaptation à l'atelier (pseudo-code, sans mutation du moteur public) :

```js
const R = AcademyReviewRewards36.build({school: AcademySchool,
  hasVariant: (cardId, variantId) => banqueVerifiee.has(cardId, variantId),
  study: AcademyStudy35.build(AcademySchool)});
// Une seule fois, quand le profil est neuf ou la migration explicitement validée :
ledger = R.start({events: janEvents, now: Date.now(), day: jourLocal});
// Pour chaque nouveau résultat réellement enregistré (index incrémenté) :
const result = R.evaluate({state: ledger, events: janEvents,
  eventIndex: janEvents.length - 1, now: Date.now(), day: jourLocal,
  variantId: formulationId, activity: 'review', firstAttempt: vraiPremierEssai,
  helpUsed: aideDemandeeOuUtilisee, fresh: formulationJamaisPresentee,
  history: schoolHistory, studyState: study35State});
// Ne sauvegarder que via la transaction applicative existante :
// journal + ledger + portefeuille proposé. Si sauvegarde échoue, rollback,
// aucun affichage d'une prime effective. Ne pas initialiser automatiquement
// une comptabilité corrompue à partir de zéro !
```

Le pseudo-code ne constitue pas un appel prêt à brancher : adapter la banque réelle des variantes pour vérifier le couple identifiant forme/formulation. `R.baseId(cardId)` permet d'utiliser la consigne historique comme ancre, jamais comme prime. `R.start` prend seulement un état existant cohérent du journal, place le curseur à son dernier événement et n'invente aucune ancre ni crédit. Il ne doit être appelé qu'à l'initialisation volontaire (ou profil explicitement neuf), **jamais** après disparition ou corruption du grand livre ; la désactivation du bonus doit alors rester possible sans bloquer la pratique historique. `R.allowance({state,events,now,day})` indique le budget restant sans promettre qu'une question précise sera primée.

La transition vérifie l'événement D35 canonique réellement ajouté (`practice`, `autonomous`, `rule:null`), en conservant son index et la dernière empreinte structurée. Le même index, un trou dans le journal, un événement non appendu, un journal saturé/tronqué, des dates invalides ou un recul d'horloge ne permettent aucun gain. Elle exige le premier essai autonome, les marqueurs historiques D34 (`independent`, `jan15Autonomous`, jour courant, aucune aide/erreur, 10 points/3 pièces de plafond déjà atteint), et bloque les réponses immédiatement après exposition via `study-memory.recentExposure`. Toutes les tentatives enregistrées doivent être consommées dans l'ordre, y compris celles sans gain ; la transition échoue sans créer de nouveaux crédits si le contrat ne peut être suivi. Le contrôle blanc conserve son mode distinct et ne rémunère pas. Les aides/erreurs du même jour sont vérifiées dans le journal même si l'interface tente de les ignorer. Les champs du grand livre sont limités à des IDs de catalogue, dates, temps, ordinal et reçus de prime. Aucun texte de réponse, nom, production scolaire ou contenu externe.

**Limites** : en local, les données, le temps système et même le code peuvent être modifiés par l'utilisateur ; il n'y a pas d'horloge distante ni de promesse d'anti-triche absolue. La règle limite les comportements ordinaires de farming, rechargements et incohérences accidentelles ; elle ne protège pas de la manipulation délibérée d'un état entièrement cohérent. Le sélecteur (non ce module) doit réserver la nouveauté avant présentation/la conserver jusqu'à correction, y compris temps d'exposition et abandon avant réponse ; `firstAttempt`, `helpUsed`, `fresh` et `activity` ne sont pas des champs que l'enfant peut déclarer pour obtenir de la monnaie. Un format de journal à index stable est requis (D35 borné à 4096 et sans écrasement) ; si une future version compacte le journal, prévoir un curseur monotone stable et une migration validée avant activation. Aucune écriture de profil ni récompense publique dans ce pilote.

## Validation

`node --test tests/review-rewards36.test.cjs` : transitions réelles des modules D34/D35 dans un harnais fictif, scénario 3→5 pièces par forme, 3/24 h et 12/7 jours plafonnés, répétitions et temps falsifiés, migration sans crédit historique, correction/contrôle/exposition sans prime. Le prochain lot doit rendre visibles les conséquences de la nouvelle formulation et de la prime dans une interface isolée, tester l'état et le portefeuille par rechargement et conflit de sauvegarde (atomicité), et mesurer progression/économie par tests de parcours. Validation parent/adulte et observation de la motivation et des exercices de transfert resteront indispensables. 0 €.
