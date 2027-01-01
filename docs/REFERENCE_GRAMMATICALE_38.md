# D38 — Référence indépendante de conjugaison (banc de tests)

**Statut :** laboratoire technique, non activé en production. Aucun accès aux profils, sauvegardes, travaux scolaires ou données enfant ; aucune requête depuis le jeu ; aucun coût additionnel. Cette référence ne mesure ni acquisition, ni rétention, ni plaisir, ni maîtrise réelle.

## Provenance et indépendance

La fixture `tests/fixtures/conjugaison-reference-38.json` contient uniquement des formes grammaticales factuelles individuelles, avec les URL des 28 entrées officielles du **Dictionnaire de l'Académie française**, date effective de collecte UTC et empreintes SHA-256 des réponses HTML sources. Aucun texte explicatif, tableau HTML, image, contenu scolaire individualisé ou fichier de cache n'est livré. Les empreintes identifient le téléchargement ; les pages peuvent évoluer.

La collecte utilise l'outil D33 `tools/audit-conjugaison-academie33.py --cache /tmp/aca38 --fetch`, qui vérifie le nom d'entrée et extrait les lignes de la voix active. La génération `tools/build-conjugaison-reference-38.py` est indépendante du jeu : elle ne charge ni ne lit `school.js`, ni un corrigé de la bibliothèque, ni une réponse utilisateur. Le manifeste d'entrées de D33 porte les 28 URL de source ; la couverture est explicitement fixée dans PEDAGOGIE_NOKI.md, et les formes viennent des cellules officielles.

La sélection porte sur les six personnes de l'indicatif présent, imparfait, futur simple, passé composé, conditionnel présent, passé simple et plus-que-parfait ; les trois personnes de l'impératif présent ; l'infinitif présent et passé ; le participe présent et passé. Comme le référentiel scolaire l'indique, les six premiers verbes ne comportent pas passé simple ni plus-que-parfait, et pouvoir ne comporte pas d'impératif. Cela produit 6 × 37 + 21 × 49 + 46 = **1297** formes.

## Normalisation grammaticale

- NFC Unicode, apostrophe typographique et espace simple (normalisation de présentation uniquement). Accents, cédilles et orthographe restent significatifs.
- Personnes et élisions lues dans les cellules de pronom ; masculin là où attendu par la consigne historique. Aucune élision déduite d'un corrigé du jeu.
- Première variante affichée par la source, séparateurs virgule/« ou » ; masculin singulier pour les participes isolés, masculins/pluriels selon les formes composées construites dans les tableaux officiels.
- Pour l'infinitif présent, l'entrée attestée est le lemme. Pour l'infinitif passé, l'auxiliaire est déduit de la troisième personne du passé composé source et composé avec le participe passé masculin singulier source (règle explicite, non lecture d'une cellule dédiée).
- Les autres variantes valides (genre différent, registre, graphie autorisée, etc.) ne sont pas déclarées fausses par cette fixture : elle vérifie **la forme canonique** prévue pour la consigne déterminée, pas l'intégralité des réponses linguistiquement acceptables. Le correcteur et sa tolérance typographique doivent être analysés dans des tests complémentaires. Aucun ajout arbitraire de temps, verbe ou variantes.

## Tests reproductibles, sans réseau en CI

```sh
# Volontaire : source générique seulement, jamais sur profil/enfant.
python tools/audit-conjugaison-academie33.py --cache /tmp/aca38 --fetch
python tools/build-conjugaison-reference-38.py --cache /tmp/aca38 --date 2027-01-01
node --test tests/conjugaison-reference-38.test.cjs
```

Le test exige 28 sources, 1297 identifiants uniques, aucune forme supplémentaire/manquante, et l'égalité **exacte** des réponses canoniques générées par le code du jeu et du référentiel gelé. Une épreuve négative modifie réellement le texte de `school.js` en mémoire dans un VM : une faute introduite dans « je tins » et l'accent supprimé dans « dû » doivent faire échouer la comparaison malgré une structure et des IDs intacts. Aucun fichier de jeu n'est modifié.

CI doit exécuter le test local, sans télécharger les pages. Une évolution du corpus nécessite une vérification indépendante des sources officielles nouvelles/modifiées ; ne jamais synchroniser la fixture à partir du corrigé du jeu.

## Limites

Ce corpus ne certifie pas l'exhaustivité du programme de français, les variantes valides d'une réponse libre, les prompts contextualisés, la capacité de transfert, la difficulté du quiz, les explications pédagogiques et les règles de segmentation radical/terminaison. En particulier, le fait qu'un exercice inédit utilise une forme correcte ne prouve ni maîtrise ni efficacité pédagogique.

Ne pas publier ce banc de tests dans une version jouable, ne pas introduire de copie scolaire réelle et ne pas modifier la bibliothèque ou le calendrier en cas d'écart sans examiner la source.
