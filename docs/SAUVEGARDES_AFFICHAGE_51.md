# D51 — Continuité des sauvegardes et adaptation réelle de la surface de jeu

1er janvier 2027, chantier D43–46–51. Priorité P0 de D50 maintenue : le rendu corrigé vérifié en logiciel est au Laboratoire, mais le Chrome accéléré physique d'Anthony n'a pas encore été validé. Ne pas promouvoir sans autorisation et essai adulte. Académie 03 demeure utilisable pour le 15 janvier. Budget supplémentaire 0 €.

| Lot | Critère d'acceptation | État initial |
|---|---|---|
| Fiches | Plusieurs fiches visibles sans défilement excessif ; royaume/lieu/niveau/pouvoirs/ressources/date de sauvegarde connus, détails techniques repliés ; tri fiable heure locale française. | 26 éditions récupérables en lecture seule ; fiches encore hautes. |
| Métadonnées communes | Date création, dernière sauvegarde effectivement écrite, dernière session, temps effectif (hors pause, menus, masquage), copie de secours datée ; migration et reprise préservent les valeurs ; échec ne prétend pas sauvegarder. | Pilote D45 testé (non activé). |
| Anciennes parties | Aucune reconstruction fictive des dates/durées anciennes : date pédagogique, récupération et vraie sauvegarde sont des notions distinctes. | Les 26 formats historiques ne disposent pas de ces métadonnées fiables ; les valeurs absentes restent inconnues, durée future possiblement partielle. |
| Migration permanente | Sélection explicite d'une source, archive originale immuable, transaction et reprise après interruption, refus import Lab, aucune fusion, préservation des acquis/pédagogie et préférences, test de conflit/retour. | Pilote D43 exact A03 validé ; intégration runtime en cours et non publiée. |
| Affichage | Canvas et projection adaptés au vrai ratio de la zone disponible, pas d'étirement : largeur décor mesurée indépendamment du conteneur, ≥85 % PC quand réalisable et bandes latérales inutiles supprimées. Caméra fluide, physique/collisions/sauts inchangés ; HUD superposé, commandes protégées ABXY, redimensionnement/repositionnement, opacité, safe areas, orientation, plein écran si disponible. | Source fixe 800×460 + object-fit:contain (à 932×343, environ 64 % largeur). Nouvelle projection et contrôle indépendant avec captures avant/après, formats PC/mobile, tests D50 visuels. |
| PWA | Pilote indépendant, scope strict, avant installation vérifier hors connexion, cache/mise à jour et sauvegardes Safari vs autonome sur vrai iPhone/iPad. | Étude [PWA iOS D51](PWA_IOS_51.md) : faisable sans frais, pas d'installation ni garantie de continuité. |

### Garde-fous de diffusion
- Regrouper les lots, pas les confondre : un scanner compact peut être livré sans migration ; les modules de jeu demeurent expérimentaux avant la promotion explicite.
- Conserver tous les anciens liens, la racine stable et les sauvegardes ; aucune donnée scolaire réelle dans GitHub ou le laboratoire fictif. Le testeur demeure isolé.
- Résultats automatisés réels, mesures pixel/viewport et tests simulés distingués d'une validation d'iPhone, clavier, GPU Chrome physique ou plaisir de jeu. Aucun statut D43/45/46/51 complet avant les preuves correspondantes.
- La documentation et les preuves de livraison seront complétées lorsque les lots indépendants convergeront.
