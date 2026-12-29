# Directive 27 — Prologue, premier prototype narratif intégré

**État : prototype jouable, 60 secondes, sans son nouveau.** À ouvrir volontairement depuis le menu principal via « Découvrir / revoir l’histoire ». Le démarrage de l’aventure et la progression ne sont pas modifiés tant que le propriétaire n’a pas validé la première proposition. On peut passer/revenir à tout moment, avancer ou reculer d'un tableau, mettre en pause et revoir le récit entier. Aucun déblocage, aucune récompense, aucun indicateur de visionnage persistant.

## Récit et direction

Les six tableaux de dix secondes proposent :
1. La Bibliothèque des anciens : les savoirs conservés éclairent l'univers.
2. La nuit de l'encre : le Gardien de l'encre fragmente la mémoire et disperse les pages.
3. L'apprenti des anciens : le héros trouve une trace de page dans la forêt.
4. La rencontre avec Noki : le compagnon connaissait la bibliothèque, propose des indices et le journal permet de retrouver les découvertes. Pas de révélation exhaustive des archives tardives.
5. Le pouvoir des connaissances : entraînement concret être/avoir au présent, offre de Plume magique par Merlin et véritable double saut. La cinématique ne distribue pas de pouvoir, n'altère ni condition de maîtrise, ni prix.
6. Le premier pas : mission de retrouver les pages, observation et droit à l'erreur.

Les sources de cohérence sont PASSATION_NOKI.md (bibliothèque fragmentée par le Gardien de l'encre, Noki compagnon évolutif), METROIDVANIA.md (clairière / ruines / falaise) et PEDAGOGIE_NOKI.md (Plume et être/avoir au présent). Le vrai didacticiel de la Clairière conserve ses gestes, le premier texte identifie maintenant brièvement Noki comme guide ; l'aide du menu décrit son rôle.

## Technique, protection, accessibilité et limites

- Nouveau module `modules/ui/prologue.js`, SVG internes originalement dessinés pour ce projet, aucune ressource téléchargée, aucun abonnement. Orientations portrait/paysage, texte lisible sans audio, boutons >=44px, Tab et Échap, manette Gamepad API standard par l'interface existante (simulation seulement). Mouvement réduit système et du jeu : animations CSS complètement désactivées. Cibles clavier visibles ; jeu caché et inert ; retour remet le focus au bouton de menu. Aucune avance automatique si l'onglet est masqué : pause et reprise volontaire.
- Un seul tableau SVG actif, supprimé à la fermeture ; minuterie 200ms réservée à l'affichage, aucun Canvas supplémentaire ni boucle de rendu supplémentaire persistante. Le moteur conserve la boucle Gamepad existante et suspend explicitement le rendu du jeu caché pendant le prologue. Retour reprend le menu préexistant puis l'aventure normale. Aucun changement de code sauvegardes/localStorage, aucune donnée scolaire réelle.
- **Audio futur** : prototype silencieux et sous-titres, pas de musique ni d'effets ajoutés. Une ambiance musicale originale, des effets discrets et éventuellement une narration seront à valider séparément, via outils autorisés sans coût, en préservant réglages silence, accessibilité, performances et licences. Ne copier aucune musique/ressource des jeux cités.
- Illustration narrative **première intention**, à soumettre au propriétaire avant habillage plus détaillé : silhouettes de l'apprenti (écharpe ocre/tunique bleu/épée/rune) et de Noki cohérentes avec le jeu mais non identiques au sprite final. Les scènes 2 et 4 ont des poses illustrées et du mouvement léger ; ne pas présenter comme animation de personnages complète ni cinématique finale. 60s mesurées à l'horloge de test, pas validation émotionnelle ou plaisir humain. Passage non automatique au démarrage, à décider en test adulte.

## Preuves

`tests/prologue.spec.cjs` : quatre scénarios Chromium ; prologue 60 secondes à horloge contrôlée, texte des six tableaux, pause/revoir, Échap, sauvegarde fictive identique dans champs critiques y compris monde, retour mouvement, vrai tactile portrait 390×844 et paysage 568×320, cible >=44px, mouvement réduit, manette standard simulée navigation/pause/retour. Tests statiques `tests/static.test.cjs` et `tests/preview.test.cjs` (16 tests) verts, bundle intégration de tous scripts locaux. Captures six tableaux du jeu Chromium paysage 844×390 (mouvement réduit) ; aucune preuve iPhone/Safari/manette réelle, aucune validation enfant, aucune mesure matérielle de la latence. Budget supplémentaire : 0 €.
