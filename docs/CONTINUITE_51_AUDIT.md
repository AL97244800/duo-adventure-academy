# D51 — Revue indépendante de continuité (plan de preuves)

Base runtime D50 : 51b9b62f18b6c3ced1aec359d92b1ba905255d10. Pilote D45 (IndexedDB v3, ad5f92218183773c599e982da09fcfb50acb4c5b) : référence, non preuve du nouveau code. Cette matrice n'est pas une validation.

## Invariants bloquants

- Clés racine, 26 éditions historiques et NAL jamais modifiées ; scanner sur allowlist et consentement. Laboratoire sandbox opaque RAM, aucune importation de test vers Aventurier. Tags JSON insuffisants à établir la provenance.
- Archive IDB D43 immuable dès transaction oncomplete ; installation de la copie dans le catalogue local D51 distincte. Interruption entre les deux : archive récupérable et aucune nouvelle partie active. Reprise explicitement autorisée, idempotente et sans écraser une partie qui a progressé.
- Écriture logique primaire + secours et catalogue en une seule opération native localStorage.setItem sous Web Lock exclusif. Les anciens noms de clés restent un adaptateur privé. Web Locks est une coopération, pas une frontière de confidentialité contre un script même origine. Sans capacité, conflit ou profil invalide : suspendre les écritures.
- saveAcademy retourne un booléen synchrone après opération effectivement confirmée. D47/48, historique d'exercices, récompenses et changement de profil en dépendent. Promise truthy, résultat anticipé ou fallback sans lock : bloquant.
- Date de sauvegarde désigne l'heure locale du dernier commit enregistré, non du chargement, de l'exercice ou tentative échouée. Horloge reculée : date inconnue, progression conservée, plancher monotone durable. Historique durée inconnu pour anciennes parties ; durée observée partielle étiquetée ; aucune déduction via world.tick, âge, date d'exercice ou différence création-sauvegarde.
- Source originale et archive conservées en cas de corruption/quota, stockage refusé, incompatibilité ou panne. Readback échoue après setItem réussi : état incertain, geler et récupérer, ne pas annoncer « rien n'a changé », ni répéter automatiquement.

## Scénarios adversariaux à exécuter (données fictives, source exacte)

| ID | Tentative | Critère |
|---|---|---|
| C01 | Scanner avant/après consentement, source primaire/backup orphelin et NAL/dev/Lab sentinelles. | 0 lecture interdite, 0 écriture historique, aucune adoption automatique. |
| C02 | Source modifiée après sélection mais avant adoption, même UUID, sauvegarde/appartenance falsifiée. | Rejet, aucun écrasement ; nouvelle confirmation requise. |
| C03 | IDB archive échoue/abort/quota avant oncomplete. | Archive + courant initial absents, catalogue identique. |
| C04 | Interruption après IDB oncomplete avant setItem (reload/kill simulés), puis reprise avec action volontaire. | Archive exacte, catalogue absent avant reprise ; installation unique et sans écriture source. |
| C05 | Interruption après setItem avant accusé UI ; réouverture et reprise deux fois. | Catalogue détermine état commit, même UUID ; aucun duplicata/rollback. |
| C06 | Adopter, jouer/gagner/réussite pédagogique puis invoquer ancienne reprise. | Archive inchangée, partie nouvelle non remplacée ; message explicite. |
| C07 | Deux vrais onglets simultanés (même profil puis deux profils), un writer saisit l'autre attend/refuse ; relâchement/rechargement, retour bfcache. | Jamais deux écrivains, aucune progression annoncée sur second ; après changement de génération, impossible de poursuivre sur état obsolète. |
| C08 | Pas de Web Locks, accès storage refusé, lock indisponible, catalogue remplacé entre lecture et write, format inconnu. | État désactivé explicite ; pas de fallback vers anciennes clés. |
| C09 | Quota simulé exactement au setItem catalogue, y compris rotation backup+primary ; compteur de setItem natifs. | Une seule opération native par commit ; avant/after octets identiques sur quota ; pas de date avancée ni durée consommée. |
| C10 | Lecture de contrôle échoue après setItem réussi ; relancer sauvegarde sans relire. | État incertain gelé ; aucune seconde écriture silencieuse ; récupération via état durable. |
| C11 | Réponses D47/D48, contrôles blancs, correction et récompense ; quota/stale/absence lock sur exposure/reward, profil switch. | Pas de réponse dévoilée sans exposition commit, ni faux succès autonome, ni nouvelle récompense ; aucun texte de réponse brut persisté. |
| C12 | Métadonnées inconnues legacy, migration seule, succès/échec, récupération backup ; horloge recul/invalidité, sequence max. | createdAt/temps total null, provenance stable, date avance seulement commit, backup.savedAt distingue copiedAt, aucune durée totale inventée. |
| C13 | Tracker : frames actives, pause/menu, Académie, hidden→visible entre frames, blur/focus, sommeil, gap >1s, recul monotone, switch profil. | Seuls intervalles activement observés enregistrés ; aucun transfert de temps entre profils ; temps en attente conservé si sauvegarde échoue, consommé précisément une fois au commit. |
| C14 | Archive/catalogue schéma futur, format modifié, UUID discordant, payload invalide, provenance test et tags usurpés. | Rejet strict, source/backup immuables, pas de copie sûre présumée ; pas d'acceptation d'un fichier externe simplement étiqueté play. |
| C15 | Appareil ou contexte différent (Safari/standalone), retrait de données/éviction et reprise. | Aucune présomption de partage ni persistance ; transfert explicite futur, pas de promotion du pilote. Essai PWA réel bloqué jusqu'aux preuves PWA-01…07. |

Pour C01…14 : tests Node déterministes complémentaires, puis deux pages Chromium réelles avec IDB/localStorage/Web Locks natifs et instrumentation limitée aux injections de panne. WebKit/Firefox si API disponible ; détecter, déclarer et tester l'arrêt sûr sinon. Les tests navigateur ne prouvent ni iOS physique, ni confidentialité réelle ni maîtrise scolaire. Aucun déploiement.
