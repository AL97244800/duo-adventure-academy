# Acquisition des pouvoirs — directive 29, tranche Plume / Cristal

## Contrat commun

Le catalogue existant (`modules/progression/catalog.js`), les sections de français, leurs critères de diversité et leurs compteurs sont les seules sources de prix, de prérequis, de validation et de possession. On n'ajoute ni monnaie, ni clé de sauvegarde, ni note scolaire, ni verrou. Toute acquisition reste définitive : une erreur ultérieure n'enlève jamais un pouvoir. L'illustration et les textes utilisent uniquement les métadonnées internes. Les illustrations Plume et Cristal sont des dessins vectoriels originaux du projet, aucune ressource externe ni dépense.

La première tranche partage une fiche descriptive, une animation de révélation réutilisant la carte existante, son signal d'effet sonore/vibratoire existant (selon les réglages), un bouton grimoire et une invitation volontaire limitée à la salle, au héros et à 20 secondes de jeu. Les commandes proviennent du détecteur existant. Le moteur physique fournit l'événement **accepté**, jamais la seule pression de touche. La preuve d'un geste ne prouve ni maîtrise scolaire durable ni traversée d'un obstacle. L'essai est volatil, sans récompense, répétable librement, abandonnable. Deux pouvoirs pilotes seulement : les autres équipements ne changent pas.

| Étape | Plume (forêt) | Cristal (désert) |
|---|---|---|
| Motivation, besoin | Falaise inaccessible avec saut simple, coffre des ailes | Courants de sable, notamment x2320, franchissables avec la ruée renforcée en vol |
| Savoir associé | Être et avoir au présent | Être et avoir au futur simple |
| Acquisition | Merlin, 20 pièces, objectif 16 points + diversité | Merlin, 18 pièces, objectif 20 points + diversité |
| Effet | Second saut en vol | Renforce la ruée déjà disponible (longueur, vitesse, recharge), **pas** une nouvelle commande |
| Pratique | Observer deux sauts réels consécutifs sans atterrissage | Observer une ruée renforcée acceptée après décollage; ruée au sol, pression pendant recharge, chute sans saut ne suffisent pas |
| Exploitation réelle | Passer falaise et découvrir nouvelles voies | Franchir physiquement courant bidirectionnel; le repère historique `trial:dash` appartient au monde, pas à l'essai volontaire |
| Trace | Possession existante et grimoire, carte/journal existants | Idem |

La forêt reste le premier étalon. Le désert sert à éprouver la réutilisation, sans réécrire tous les royaumes.

## Revue des équipements existants

| Identifiant | Prérequis existant | Fonction / preuve future du geste |
|---|---|---|
| sword | sujet/verbe, 15 pièces | portée et dégâts de l'épée; constater une frappe à portée ou dégâts effectifs |
| boots | 12 pièces, sans section scolaire | +30% déplacement; ne pas inventer de savoir scolaire; mesurer vitesse |
| shield | première liste de mots, 25 pièces | absorption réelle d'un coup, recharge 10 s; distinguer invulnérabilité ordinaire |
| magnet | groupe nominal, 10 pièces | attraction réelle de cristal à distance (76 unités) |
| lamp | homophones, 15 pièces | rendre visible une zone/passage obscur |
| dive | infinitif/participe passé, 12 pièces | attaque plongeante bas+attaque en vol, animation et impact |
| magic | relecture active, 18 pièces | orbe haut+attaque; vérifier disponibilité réelle de Haut au tactile avant promesse |
| healspell | orthographe, 22 pièces | bas+attaque au sol, soins de PV manquants et recharge |
| Forge | minerais et parfois artéfacts | événement fabrication/équipement, distinct d'une connaissance acquise |
| Grimpe | point de compétence en exploration | constater grimpe effective; distinct d'une acquisition Merlin |

Les armements et capacités ultérieures gardent leurs effets, destinations, coûts et historiques. Aucune généralisation automatique par simple présence dans le catalogue. Chaque fiche nouvelle nécessite une fonction ludique, une illustration originale et un essai à partir d'une action moteur effective; les commandes tactiles incompatibles doivent être corrigées avant d'afficher une promesse.

## Plan de preuve avant généralisation

1. Profil fictif neuf : découvrir le verrou, réaliser les défis variés sans aide, obtenir l'objectif existant puis prix réel. L'aide reste identifiée, non assimilée à la réussite autonome.
2. Acheter par l'interface, constater carte illustrée, commandes adaptées, action acceptée et retour grimoire. Vérifier non-régression d'achat unique et de rechargement, abandon/réessai/expiration et aucune écriture de maîtrise supplémentaire.
3. Traverser le chemin réellement ouvert et revenir par carte/journal; aucun saut de progression ou softlock. Pour le Cristal, tester courants dans les deux sens et sans amélioration.
4. Tester clavier, tactile simulé, Gamepad API standard simulée; confort sur vrais iPhone, iPad, PC et manette Nintendo compatibles à valider séparément. Ne pas déduire qu'un simulacre prouve le matériel physique.
5. Le parent fictif peut, plus tard, proposer une activité NAL validée (import local, pas d'API payante), puis révision espacée et exercice inédit; ne jamais confondre réussite du geste avec maîtrise scolaire ni rendre le pouvoir révocable. Aucune production réelle de l'enfant ici.
6. Essai adulte humain nécessaire pour juger motivation, mise en scène, intuitivité et plaisir; ensuite seulement reproduction sur d'autres pouvoirs. Le fils ne sert pas de testeur technique.

Tests locaux ciblés : scénario de la Plume depuis entraînement réel (existant), et Cristal acheté après reprise d'un historique fictif. Le test du Cristal valide le geste accepté, pas encore l'itinéraire intégral du désert.

**30 décembre :** preuve supplémentaire du premier courant du désert x2320, clavier et tactile CDP (2/2). Reprise fictive à la rive gauche, sans Cristal repoussé, achat réel 18 puis traversée et retour par sauts/ruées sans secours, flag unique, historique/reload préservés. Voir [CRISTAL_RAVIN_30.md](CRISTAL_RAVIN_30.md). Le second courant, l'itinéraire intégral et le jugement adulte restent ouverts ; pas de généralisation de pouvoirs à ce stade.

**30 décembre, suite :** variante clavier depuis la même reprise fictive x2040 : les deux courants, second courant x3620 réellement bloqué à pied malgré le Cristal, traversé aller-retour-aller en ruée aérienne, puis sortie réelle vers niveau 2 et rechargement, 1/1 Chromium (41,1 s). Voir [CRISTAL_RAVIN_30_PM.md](CRISTAL_RAVIN_30_PM.md). Pas de changement du jeu ni de validation du désert dès son entrée, du tactile pour le second courant ou de la maîtrise scolaire.
