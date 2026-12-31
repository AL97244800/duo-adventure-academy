"""Atlas original (ReportLab + DejaVu, sans ressources de jeux tiers). Coordonnées conceptuelles."""
import json, math, sys, random, textwrap
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT=Path(__file__).parent
D=json.loads((ROOT/'topologie.json').read_text()); N=D['nodes']; E=D['edges']; F=D['future']
OUT=sys.argv[1] if len(sys.argv)>1 else str(ROOT/'Atlas_Directive_31.pdf')
for n,f in [('Sans','DejaVuSans.ttf'),('Bold','DejaVuSans-Bold.ttf'),('Serif','DejaVuSerif-Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
W,H=landscape(A4); c=canvas.Canvas(OUT,pagesize=(W,H));c.setTitle('Duo Adventure Academy — Atlas Metroidvania, directive 31');c.setAuthor('Noki Studio')
C={k:HexColor(v) for k,v in {'paper':'#f6f1e4','ink':'#203d3a','muted':'#5b756e','pale':'#dce4d6','line':'#a7b3a0','dark':'#122d32','sky':'#244952','rock':'#3e5a4f','wall':'#647a59','sand':'#bcad7d','main':'#f0c46d','side':'#8cd4c2','gate':'#ffd78a','shortcut':'#b4a3e6','key':'#d2a4e9','victory':'#ffb3a0','future':'#a8b8b2','white':'#f8f2de','black':'#152b30','blue':'#41999b'}.items()}

def col(k):return C.get(k,HexColor(k) if k.startswith('#') else C['ink'])
def txt(x,y,s,size=11,font='Sans',fill='ink',align='left'):
    c.setFillColor(col(fill));c.setFont(font,size);getattr(c,{'left':'drawString','center':'drawCentredString','right':'drawRightString'}[align])(x,y,str(s))
def box(x,y,w,h,fill='paper',stroke=None,r=8):
    c.setFillColor(col(fill));c.setStrokeColor(col(stroke or fill));c.roundRect(x,y,w,h,r,fill=1,stroke=int(stroke is not None))
def poly(points,fill,stroke=None,width=1):
    p=c.beginPath();p.moveTo(*points[0]);[p.lineTo(*q) for q in points[1:]];p.close();c.setFillColor(col(fill));c.setStrokeColor(col(stroke or fill));c.setLineWidth(width);c.drawPath(p,fill=1,stroke=int(stroke is not None))
def ln(points,color,width=2,dash=None):
    p=c.beginPath();p.moveTo(*points[0]);[p.lineTo(*q) for q in points[1:]];c.setStrokeColor(col(color));c.setLineWidth(width);c.setLineCap(1);c.setLineJoin(1);c.setDash(dash or []);c.drawPath(p);c.setDash([])
def circ(x,y,r,fill,stroke=None,width=1):
    c.setFillColor(col(fill));c.setStrokeColor(col(stroke or fill));c.setLineWidth(width);c.circle(x,y,r,fill=1,stroke=int(stroke is not None))
def para(x,y,s,width=245,size=10,leading=15,fill='ink',font='Sans'):
    # wrap by actual font metrics, preserve paragraphs
    for p in s.split('\n'):
        line=''
        for word in p.split():
            v=(line+' '+word).strip()
            if pdfmetrics.stringWidth(v,font,size)>width and line:
                txt(x,y,line,size,font,fill);y-=leading;line=word
            else:line=v
        if line:txt(x,y,line,size,font,fill);y-=leading
    return y

def head(num,title,subtitle):
    c.setFillColor(col('paper'));c.rect(0,0,W,H,fill=1,stroke=0)
    txt(30,H-30,'NOKI STUDIO  /  DOSSIER DE CONCEPTION  /  31 DÉCEMBRE 2026',8,'Bold','muted')
    txt(30,H-66,title,25,'Serif');txt(30,H-86,subtitle,10,'Sans','muted')
    ln([(30,H-98),(W-30,H-98)],'line',.7)
    txt(30,18,'DIRECTIVE 31   ·   AVANT-PROJET À VALIDER   ·   0 €   ·   AUCUNE GÉOMÉTRIE EN PRODUCTION MODIFIÉE',7.4,'Bold','muted')
    txt(W-30,18,f'{num:02d}',9,'Bold','muted','right')
def end():c.showPage()
def legend(x,y,items):
    for label,clr,kind in items:
        if kind=='dash':ln([(x,y+3),(x+18,y+3)],clr,2.4,[4,3])
        elif kind=='dot':circ(x+8,y+3,4,clr)
        else:ln([(x,y+3),(x+18,y+3)],clr,3)
        txt(x+23,y,label,9,'Sans');x+=23+pdfmetrics.stringWidth(label,'Sans',9)+17

def card(x,y,w,h,title,body,tag=None):
    box(x,y,w,h,'#e7ebdf','line',8);txt(x+13,y+h-20,title,11,'Bold')
    if tag:txt(x+w-13,y+h-20,tag,8,'Bold','muted','right')
    para(x+13,y+h-38,body,w-26,9.2,13)

# 1 macro geography, original stylised plan with world geography only a horizon.
head(1,'01  /  Le monde des savoirs','Carte géographique globale — proposition originale, seules la forêt puis la liaison au désert sont étudiées.')
box(30,95,W-60,394,'sky',None,12)
# irregular continent and islands contours; no existing reference map shape copied
land=[(56,280),(90,355),(166,404),(250,399),(320,457),(385,427),(447,438),(506,392),(570,409),(633,361),(696,348),(756,270),(731,212),(660,166),(584,159),(543,122),(471,130),(384,111),(305,147),(217,118),(148,175),(84,197)]
poly(land,'#547568','#9aaf85',1.5)
poly([(65,285),(111,342),(177,368),(239,346),(298,303),(260,246),(186,214),(111,230)],'#527f61','#8da77b')
poly([(309,394),(359,455),(413,422),(460,432),(486,385),(433,350),(370,366)],'#87a7ae','#bacecd')
poly([(303,295),(371,349),(471,337),(542,303),(575,232),(500,194),(413,199),(347,231)],'#b49a65','#d1be8b')
poly([(143,175),(200,222),(275,210),(345,230),(399,172),(354,135),(243,132)],'#4c7156','#789d74')
poly([(487,153),(558,170),(602,216),(648,208),(684,162),(603,149),(544,122)],'#966c58','#c48b65')
poly([(598,355),(647,343),(707,318),(749,268),(727,218),(684,206),(651,245)],'#566171','#9395a5')
for q in [[(648,435),(680,451),(714,438),(701,415),(661,412)],[(730,452),(755,463),(778,440),(758,420)],[(715,390),(755,404),(782,379),(757,364)]]:poly(q,'#91afb0','#c6d9ce')
# river links mountain to forest and swamp seasonal, not planned corridor
ln([(386,415),(365,371),(322,342),(277,339),(236,309),(203,298),(178,254),(150,227)],'#81bdc4',5)
ln([(386,415),(365,371),(322,342),(277,339),(236,309),(203,298),(178,254),(150,227)],'#b8d7ce',1.1)
# major terrain hash sparse contours
r=random.Random(31)
for i in range(35):
    x=r.uniform(95,256);y=r.uniform(248,339);ln([(x-4,y),(x,y+8),(x+4,y)],'#6e9675',1)
for i in range(10):
    x=343+i*11;y=386+8*math.sin(i);poly([(x-7,y),(x,y+16),(x+9,y)],'#c6dadd','#75959e',.6)
for i in range(15):
    x=345+(i%5)*30;y=232+(i//5)*28;ln([(x,y),(x+14,y+3),(x+24,y)],'#d4bf8e',1)
for x,y,n in [(160,309,'Forêt des ruines'),(430,278,'Désert des temples')]:
    circ(x,y,11,'dark','main',2);circ(x,y,4,'main');txt(x,y-23,n,12,'Bold','white','center')
ln([(172,309),(235,290),(313,290),(416,278)],'dark',7);ln([(172,309),(235,290),(313,290),(416,278)],'main',3)
poly([(416,278),(404,284),(405,272)],'main');txt(288,300,'liaison prioritaire',9,'Bold','white','center')
for x,y,n in [(405,402,'Cavernes de glace'),(242,164,'Jungle verticale'),(570,173,'Volcan des forges'),(702,424,'Archipel céleste'),(669,285,'Labyrinthe des ombres')]:txt(x,y,n,10,'Bold','white','center')
txt(602,112,'Lac · spores · cité · mines : horizons futurs non placés',8,'Sans','white','center')
txt(48,106,'Reliefs, climats et cours d’eau schématiques — hors production.',8,'Sans','white')
para(34,68,'Le désert reste le premier terrain de réutilisation. La position des autres royaumes n’est pas une promesse de parcours ni un ordre de bosses ; les autres connexions seront étudiées après la forêt.',W-74,10,14)
end()

# common atlas renderer - all maps use same world coordinates / edge paths.
short={'A':'Clairière','R':'Ruines','G':'Grottes','C0':'Pied de falaise','C1':'Crête','H':'Canopée','S':'Sanctuaire','D0':'Refuge','D1':'Gardien','E':'Désert'}
labeloff={'A':(-.04,-.43),'R':(0,-.43),'G':(-.15,.42),'C0':(-.28,.45),'C1':(.06,-.38),'H':(0,-.38),'S':(.08,-.42),'D0':(0,.40),'D1':(0,-.40),'E':(0,.41)}

def geom(e):return [N[e['a']]['xy'],*e.get('via',[]),N[e['b']]['xy']]
def arrow(points,clr='main'):
    a,b=points[-2:];ang=math.atan2(b[1]-a[1],b[0]-a[0]);d=6
    poly([b,(b[0]-d*math.cos(ang-.55),b[1]-d*math.sin(ang-.55)),(b[0]-d*math.cos(ang+.55),b[1]-d*math.sin(ang+.55))],clr)
def mid(points):
    # center on polyline length
    ds=[math.dist(a,b) for a,b in zip(points,points[1:])];t=sum(ds)/2
    for a,b,d in zip(points,points[1:],ds):
        if t<=d:return (a[0]+(b[0]-a[0])*t/d,a[1]+(b[1]-a[1])*t/d)
        t-=d
    return points[-1]
def badge(x,y,s,clr):
    circ(x,y,9,'dark',clr,1.5);txt(x,y-3,s,8,'Bold',clr,'center')

def forest(x,y,w,h,mode='relief',flags=None,small=False):
    b=7; box(x,y,w,h,'dark',None,10)
    def p(q):return (x+b+q[0]/10.8*(w-2*b),y+h-b-q[1]/8.7*(h-2*b))
    def wp(points):return [p(a) for a in points]
    # clipping to map panel
    c.saveState();cp=c.beginPath();cp.roundRect(x,y,w,h,8);c.clipPath(cp,stroke=0,fill=0)
    poly(wp([(0,0),(10.8,0),(10.8,8.7),(0,8.7)]),'sky')
    # layers of relief: ground silhouette, ridge, trunks, underground rock
    poly(wp([(0,3.8),(.65,3.55),(1.2,3.7),(2.0,3.58),(2.8,3.8),(3.4,3.6),(4.5,3.9),(5.15,3.8),(5.65,2.55),(6.4,2.2),(6.9,2.65),(7.7,3.8),(8.3,3.85),(9.05,4.1),(10.8,4.65),(10.8,8.7),(0,8.7)]),'rock','wall',1.0)
    poly(wp([(0,5.25),(1.2,5.7),(2.5,5.65),(3.3,5.9),(4.5,5.7),(5.7,6.0),(7.15,5.6),(8.6,6.05),(10.8,5.75),(10.8,8.7),(0,8.7)]),'#354c48','#506860',.7)
    # massive hollow tree and raised branches create upper stratum, not platforms floating in air
    trunk=[(2.85,4.5),(3.2,2.9),(3.45,1.85),(3.65,1.2),(3.3,.7),(3.75,.3),(4.15,.9),(4.5,.5),(5.25,.25),(5.2,.95),(6.15,.55),(7.1,.38),(8.2,.75),(8.75,1.2),(8.4,1.64),(7.42,1.11),(6.5,1.14),(5.75,1.5),(4.7,1.65),(4.4,2.4),(4.0,4.1),(3.8,5.3),(3.15,5.65),(2.6,5.5)]
    poly(wp(trunk),'#55694d','#748b5e',1)
    # branches and geological contours
    for i in range(8):
        xx=.4+i*1.35;ln(wp([(xx,8.56),(xx+.3,8.06),(xx+.2,7.86)]),'#4a6056',.8 if small else 1.4)
    for pts in [[(0.7,6.5),(1.2,6.95),(1.6,7.6)],[(4.2,5.7),(4.6,5.2),(4.8,4.55)],[(6.2,4.7),(6.55,3.5),(6.8,3.0)],[(9.1,5.2),(9.6,4.9),(10.5,5.3)]]:ln(wp(pts),'#63775c',1)
    # chambers as spaces in rock / branches; openings joined by continuous corridor
    rads={'A':(.71,.34),'R':(.72,.46),'G':(.85,.46),'C0':(.47,.37),'C1':(.48,.33),'H':(.66,.35),'S':(.74,.46),'D0':(.44,.35),'D1':(.71,.48),'E':(.31,.22)}
    for e in E:
        pts=wp(geom(e)); ln(pts,'#809071',17 if not small else 5);ln(pts,'dark',12 if not small else 3.2)
    for n,v in N.items():
        px,py=p(v['xy']);rx,ry=rads[n]; a=rx/10.8*(w-2*b);d=ry/8.7*(h-2*b)
        # Irregular floors and ceilings read as rooms cut into solid terrain, not graph bubbles.
        if small: c.setStrokeColor(col('#889875'));c.setFillColor(col('dark'));c.setLineWidth(.4);c.ellipse(px-a,py-d,px+a,py+d,stroke=1,fill=1)
        else:
            shape=[(-1,-.28),(-.78,-.77),(-.28,-.92),(.12,-.66),(.58,-.76),(1,-.3),(.91,.42),(.57,.84),(.05,1),(-.62,.76),(-.92,.38)]
            if n in ('D0','D1','S','R'):shape=[(-1,-.7),(-.72,-.9),(.62,-.9),(1,-.52),(1,.3),(.63,.77),(-.55,.86),(-1,.35)]
            poly([(px+dx*a,py+dy*d) for dx,dy in shape],'dark','#889875',1)
            if mode=='relief':
                ln([(px-a*.62,py-d*.61),(px-a*.12,py-d*.61)],'#b1bb86',2)
                ln([(px+a*.23,py-d*.45),(px+a*.72,py-d*.45)],'#b1bb86',2)
    # decorative landmarks are simplified icons; actual design is not final.
    if not small:
        # flow water beneath grotto, not a bypass
        ln(wp([(3.8,5.92),(3.55,6.26),(3.35,6.74),(2.8,6.86)]),'#57968f',3);ln(wp([(2.17,7.43),(2.7,7.45),(3.22,7.46),(3.68,7.43)]),'#74b9bc',2)
        # masonry ruins and shrine, roof silhouette
        for name in ['R','S']:
            px,py=p(N[name]['xy']);poly([(px-18,py+5),(px-18,py+18),(px-14,py+18),(px-14,py+14),(px-9,py+14),(px-9,py+18),(px+9,py+18),(px+9,py+14),(px+14,py+14),(px+14,py+18),(px+18,py+18),(px+18,py+5)],'#a5a17d')
        # progression via rifts with ledge cues (not final collision dimensions)
        for q in [(5.43,3.92),(5.82,3.61),(6.05,3.15),(7.1,3.25),(5.24,6.6),(5.88,6.2)]:
            xx,yy=p(q);ln([(xx-7,yy-5),(xx+7,yy-5)],'#bec58e',2.4)
    # draw routes using shared graph; active route masks only conceptual
    for e in E:
        gate=e['gate'];typ=e['type'];pts=wp(geom(e));use=True;dash=None
        if mode=='state':
            use=e['a'] in (flags or set()) and e['b'] in (flags or set()) and (gate=='base' or gate in (flags or set()));clr='side' if use else '#647771';dash=None if use else [2,3]
        elif mode=='powers':clr={'base':'side','plume':'main','key':'key','victory':'victory','shortcutH':'shortcut','shortcutD':'shortcut'}[gate];dash=[4,4] if typ=='shortcut' else None
        elif mode=='routes':clr={'main':'main','secondary':'side','shortcut':'shortcut'}[typ];dash=[4,4] if typ=='shortcut' else None
        elif mode=='secrets':clr='shortcut' if typ=='shortcut' else '#93a79b';dash=[4,4] if typ=='shortcut' else None
        else:clr='white' if typ!='shortcut' else '#a6b0a1';dash=[4,4] if typ=='shortcut' else None
        ln(pts,clr,1.9 if small else 3.1,dash)
        if e['id']=='d1-e' and (not small or use):arrow(pts,clr)
        if not small and mode=='powers' and gate!='base':
            xx,yy=mid(pts);badge(xx,yy,{'plume':'P','key':'K','victory':'V','shortcutH':'1','shortcutD':'2'}[gate],clr)
        if not small and mode=='secrets' and typ=='shortcut':xx,yy=mid(pts);badge(xx,yy,'1' if gate=='shortcutH' else '2','shortcut')
    if not small and mode in ('powers','secrets'):
        for j,f in enumerate(F):
            pts=wp([N[f['from']]['xy'],*f['via'],f['to']]);ln(pts,'future',2,[2,4]);xx,yy=pts[-1];badge(xx,yy,['D','C','M'][j],'future')
    for n,v in N.items():
        px,py=p(v['xy']);active=True
        if mode=='state':active=n in (flags or set())
        color='main' if active else '#677d76';circ(px,py,3.8 if small else 5,color,'dark',1)
        if small:txt(px,py+6,n,7,'Bold','white' if active else 'future','center')
        else:
            dx,dy=labeloff[n];tx,ty=p([v['xy'][0]+dx,v['xy'][1]+dy]);s=f'{n}  {short[n]}';sw=pdfmetrics.stringWidth(s,'Bold',8.8);box(tx-sw/2-4,ty-3,sw+8,13,'dark',None,4);txt(tx,ty,s,8.8,'Bold','white','center')
    if not small and mode in ['secrets','relief']:
        for q,s in [([1.0,3.28],'Stèle'),([1.85,3.45],'Merlin'),([2.35,6.5],'Écho / eau'),([3.9,.27],'Balises'),([8.9,3.65],'Prisme')]:
            px,py=p(q);circ(px,py,3.1,'main');txt(px+6,py-2,s,7,'Sans','white')
    c.restoreState()

# 2 detailed geography
head(2,'02  /  Forêt des ruines','Coupe détaillée de la forêt : sept zones historiques, un seul environnement. Haut = altitude et canopée ; bas = sous-sol.')
forest(30,100,W-60,382,'relief')
legend(40,79,[('galerie / sentier continu','ink','line'),('raccourci à ouvrir','muted','dash'),('point d’intérêt','sand','dot')])
para(34,58,'La Clairière et Merlin restent l’accueil ; les Ruines deviennent le carrefour. Sous les racines, des grottes reliées à deux sorties ; au-dessus, un tronc creux, une falaise et une canopée. Le sanctuaire descend vers le refuge et l’arène dédiée. Les contours sont conceptuels, pas des collisions calibrées.',W-68,9.3,13)
end()

# 3 topographic sections - explicit cross-sections
head(3,'03  /  Reliefs et passage naturel','Trois coupes de conception : le joueur contourne le terrain. Chaque coupe devra être construite et mesurée en blocs simples.')
for i,(title,desc) in enumerate([('I. Ravin de la Falaise','Le relief et la hauteur font le verrou, pas une porte invisible.'),('II. Puits des racines','Descendre puis remonter sans pouvoir supplémentaire ni chute punitive obligatoire.'),('III. Tronc creux','Raccourci de retour : treuil ouvert du côté Canopée, toujours réutilisable.')]):
    xx=30+i*264;box(xx,230,252,252,'dark');txt(xx+12,462,title,11,'Bold','white');para(xx+12,445,desc,228,8.6,12,'white')
    if i==0:
        poly([(xx+12,262),(xx+12,334),(xx+76,334),(xx+76,285),(xx+125,285),(xx+125,320),(xx+154,320),(xx+154,350),(xx+184,350),(xx+184,380),(xx+240,380),(xx+240,260)],'rock','wall')
        ln([(xx+30,340),(xx+65,340),(xx+100,371)],'side',2,[4,3]);ln([(xx+65,342),(xx+91,368),(xx+118,391),(xx+143,350),(xx+167,379),(xx+203,392)],'main',3)
        badge(xx+109,384,'P','main');txt(xx+16,247,'Test : saut simple + dash ≠ accès',8,'Sans','white')
    elif i==1:
        poly([(xx+12,265),(xx+12,410),(xx+78,410),(xx+78,373),(xx+111,373),(xx+111,354),(xx+71,354),(xx+71,320),(xx+111,320),(xx+111,296),(xx+240,296),(xx+240,265)],'rock','wall')
        poly([(xx+144,410),(xx+240,410),(xx+240,296),(xx+176,296),(xx+176,330),(xx+134,330),(xx+134,352),(xx+174,352),(xx+174,380),(xx+144,380)],'rock','wall')
        ln([(xx+82,415),(xx+103,381),(xx+149,363),(xx+91,346),(xx+149,337),(xx+99,308),(xx+158,305)],'side',3)
        txt(xx+16,247,'Relais courts, sol sûr, remontée prouvée',8,'Sans','white')
    else:
        poly([(xx+12,265),(xx+12,412),(xx+90,412),(xx+85,352),(xx+92,305),(xx+90,265)],'rock','wall');poly([(xx+170,412),(xx+240,412),(xx+240,265),(xx+165,265),(xx+171,315),(xx+166,372)],'rock','wall')
        ln([(xx+130,405),(xx+130,289)],'shortcut',3,[4,3]);box(xx+103,355,55,10,'sand',None,2);box(xx+103,295,55,10,'sand',None,2);badge(xx+130,399,'1','shortcut');txt(xx+16,247,'Pas de téléportation décorative',8,'Sans','white')
card(30,75,252,136,'Bloc solide','Un plafond, un mur et un sol forment de vraies masses. Les corniches et branches suivent la géologie. Couleurs visibles = collisions cohérentes.','Moteur')
card(294,75,252,136,'Sécurité verticale','Un puits légal ne déclenche pas la mort actuelle. Refuge au-dessus et dessous ; rebords remontables, caméra anticipée sans zoom brusque.','P0')
card(558,75,252,136,'Unité de mesure','Héros actuel 26 × 32 unités. Double saut, portée, dash et marges seront mesurés. Ces schémas ne fixent aucune hauteur ni distance de saut.','Prototype')
end()

#4 powers
head(4,'04  /  Pouvoirs et verrous naturels','Le premier parcours exige uniquement la Plume, le mécanisme historique du sanctuaire, puis la victoire.')
forest(30,125,W-60,357,'powers')
legend(34,103,[('base','blue','line'),('P : Plume','sand','line'),('K : clé','key','line'),('V : victoire','victory','line'),('1/2 : raccourcis','shortcut','dash'),('D/C/M : futurs','muted','dash')])
para(34,78,'La Plume se gagne chez Merlin après l’entraînement existant. Les passages P ouvrent de vraies possibilités, pas des portes : montée, branches, galerie des eaux. Les pointillés D (Plongeon), C (Cristal) et M (grimpe/saut mural à étudier) sont des niches de revisite non construites. Aucune nouvelle capacité obligatoire pour la forêt.',W-68,9.3,13)
end()
#5 main/secondary
head(5,'05  /  Parcours et boucles','Trajet principal lisible, itinéraires secondaires réellement différents, retour court après exploration.')
forest(30,125,W-60,357,'routes')
legend(34,104,[('principal : A → R → C → S → D → sortie','sand','line'),('secondaires et boucles','blue','line'),('raccourcis activables','shortcut','dash')])
para(34,80,'Avant la Plume : boucle A–R–G–A sans verrou. Ensuite, choisir la crête/Canopée ou la galerie d’eau G–S ; les deux rejoignent le sanctuaire. Refuge D0 avant le Gardien D1, trajet de repli conservé. Pas d’obligation de battre le Veilleur, de résoudre le prisme ou d’obtenir une relique facultative. Chaque corridor est envisagé dans les deux sens, sauf la sortie de royaume dans ce scénario.',W-68,9.2,13)
end()
#6 shortcuts secrets
head(6,'06  /  Raccourcis et secrets','Atlas de conception avec informations révélées volontairement à l’adulte ; la carte du joueur en masquera le détail.')
forest(30,125,W-60,357,'secrets')
legend(34,105,[('1 : treuil H → R','shortcut','dash'),('2 : galerie D0 → G','shortcut','dash'),('D / C / M : revisites futures','muted','dash'),('défis connus','sand','dot')])
para(34,78,'Deux raccourcis actionnables uniquement depuis le côté atteint : 1, tronc creux vers les Ruines ; 2, galerie de service du refuge aux Grottes, puis R/A. Sol fissuré sous G, rafale latérale depuis C et haut d’écorce H : idées de secrets, non promesses de contenu. Récompenses historiques uniques ; nouveaux objets seulement après test de valeur et migration.',W-68,9.3,13)
end()
#7 states: four maps, flags combine node names for highlight and gate keys
head(7,'07  /  États d’exploration','Les mêmes contours, à chaque acquisition. Aucun nouvel accès acquis automatiquement par une observation Parent.')
configs=[('0. Sans Plume',{'A','R','G','C0'},'Boucle de base ; on aperçoit le ravin et les galeries hautes.'),('1. Plume acquise',{'A','R','G','C0','C1','H','S','plume'},'Crête, canopée et voie souterraine deviennent explorables.'),('2. Sceau du sanctuaire',{'A','R','G','C0','C1','H','S','D0','D1','plume','key'},'Refuge et chambre s’ouvrent ; replis et raccourcis possibles.'),('3. Victoire du Gardien',{'A','R','G','C0','C1','H','S','D0','D1','E','plume','key','victory','shortcutH','shortcutD'},'Sortie vers le désert ; deux retours courts si activés.')]
for i,(title,flags,note) in enumerate(configs):
    xx=30+(i%2)*396; yy=280-(i//2)*205
    txt(xx,yy+188,title,12,'Bold');forest(xx,yy+22,380,155,'state',flags,True);para(xx,yy+5,note,379,8.5,12)
para(34,42,'Audit de logique : 94 états accessibles, aucune impasse hors sortie terminale, aucun chemin vers la sortie sans Plume + clé + victoire. Raccourcis non ouverts automatiquement. La physique et le timing restent à valider.',W-68,8.8,12)
end()
#8 movement and player map
head(8,'08  /  Revisites et carte du joueur','Enrichir les déplacements sans surcharger les commandes ni révéler les secrets.')
card(30,345,252,135,'Cristal de foudre','Déjà acquis dans le désert (18 pièces, futur simple être/avoir). La rafale visible sur C peut être franchie plus tard par ruée renforcée en vol ; aller-retour et usages multiples à prouver.','PLUS TARD')
card(294,345,252,135,'Plongeon','Déjà au catalogue (12 pièces, infinitif/participe). Briser un sol fissuré de G, puis ressortir par un passage et la Plume. Ne pas déplacer l’acquisition historique.','PLUS TARD')
card(558,345,252,135,'Grimpe / paravoile','La grimpe historique reste en Jungle. Saut mural sur parois lisibles et maintien B pour paravoile : prototypes séparés. Dash vertical / grappin différés, pas de nouveau verrou.','À ÉTUDIER')
# simplified fogged player map, derived only reachable/observed not all bright
box(30,90,480,237,'dark');txt(44,308,'Grimoire — exemple au premier passage',12,'Bold','white');
# Cropped genuine concept coordinates; only paths visited on this illustrative session.
box(44,118,450,170,'#1d3b40',None,5)
def visible(q): return 48+q[0]/5.8*440,284-(q[1]-3.4)/4.5*160
for e in E:
    if e['id'] not in ('a-r','r-g','g-a','r-c0'):continue
    pts=[visible(q) for q in geom(e)];ln(pts,'#6f8772',15);ln(pts,'#c0d0aa',10);ln(pts,'dark',1.8)
for n in ('A','R','G','C0'):
    px,py=visible(N[n]['xy']);poly([(px-23,py-7),(px-17,py-13),(px+17,py-12),(px+25,py-4),(px+16,py+12),(px-13,py+10)],'#c0d0aa');circ(px,py,3.8,'dark');txt(px,py+15,short[n],8.3,'Bold','white','center')
px,py=visible(N['C0']['xy']);ln([(px+20,py),(px+27,py+9)],'main',2,[3,3]);badge(px+28,py-5,'?', 'main')
px,py=visible(N['R']['xy']);circ(px-5,py,7,'dark','white',2);circ(px-5,py,3,'white');txt(56,102,'◆ refuge/atelier connu   ≈ chemin découvert   ● héros',8,'Sans','white')
card(524,90,286,237,'Carte progressive','Le futur grimoire est alimenté par reliefs parcourus en coordonnées X/Y. Il ne révèle pas les régions et secrets non découverts. Un obstacle observé peut être marqué « à revoir », l’atelier et le refuge sont situés au bon endroit, les raccourcis changent d’état. Repères personnels optionnels, sauvegarde distincte et réversible. Navigation clavier, manette et tactile; retour instantané au jeu sans zoom.','PROTOTYPE')
para(34,66,'Commande par action (B saut, X ruée, A interaction, Y attaque) et remappage existant ; joystick/D-pad gauche/droite/bas. Saut mural contre paroi marquée et B, paravoile maintien B en descente uniquement si interaction double saut bien réglée. Aucune preuve matérielle à ce stade.',W-68,9.2,13)
end()
# 9 comparative revisits: keep the original atlas projection and highlight the new niche only.
head(9,'09  /  Les retours qui valent le détour','Comparaison avant / après des capacités envisagées après la forêt. Les passages ci-dessous sont des réserves de conception, non jouables.')
for j,(f,t,caption) in enumerate(zip(F,['Plongeon','Cristal de foudre','Grimpe / saut mural'],['Sol fissuré : briser, explorer, remonter par une voie sûre.','Rafale latérale : portée de la ruée renforcée et retour en sens inverse.','Écorce haute : parois marquées ; ni nouveau prix ni acquisition imposée.'])):
    yy=387-j*137;txt(32,yy+87,t,12,'Bold');txt(32,yy+69,'AVANT',8,'Bold','muted');txt(421,yy+69,'APRÈS (si validé)',8,'Bold','muted')
    xx0=32; xx1=421
    for k,xx in enumerate([xx0,xx1]):
        box(xx,yy-12,382,76,'dark',None,6)
        # draw local cross-section around source and prospective niche, using same coordinates.
        pts=[N[f['from']]['xy'],*f['via'],f['to']];minx=min(a[0] for a in pts)-.65;maxx=max(a[0] for a in pts)+.65;miny=min(a[1] for a in pts)-.55;maxy=max(a[1] for a in pts)+.55
        def loc(q):return (xx+20+(q[0]-minx)/(maxx-minx)*342,yy+52-(q[1]-miny)/(maxy-miny)*50)
        q=[loc(v) for v in pts];ln(q,'#607868',12);ln(q,'#a6b69b' if k else '#435a54',8);ln(q,'main' if k else 'future',2,None if k else [3,4]);circ(*q[0],5,'side');badge(*q[-1],'✓' if k else '?','main' if k else 'future');txt(q[0][0],yy-4,short[f['from']],8,'Bold','white','center')
    para(32,yy-26,caption,W-70,9,12)
para(34,32,'Aucun de ces embranchements ne conditionne le chemin principal. Prototype futur : au moins trois usages distincts par capacité et un retour sûr en arrière.',W-68,8.5,12)
end()
#10 tech
head(10,'10  /  Construire sans tout réécrire','Estimation en jours de travail actif. La refonte démarre après validation ; quotas, retours et difficultés peuvent modifier le délai.')
rows=[('Atlas et validation','0,5–1 j','Cette proposition + décision Anthony. Pas de modification jouable.'),('Prototype moteur XY','1–2 j','Collision des solides et des plafonds, régions superposées, raccords, caméra verticale.'),('Forêt en blocs gris','2–3 j','7 zones, reliefs, boucles, Plume et Gardien ; tester sans décoration définitive.'),('Migration et QA','1–2 j','IDs gelés, refuges, tests de profils pauvres/anciens, import/rollback, CI.'),('Essai adulte et ajustements','1–2 j','Orientation, plaisir, durée 30–60 min à mesurer ; ajustement avant art.'),('Art et finition forêt','3–5 j','Réutiliser héros, Noki, lanternes, stèles, prologue, art et audio originaux après géométrie validée.'),('Transposition désert','1–2 j','Pilote du moteur commun, Cristal, bibliothèque existante ; pas de refonte globale.')]
for i,(name,days,desc) in enumerate(rows):
    yy=454-i*43;box(30,yy-27,782,39,'#e8ebdf' if i%2==0 else '#f0eadc',None,5);txt(43,yy-2,name,11,'Bold');txt(265,yy-2,days,10,'Bold','muted');para(365,yy-2,desc,435,9,12)
card(30,62,380,83,'9,5–17 jours actifs au total','9–16 jours actifs après accord. Prototype forêt à viser après 3–5 jours actifs, avant art et validation finale. Candidate enfant conditionnelle.')
card(422,62,390,83,'Veto','Sauvegarde perdue, accès impossible, régression de latence ou vraie donnée scolaire exposée = arrêt. Stable et quatorze aperçus intacts, coût 0 €.')
end()
#11 references / approval
head(11,'11  /  Références, pédagogie et décision','Étude documentaire uniquement — principes analysés, aucune carte ni ressource des jeux cités reproduite.')
items=[('Hollow Knight','Carrefour central et cohérence des régions ; branches et raccourcis. Les développeurs ont privilégié le tracé critique et les connexions géographiques avant de décorer.','https://www.pcgamer.com/how-to-design-a-great-metroidvania-map/'),('Hollow Knight — Team Cherry','Forgotten Crossroads : chemins dissimulés, trésors et exploration progressive.','https://www.teamcherry.com.au/blog/the-forgotten-crossroads-a-hollow-knight-tour'),('Ori and the Blind Forest','Mécaniques centrales par zone ; Bash fait d’un projectile/ennemi un outil de locomotion. Les nouvelles zones de l’édition définitive illustrent le retour avec pouvoirs.','https://news.xbox.com/en-us/2015/03/12/games-ori-and-the-blind-forest-is-a-sight-to-behold/'),('Ori and the Will of the Wisps','Nouvelles traversées et objets dynamiques ; l’univers et les commandes doivent être amusants en prototype avant habillage.','https://www.gamedeveloper.com/design/q-a-designing-the-gorgeous-metroidvania-i-ori-and-the-will-of-the-wisps-i-')]
for i,(name,desc,url) in enumerate(items):
    yy=464-i*63;txt(32,yy,name,12,'Bold');para(32,yy-15,desc,778,9.3,13);txt(32,yy-43,'Ouvrir la source ↗',8.5,'Bold','muted');c.linkURL(url,(32,yy-46,175,yy-32),relative=0)
card(30,85,380,126,'Pédagogie & parent','Plume : être/avoir au présent, Cristal : futur, Plongeon : infinitif/participe. Apprendre pour explorer, pratiquer dans des contextes variés. Les objectifs Parent restent facultatifs, contrôlés et fictifs ; pas de retrait de pouvoir ni de maîtrise inventée.')
card(422,85,390,126,'Décision demandée à Anthony','Valider la direction avant les modifications massives : conserver la Plume seule comme verrou initial, trois strates, deux routes vers le sanctuaire, deux retours courts, boss dans sa chambre. Ou indiquer les modifications souhaitées. Puis seulement créer le prototype jouable.')
para(34,60,'Sources cartographiques secondaires complémentaires et audit technique détaillé dans le dossier du dépôt. Les plans sont originaux, schématiques et ne démontrent ni collisions, ni plaisir, ni maîtrise réelle.',W-68,9.2,13)
end();c.save()
