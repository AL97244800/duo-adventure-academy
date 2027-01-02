# Forêt Metroidvania — extension du secteur gris, préparation (31/12/2026)

Conception indicative après validation de l'atlas par Anthony. **Ce document n'est pas une carte jouable et ne fixe pas encore les collisions.** Il approfondit les zones et réserve les futurs volumes. Le secteur de test A/R/G/C couvre 2300 × 960 unités et deux puits ; sa révision doit rester identifiable. Une extension peut réserver l'espace au-dessus en transposant la coupe de +360 en Y, uniquement avec migration explicite des ancres et contrôle de sauvegarde. Dimensions indicatives du futur monde : 4600 × 1660 unités. Ne pas faire une peinture finale avant la validation d'exploration.

## Coupe proposée (unités indicatives après transposition Y)

- A/R/C0 surface y780 ; G y1180 ; C1 y540. H canopée x1250–1800 y210–380, S x3000–3450 y700–850, D0 refuge x3400 y1230, D1 arène x3800–4200 y1230, E frontière x4500 y1230.
- C1→H : branches en hauteur, cavités, détour latéral et deux doubles sauts avec atterrissages intermédiaires. H→S arche haute y120–250 x1800–3200, balcon avec descente remontable. C1→S autre route par corniches y540→780. Laisser vue sur les obstacles avant acquisition et retour.
- **H→R** : tronc creux x900–1250 y330→780, treuil activable depuis H seulement, rebords et remontée inverse. Éviter les croisements avec C1→H et réserve d'écorce à l'ouest. Détour théorique H→R via C1/C0/R ≈1900u vs treuil ≈950u ; mesure réelle requise.
- **G→S** : galerie aquifère orientale sous falaise, bloc cliff du pilote à sculpter dans une nouvelle révision, cavités, lacets x1200→2300 y1050–1200, remontée x2350–2850 y860–1050 puis S. N'ouvre pas le chemin sans Plume : ressauts au-delà du saut simple et obstacle de traversée, test anti-dash/bottes. Le parcours doit être distinct de la voie haute et remontable en sens inverse.
- S→D0 : porte rituelle à clé historique, descente cryptes étagées x3000→3400 y850→1230. D0→D1 vestibule refuge/repli, salle indépendante du Gardien. D1→E après victoire, E raccord inverse depuis désert déjà ouvert, sans nouvelle récompense ni nouvelle victoire historique.
- **D0→G** : galerie de service y1370–1450 x1000–3400 séparée de G→S (y≤1200). Treuil ouvert depuis D0 seulement après clé. Retour plus direct (détour théorique 3500–3700u vs service ~2600–2800u), mesurer temps et effort, viser ≥30 % si naturellement possible ; ne pas rallonger artificiellement la route principale.

## Réserves de véritables sous-zones (aucune capacité nouvelle implémentée)

| Capacité étudiée | Volume réservé et seuil visible | Progression future |
|---|---|---|
| Plongeon | Ouest de G, x0–750 y1320–1600, fissure repérée depuis G (marqueur du pilote à repositionner) | Citerne fracturée, deux galeries basses séparées de piliers, énigme facultative, cheminée de remontée Plume ; dalle brisée et réitération, issue sûre. Ne traverse pas la galerie de service à x1000+. |
| Cristal de foudre | x2350–2850 y330–420, au-delà d'une rafale depuis C1 | Ravin de rafales, plateforme latérale haute et balcon de retour, franchissements variés et inverse, combinaison avec Plume. Entre route haute (≤250) et crête (≥540). |
| Grimpe | H ouest, x200–750 y50–330 | Troncs parallèles, cavité d'écorce, corniches, descente sûre. Grimpe/saut mural répétée ; conserver compétence historique et acquisition. À l'ouest du tronc H–R (x900+). |
| Paravoile (étude) | Nord-est x3500–4400 y120–650 ; accès depuis arche sans interrompre route principale | Cheminée ascendante, îlots latéraux, observatoire, rampe de retour. Courants et atterrissages répétés ; vérifier commandes B et usage distinct avant décision. |

Chacune possède au moins trois compartiments, des usages répétés de la capacité (notamment obstacles variés, retours, combinaison), des possibilités de secrets/énigmes et éventuellement des ennemis, sans obligation ou récompense imaginaire avant implementation. Les points d'intérêt sont signalés après observation, pas de carte spoilant les secrets. Le volume prévu n'est pas un niveau supplémentaire obligatoire ; l'objectif demeure 30–60 minutes pour la première forêt.

## Étapes et risques

1. Vérifier la première coupe avec contrôles normaux (sols/plafonds, puits, retour, Plume et conservation). Ensuite tracer des polylignes puis épaissir réellement les galeries de 80–150u selon obstacle, y compris les embranchements intérieurs. Vérifier sections ≥26×32 plus marges utiles, volumes séparés et contact unique aux jonctions, pas de mur invisible, pas de téléportation déguisée.
2. Prévoir ancrages de refuge sûrs pour chaque future région et retour vers A, conserver ledger 56/38 et historique scolaire, compiler collision et carte de la même donnée. Physique et traversées réelles dans chaque sens, test de pouvoir sans obtention falsifiée, jeu au clavier/tactile. Mesurer raccourcis avant/après, conservation et non-contournement.
3. Ajouter S/D/H par petits lots, puzzle/clé historique, Gardien et sortie bidirectionnelle. Prouver absence d'impasse physique et suite de progression, pas seulement 94 états logiques. La route de surface et la route aquifère offrent des expériences distinctes (pas deux copies de puits). Le plaisir et la durée restent humains ; pas d'art final avant test adulte. 0 €.
