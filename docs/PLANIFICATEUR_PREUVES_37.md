# D37 · Planification volontaire et conservation synthétique (pilote, non activé)

## Planifier sans confondre temps prévu et maîtrise

`AcademyPlanning37.build(School, Study35.build(School), Jan15.buildAcademy(School))`
utilise les lignes de synthèse de D35, ainsi que le programme validé par Jan15. Il
n'invente aucun intervalle de répétition espacée ni nouveau barème ou niveau de
maîtrise. Le programme peut être celui d'un parent, ou le programme prioritaire
par défaut.

`plan({minutes, program, state, events, history, now, day})` renvoie une suggestion
déterministe et facultative pour 5, 10, 15 ou 25 minutes, en blocs d'une durée
indicative totalisant exactement la durée choisie. Les cartes ne sont pas
répétées au sein d'une séance: rappel réellement dû selon D35, découverte,
mémorisation, entraînement, suggestion d'application, choix libre et bilan.
L'échéance proche augmente le temps alloué au rappel dû sans fabriquer de rappel
ou raccourcir les preuves de consolidation. Une acquisition observable dispense
de la leçon. Si le programme contient trop peu de cartes pertinentes, proposer
le choix libre plutôt que multiplier les exercices faciles. Le résultat ne
lance ni exercice, ni minuteur, ni notification; le parent/enfant peut ignorer,
modifier ou arrêter la séance. Un recul d'horloge détectable bloque la proposition.

Une suggestion d'application (`context-suggestion`) n'est pas un exercice inédit
ni une preuve de transfert; avant présentation, le jeu devra résoudre chaque
carte vers un contexte indépendant vérifié (ou proposer l'activité libre).
Les blocs libres ne prétendent pas occuper réellement l'enfant pendant tout le
temps restant. Le module ne met pas en œuvre tous les six niveaux adaptatifs:
la reconnaissance/résolution guidée/application/transfert doivent être
raccordées aux activités et preuves distinctes du moteur commun, avec revue
didactique du contenu. D35 reste la source de l'état de mémorisation. Les preuves
NAL `assessment`, `mastery` et `selection` existantes restent leur source propre;
pas de conversion ou fusion automatique de ces deux formats dans ce pilote.
Aucun écran, déclencheur, modification de sauvegarde ou migration.

## Checkpoint d'observations (preuve de faisabilité, pas un format de sauvegarde)

- `emptyCheckpoint(journalId)` crée un compteur à zéro pour un identifiant
  opaque stable de journal fourni par le futur stockage (16–96 caractères ASCII).
- `verifyCheckpoint(checkpoint,journalId)` vérifie la structure, les identifiants
  du corpus, les compteurs entiers bornés, la somme et les dates.
- `previewCheckpoint({prior,journalId,baseOffset,cursor,events,throughOffset})`
  traite uniquement le préfixe désigné d'un journal à position absolue. Un
  lot canonique est validé intégralement via `Jan15.clean` événement par
  événement, y compris le suffixe. Pas de filtrage silencieux ni de perte de
  journal en cas d'erreur, dépassement du plafond, désaccord d'identité/cursor,
  dates remontant dans le passé ou événement inattendu. Un suffixe invalide
  bloque volontairement le compactage. Le checkpoint retourné contient le
  prochain offset et une empreinte chaînée du préfixe; même entrée donne même
  résultat, et le replay d'un ancien offset sur un checkpoint avancé est refusé.
- Taille bornée par le catalogue (une ligne/forme), pas par le nombre de
  réponses. Agrégats uniquement: nombre de résultats autonomes, accompagnés
  et erronés *enregistrés*, dates première/dernière observation, dernier résultat,
  dernière date autonome et nombre de dates distinctes avec autonomie
  enregistrée, indication de résultats mixtes le dernier jour. Aucun texte de
  réponse, nom, donnée de copie ou attribution de monnaie.
- « Dates avec autonomie enregistrée » ne signifie pas autonomie démontrée:
  le journal historique ne permet pas de confirmer l'indépendance d'une
  réussite suivant une aide le même jour; le compteur peut inclure ces dates.
  Les totaux ne servent donc **jamais** à calculer la maîtrise, l'acquisition,
  l'éligibilité à un contrôle blanc ou à récompenser une révision. La preuve
  historique de D35 ne doit pas être remplacée par cet agrégat. Les événements
  détaillés demeurent intacts.
- L'empreinte 32 bits détecte des divergences accidentelles, pas la fraude.
  Le format ne signe ni ne chiffre le journal et ne constitue pas un système
  d'authentification. Un appelant qui ment sur son offset ou réattribue des
  événements ne peut pas être détecté à partir du format D35 (absence d'identifiant
  individuel). Le même lot peut être reproposé à un ancien checkpoint; la
  fonction ne peut garantir l'atomicité ou une écriture exactement une fois.

### Conditions impératives avant activation

1. Migrations versionnées et réversibles avec sauvegarde intégrale,
   identifiant de journal durable aléatoire et séquences allouées atomiquement
   pour chaque événement **avant** introduction du compactage.
2. Transfert du journal, du checkpoint et du curseur de façon transactionnelle
   avec contrôle CAS contre écrivains concurrents/onglets/rejeu; conserver
   ancien état si quota, crash ou corruption. Le journal complet reste
   récupérable et vérifiable. Aucun effacement de sauvegarde D35.
3. Définir les preuves pédagogiques compactables sans fausser les calculs
   temporels, l'éligibilité aux évaluations, la conservation de la progression
   ni le suivi d'erreurs. Valider un véritable schéma partagé entre D35 et NAL,
   distinguer forme, item contextualisé, famille, aide et dates fiables;
   préserver les régularités temporelles et la possibilité d'export/destruction.
4. Essais de migration et rollback, interruption entre écritures, horloge
   reculée, concurrence, saturation, export/import, profils distincts et
   non-régression des gains/pouvoirs. Tester sur matériel réel; confidentialité
   de l'espace Parent et origine isolée requises avant les données réelles.

## Vérification technique

`node --test tests/planning37.test.cjs` : six scénarios tests (budgets,
échéance et acquis, horloge, préfixes et rejouabilité, entrées invalides,
saturation > capacité D35 par lots). Fixtures fictives exclusivement.
Ces tests n'évaluent ni l'efficacité scolaire, ni les nouveaux contextes, ni
l'usage en situation réelle. Les scénarios PED-T01 à PED-T12 de l'audit n'ont
pas été fournis ici: aucune correspondance inventée.
