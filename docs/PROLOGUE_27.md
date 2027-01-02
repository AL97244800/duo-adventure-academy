# Directive 27 — Prologue, premier prototype narratif intégré

**État : prototype jouable, 60 secondes ; ambiance originale facultative dans le candidat du 30 décembre.** À ouvrir volontairement depuis le menu principal via « Découvrir / revoir l’histoire ». Le démarrage de l’aventure et la progression ne sont pas modifiés tant que le propriétaire n’a pas validé la première proposition. On peut passer/revenir à tout moment, avancer ou reculer d'un tableau, mettre en pause et revoir le récit entier. Aucun déblocage, aucune récompense, aucun indicateur de visionnage persistant.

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
- **Audio initial (0.8q)** : prototype silencieux et sous-titres, pas de musique ni d'effets ajoutés. Une ambiance musicale originale, des effets discrets et éventuellement une narration seront à valider séparément, via outils autorisés sans coût, en préservant réglages silence, accessibilité, performances et licences. Ne copier aucune musique/ressource des jeux cités.
- Illustration narrative **première intention**, à soumettre au propriétaire avant habillage plus détaillé : silhouettes de l'apprenti (écharpe ocre/tunique bleu/épée/rune) et de Noki cohérentes avec le jeu mais non identiques au sprite final. Les scènes 2 et 4 ont des poses illustrées et du mouvement léger ; ne pas présenter comme animation de personnages complète ni cinématique finale. 60s mesurées à l'horloge de test, pas validation émotionnelle ou plaisir humain. Passage non automatique au démarrage, à décider en test adulte.

## Preuves

`tests/prologue.spec.cjs` : quatre scénarios Chromium ; prologue 60 secondes à horloge contrôlée, texte des six tableaux, pause/revoir, Échap, sauvegarde fictive identique dans champs critiques y compris monde, retour mouvement, vrai tactile portrait 390×844 et paysage 568×320, cible >=44px, mouvement réduit, manette standard simulée navigation/pause/retour. Tests statiques `tests/static.test.cjs` et `tests/preview.test.cjs` (16 tests) verts, bundle intégration de tous scripts locaux. Captures six tableaux du jeu Chromium paysage 844×390 (mouvement réduit) ; aucune preuve iPhone/Safari/manette réelle, aucune validation enfant, aucune mesure matérielle de la latence. Budget supplémentaire : 0 €.

## Tranche audio originale (30 décembre, candidat non publié)

La musique du prologue reste désactivée par défaut. Activer « Musique » dans le menu avant « Découvrir / revoir l’histoire » pour écouter six miniatures de dix secondes liées aux tableaux (bibliothèque lumineuse, encres sombres, départ, rencontre, connaissance, résolution). Le texte demeure intégral et lisible sans son ; aucun commentaire sonore ne véhicule un indice indispensable. Ce sont des notes et harmonies originales écrites dans le module pour ce projet, synthétisées en temps réel par les oscillateurs de l’API WebAudio déjà employée dans le jeu. Aucun air de référence, échantillon, fichier externe, nouvel abonnement, appel réseau ni bibliothèque. Sound n'était pas exposé dans les outils disponibles au moment de ce travail.

Le contexte audio de jeu existant est réutilisé uniquement si l'utilisateur a activé le son. Au plus huit oscillateurs par tableau (enveloppes douces et mélange plafonné), quatre nappes sinusoïdales et quatre tintements triangulaires. L'ordonnancement est lié à l'horloge de la séquence visuelle, au changement de tableau seulement ; pas de timer audio concurrent ni lecture permanente. La pause, le déplacement temporel, la fin, le retour, le masquage de l'onglet et pagehide déconnectent immédiatement le bus et arrêtent toutes les voix présentes et différées ; les reprises audio asynchrones périmées sont ignorées. Aucune nouvelle préférence stockée. Une erreur/indisponibilité audio laisse le récit jouable silencieusement. Aucun changement de sauvegarde, de ressources du jeu ou de progression.

Preuves locales : 94/94 Node ; 4/4 anciens tests prologue Chromium (récit, sauvegarde, tactile et manette simulés) ; 2/2 nouveaux tests `tests/prologue-audio.spec.cjs`. Le premier mesure le signal WebAudio réellement calculé par l'analyseur (crête >.001 et <.08, silence <.0001 après pause/sortie), contrôle absence de nœuds par défaut, un seul bus connecté, navigation en pause sans audio, reprise/fin/replay/pagehide et visibilité simulée. Le second retarde volontairement la résolution de resume() sur un vrai AudioContext suspendu et confirme zéro oscillateur après fermeture avant autorisation. Aucun test d'écoute humaine ni preuve Safari/iOS, manette réelle, niveau sonore physique ou qualité musicale définitive.
