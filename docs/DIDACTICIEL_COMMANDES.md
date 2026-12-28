# Didacticiel de la Clairière (QA-051 à QA-059)

Le didacticiel accompagne le premier passage dans la Clairière, dans le bandeau des commandes existant, sans fenêtre modale, monnaie, récompense, nouvelle collision ni gate. Une seule invitation à essayer est affichée : avancer, sauter, attaquer et examiner la stèle. Une action est reconnue uniquement au déplacement horizontal effectif sous commande, au saut accepté par la physique, à la frappe normale acceptée ou à l'ouverture réelle de la stèle. Si un aventurier essaie spontanément un geste plus avancé, il est mémorisé et ne lui est pas demandé une seconde fois durant cette session.

Le menu Réglages permet d'ignorer ou revoir les gestes. Les gestes sont mémorisés dans la session de jeu, séparément par profil actif ; aucun jeton de progression, critère pédagogique, clé de stockage ou modification de schéma n'est ajouté. Un rechargement relance les invitations si l'aventurier est toujours dans la Clairière ; sa progression réelle demeure inchangée. Quitter la pièce n'exige pas de terminer le didacticiel. Noki, les objets, les énigmes et l'Académie restent accessibles.

## Service commun de commandes

`window.AcademyControlHints.label(action)` renvoie les commandes effectivement associées au périphérique actif pour `move`, `jump`, `attack`, `interact`, `dash` et `doubleJump`. `device()` renseigne `keyboard`, `touch`, `standard-gamepad` ou `unknown-gamepad` ; `subscribe(listener)` renvoie une fonction de désabonnement. L'interface de la Plume doit réutiliser cette API, puis n'afficher le double saut qu'après acquisition.

Les événements clavier de confiance, les interactions tactiles et une nouvelle action de manette déterminent le périphérique actif, sans bascule sur une simple connexion ou un axe au repos. Les événements clavier synthétiques du pilote manette n'écrasent pas le périphérique. Déconnexion : repli vers le dernier clavier/tactile. Pour la cartographie standard Gamepad API, le texte indique les positions physiques plutôt qu'une lettre A/B/X/Y supposée ; aucun mapping Joy-Con non standard n'est garanti. Le mapping inconnu affiche une invitation à utiliser les commandes clavier/tactiles.

## Validation et limites

- Chromium : actions clavier, approche de la stèle et interaction réelle, ignorer/revoir/recharger ; tactile simulé par CDP, puis passage clavier ; Gamepad API standard simulée, axe inactif, nouvelle action, mapping inconnu, déconnexion.
- Vérification de non-régression des zones HUD tactiles dans cinq tailles, zoom PC sur trois résolutions et plein écran.
- À vérifier par l'adulte : Joy-Con et Pro Controller matériels, tactile iPhone/iPad réel, clarté et rythme du didacticiel et plaisir. Aucun essai enfant ni apprentissage durable démontré.
- Le texte exact d'origine des QA-051 à QA-064 n'a pas été fourni à ce chantier ; les correspondances demeurent provisoires. Ne pas traiter les tests simulés comme validation matérielle ou couverture exacte du registre.
