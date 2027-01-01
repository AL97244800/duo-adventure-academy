#!/usr/bin/env python3
"""Build a test-only linguistic oracle from the Académie's official generic tables.

No game code is loaded or read. HTML caches remain outside the repo.
First obtain the tables with audit-conjugaison-academie33.py --cache ... --fetch.
Then: python tools/build-conjugaison-reference-38.py --cache /tmp/aca38 --date YYYY-MM-DD
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import unicodedata
from datetime import date

spec = importlib.util.spec_from_file_location('audit33', Path(__file__).with_name('audit-conjugaison-academie33.py'))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)

# Coverage is specified in PEDAGOGIE_NOKI.md: the first three pairs omit passé
# simple and plus-que-parfait; pouvoir has no imperative. No card/answer input.
EARLY = {'être', 'avoir', 'placer', 'envoyer', 'jeter', 'appeler'}
FINITE = [
    ('indicatif présent', 'ind', 'présent'), ('imparfait', 'ind', 'imparfait'),
    ('futur simple', 'ind', 'futur simple'), ('conditionnel présent', 'con', 'présent'),
    ('passé composé', 'ind', 'passé composé'), ('passé simple', 'ind', 'passé simple'),
    ('plus-que-parfait', 'ind', 'plus-que-parfait')
]
PERSONS = ['je', 'tu', 'il', 'nous', 'vous', 'ils']

def norm(s):
    return unicodedata.normalize('NFC', ' '.join(s.split())).replace("'", "’")

def first(s):
    # Source lists default standard form first; select listed masculine form
    # (not an invented variant and never based on a game's answer).
    return norm(re.split(r',| ou ', s)[0])

def generate(tables, verb):
    result = {}
    def add(tense, i, answer):
        assert re.fullmatch(r"[\w’]+(?: [\w’]+)*", answer) and not re.search(r'[0-9_]', answer), (verb,tense,i,answer)
        result[f'{verb}|{tense}|{i}'] = answer
    for tense, mood, official in FINITE:
        if verb in EARLY and tense in {'passé simple','plus-que-parfait'}:
            continue
        rows = tables[(mood, official)]
        assert len(rows)==6, (verb,tense,rows)
        for i,row in enumerate(rows):
            p = first(row['conj_pers-pron'])
            assert p==PERSONS[i] or i==0 and p=='j’', (verb,tense,i,p)
            form=first(row['conj_verb'])
            aux=norm(row.get('conj_auxil',''))
            # Pronom and elision are copied from source display, not reconstructed.
            add(tense,i,p+('' if p.endswith('’') else ' ')+(aux+' ' if aux else '')+form)
    assert ('imp','présent') in tables or verb=='pouvoir'
    if verb!='pouvoir':
        rows=tables[('imp','présent')]
        assert len(rows)==3
        for i,row in enumerate(rows):
            add('impératif présent',i,first(row['conj_verb']))
    present=first(tables[('par','présent')][0]['conj_verb'])
    past=first(tables[('par','passé')][0]['conj_verb'])
    # Official page has no separately parsed infinitive table; the entry lemma
    # is validated by sections(). Infer infinitif passé via explicit compound
    # auxiliary (third singular) and sourced masculine singular past participle.
    aux=tables[('ind','passé composé')][2].get('conj_auxil','')
    assert aux in {'a','est'}, (verb, aux)
    add('infinitif présent',0,verb)
    add('infinitif passé',0,('être' if aux=='est' else 'avoir')+' '+past)
    add('participe présent',0,present)
    add('participe passé',0,past)
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,required=True)
    parser.add_argument('--date',type=date.fromisoformat,required=True,help='Date effective UTC de collecte')
    parser.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[1]/'tests/fixtures/conjugaison-reference-38.json')
    args=parser.parse_args()
    sources={}
    forms={}
    for verb,ref in audit.REFS.items():
        b=(args.cache/(ref+'.html')).read_bytes()
        t=audit.sections(b.decode('utf-8'),verb)
        values=generate(t,verb)
        sources[verb]={'url':'https://www.dictionnaire-academie.fr/conjuguer/'+ref,'sha256Html':hashlib.sha256(b).hexdigest(),'count':len(values)}
        forms.update(values)
    assert len(forms)==1297
    f={'version':1,'collectedUtc':str(args.date),'source':'Dictionnaire de l’Académie française, tableaux de conjugaison (voix active)','sources':sources,
       'normalization':'NFC, apostrophe typographique, espaces simples, première variante de la source, masculin; infinitif passé = auxiliaire attesté + participe passé masculin singulier',
       'forms':forms}
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(f,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'{len(sources)} sources, {len(forms)} formes, {args.output}')
if __name__=='__main__':main()
