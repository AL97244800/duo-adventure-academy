# Balises des messagers — 31 décembre

Le retour visuel de l'activité facultative devient lisible dans le décor : trois
lanternes anciennes sculptées arborent des symboles distincts (Aube : soleil ;
Vent : courant ; Ciel : étoile). Le verre allumé et les trois petites cavités sur
chaque socle montrent l'état collectif (pleines ou creuses selon le nombre de
balises allumées), même sans animation, sans colorimétrie seule et sans nouveau
texte. Les lanternes sont décoratives et dessinées derrière les gemmes,
créatures et héros. Elles ne constituent ni obstacles ni nouvelles plateformes.
Les commandes contextuelles préexistantes sont conservées.

Le mini-boss facultatif de la Canopée se nomme désormais « Veilleur de la
Canopée » : le nom « Gardien des racines » désigne toujours le boss principal
de sortie. Le changement est un libellé de rencontre/victoire seulement, sans
changement d'identifiant ni récompense. Le traitement artistique et l'audit
du mini-boss restent un chantier indépendant.

Aucune modification de la physique, des coordonnées, des IDs, de la logique
d'interaction, du verrou Plume, de l'ordre libre, de l'économie ou des
sauvegardes. Une balise peut toujours être allumée par clavier ou tactile ;
les trois rapportent une seule fois +10, et la progression se conserve.
Le rendu ne crée au plus que six tuiles 64×76 RGBA mises en cache à la demande
(~114 KiB), aucune ressource externe, aucune animation ni particule nouvelle.
Hors Canopée la fonction n'est pas exécutée. Les tuiles sont réutilisées aux
dessins suivants ; elles respectent les modes léger et mouvement réduit.

Test du parcours normal avec profil fictif neuf, entraînement et achat Plume,
déplacements/sauts/entrée dans la Canopée, activation clavier des deux
premières balises et CDP tactile de la troisième, vérification +10 unique,
rechargement partiel puis final et aucun changement des acquis. Comparatifs
avant/après aux mêmes étapes de l'exploration, pas de prétention à l'identité
pixel (mouvements et historique de trajet peuvent différer). Les captures
illustrent la qualité graphique, elles ne valident pas plaisir/durée ni
visibilité sur vrai appareil. Aucune dépense.

Résultats locaux Chromium (31/12) : référence 0.8t test historique 1/1,
candidat final 2/2 (Canopée 24,5 s + non-régression culling terrain 3,9 s,
30,2 s total). Le test instrumente drawImage sans modifier le moteur :
3 tuiles non allumées distinctes, 5 tuiles distinctes après deux activations,
3 tuiles allumées distinctes après rechargement final. Le Canvas affiche
« Veilleur de la Canopée » et non « Gardien des racines » dans cette
rencontre. Les anciennes assertions restent intégrales. Pas de mesure
de FPS physique ni de validation humaine. CI intégrée et contrôle indépendant
restent requis avant publication.
