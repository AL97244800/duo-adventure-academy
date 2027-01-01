# D39 — Copie locale volontaire Académie 01 → Académie 02

La nouvelle édition utilise un namespace isolé `conjugaison-defis-academie-02:play`. Aucun passage automatique à la nouvelle édition ; l'ancienne partie reste disponible. Depuis l'espace Parent de l'édition 02, ouvrir « Copier une aventure de l’édition précédente », choisir Académie 01 (ou une édition antérieure), cliquer sur Rechercher, sélectionner l'aventure puis confirmer la création d'une copie. Fermer l'ancienne édition avant de copier. Revenir aux profils et sélectionner « Copie Académie 01 ». La partie active n'est jamais remplacée. Pas de synchronisation.

- Le générateur n'accorde de lecture D35 qu'au namespace exact de l'Académie 02 en mode jeu, aucun accès dans dev. Liste de clés autorisées : index des profils, profil actif, sauvegarde primaire et backup, historique scolaire hérité. Aucun lecteur générique par préfixe ni écriture de source.
- Recherche déclenchée volontairement, uniquement index. Le changement d'édition et le refus de confirmation ne lisent pas les sauvegardes. Une copie confirmée crée un nouvel UUID, sans changer le profil actif ni écraser un profil existant.
- Sauvegarde primaire complète et valide requise. Contrôle du monde, monnaie, minerais, pouvoirs, récompenses, historique, D34 (barème initial et crédits), journal des événements D35 (mémorisation et contrôle de restitution inclus), programme, formes vues et état de mémorisation. Comparaison de l'état de mémorisation avec sa forme canonique sans dépendre de l'ordre des propriétés : toute donnée que le moteur perdrait ou ignorerait entraîne un refus, y compris les cartes d'étude absentes des formes vues.
- Les profils anciennement copiés depuis D32/D33 puis jamais ouverts dans D35 restent copiables (état de mémorisation absent, programme facultatif). Des événements spécifiques à D35 sans état de mémorisation sont refusés. Aucun repli automatique sur un backup ni fusion avec une partie cible existante. L'historique hérité du profil legacy est fusionné seulement comme le faisait la reprise d'origine.
- Même navigateur, même appareil, même origine. Une copie concerne uniquement la sauvegarde de jeu et le bilan de conjugaison associé ; pas de transfert de réglages d'appareils, coffre pédagogique Parent, NAL séparé ni de travaux scolaires. Pas d'envoi réseau. Les namespaces ne sont pas un cloisonnement de sécurité contre une page hostile de même origine. Utiliser uniquement des profils fictifs dans les aperçus ; pas de données scolaires réelles.
- La copie de la sauvegarde et l'écriture de l'index sont deux opérations locales, non transactionnelles. Contrôles de concurrence avant/après ; une interruption peut laisser une clé orpheline. L'original reste intact ; ne pas effacer de clé en cas de conflit. En cas de refus, reprendre sur l'édition d'origine.

## Tests

`node --test tests/jan-transfer.test.cjs` : 15/15, dont les cas de lecture seule, erreurs, limite journal, conflits et quota des éditions anciennes et les cas D39 (namespace exact, copie intégrale, héritage, régression/états malformés).

Trace Chromium sur l'HTML D35 réellement publié, SHA256 `34d28cf7183e500aa568e41d53fdb79972e8e149e67c41f8562ecdcdb9e2b9de` : créer un profil fictif par l'interface, corriger une erreur (D34 : 6 points/2 pièces), acquérir réellement Plume, pratiquer, mémoriser « je tins », effectuer une restitution contrôlée sans aide après déplacement d'horloge simulé, personnaliser être/présent. Sauvegarde avant copie : 19 pièces, Plume, 14 événements, 10 lignes d'historique et 6 cartes de mémorisation. Le harnais minimal confirme une copie intégrale et aucune écriture source. La première intégration UI D39 (bundle de travail `7e20a0d7a92058fa500a017f29c40fe86dd0a06bee14922216ad8b3a72299267`, pas une publication) confirme : aucune lecture sur démarrage/ouverture/changement d'édition/refus de confirmation ; lecture index à la recherche ; copie intégrale après confirmation ; 23 lectures source et aucune écriture ; sélection volontaire du nouveau profil, poursuite être/présent, 22 pièces, 15 événements après exercice et reload ; six clés source identiques ; zéro erreur JS/réseau.

Scripts reproductibles :

```sh
ACADEMY_D35_EXACT=/chemin/index-D35-publie.html node docs/academy39-transfer.manual.cjs
ACADEMY_D35_EXACT=/chemin/index-D35-publie.html ACADEMY_D39_EXACT=/chemin/index-D39-final.html node docs/academy39-transfer-integrated.manual.cjs
```

La trace doit être rejouée sur le bundle définitif avant publication. Ne prouve pas le fonctionnement Safari/iPhone réel, la maîtrise scolaire ni l'absence de conflit entre onglets concurrents.
