# Directive 23 — Rencontres et personnages secondaires (28 décembre)
Audit statique du moteur de développement 0.8k. La référence Hollow Knight est fonctionnelle (rencontres rares et mémorables, silhouette et intérêt explicites), aucune ressource reproduite. Le compagnon Noki est unique et les boutiques conservent leurs fonctions. Les adversaires et gardiens sont des rencontres de combat et non des PNJ de dialogue; pas de refonte des autres royaumes dans cette tranche.

## Inventaire fonctionnel
| Personnage / lieu | Utilité narrative, ludique, pédagogique | Décision |
|---|---|---|
| Noki, tous royaumes | Compagnon, aide volontaire, apprentissage et missions NAL séparées, parcours/indices; indispensable. | Principal et unique compagnon ; coordination directive 22. |
| Lys, Clairière | Herboriste, invite à retrouver la relique de la Canopée, +30 pièces uniques au retour, découverte facultative ; aucune compétence scolaire accordée. | Retenue et redessinée; éloignée de la stèle et du coffre, dialogue concis, animation et panier illustrent rôle et conséquence. |
| Sahir, désert | Cartographe; fragment des galeries `branch:1:1:energy`, +30. Pas de pédagogie directe. | Conserver accès/identifiants; art, récit et intérêt de quête à retravailler après forêt. |
| Neva, glace | Archiviste; sanctuaire polaire `branch:2:2:mechanism`, +30. Usage du pouvoir acquis, pas de preuve pédagogique. | Conserver. |
| Mousse, jungle | Botaniste; relique spores `branch:4:0:relic`, +30. Redondance thématique possible avec Lys. | Conserver historique; différencier plus tard. |
| Brann, volcan | Forgeron; gardien braise `branch:6:0:guardian`, +30. Combat facultatif. | Conserver. |
| Aëla, archipel | Messagère; fragment galeries `branch:7:1:energy`, +30. Similaire Sahir. | Conserver historique; singulariser plus tard. |
| Ombrel, ombres | Veilleur; mémoire encre `lore:8`, +30. Restitution récit. | Conserver. |
| Merlin, boutique | Achats, forge, acquisition effective des pouvoirs liés au travail scolaire. | Indispensable; fiche Plume et grimoire conservent accès. |
| Maître des arcanes, sanctuaire marchand | Acquisition capacités avancées et explication mécanique; fonction distincte Merlin, pas de récompense automatique. | Conserver; art marchand ultérieur. |

Pas de suppression aveugle : les sept donneurs de quête ont chacun les clés historiques `quest:N:started/done`, un objectif et +30 pièces une seule fois après acceptation puis retour. La migration ou le transfert de ces quêtes vers Noki exigerait une étude de compatibilité et ne doit pas être effectué seulement pour alléger le décor. Aucun nouveau PNJ, aucune récompense supplémentaire ; pas de preuves humaines ni de test complet des royaumes futurs.

## Tranche Lys
Ancre x240 au sol (ancienne x85), stèle x116 et coffre x355 inchangés. Aucun collider ou changement de géométrie. Interaction par Bas au sol dans ±38 unités et pied près de y420 (pas depuis plateforme en surplomb), message sur demande seulement. Un seul label candidat contextualisé par AcademyControlHints, soumis à la passe commune forestLabel. Pas de texte permanent. Les autres donneurs d'anciennes quêtes masquent désormais leurs deux labels hors proximité mais ne changent pas d'ancre ou d'action. Les souvenirs de quête acceptée restent visibles dans le Journal, incluent destination et récompense; le map point reste lié aux clés existantes.

Illustration originale vectorielle dessinée sur Canvas : chapeau à feuille, cheveux tressés, manteau mousse, bottes, panier de pousses, sacoche. Balancement discret au repos/gestuelle près du héros et salut bref à une interaction réelle, supprimés en mouvement réduit. Après achèvement, une fleur dorée remplace le bourgeon du panier. À tester par Anthony pour la lisibilité et la pertinence, sans demander un test enfant.

Aucun actif tiers, aucune dépendance ou dépense. Tests fictifs : parcours de départ aux commandes habituelles, quête facultative, ancien profil ayant la relique, retour et récompense unique; ancienne sauvegarde et carte utilisent les mêmes flags. Le retour ancien est testé avec fixture (pas de prétention à un parcours intégral de quête Canopée).
