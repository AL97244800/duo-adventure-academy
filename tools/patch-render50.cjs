'use strict';
function patchRender50(s,undo=false){
 const contract=`// D50 : un rendu ne dépend jamais du bitmap ni de l'état graphique précédent.
 // reset() efface aussi le chemin, le clipping et toute la pile save/restore.
 // Sur les moteurs plus anciens, réassigner la largeur identique est le repli
 // standard qui réinitialise intégralement le contexte sans changer le format.
 function beginCanvasFrame(ctx,canvas){
  const w=canvas.width,h=canvas.height;
  if(typeof ctx.reset==='function')ctx.reset();else canvas.width=w;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.beginPath();
  // Fond opaque de secours, même si une vignette mise en cache est indisponible.
  ctx.fillStyle='#192e35';ctx.fillRect(0,0,w,h);
 }
 `;
 // D51 changes viewport before beginning a frame; keep this independent oracle
 // exact for both old and adaptive rendering without removing camera code.
 const adaptive=s.includes("function draw(){updateViewport51();"),drawPrefix=adaptive?"function draw(){updateViewport51();":"function draw(){",drawBody=adaptive?"g.save();g.translate(sceneOffset,0);forestLabels.length=0;":"forestLabels.length=0;";
 const changes=[
 [drawPrefix+drawBody,contract+drawPrefix+"beginCanvasFrame(g,c);"+drawBody],
 ["detailCtx.drawImage(c,x,y,240,100,0,0,240,100);","beginCanvasFrame(detailCtx,detailCanvas);detailCtx.drawImage(c,x,y,240,100,0,0,240,100);"],
 ["if(prologue.isOpen()){last=t;acc=0;if(root.isConnected)requestAnimationFrame(frame);return}","if(prologue.isOpen()||(typeof g.isContextLost==='function'&&g.isContextLost())){last=t;acc=0;if(root.isConnected)requestAnimationFrame(frame);return}"]
 ];
 for(const [old,v] of changes){const a=undo?v:old,b=undo?old:v;if(s.split(a).length!==2)throw Error('Ancre D50 absente ou ambiguë : '+a.slice(0,90));s=s.replace(a,b)}
 return s;
}
module.exports={patchRender50};
if(require.main===module){const fs=require('node:fs'),file=process.argv[2]||'index.html';fs.writeFileSync(file,patchRender50(fs.readFileSync(file,'utf8')));}
