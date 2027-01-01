# Audit ergonomique D44 — état initial et critères indépendants

Le 1er janvier 2027, audit de l'Académie 03 à partir du code exact `8365118cfe1533f3479a3d126252bb36269031b8` (index blob `65aee49d8a61283ec75a69d3703702a343765059`) ; bundle autonome réel D42, profils fictifs, Chromium Playwright 1.56, pas de données réelles ni publication. [CI 7/7](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53144910197), job 164570791227, test 125b2d1f6a1927544de8f76578730df1a6265bf8, captures six dimensions [artefact 18404435730](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53144910197/artifacts/18404435730). Il s'agit d'une observation, pas d'une validation D44.

| Vue simulée | Hauteur totale accueil | y bouton Profils · Nouvelle aventure | Contrôles dans le premier écran |
|---|---:|---:|---:|
| 1365×632 PC | 2733 | 1730 | 9 |
| 1366×768 PC | 2733 | 1730 | 11 |
| 390×844 tactile | 3198 | 3110 | 10 |
| 844×390 tactile | 2770 | 1756 | 2 |
| 568×320 tactile | 3063 | 2979 | 2 |
| 768×1024 tactile | 2830 | 1793 | 15 |

40 contrôles rendus au total. Le profil actif ne constitue pas un accès identifiable à une nouvelle aventure ; création dans une liste après le choix du profil. Le titre sur deux lignes, le badge expérimental, le prologue et la longue notice occupent la majorité de la première vue paysage. Aucun défilement horizontal mesuré dans l'accueil, mais la conception exige un défilement vertical excessif. Priorité compacte : 4 actions en haut, 3 secondaires, catégories de réglages séparées, notices accessibles sans saturer. Conserver une étiquette Testeur visible dans le laboratoire.

Navigation observée : au chargement focus sur BODY, Tab vers Continuer. Après clic Profils, focus sur BODY et Échap n'a pas fermé le panneau. Après clic Académie en jeu, focus sur Noki sous la boîte, toolbar et canvas non inertes, Échap a fermé. Le contrôleur d'Échap existant ne fonctionne que quand l'événement atteint la racine et n'est pas issu d'un champ de saisie ; il ne ferme pas l'accueil. Les commandes de manette actuelles suivent l'ordre DOM et ne déclenchent pas la saisie de texte. Évaluer le navigateur/OS réel, ne pas prétendre avoir testé des Joy-Con physiques.

## Recette indépendante D44

| Priorité | Situation | Critère d'acceptation |
|---|---|---|
| P0 | Accueil neuf et profil actif | Continuer et Nouvelle partie accessibles sans défilement à 1365×632,1366×768,1920×1080 ; 390×844,844×390,568×320 ; 768×1024 et 1024×768 ; pas de débordement horizontal. Profil, progression et date seulement si vérifiée ; état vide expliqué. |
| P0 | Ancien profil fictif réellement entraîné | Nouveau profil distinct (UUID, progression initiale), aucun écrasement ; retour sur ancien profil conserve pièces, pouvoirs, historique, programme, preuves et réglages. Annuler ne crée/supprime rien. Tests de conflits/échec de stockage. |
| P0 | Laboratoire réel | Entrée affiche le menu ; sélection/création fictives cohérentes ou limitation explicitement indiquée, aucune lecture de parties réelles. Un rechargement du sandbox RAM ne doit pas simuler une création réussie suivie d'une perte silencieuse. Origine opaque et témoins réels inchangés. |
| P0 | Menus ouverts | Pause, Académie, profils, carte/inventaire, parent : maintenir touche direction/attendre, déclencher un `pagehide` de test pour contrôler l'état sauvegardé. Comparer tick, PV, XY, ennemis, boss, tirs, ressources, acquis et statistiques ; reprise réelle après fermeture. |
| P0 | Destruction | Nouvelle partie distincte de réinitialisation de niveau, suppression, changement de profil. Confirmation explicite avant toute suppression/réinitialisation. |
| P1 | Aller-retour | Académie depuis accueil revient à l'accueil; depuis jeu revient au jeu. Pause→Paramètres→catégorie→Retour→Pause→reprise. Échap et retour de manette standard simulée remontent d'un seul niveau ; pas de saut involontaire après fermeture. |
| P1 | Focus et accessibilité | Focus initial visible et pertinent, Tab contenu dans dialogue, fond inerte, retour focus au déclencheur (pas au canvas inerte). D-pad/validation/retour de manette standard simulés ; saisies écrites accessibles au clavier/OS. |
| P1 | Préférences | Audio, graphismes, difficulté, accessibilité, manette et tactile conservent leurs gestionnaires et valeurs existants ; catégorie visible seule, pas de doublon. Aide sans piège de navigation. |
| P1 | En jeu | Carte, Académie, Inventaire, Pause lisibles ; Examiner contextuel/interaction clavier ou tactile, boutique intégrée au monde. Contrôles 44 px si tactile, caméra et surface ne bougent pas sous indications, héros non masqué. |
| P0/P1 | Régression | Programme des quatre verbes, 196 formes, leçons/mémorisation, correction/récompense/contrôle, bilan Parent fictif, NAL et protection des anciennes sauvegardes. 0 erreur JS, aucun réseau tiers. |

Les tests automatiques ne prouvent ni confort matériel réel iOS/Android, ni compatibilité Joy-Con physique, ni qualité humaine. Test adulte requis avant toute promotion Aventurier. Ne pas désactiver les anciens tests : préserver les critères pertinents, adapter uniquement les parcours d'interface intentionnellement refondus.
