# Garde chronologique de Jan15 — pilote interne D52 (2 janvier 2027)

## Constat
Audit réel du Laboratoire `acdbae6cfa66440066ec7987d0477d7e142dac60` :
[CI 53270234434](https://github.com/AL97244800/duo-adventure-academy/actions/runs/53270234434),
fixture fictive datée du 4 janvier suivie d'une réponse réelle datée du 2 janvier.
Le journal historique acceptait [04,02], puis le pont NAL D42 refusait sa projection
`calendar-disorder`. Un journal plein refusait déjà l'ajout, mais les efforts ludiques
et historiques observés restaient distincts.

## Correctif minimal
`jan15.record` refuse l'ajout d'une tentative dont le jour est antérieur à **un
jour valide quelconque** du journal nettoyé comme auparavant ; aucune nouvelle
trace datée n'est créée, aucun tri, réécriture rétroactive ou date inventée.
Un jour égal ou ultérieur est permis selon les règles antérieures. La comparaison
avec toutes les traces valides protège aussi un ancien journal déjà désordonné,
sans le réparer ni garantir que le pont NAL accepte sa projection.
La règle s'applique à l'atelier ponctuel, aux programmes permanents et à l'Académie.
La capacité (1024/4096), les programmes, le corpus et les acquis ne changent pas.
Les erreurs, réussites et efforts véritablement observés peuvent toujours être
valorisés par les règles déjà existantes de l'aventure ; le message précise alors
que cette tentative n'est pas ajoutée au bilan daté et invite à vérifier l'horloge.
L'évaluation blanche ne comptabilise pas un résultat non enregistré. Au retour à
une date cohérente, l'essai suivant peut créer une nouvelle trace ordinaire,
sans rétrocrédit de l'essai refusé.

Le pilote ne change ni les formats de sauvegarde, ni les anciens événements,
ni l'attribution historique de pouvoirs, ni la Forge. Il ne certifie pas
l'horloge d'un appareil, le passage de 24 h, la rétention, le premier essai ou le
transfert ; ce contrat durable NAL reste indépendant. Les journaux déjà
désordonnés ne sont ni réparés ni purgés. Données fictives seulement, aucune
publication, coût supplémentaire nul.
