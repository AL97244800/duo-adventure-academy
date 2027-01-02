# Refonte Metroidvania — référence de conception V0.7
Statut : objectifs approuvés comme orientation, pas contenu livré. Base actuelle V0.6.23 : parcours principalement horizontaux, obstacles récurrents, carte sommaire.
## Architecture
Chaque royaume est un graphe de salles interconnectées, avec coordonnées de carte, sorties bidirectionnelles, points d'entrée, conditions de passage, secrets, raccourcis et état local persistant. Séparer obstacle permanent (capacité réellement utilisée à chaque passage) et mécanisme permanent déverrouillable. Éviter les couloirs et les murs invisibles ; privilégier géométrie et indices visuels. Caméra verticale et horizontale, salles de tailles variées, transitions sans perte d'état.
## Densité cible par royaume majeur (à ajuster après prototype)
3–5 sous-zones, 3–4 strates, 4–8 salles secrètes, 4–6 accès initialement bloqués, 2–4 raccourcis, 8–15 objets de collection, 2–3 défis optionnels, 1 boss ou mini-boss secret. Pas de remplissage artificiel.
## Forêt des ruines : premier prototype
Clairière d'entrée → ruines centrales (carrefour) → falaise et canopée → sanctuaire des racines → donjon et gardien. Branche basse : grottes des racines, galerie fissurée à revisiter avec plongeon. Branche haute : relique visible, accès double saut puis dash. Raccourci mécanique entre canopée et carrefour, passage secret sous le sanctuaire. Trois visites possibles : découverte, approfondissement, maîtrise. Récompenses : fragments de vitalité/énergie, reliques, vestiges narratifs, défi optionnel, boss secret. Les noms et connexions sont des choix de conception provisoires.
## Capacités
Double saut : hauteurs et cavités ; dash : gouffres et courants ; plongeon : sols fissurés ; lanterne : passages dissimulés ; bouclier : dangers élémentaires. Saut mural, grappin, respiration aquatique : futurs pouvoirs, non disponibles comme systèmes complets. Les pouvoirs acquis restent acquis ; apprentissage du français et calendrier conservés. Réutilisation thématique des pouvoirs dans les royaumes suivants, sans imposer de répétition scolaire pour un pouvoir acquis.
## Carte et persistance
Carte révélée salle par salle, marqueurs manuels et obstacles découverts, pourcentage calculé sur contenu défini, raccourcis, téléportation après découverte. Sauvegarder salle, entrée, objets uniques, mécanismes, carte et historique scolaire ; migration non destructive des profils existants. Événements de retour : PNJ, ennemis, mécanismes, eau, connexions selon progression.
## Ordre de réalisation
1. V0.7a : moteur de salles, caméra verticale, transitions, sauvegardes et tests de migration.
2. V0.7b : forêt jouable à plusieurs strates, branches, raccourcis, obstacles réels et tests aller-retour.
3. V0.7c : carte progressive, marqueurs, secrets et récompenses uniques.
4. V0.7d : donjon, puzzles physiques, boss, retours avec pouvoirs et événements.
5. V0.7e : tests de parcours, ergonomie mobile/manette, équilibrage, validation du plaisir et de la pédagogie.
6. V0.8 : décliner architecture validée dans autres royaumes, avec identité et mécaniques propres.
## Critères de validation
Pas de blocage irréversible, pas de contournement involontaire des obstacles obligatoires, accès et retours testés avec/sans capacités, carte et sauvegarde cohérentes, récompenses non duplicables, performances mobiles, aucun coût supplémentaire. Conserver version publique de test actuelle jusqu'à validation d'une tranche jouable. Aucun changement aux dépôts originaux.
