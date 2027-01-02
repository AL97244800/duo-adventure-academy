# Gardien des racines — évolution de référence (directive 27 G)

## Audit et périmètre

Le Donjon existant D occupe x=3840–5140 ; le Gardien est actuellement vers x=4970, y=374 sur le sol x=4370–5140 (y=420), avec plateforme x=4740–4920 y=320. Le seuil de combat x=4750 correspond déjà à la dernière partie du Donjon ; le refuge x=4680 précède ce seuil. La sortie x=5105 dépend de la récompense du Gardien. Le combat présente une alternance lisible (54 images d'avertissement, 14 d'impact, 88 de récupération), une seconde phase de ronces hautes et une récompense unique de 25 pièces (flag historique `forest:donjon:guardian`). Le retrait libre avant le seuil réinitialise le Gardien ; la reprise de partie pendant le combat conserve les PV enregistrés, mais recommence l'avertissement. Le système de checkpoints historique et le refuge restent inchangés.

**Tranche actuelle : chambre clairement identifiable au sein du Donjon.** Elle n'est pas encore une nouvelle salle physique : déplacer les limites ou introduire un portail sans migration éprouvée risquerait de casser la forêt à sept salles ou les sauvegardes. Aucun nouveau verrou ni nouvelle clé de sauvegarde. La Plume suffit toujours, le comportement, la physique, les dégâts et le rythme du Gardien ne changent pas.

- Descripteur `forestArena` centralise nom, seuils et limites artistiques ; une arche en pierre inscrit le passage vers la Chambre des racines.
- Voûte et contreforts dessinés à l'origine en Canvas, lumière sourde et racines, cache de 430 × 420 pixels (~0,69 Mio RGBA) construit une fois à visibilité utile. Rien ne modifie les collisions ; pas de ressource externe, pas de musique ajoutée, budget 0 €.
- HUD de combat affichant le nom, les PV, les phases et l'ouverture du cœur dans un emplacement d'écran stable, déporté lorsque le héros évolue en hauteur. Les avertissements conservés sont les vrais états du combat. Noki transmet uniquement le principe du cœur vulnérable à l'entrée, puis le sens narratif de la victoire : pas de répétition des alertes de phase ni des gains affichés par le HUD.
- Victoire : autel de mémoire libérée persistant visuellement via le flag historique, auréole brève (désactivable par préférence de réduction des mouvements), message de 25 pièces et sortie ouverte pendant 1,4 s sans bloquer la commande. Cette présentation est éphémère, limitée au profil actif, et ne rejoue pas le gain après rechargement.

## Prochaine tranche : véritable salle de boss (à concevoir puis valider)

Un foyer du Donjon, foyer/refuge, puis une chambre distincte réservée au boss doivent permettre une entrée monumentale, une caméra d'arène cadrant menaces et atterrissages, une présentation passable, une sauvegarde explicite proche et une reprise rapide. Réutiliser la logique et les identifiants historiques, avec descripteur réutilisable (identité, entrée, spawn, limites caméra, refuge, télégraphie, gains, scène, accessibilité). Le héros doit pouvoir battre en retraite librement ; aucune cinématique ne doit imposer de latence ou bloquer les commandes durant le combat.

Plan de migration avant toute géométrie nouvelle :
1. conserver les coordonnées et flags historiques de D ainsi que `cleared:0` ; documenter le passage d'un snapshot d'ancienne révision à la zone D-chambre, préserver les anciennes sauvegardes et les objets déjà collectés ;
2. vérifier statiquement la connexité des sept salles, identifier explicitement cette sous-zone sur la carte, gérer une éventuelle transition sans oscillation de portail ni point de retour inaccessible ;
3. sécuriser un checkpoint explicite avant combat : décès, reprise, retrait, fermeture/rechargement, répétition de récompense, stockage indisponible ; ne pas assimiler le refuge existant à un nouveau checkpoint durable explicite ;
4. tester le parcours complet neuf depuis la Clairière, la Plume, la clé, la Chambre, le Gardien et la sortie ; tester un profil ancien déjà victorieux avant d'intégrer tout nouveau comportement ;
5. comparer clavier, tactile portrait/paysage simulés et les différents rapports d'écran ; mesures réelles et confort manette/iPhone à confirmer par essai adulte. Ne jamais présenter le test Chromium comme validation matérielle ou comme preuve de plaisir ou de rythme à 60 images/s.

Cette première tranche est une avancée artistique et de lisibilité, non le solde de la directive G. Il reste notamment la séparation physique et le cadrage d'arène spécifiques, la sauvegarde explicite à proximité, les comportements plus variés, la narration de la récompense unique via le journal, et le test adulte.

## Preuves locales

- Tests Node structure/graphe : 20/20.
- Chromium, profil fictif au refuge avec progression préalable, vrais déplacements, attaques, sauts, retrait, recommencement, phases, victoire, rechargement sans duplication, conservation de la Plume : 1/1 (`tests/forest-arena-reference.spec.cjs`). Aucune donnée réelle ni injection de victoire. Captures à l'entrée et à la victoire.
- Suite historique (silhouettes/phase standard et réduction des mouvements, routes, reprise, récompense historique, refuge) : 12/13 dans la passe concurrente ; le seul timeout à 45 s, phase 2, a réussi isolément en 20,3 s (1/1). Aucune assertion échouée.
- Comparaison avant/après à résolution 1366 × 768 et même état/geste de test ; captures de la chambre à l’entrée et à la victoire.
- Pas de changement de sauvegarde, de profils, de progression pédagogique, de versions stables ou publication dans cette tranche.
