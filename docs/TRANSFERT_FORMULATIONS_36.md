# Directive 36 — Pilote des formulations renouvelées

## Objectif, périmètre et preuve

Les contrôles blancs doivent pouvoir porter sur des connaissances déjà rencontrées, dans un énoncé nouveau. Le pilote **transfert proche** utilise les 196 identifiants de formes déjà présents dans le corpus scolaire validé de D35 (cueillir, tenir, voir, recevoir ; 4 verbes × 12 temps/modes = 48 familles). Chaque forme dispose de deux phrases lacunaires distinctes des exemples du grimoire D35 : **392 formulations**. Elles sont construites uniquement à partir de cadres et compléments rédactionnels déterministes contrôlés, non par un LLM, sans génération de conjugaison à la volée.

Une formulation différente ne prouve ni maîtrise durable, ni transfert vers la rédaction libre ou le travail hors écran. Le temps, la personne et un indice du verbe restent explicites : cette étape vise la récupération d'une forme exacte dans un contexte grammatical différent. Une évaluation répétée peut rester utile, mais elle n'est jamais présentée comme inédite.

Pas d'adaptation du moteur de jeu, de sauvegarde, de modèle de compétence, d'économie, de publication ou de collecte scolaire dans ce module. Aucune modification du corpus ni de l'apprenti publié. Ce pilote est destiné à une intégration contrôlée ultérieure et à une démonstration isolée ; ni l'enfant ni le parent ne sont des testeurs techniques.

## Contrat API

Charger `school.js`, `adaptive/jan15.js` puis `adaptive/transfer-questions36.js` (UMD CommonJS / navigateur). Construire le module par :

```js
const bank = AcademyTransfer36.build(AcademySchool, AcademyJan15);
const plan = bank.plan({
  program: {verbs:['tenir'],tenses:['passé simple'],deadline:null,objective:'balanced'},
  seen: [], count: 6, mode:'novel'
});
```

- `bank.questions` : tableau immuable de 392 fiches. `bank.get(variantId)` : fiche ou null. Métadonnées `cardId` (connaissance), `familyId` (famille), `variantId` (formulation), `verb`, `variant`, `format`, `kind` **non destinées à l'affichage** ; employer uniquement `cue`, `tense`, `person`, `sentence`, `instruction`. En particulier, le lemme présent dans les métadonnées révélerait la réponse d'un infinitif présent.
- `plan({program, seen, count, mode})` : choix déterministe d'au maximum 24 formulations, sans deux fois le même `cardId` dans un plan. Le programme utilise le format D35 (défaut : les 4 verbes et les 12 temps). `seen` : tableau d'identifiants de formulation exacts, connus, uniques, de tous les énoncés déjà présentés dans ce dispositif ; pas uniquement les réussites. `mode:'novel'` (défaut) exclut ces énoncés, `mode:'repeat'` ne sélectionne que parmi eux. L'interface ne mélange jamais les modes implicitement.
- Résultat : `status` (ready, partial, exhausted, no-repeat, unsupported, invalid), `mode`, `questions`, `available` (formulations disponibles dans ce mode), `formsAvailable` (formes distinctes disponibles avant contraintes d'ordre), `requested`, `formulationNovel` (uniquement si non vide et mode novel), `ordered:true`, `unsupportedFamilies` (choix hors périmètre). Les contraintes d'ordre peuvent réduire le nombre présenté sans épuisement de la banque ; annoncer honnêtement un plan partiel. Premier plan standard complet : 24 questions, six par verbe, deux par temps.
- `markSeen(seen, variantId)` : nouveau tableau immuable, ajout idempotent ; null si invalide. **Appeler quand la question est affichée**, même en cas d'abandon (pas seulement après réponse). Utiliser un journal de formulations dédié, indépendant des tentatives par forme. Ce module n'enregistre rien par lui-même. Si l'historique ne peut être garanti, ne pas annoncer un énoncé comme inédit.
- `classify(variantId,response)` : résultat `{ok,rule}` du vérificateur de D35, après reconstruction du sujet canonique si nécessaire. Exactitude orthographique, accents, cédilles et accords vérifiés ; casse et espaces ordinaires tolérés conformément à D35, double insertion du sujet refusée. `correction(variantId)` : forme manquante canonique ou null, **à n'appeler qu'après le contrôle**. Le correcteur ne prétend pas diagnostiquer toutes les causes possibles d'une erreur.
- Identifiants stables v1 : `d36v1|tenir|passé simple|0|a` ; le suffixe a/b identifie l'énoncé, non la connaissance. Si un énoncé est réécrit de manière significative, nouvelle version/identifiant avec politique de migration ; ne pas réutiliser un identifiant pour une nouvelle formulation silencieusement.

## Contraintes de présentation

Exemple : « Soudain, à la sortie du défilé, je ___ le panier par son anse. » – tenir, passé simple, 1re personne du singulier. Réponse `tins`, et non `je tins`. Les temps composés attendent deux mots ; l'élision `j’` précède la lacune ; le participe passé a son auxiliaire déjà fourni, masculin singulier avec COD après ; l'infinitif présent est demandé depuis une forme conjuguée au présent, sans afficher son lemme.

La banque évite toute réponse littérale dans son énoncé et le plan évite d'exposer une réponse cible dans un énoncé **antérieur**. Les infinitifs présents sont placés avant les énoncés qui pourraient dévoiler leur lemme. **Le contrôle doit respecter cet ordre, ne montrer qu'une question à la fois, sans retour arrière ni aperçu des questions futures, et ne montrer aucune correction intermédiaire.** Une consultation des leçons pendant le contrôle ou un changement d'ordre rendrait cette garantie caduque. Les identifiants et solutions ne doivent pas être visibles dans l'interface (ce n'est pas une protection contre l'inspection du code navigateur).

L'inédit se limite à « formulation non encore présentée par ce dispositif, dans l'historique conservé ». Des formes peuvent être connues de l'enfant, rencontrées ailleurs ou déjà travaillées. Le contexte est guidé et les deux variantes ne constituent pas une preuve indépendante de compétence. L'interface parent devrait séparer forme réussie, formulation rencontrée, résultat autonome et éventuelle rétention différée.

## Vérification

```sh
node --test tests/transfer-questions36.test.cjs
```

Tests : 392 corrections strictes conformes au corpus, unicité des formulations et identifiants, phrases différentes de D35, accents/cédilles, temps et sujet ; infinitifs sans lemme visible, formes non personnelles, plan 24 équilibré, aucune fuite de réponse par les énoncés antérieurs ; même forme sur deux variantes puis épuisement explicite ; historique d'affichage, abandon, refus d'entrées invalides, périmètre hors pilote, UMD et absence de mutation externe. Une revue pédagogique humaine et des tests de navigation restent nécessaires avant intégration au jeu ; les tests informatiques ne démontrent ni efficacité pédagogique ni motivation.
