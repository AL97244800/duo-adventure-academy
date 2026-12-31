#!/usr/bin/env python3
"""Contrôle optionnel des formes canoniques, pas exécuté automatiquement en CI.

Usage : python tools/audit-conjugaison-academie33.py --cache /tmp/aca33 --fetch
Sans --fetch, utilise uniquement les 28 pages génériques mises en cache.
Aucun HTML externe, aucune production scolaire et aucune copie de table en GitHub.
"""
import argparse
import collections
import html
import json
from pathlib import Path
import re
import subprocess
import urllib.request

REFS = dict(line.split() for line in '''être A9E2986
avoir A9A3461
placer A9P2635
envoyer A9E2066
jeter A9J0201
appeler A9A2203
finir A9F0830
aller A9A1226
sentir A9S1258
courir A9C4628
cueillir A9C5197
tenir A9T0701
voir A9V1094
recevoir A9R0843
savoir A9S0657
devoir A9D2262
pouvoir A9P3829
valoir A9V0113
vouloir A9V1230
faire A9F0112
croire A9C5041
dire A9D2606
prendre A9P4070
mettre A9M1992
craindre A9C4767
résoudre A9R2080
naître A9N0027
vivre A9V1049'''.splitlines())

def text(s):
    # Les annotations « invariable » ne font pas partie de la réponse.
    return ' '.join(html.unescape(re.sub('<[^>]+>', '', s)).split()).replace(' (invariable)', '')

def sections(doc, verb):
    v = text(re.search(r'<h2 class="s_Entree">(.*?)</h2>', doc).group(1)).removeprefix('I. ')
    if v != verb:
        raise ValueError(f'Entrée inattendue : {v!r} au lieu de {verb!r}')
    active = doc.split('id="voix_active"')[1].split('id="voix_passive"')[0].split('id="voix_pronominale"')[0]
    result = {}
    for mood, body in re.findall(r'<div id="active_(\w+)" class="time">(.*?)(?=<div id="(?:active_|voix_)|$)', active, re.S):
        for tense, table in re.findall(r'<h4 class="relation">(.*?)</h4>\s*<table[^>]*>(.*?)</table>', body, re.S):
            rows = []
            for row in re.findall(r'<tr class="conj_line">(.*?)</tr>', table, re.S):
                fields = {k: text(s) for k, s in re.findall(r'<td class="([^\"]+)">(.*?)</td>', row, re.S)}
                if 'conj_verb' in fields:
                    rows.append(fields)
            result[(mood, text(tense).lower())] = rows
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--fetch', action='store_true', help='Lire seulement les pages génériques officielles manquantes')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    cards = json.loads(subprocess.check_output(['node', '-e', "const fs=require('fs'),vm=require('vm');let s={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),s);console.log(JSON.stringify(s.window.AcademySchool.cards.filter(c=>c.verb)))"], cwd=root))
    if set(c['verb'] for c in cards) != set(REFS):
        raise ValueError('Nouveau lemme sans référence indépendante, mettre le manifeste à jour')
    counts = collections.Counter()
    problems = []
    for verb, ref in REFS.items():
        f = args.cache / (ref + '.html')
        if not f.exists() and args.fetch:
            args.cache.mkdir(parents=True, exist_ok=True)
            with urllib.request.urlopen('https://www.dictionnaire-academie.fr/conjuguer/' + ref, timeout=30) as data:
                f.write_bytes(data.read())
        tables = sections(f.read_text(encoding='utf-8'), verb)
        n_bad_before = len(problems)
        for card in (c for c in cards if c['verb'] == verb):
            _, tense, ix = card['id'].split('|')
            i = int(ix)
            if tense == 'infinitif présent':
                answer, expected = card['a'], [verb]
                counts['infinitif lemme'] += 1
            elif tense == 'infinitif passé':
                pp = tables[('par', 'passé')][0]['conj_verb'].split(',')[0].strip()
                aux = 'être' if tables[('ind', 'passé composé')][2].get('conj_auxil') == 'est' else 'avoir'
                answer, expected = card['a'], [aux + ' ' + pp]
                counts['infinitif construit'] += 1
            else:
                key = {'indicatif présent': ('ind', 'présent'), 'conditionnel présent': ('con', 'présent'), 'participe présent': ('par', 'présent'), 'participe passé': ('par', 'passé'), 'impératif présent': ('imp', 'présent')}.get(tense, ('ind', tense))
                row = tables[key][i]
                aux = row.get('conj_auxil', '')
                # Séparer les variantes de genre/usage, sans ajouter de variantes au jeu.
                variants = [x.strip() for x in re.split(r',| ou ', row['conj_verb'])]
                expected = [('' if not aux else aux + ' ') + x for x in variants]
                answer = re.sub(r'^(je |j’|tu |il |nous |vous |ils )', '', card['a']) if key[0] != 'imp' else card['a']
                counts['comparaison directe'] += 1
            if answer not in expected:
                # Ne recopier aucune table externe ; indiquer l'ID à vérifier manuellement.
                problems.append(card['id'])
        print(f'{verb}: {sum(c["verb"] == verb for c in cards)} cartes, {len(problems)-n_bad_before} écart(s), source {ref}')
    print(dict(counts), 'total =', sum(counts.values()), 'écarts =', len(problems))
    if problems:
        print('IDs à vérifier :', ', '.join(problems))
        return 1
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
