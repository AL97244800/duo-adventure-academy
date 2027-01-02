# Directive 28 — Parcours de la Plume et atelier Merlin

## Anomalie observée
Le marchand était accessible uniquement par raccourci (B, menu, action du Journal avant acquisition ou bouton de l'Académie). Dès l'achat, le Journal remplaçait son action par « Retour à l'aventure » et la carte disait explicitement que Merlin n'avait aucun lieu fixe. L'acquisition du pouvoir n'était donc pas synonyme d'accès à un lieu à retrouver. L'entraînement débloque la vente, les 20 pièces achètent la Plume ; les deux événements restent distincts.

## Correctif ciblé
- Une architecture originale, reconnaissable par l'enclume dorée, indique l'atelier dans la clairière après le coffre (x540, pieds y420), et dans le désert à droite du temple (x500, pieds y420). Décoration rasterisée et mise en cache, sans collider ni plateforme ajoutés. Aucun texte permanent dans le décor.
- R / bouton A contextuel existant près de l'entrée au sol ; aucune nouvelle commande ni bulle. Le raccourci existant reste utilisable n'importe où et le Journal le propose aussi après l'acquisition.
- Bandeau original de boutique cohérent avec l'enseigne et retour nommé « Retour au lieu de départ ». Retour à l'état de monde mémorisé (caméra verticale incluse). La boutique reste un espace hors simulation du monde ; les points d'entrée n'introduisent pas de téléportation de progression.
- La carte identifie l'atelier uniquement après ouverture réelle de Merlin depuis le royaume concerné (entrée physique ou raccourci). Marqueur additif dans l'ensemble des récompenses, sans monnaie, distinct pour les deux royaumes. Les anciennes sauvegardes n'inventent pas cette visite.
- Noki et son Journal précisent l'itinéraire, de préférence sur demande ; le parcours réel du double saut et la fiche Plume existants sont conservés sans duplication. Sauvegarde immédiatement après achat ; règles, seuils, prix, IDs, physique inchangés.

## Audit niveaux 1 et 2
| Destination / pouvoir | Parcours / prérequis constaté dans le code |
|---|---|
| Clairière, stèle, coffre | Découvertes facultatives, coffre après Plume ; pas de verrou sur atelier |
| Ruines → grottes | Entrée libre, retour de secours ; facultatif |
| Ruines → falaise | Plume (être/avoir présent, 20 pièces), double saut réel |
| Falaise → canopée | Plume ; balises/relique et raccourci facultatifs |
| Falaise → sanctuaire | Plume, mécanismes caisse/plaque/frappe ; ouvre donjon |
| Donjon → désert | Gardien, Plume et drapeau de progression existants |
| Temple des miroirs | x290, interaction contextuelle indépendante ; atelier x500, hors rayon du temple |
| Ravin du vent | Cristal de foudre (être/avoir futur simple, 18 pièces), saut + dash ; obligatoire pour sortie |
| Terrasses du soleil | Branche facultative Plume |
| Crypte des sables | Branche facultative Cristal de foudre |
| Observatoire des vents | Branche facultative Lanterne |
| Autres acquisitions | Épée de feu 15, Bottes 12, Bouclier 25, Aimant 10, Lanterne 15 ; capacités du marchand sage (plongeon, orbe, soin). Leur catalogue et leurs seuils restent inchangés ; aucune nouvelle obligation pour la forêt/désert. |

Audit statique et preuve locale du parcours ciblé ne constituent pas une validation complète sur matériel réel, ni un rejeu exhaustif du désert ou de tous pouvoirs facultatifs. La refonte générale d'acquisition doit réutiliser ces entrées et le banc d'essai Plume.

## Vérification Chromium locale (29 décembre, base 44a7487)
- 1/1 PC, profil neuf : vrai entraînement jusqu'à proposition Merlin ; accès libre à l'atelier depuis la Clairière, véritable interaction R, 20 pièces déduites exactement une fois, second saut effectif et message de réussite, raccourci Journal disponible, retour à la coordonnée de départ, marqueur absent avant entrée puis présent et unique après rechargement. Aucune erreur JavaScript.
- 1/1 tactile simulé paysage 844 × 390 (profil fictif ayant fini la forêt) : vrais gestes CDP au joystick, A, carte, retour exact et rechargement. Le marqueur du désert est distinct de celui de la forêt et la visite ne coûte rien.
- Comparaison visuelle 1366 × 768 : même trajet clavier depuis le départ, écran de l'entrée avant/après et boutique avant/après ; référence avant = base Git 44a7487, après = candidat D28. Images hors dépôt, pas une validation artistique humaine.
- La suite complète intégrée et les essais sur iPhone/iPad/manettes physiques restent nécessaires ; ces tests ne prouvent pas le plaisir ni la durée humaine.
