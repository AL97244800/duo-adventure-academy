# Écho des racines — inscriptions vivantes (QA-045)

## Proposition intégrée

Les Grottes gardent leur détour optionnel et leur énigme de l'eau. Sur le terminal du fond, un accès explicite « Restaurer les mots (facultatif) » ouvre une lecture interactive, dans le panneau existant : l'aventurier rend leur voix aux trois inscriptions en choisissant la forme du verbe qui convient au sujet. Les trois signes (pluie → racines → feuilles) s'illuminent au fil des réponses, avant de reconstituer la phrase qui sert de piste pour l'Écho. Un joueur peut ignorer cette lecture et résoudre l'énigme directement, ou revenir aux trois signes à n'importe quelle étape sans perdre la séquence qu'il avait déjà choisie.

- La pluie descend (elle descend / singulier).
- Les racines boivent l'eau (elles boivent / pluriel).
- Les feuilles grandissent (elles grandissent / pluriel).

Notion : accord du verbe avec le sujet, au présent, à l'aide de la substitution par un pronom personnel (accord sujet-verbe cycle 3). Les formes sont proposées : pas de nouvelle leçon de conjugaison imposée ni de verbe exigé avant son jalon scolaire. Indice explicite sur demande ; erreur suivie d'un retour neutre et d'une nouvelle tentative libre, sans minuterie. Pas de règle abusive de terminaison universelle. Contenu original fictif, symboles réutilisés et composition HTML originale, pas de ressource externe.

## Protection de la progression

Le détour grammatical reste sessionnel dans le panneau ; aucune nouvelle clé ni donnée personnelle, aucune trace scolaire, aucune hausse du score, aucune récompense ajoutée, aucune décision de maîtrise. La récompense historique de +12 de `puzzle:forest:water` est attribuée à la séquence pluie/racines/feuilles comme avant ; identifiant, art restauré, sorties et physique inchangés. La lecture peut être ignorée au premier essai, après un essai incomplet ou quand l'Écho est déjà restauré. Aucune modification du corpus, du calendrier, de la boutique, de NAL ou des sauvegardes. Contrôles de deux réponses ≥44 px, focus clavier et retour dans le panneau, avis et indices textuels non uniquement colorés.

## Vérification à effectuer

`tests/forest-water-puzzle.spec.cjs` étend le parcours normal existant sans mode dev ni injection de sauvegarde : erreur, choix et indices, lecture reconstruite, séquence d'Écho préservée, historique/monnaie/pouvoirs inchangés, gain historique unique, rechargement et sortie. Un scénario mobile Chromium simulé 844×390 puis 390×844 emploie clavier pour atteindre le fond et de vrais taps pour examiner l'inscription, choisir les formes, revenir, fermer et reprendre l'Écho.

Ces contrôles n'évaluent ni l'efficacité pédagogique réelle ni la compatibilité Safari/iOS ou manettes physiques. Cette première tranche ne couvre pas toutes les inscriptions, quêtes ou archives de QA-045. Validation adulte requise avant enfant ; 0 €.

Relecture indépendante : l'ancien empilement de six boutons sur petit paysage plaçait le retour et le feedback sous le bord de l'écran (667×375 et 568×320). Disposition conditionnelle du seul Écho en trois signes sur une rangée puis commandes compactes, sans modifier les autres énigmes ; voir preuve finale dans CHANGELOG. Le détour reste volontaire, avec un retour vers la séquence conservée.
Preuve indépendante 2/2 Chromium : 667×375 signes/mots 298px intégralement visibles (au lieu de 518px), 568×320 signes 316/308px, question y46–82, feedback y230–264, Retour y268–312 visibles simultanément ; mots 298/298, question y51–69 et indice y217–251, Retour y255–299. Rotation 568×320→320×568→568×320, vrais taps/hit-tests ≥44px, erreur/indices, retour séquence partielle, gain +12 et historique/monnaie/pouvoirs inchangés durant grammaire, 0 JS. Test de régression `tests/forest-echo-mobile.spec.cjs` ajouté à CI.
