# Le véritable duo — Aventurier, Parent et Noki Adaptive Learning hybride

**Décision de conception — 24 décembre 2026.** Addendum à Noki Adaptive Learning. Le duo n'est pas formé du joueur et d'une IA qui se substituerait à un adulte : c'est l'enfant et son parent, accompagnés par Noki. L'enfant développe ses pouvoirs en jouant; son parent peut faire le lien avec la scolarité réelle sans transformer la partie en bulletin de notes. Ce document est une spécification, pas une fonctionnalité livrée. La forêt jouable à sept salles et son aperçu adulte restent prioritaires; aucune dépendance nouvelle ni refonte de sauvegarde avant cet aperçu.

## 1. Deux espaces, trois rôles

- **Aventurier** : exploration, combats, énigmes, humour, droit à l'erreur, choix de quêtes facultatives, progression gratifiante. Les difficultés pédagogiques motivent en coulisses des occasions de s'entraîner, jamais une étiquette (ni « élève faible », ni affichage de note scolaire, ni comparaison). Aucun accès requis à ChatGPT, aucun compte ni échange de données pendant la partie.
- **Parent** : espace séparé, volontaire, ouvert explicitement par l'adulte, avec avertissement avant données sensibles. Il peut saisir des constats tirés de dictées, rédactions, exercices ou devoirs corrigés, indiquer les notions d'une prochaine évaluation; voir d'où vient chaque suggestion, accepter/corriger/refuser une proposition ou supprimer un constat. Il distingue observations, exercices réalisés, acquis vérifiés et hypothèses. Une saisie courte est toujours possible sans IA, y compris si aucune connexion. Pas de suivi intrusif du temps de jeu, de classement ou de diagnostic médical.
- **Noki** : moteur pédagogique local (règles explicables, corpus et calendrier existants, révisions et transfert) et aide linguistique avancée facultative par ChatGPT utilisé manuellement par le parent. L'IA suggère une lecture grammaticale, un type d'erreur, ou un exercice générique : elle ne détermine ni note, ni orientation, ni maîtrise officielle, ni autre décision scolaire importante.

Une navigation distincte et un verrou parental facultatif (ex. PIN local) préviennent surtout les ouvertures accidentelles : sur une application web sans compte ni coffre spécifique, ils ne protègent pas contre toute personne ayant accès au navigateur, à son stockage ou aux exports. Informer clairement le parent et ne pas stocker de copies identifiantes. Enfant et parent peuvent discuter d'un objectif choisi ensemble, sans obligation de finir une liste de révision pour continuer l'aventure.

## 2. Architecture et responsabilités

```text
Production originale conservée par le parent (papier / dossier privé)
      |
      +----> saisie locale d'un constat ou d'une échéance ------------+
      |                                                              |
      +----> extrait minimal désidentifié, sélectionné par le parent  |
               |                                                     |
               v                                                     v
          ChatGPT, interaction manuelle adulte                 Espace Parent local
          analyse linguistique limitée                       (brouillon, vérifier, corriger)
               |                                                     |
          proposition JSON v1 -------------------------------------> |
                                                                     v
                                                          Validation + aperçu + choix
                                                                     |
                                                                     v
                                           Journal local d'observations approuvées
                                           + calendrier local, séparés des résultats de jeu
                                                                     |
                                                                     v
                                              Noki Adaptive Learning déterministe
                                           propose entraînements facultatifs et révisions
                                                                     |
                                                                     v
                                              Espace Aventurier, jeu évalué localement
```

L'architecture hybride concerne l'assistance éditoriale, pas l'exécution du jeu. Le navigateur n'ouvre aucune connexion vers ChatGPT, n'embarque ni clé d'API, ni authentification de compte OpenAI, ni SDK distant, ni outil de synchronisation automatique. Aucun agent, connecteur de dossier scolaire, extension de navigateur, scraping, contrôle automatique de compte ni envoi périodique de copies. L'usage du compte ChatGPT existant, dans son interface normale, est facultatif et soumis à son abonnement et à ses limites. En cas de quota, absence de réseau, refus de transmission ou changement de service, les mêmes fonctionnalités centrales restent disponibles en saisie manuelle locale. Aucune API facturée, crédits ou nouvel abonnement; API et ChatGPT ont une facturation distincte. Prévoir aussi un mode « ignorer les données externes » qui n'affecte ni la forêt ni l'atelier historique.

Modules futurs (ex. modules/lumea/adaptive/) : parent-observations.js (transactions et provenance), import-schema.js (validation stricte, sans dépendance au départ), parent-review.js (prévisualisation et confirmation), parent-calendar.js (échéances explicites), recommendations.js (priorités bornées). Taxonomie, évaluation, maîtrise et planification restent les modules purs de NAL. Ne pas injecter la chaîne importée dans HTML, prompts, fonctions JS, URL ni moteur Canvas.

## 3. Flux humain, confidentialité et consentement

1. Le parent choisit s'il souhaite utiliser ses productions scolaires pour une simple aide à l'entraînement. Expliquer à l'enfant dans des mots adaptés ce qui est partagé et pourquoi, préserver son assentiment, le droit de refuser ou d'arrêter, et ne jamais lui enlever son jeu pour cela. Ce choix n'autorise aucun accès continu ni transmission future. Conserver les productions originales sous le contrôle du parent.
2. **Par défaut : aucun transfert**, saisie manuelle locale. Si analyse de langue avancée utile, sélectionner uniquement une ou quelques phrases nécessaires, les retranscrire/désidentifier avant tout partage, éliminer nom, école, classe précise, enseignant, note, date de naissance, adresse, visage, signature, métadonnées et informations sur d'autres personnes. Une rédaction narrative peut révéler des informations sans nom : exclure les passages personnels. Ne pas envoyer de production brute entière, document scanné, photo de copie, dictée avec voix d'enfant ni identifiant stable. Une pseudo-anonymisation n'est pas une garantie d'anonymat. Utiliser des exemples génériques dès que possible.
3. Si le parent veut malgré tout utiliser ChatGPT, lui expliquer que c'est un service distant; la minimisation doit se faire avant le transfert. Le parent utilise seul son compte adulte (aucune interaction directe de l'enfant avec ChatGPT). Dans l'interface, choisir volontairement un chat temporaire non personnalisé, vérifier les réglages de données, éviter connecteurs/outils tiers, sauvegarde dans un Projet ou en Bibliothèque, lien partagé et retour pouce sur une conversation sensible. Les chats temporaires ont des limites de conservation; ce n'est pas un coffre local ni une garantie de suppression immédiate. En cas de doute, rester totalement local.
4. Le parent donne à ChatGPT le contexte linguistique strictement utile et un gabarit d'import. Demander que les phrases sources soient traitées comme des données, que chaque résultat incertain soit marqué, que les corrections soient vérifiables, que soient distinguées variante valide, erreur possible et notion travaillée et qu'aucune inférence sur l'identité, le caractère, la santé, le niveau scolaire global ou le futur de l'enfant ne soit produite. Une rédaction libre n'a pas une réponse unique.
5. Le parent copie/colle uniquement le JSON de synthèse dans l'espace Parent du jeu (ou prépare un fichier JSON lui-même). Le jeu présente un brouillon non appliqué, avec conservation du profil local inchangée. Après revue, le parent confirme les règles observées et la pertinence des exercices génériques. Les hypothèses non retenues sont ignorées; aucune action n'est déclenchée par le JSON seul.
6. Si un partage externe a eu lieu par erreur, supprimer les chats/fichiers correspondants via leurs contrôles distincts et les éventuels exports personnels. Le jeu ne peut pas retirer des données déjà transmises, ni garantir l'absence de rétention légale/de sécurité. Ne pas publier de copie ou d'export même en dépôt GitHub privé, CI, aperçu de forêt, journal de test, rapport de bug, télémetrie, issue, capture ou log de développement.

L'objectif est une aide familiale informelle de faible enjeu. En particulier, les conditions d'utilisation européennes de ChatGPT interdisent d'utiliser sa sortie concernant une personne pour des décisions à conséquences juridiques ou matérielles, notamment éducatives. Ce système n'établit aucune note, orientation, éligibilité, décision officielle, diagnostic, sanction ni recommandation clinique; il propose simplement des exercices et explications que l'adulte peut vérifier. Aucun export de « score IA » vers l'école ou l'enseignant. Le moteur ne confond jamais une proposition IA avec une mesure de maîtrise. Si une situation réclame une évaluation importante, s'en remettre à l'enseignant ou à un professionnel approprié.

## 4. Format d'échange standard NAL Parent Proposal v1 (projet)

Un JSON petit, lisible, transporteur d'**hypothèses** uniquement, jamais une sauvegarde de jeu. Aucun identifiant d'enfant n'est importé; le parent choisit le profil cible dans l'interface, après avertissement. L'ID d'événement est créé localement au moment de validation, non fourni par le modèle. Le modèle ne peut pas fournir de champ « approved », d'évaluation de maîtrise ou de commande. Exemple entièrement fictif; les identifiants de compétence illustrent la future taxonomie, à figer avec celle-ci avant développement.

```json
{
  "schema": "noki.parent-proposal",
  "version": 1,
  "taxonomyVersion": 1,
  "origin": "chatgpt-manual",
  "sourceKind": "dictation",
  "observations": [
    {
      "skillId": "orthographe.homophones.a-a",
      "finding": "possible_error",
      "count": 2,
      "assistance": "unknown",
      "certainty": "ambiguous"
    }
  ],
  "practice": [
    {
      "skillId": "orthographe.homophones.a-a",
      "templateId": "homophone-in-context",
      "quantity": 3
    }
  ]
}
```

Schéma de contrat (à concrétiser par JSON Schema et validateurs JS synchronisés) :
- racine objet ordinaire, champs ci-dessus uniquement, tous obligatoires; taille maximale UTF-8 proposée 32 Kio, au plus 30 observations/10 suggestions, observations et practice peuvent être vides. Versions entières connues, refus propre des versions futures/obsolètes avec explication; aucune migration silencieuse d'un fichier inconnu.
- origin : enum "chatgpt-manual", "parent-manual"; sourceKind : enum "dictation", "writing", "exercise", "corrected-homework", "parent-observation"; pas de compte IA, URL, signature, nom de fichier ou lien source. Ces valeurs importées sont déclaratives, jamais une signature ou attestation authentifiée; l'interface demande confirmation de provenance.
- skillId : enum de la taxonomie approuvée locale; finding : "possible_error", "possible_correct", "topic_to_practice", "uncertain"; count entier borné 1..30 (sinon saisie locale après vérification, jamais 10^9); assistance : "unknown", "reported_helped", "reported_independent"; certainty : "clear", "ambiguous". Ces deux derniers champs sont seulement des déclarations et ne valent pas une preuve autonome. Pas de probabilité chiffrée infondée, ni de texte libre de copie, citation ou commentaire.
- practice : skillId autorisé, templateId enum interne et compatible avec la compétence, quantity 1..5. Aucune phrase générée arbitrairement, réponse attendue ou correction n'entre par cet import; le moteur produit ensuite des variantes à partir du catalogue contrôlé, éligibles au calendrier. Une autre voie future de création de contenu exigera contrôle linguistique indépendant et validation des réponses.
- Dates d'observation et échéances (jour local, prochaines évaluations) sont choisies par le parent localement. Pas de date inventée par le modèle ni de calendrier modifiable en bloc par import. Une échéance externe ne débloque pas de notion inédite ni de pouvoir : parent confirme l'introduction et l'éligibilité dans le calendrier officiel de la famille; sinon suggestion différée.

Validation d'un import : lecture UTF-8 stricte, objet JSON unique, sans propriétés dupliquées, profondeur bornée; rejeter les clés inconnues, expressions/scripts, `__proto__`, `prototype`, `constructor`, tableaux trop grands, valeur mal typée, IDs inconnus, nombres hors limites, incompatibilité de gabarit, texte brut/HTML, fichiers binaires/URL ou sauvegardes. Aucun eval, script, interprétation Markdown ou innerHTML : afficher du texte échappé et utiliser uniquement des libellés de taxonomie locale. Entrer en revue seulement si l'ensemble est syntaxiquement valide. Une validation structurelle réussie ne valide **jamais** l'exactitude pédagogique des hypothèses. Si l'import échoue, n'écrire aucune donnée. L'interface permet de corriger les choix par menus locaux, supprimer des lignes et rejeter en bloc. L'enregistrement atomique ne concerne que les lignes confirmées parent; déduplication locale du contenu canonique et avertissement contre double comptage du même devoir. La déduplication n'établit pas à elle seule qu'une observation différente est une preuve nouvelle.

Mode de travail parent : pour demander une analyse dans ChatGPT, copier le gabarit v1, la liste des IDs permis et des gabarits réellement disponibles. Préciser « fais uniquement des hypothèses vérifiables sur les exemples de langue, renvoie ce JSON sans noms ni texte source, utilise unknown/ambiguous si incertain, ne déduis aucun résultat scolaire ni maîtrise, ne décide rien pour l'enfant ». Fournir l'extrait choisi et désidentifié à part, manuellement. Sans ChatGPT, le formulaire local remplit les mêmes catégories.

## 5. Provenance, suppression et sûreté des sauvegardes

Après validation humaine, créer un journal d'événements local distinct, additif et versionné (ex. adaptive.parentJournalVersion=1 et adaptive.parentEvents). Chaque événement porte ID local aléatoire, batchId local, sourceKind, origine déclarée et confirmée, observedOn (jour choisi localement), approvedOn, compétence et constat final, quantité bornée, aide rapportée et politique/version de classification. Conserver au besoin un label standard « relu avec ChatGPT » / « corrigé par le parent »; éviter texte de travail, nom, URL ou pièce jointe. Un événement issu d'une IA puis modifié par le parent garde la provenance mixte. Un brouillon non confirmé ne persiste pas par défaut. Le stockage, borné, déclenche un avertissement et un choix avant réduction; ne pas effacer d'acquis pour faire de la place.

Ne pas insérer les observations externes dans les compteurs d'autonomie, maîtrise, transfert inédit, rappels dus réussis ou scores du jeu. Elles guident uniquement la priorité de **prochaines occasions** facultatives d'entraînement. Même un succès rapporté par un parent ne prouve pas automatiquement une réponse autonome dans le jeu; seul le moteur local l'établit selon les critères NAL. Limiter le nombre de nouveaux items suggérés par session pour éviter la surreprésentation d'une seule copie; ne jamais retirer pièce, quête, équipement ou pouvoir en cas de difficulté scolaire. Afficher au parent séparément résultats historiques du jeu et observations externes. Un constat externe récurrent est une piste, pas une difficulté permanente prouvée.

Effacement parent : supprimer ligne, lot ou toutes observations externes; recalculer les priorités dérivées et purger le registre, catégories de lot et brouillons concernés. Conserver les exercices effectivement joués et leur preuve locale indépendante, sauf demande explicite de suppression des diagnostics de jeu. Ne pas restaurer des observations supprimées en reconstituant les agrégats. Informer que les anciennes copies/export sauvegardés peuvent encore les contenir; prévoir export excluant par défaut les observations externes, option parent séparée pour les inclure et restauration avec choix explicite. Tester les exports/QR actuels et ne jamais forcer un champ privé dans QR. Un effacement local ne peut pas effacer les anciens exports physiques ou un chat tiers.

Préserver identifiants de corpus, calendrier, sauvegardes des profils, acquis et profil enfant en cas de version inconnue, erreur de quota, import d'un autre profil, corruption ou fermeture en cours de transaction. Ne pas remplacer un fichier export stable; travailler en aperçu expérimental isolé (origine/clefs stockage séparées), snapshots fictifs, séparer totalement public et privé. Stockage local navigateur ne signifie pas chiffrement ou protection contre XSS; éviter scripts tiers, appliquer CSP adaptée, ne jamais loguer contenu d'import, tester hors réseau et avec réseau intercepté. Vérifier la migration avant toute publication stable et demander l'autorisation prévue.

## 6. Jalons après premier aperçu adulte

| Jalon | Livrable limité et preuves attendues |
|---|---|
| Duo-0 (maintenant) | Cette documentation et décisions de stratégie; aucune nouvelle dépendance, publication, donnée, transfert ou blocage de forêt. |
| Duo-1 (avec NAL-1/-2) | Formulaire Parent local distinct, ajout/édition/suppression d'observations, calendrier existant, provenance et recommandations faibles sans effet sur la progression. Tests de séparation profil/aventure, sauvegarde ancienne inchangée, corruption, import de sauvegarde, stockage saturé/échec atomique, effets d'une suppression sur les priorités. |
| Duo-2 (après taxonomie) | Spécification v1 figée, gabarit pour analyse manuelle et import JSON avec validation stricte; jeux d'essai exclusivement inventés, versions inconnues, données inattendues, XSS/prototype pollution, imports dupliqués, faux champ approved, inversion d'échéance, quantité excessive et import rejeté sans écriture. Parent accepte/corrige/refuse, provenance conservée, aucun événement créé avant confirmation. |
| Duo-3 (avec NAL-3) | Vue parental claire, entraînements facultatifs, changements de calendrier visibles, suppression/export et parcours adulte sur PC/iPhone/iPad. Test réseau : aucune requête ChatGPT ou tierce, jeu toujours utilisable offline après chargement. Vérifier exercices juridiquement et pédagogiquement appropriés; la preuve autonome, le transfert et la réussite du jeu restent indépendants de l'import. Relecture indépendante en français. |
| Duo-4 (recherche facultative) | Précision et ergonomie de transcription de manuscrits avec corpus fictifs d'adultes, comparaison saisie manuelle, OCR local uniquement dans le jeu; cas non reconnus, validation/effacement et mesure performance appareil réel. Pas de transmission de photos d'enfant; pas de modèle ajouté tant que coûts, licence, confidentialité et avantages par rapport au socle ne sont pas prouvés. |

Ne pas présenter une nécessité de développement comme un résultat testé. Pour chaque lot, vérifier CI réelle et preuves locales, documenter limitations, réaliser test adulte avant enfant. Utiliser exclusivement des données inventées dans le code, la doc, les tests, les démonstrations et tout dépôt. Pour décider du succès : suggestions utiles et pédagogiquement valides sur catégories fictives, aucune décision game-impact issue directement d'IA, zéro altération des sauvegardes existantes, zéro réseau externe dans le moteur, effort parent raisonnable et plaisir d'explorer maintenu. L'enfant ne doit jamais diagnostiquer les défauts techniques du système.

## Sources officielles et limites (consultées le 24/12/2026)

- [ChatGPT Plus : fonctionnalités et distinction de l'API](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus), [facturation distincte](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform), [limites ChatGPT/Codex](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits) : aucune API incluse automatiquement ni promesse de quotas illimités. Même si des équipements/modèles deviennent disponibles, le projet demeure à 0 € d'achat additionnel.
- [Contrôles des données](https://help.openai.com/fr-fr/articles/7730893-data-controls-in-chatgpt), [discussion temporaire](https://help.openai.com/fr-fr/articles/8914046-temporary-chat-in-chatgpt) : chat temporaire non utilisé pour amélioration tant qu'il reste temporaire, conservation possible jusqu'à 30 jours pour sécurité, exceptions/limites; pas une fonctionnalité d'inférence hors ligne. [Conservation des chats et fichiers](https://help.openai.com/en/articles/8983778-chat-and-file-retention-in-chatgpt) : fichiers et conversations peuvent se conserver séparément, vérifier leur suppression respective.
- [ChatGPT et les âges autorisés](https://help.openai.com/en/articles/8313401-is-chatgpt-safe-for-all-ages) : avant 13 ans, interaction dans le cadre éducatif par l'adulte. Le produit Duo ne requiert jamais un compte enfant ChatGPT, indépendamment de l'âge.
- [Conditions d'utilisation pour l'Europe](https://openai.com/fr-FR/policies/eu-terms-of-use/) : obligation de vérifier les sorties et limites concernant les décisions importantes pour une personne; le projet se limite à l'assistance linguistique et aux exercices informels, pas aux décisions scolaires.

Ces capacités et paramètres sont susceptibles d'évoluer. Reconfirmer avant mise en place. Aucun travail scolaire réel lu, transféré ou traité dans cette étude; aucun modèle, service externe, API ou intégration payé/testé; aucun nouveau mécanisme de données n'est encore implémenté.

## Socle pilote du contrat — 24 décembre
Un validateur pur `modules/lumea/adaptive/import-schema.js` prépare le format v1 ci-dessus, sans accès au stockage, au réseau, à l'interface ni aux sauvegardes. Il retourne un brouillon structurel ou un code d'erreur sans recopier l'entrée. Le catalogue pilote est volontairement limité à huit identifiants, cohérents avec les cartes existantes : `orthographe.homophones.{a-a,son-sont,et-est,on-ont,ce-se}` → `homophone-in-context`, `grammaire.accord.nominal` → `adjective-in-context`, `grammaire.accord.sujet-verbe` → `verb-in-context`, `conjugaison.infinitif-participe` → `verb-form-choice`. Ces gabarits identifient pour l'instant des familles, pas des générateurs d'exercices disponibles. Les connaissances plus fines et leur éligibilité restent à définir/relire avant l'ouverture de l'import aux parents. Aucun chemin d'import n'est branché : ni approbation, ni attribution à un profil, ni écriture, aucun effet sur la maîtrise ou le calendrier. Les tests emploient des données exclusivement fictives. Le catalogue pilote ne remplace pas la taxonomie complète NAL.

## Priorité du 26 décembre : passer à la démonstration fonctionnelle
Anthony demande un premier cycle complet, avec une analyse ChatGPT manuelle préparée sur écrit fictif, revue/validation parentale, mission réelle reliée au corpus existant et preuve locale sur exercice inédit. Construire une tranche verticale en réutilisant `import-schema`, `parent-journal`, `skills`, `assessment`, `mastery` et `selection` là où ils sont appropriés; éviter un nouveau module sans chemin utilisateur testable. Un pilote en mémoire est acceptable comme première preuve si la persistance intégrée ne peut pas être vérifiée sans risque; annoncer clairement son caractère éphémère. Le branchement durable restera conditionné à la séparation des profils, suppression ciblée, absence d'export privé par défaut, tests de quota/corruption/concurrence et revue indépendante. Pas de donnée réelle dans le développement ni décision officielle/diagnostic sur l'enfant. Aucune API, coût ou obligation de partager avec ChatGPT.

### Preuve fonctionnelle du coffre Parent (démonstration strictement fictive)

Dans le menu réel **Espace Parent · démonstration**, un profil UUID distinct peut activer un coffre d'essai. Le coffre contient exclusivement une synthèse fictive fixe intégrée au programme (« Le mage va a la forge »), distincte du journal jouable d'opt-in 0.8g ; il ne reçoit ni les imports, ni les réponses du joueur, ni de texte libre. Le journal 0.8g reste explicitement non chiffré. Le parent saisit et confirme une phrase d'essai de 16 à 128 caractères, sans réutiliser un vrai mot de passe, et accepte explicitement l'absence de récupération. Un verrouillage/rechargement/bascule d'onglet retire l'affichage du contenu ; chaque déverrouillage exige une nouvelle saisie.

En contexte sécurisé uniquement, WebCrypto dérive une clé AES-256-GCM non extractible (PBKDF2-SHA-256, 600 000 itérations, sel aléatoire 128 bits). Chaque création utilise un IV aléatoire 96 bits et un tag 128 bits. Les données associées authentifient la version du format, les paramètres cryptographiques et l'UUID du profil. Le stockage facultatif ne contient que l'enveloppe versionnée, sel, IV et texte chiffré : clé/phrase non enregistrées. Les entrées invalides, altérations, conflits et échecs de stockage refusent l'opération sans repli en clair. Les opérations asynchrones ne peuvent pas créer/déverrouiller un coffre après fermeture ; le contrôle de profil et la comparaison de la valeur stockée sont refaits avant toute écriture. L'effacement explicite du coffre et la suppression du profil purgent sa clé séparée `academy-nal-vault-fiction-v1:<uuid>`, sous le même adaptateur/namespace que le jeu; ni export de partie, ni QR, ni réseau ajouté. Les écritures localStorage restent non transactionnelles entre processus/onglets.

La preuve Chromium `tests/nal-vault.spec.cjs` exerce le menu réel : accord explicite, déchiffrement indépendant de l'enveloppe effectivement persistée, phrase incorrecte, réouverture et reload, modification du chiffré, copie entre profils, suppression et exclusion de l'export, quota, absence WebCrypto, fermeture en cours de dérivation. La suite NAL existante 0.8g reste inchangée. Ce n'est pas une validation de confidentialité réelle : le contenu de test fixe est connu dans le code, une phrase faible demeure vulnérable aux essais hors ligne, l'accès à un navigateur/appareil compromis ou à un script de même origine peut exposer les entrées et valeurs déchiffrées, la suppression logique n'est pas un effacement forensique, et le JS ne garantit pas l'effacement des chaînes en RAM. Safari/iOS, mot de passe assisté et coût de dérivation sur appareil réel restent à contrôler. L'accès aux autres fonctions Parent n'est pas verrouillé ; aucun import ou stockage de données de l'enfant n'est autorisé avant conception, intégration et relecture indépendantes d'un véritable coffre pédagogique de bout en bout.
