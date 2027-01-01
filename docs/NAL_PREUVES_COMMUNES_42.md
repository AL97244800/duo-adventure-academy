# D42 — Pont de lecture des observations de conjugaison (pilote)
Lot 2, indépendant de la livraison scolaire. Ce module n'est pas chargé par le jeu.
Il n'ouvre ni sauvegarde, ni journal NAL, ni coffre Parent, et n'écrit rien.
Le catalogue de compétences existant (`skills.describeCard`) détermine
les identifiants NAL de carte (c1 canonique), de famille (verbe) et de compétence (temps).
`jan.clean` valide les traces, `study.clean` les instantanés ; aucun corrigé n'est
recalculé, aucune nouvelle réponse scolaire n'est demandée.

## Contrat et écarts observés
- Jan15 conserve carte, **jour civil**, résultat, catégorie, mode. Aucun ID d'événement
  durable, contexte de formulation, horodatage de tentative, ni numéro de tentative.
- Study35 conserve un instantané par carte : observation, nombre de restitutions
  et dernière restitution. Son compteur peut recouvrir des traces Jan15 : ne pas les additionner.
- NAL mastery attend un journal de 1000 événements avec ID stable, carte, famille,
  jour, résultat, aide, premier essai booléen ; il peut inférer un transfert à partir
  de plusieurs cartes/familles et d'un rappel. Ce n'est pas équivalent à une nouvelle
  formulation, à une application contextualisée ou à un transfert scolaire.
- NAL assessment ne doit pas recoder des résultats anciens en réévaluant un texte :
  les réponses brutes ne sont pas stockées ; les acceptations autorisées par Jan15
  ne sont pas exactement les mêmes que le moteur générique.
- La famille NAL issue du verbe regroupe plusieurs personnes, sans prouver un
  transfert d'un contexte. Aucune fusion automatique des deux journaux ni note
  de maîtrise ne peut donc être déduite aujourd'hui.

## Projection `build({school,skills,jan,study}).project({events,studyState,day,now})`
Observations normalisées dans l'ordre source : ordinal **local à cet instantané**,
clé carte/compétence/famille NAL, verbe et temps, provenance game-observed /
academy-jan15, jour, rôle (practice / guided-recall / unseen-form-exam /
studied-form-exam), résultat, aide, résultat rapporté, règle, première occurrence
observée de la carte ce jour, ambiguïté d'autonomie. Le premier essai est
`null` (non attesté), jamais inventé. Une réussite déclarée autonome après une
erreur ou une aide non mémorisation le même jour est de l'aide inconnue,
et ne reçoit aucun crédit. Une restitution guidée correcte ne bloque pas une
réussite autonome distincte ultérieure déjà enregistrée. L'édition source ne
prouve pas une autonomie hors jeu et des observations non journalisées peuvent
manquer ; `firstObservedOnDay` ne signifie donc pas « premier essai ».

Les instantanés Study35 sont une **seconde liste**, provenance distincte, sans
événements artificiels. Pas de lecture du solde, de l'historique ancien, des
points, des identités utilisateur, ni des propositions Parent. Le jour d'examen
est conservé, son résultat n'est pas confondu avec l'enseignement.
Rejet fail-closed du journal hors catalogue, invalide, désordonné, futur,
en dépassement, ou contenant des champs parasites. Capacité 4096 signalée.
Les instantanés futurs sont ignorés (pas de preuve anticipée). Les dates
sont civiles explicites, sans changement du calendrier scolaire.

## Conditions avant activation
Nouvelle identité persistante et immuable des événements, provenance et mode
conservés, format de preuves évolutif et validé, reprise atomique (pas de
doublons sur recharge, migration et import, rollback quota), distinction
de l'autonomie rapportée et de l'essai effectivement vérifié, conservation
au-delà des plafonds sans réinterpréter un corpus tronqué, séparer contrôle
des formes et transfert en contexte. Tester la cohérence des équivalences
de corrigés et catégories avant d'unifier assessment et Jan15. Les données
réelles restent interdites en aperçu. Aucune attribution de récompense
ou changement de maîtrise via ce pont.

Validation : `node --test tests/evidence-bridge42.test.cjs` (5 scénarios),
et suite Node. Pas de tests matériels, pas d'activation, pas de publication.
