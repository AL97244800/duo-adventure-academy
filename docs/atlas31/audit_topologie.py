"""Audit de conception seulement : pas de simulation de sauts ni de sauvegarde."""
import json
from pathlib import Path
from collections import deque
D=json.loads(Path(__file__).with_name('topologie.json').read_text())
N=D['nodes']; E=D['edges']; idx={'plume':1,'key':2,'shortcutH':4,'shortcutD':8,'victory':16,'base':0}

def neighbors(n,flags,acquire=True):
    if n=='E': return [] # sortie terminale du scénario forêt
    out=[]
    for e in E:
        if n not in (e['a'],e['b']):continue
        bit=idx[e['gate']]
        if (flags&bit)==bit:
            out.append((e['b'] if n==e['a'] else e['a'], flags))
    if acquire:
        for at,bit in [('A',1),('S',2),('H',4),('D0',8),('D1',16)]:
            if n==at and not flags&bit: out.append((n,flags|bit))
    return out

def flood(start,acquire=True):
    seen={start}; q=deque([start])
    while q:
        for nxt in neighbors(*q.popleft(),acquire):
            if nxt not in seen:seen.add(nxt);q.append(nxt)
    return seen

s=flood(('A',0)); no_return=[state for state in s if state[0]!='E' and ('A',state[1]) not in flood(state,False)]
assert not no_return, no_return
assert all(flags&19==19 for n,flags in s if n=='E')
assert set(n for n,flags in s if not flags&1)=={'A','R','G','C0'}
assert set(n for n,flags in flood(('A',1),False))=={'A','R','G','C0','C1','H','S'}
assert any(n=='E' for n,_ in s)
# Intersections géométriques simples du dessin (hors extrémités communes).
def orient(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
lines=[(e['id'],[N[e['a']]['xy'],*e['via'],N[e['b']]['xy']]) for e in E]
for i,(id1,p) in enumerate(lines):
    for id2,q in lines[i+1:]:
        for a,b in zip(p,p[1:]):
            for c,d in zip(q,q[1:]):
                assert not (orient(a,b,c)*orient(a,b,d)<-1e-8 and orient(c,d,a)*orient(c,d,b)<-1e-8),(id1,id2,a,b,c,d)
print(f'{len(s)} états atteignables, {len(no_return)} impasse non terminale ; sortie uniquement après Plume+clé+victoire ; aucun croisement transversal du tracé principal.')
print('Avant Plume : A R G C0 ; après Plume sans clé : A R G C0 C1 H S.')
