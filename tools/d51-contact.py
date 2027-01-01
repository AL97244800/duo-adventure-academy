from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
base=Path('test-results/d51-comparison')
data=json.loads((base/'metrics.json').read_text())
font_path='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold_path='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False): return ImageFont.truetype(bold_path if b else font_path,n)
pages=[]
for title,key in [('PC — 1365 × 632','pc1365'),('Téléphone paysage — 932 × 393','phone932'),('Téléphone portrait — 390 × 844','portrait390'),('Écran portrait compact — 320 × 568','portrait320')]:
 rows=[r for r in data if r['id']==key]
 W,H=2400,1520
 out=Image.new('RGB',(W,H),'#101827');d=ImageDraw.Draw(out)
 d.text((70,50),'DUO ADVENTURE ACADEMY  /  D51',font=font(42,True),fill='#f4ddaa')
 d.text((70,117),title,font=font(48,True),fill='white')
 for i,r in enumerate(rows):
  x=64+i*1175
  d.rounded_rectangle((x,200,x+1140,1370),radius=22,fill='#1c293b',outline='#64788a',width=3)
  d.text((x+30,228),'AVANT' if r['version']=='avant' else 'APRÈS',font=font(36,True),fill='#f3dfb2')
  d.text((x+30,282),f"Décor : {r['scene'][0]} × {r['scene'][1]} px",font=font(30),fill='white')
  d.text((x+30,326),f"Largeur {r['widthPct']:.1f} %  ·  Surface {r['areaPct']:.1f} %",font=font(32,True),fill='#9ee5ca')
  im=Image.open(base/r['filename']).convert('RGB');im.thumbnail((1080,915),Image.Resampling.LANCZOS)
  out.paste(im,(x+(1140-im.width)//2,400+(915-im.height)//2))
  d.text((x+30,1325),'Capture réelle — même format, proportions conservées',font=font(21),fill='#cbd3de')
 d.text((70,1410),'Laboratoire isolé, données fictives. Chrome stable Linux / rendu logiciel. Téléphone simulé, pas iPhone physique.',font=font(25),fill='#d6dbe3')
 out.save(base/(key+'-comparaison.png'))
 pages.append(out)
pages[0].save(base/'D51-comparaisons.pdf','PDF',resolution=160.0,save_all=True,append_images=pages[1:])
