/* Les Carnets des Racines. Décors originaux, purement visuels; aucun asset ni état de jeu. */
(function(root){
'use strict';
const themes=Object.freeze({
 A:['#233d3b','#52624a','#3c5343','#314b3d'],
 R:['#182f33','#3b5350','#344b45','#293e38'],
 C:['#29474b','#49686b','#3b5958','#304b49'],
 H:['#294a50','#4c6d62','#41675b','#2d5048'],
 G:['#172d33','#293b40','#2b4444','#22373a'],
 S:['#263c37','#536451','#3d5047','#32483e'],
 D:['#242d35','#3c4548','#343c42','#2a343a']
});
// Only one currently needed raster per room; restored states do not multiply the cache.
const restoredThemes=Object.freeze({
 H:['#34565b','#688571','#537a69','#385b4d'],
 G:['#204147','#3b5f59','#355a56','#2a4949'],
 S:['#304b40','#687761','#4c6655','#3e584a'],
 D:['#374846','#53675a','#4a5a50','#354c45']
});
const cache=new Map();
// La Clairière des veilleurs : une planche peinte en Canvas, déterministe.
// Toutes les couches sont composées une seule fois dans le raster existant.
function random(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};}
function clearing(canvas,c){
 const R=random(25382),between=(a,b)=>a+(b-a)*R();
 function path(fill,draw){c.beginPath();draw(c);if(fill){c.fillStyle=fill;c.fill();}}
 function stroke(col,w,draw){c.beginPath();draw(c);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();}
 function oval(x,y,rx,ry,col,angle=0){if(rx<=0||ry<=0)return;c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill();}
 function wash(a,b,x=0,y=0,X=0,Y=460){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 // Atmospheric perspective: the luminous heart is deliberately quiet and pale.
 const sky=c.createLinearGradient(0,0,0,460);sky.addColorStop(0,'#1d3d47');sky.addColorStop(.33,'#527777');sky.addColorStop(.65,'#52746a');sky.addColorStop(1,'#24453f');c.fillStyle=sky;c.fillRect(0,0,800,460);
 const glow=c.createRadialGradient(326,67,0,346,146,295);glow.addColorStop(0,'#ffeac39e');glow.addColorStop(.28,'#b2d8ab65');glow.addColorStop(.58,'#b1d6ae20');glow.addColorStop(1,'#b2d8ab00');c.fillStyle=glow;c.fillRect(0,0,800,460);
 function ridge(y,amp,fill){path(fill,q=>{q.moveTo(0,460);q.lineTo(0,y);for(let x=0;x<=820;x+=40){const yy=y+Math.sin(x*.012)*amp+Math.sin(x*.027)*amp*.35;q.quadraticCurveTo(x-20,yy-12,x,yy)}q.lineTo(800,460);q.closePath()});}
 ridge(263,35,'#527a7370');ridge(305,23,'#42665f');ridge(346,20,'#36574f');
 // The distant forest is thinner, desaturated and low in contrast. No straight
 // rectilinear shelf edges that could be mistaken for physical platforms.
 function trunk(x,y,h,w,col,lean=0,detail=false){
  const top=x+lean;
  path(col,q=>{q.moveTo(x-w*1.6,y);q.bezierCurveTo(x-w*.55,y-24,x-w*.62,y-h*.45,top-w*.35,y-h);q.lineTo(top+w*.35,y-h);q.bezierCurveTo(x+w*.6,y-h*.5,x+w*.44,y-23,x+w*1.8,y);q.quadraticCurveTo(x,y-8,x-w*1.6,y)});
  for(const s of [-1,1]){
   const yy=y-h*between(.60,.82),X=top+s*between(22,65),th=w*.26;
   path(col,q=>{q.moveTo(x-s*th,yy+20);q.bezierCurveTo(x+s*8,yy-4,X-s*4,yy-14,X,yy-48);q.bezierCurveTo(X+s*2,yy-24,X+s*5,yy-4,x+s*th,yy+25);q.closePath()});
   if(detail)stroke('#9bb09620',1,q=>{q.moveTo(x,yy+13);q.bezierCurveTo(x+s*12,yy-4,X,yy-11,X,yy-41)});
  }
  if(detail){
   stroke('#9bb09617',Math.max(1,w*.15),q=>{q.moveTo(x-w*.61,y-5);q.bezierCurveTo(x-w*.15,y-68,x-lean*.2,y-h*.53,top-w*.1,y-h+5)});
   for(let j=0;j<18;j++){const Y=y-between(15,h-12),X=x+(top-x)*(y-Y)/h+between(-.34,.34)*w;stroke(j%3?'#061e2947':'#9ab49821',between(.5,1.3),q=>{q.moveTo(X,Y);q.quadraticCurveTo(X+between(-5,5),Y-18,X+2,Y-between(24,62))})}
   for(let j=0;j<4;j++){const Y=y-between(20,h*.7),X=x+(top-x)*(y-Y)/h+between(-.25,.25)*w;stroke('#102d355b',1.2,q=>{q.moveTo(X,Y-8);q.bezierCurveTo(X-6,Y-3,X-5,Y+6,X,Y+8);q.bezierCurveTo(X+4,Y+3,X+4,Y-5,X,Y-8)});}
  }
 }
 for(let i=0;i<31;i++){const x=i*27+between(-13,10);trunk(x,330+between(-20,25),between(225,390),between(2.1,10),'#3f6b6a75',between(-27,27));}
 // Wisps between distant trunks, softly layered but not animated and never in
 // front of the player. The radial gradients avoid horizontal panel seams.
 for(const [x,y,rx,ry] of [[255,234,225,57],[522,313,240,42],[365,151,192,42]]){
  c.save();c.translate(x,y);c.scale(1,ry/rx);const m=c.createRadialGradient(0,0,0,0,0,rx);m.addColorStop(0,'#bfdbbc30');m.addColorStop(1,'#bfdbbc00');c.fillStyle=m;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();
 }
 // An ancient, distant aqueduct silhouette in the right half: ruination tells
 // a story but its contrast is intentionally beneath artifacts and interactables.
 c.save();c.globalAlpha=.52;
 for(const [x,w,h] of [[548,70,165],[655,84,191],[765,67,153]]){
  const y=390,col='#41615d';path(col,q=>{q.moveTo(x-w*.64,y);q.lineTo(x-w*.64,y-h+33);q.quadraticCurveTo(x-w*.46,y-h-8,x,y-h-14);q.quadraticCurveTo(x+w*.48,y-h-5,x+w*.63,y-h+33);q.lineTo(x+w*.63,y);q.lineTo(x+w*.36,y);q.lineTo(x+w*.36,y-h+34);q.quadraticCurveTo(x,y-h-5,x-w*.36,y-h+34);q.lineTo(x-w*.36,y);q.closePath()});
  for(let j=0;j<6;j++){const Y=y-20-j*26;stroke('#73908760',1,q=>{q.moveTo(x-w*.6,Y);q.lineTo(x-w*.4,Y+2);q.moveTo(x+w*.4,Y+1);q.lineTo(x+w*.6,Y-1)})}
 }
 c.restore();
 // Midground venerable trees: asymmetrical roots, layered trunks, silhouettes
 // shaped by age, and irregular leaf masses (not circles or repeated stamps).
 function leaf(x,y,l,w,a,col){c.save();c.translate(x,y);c.rotate(a);path(col,q=>{q.moveTo(-l,0);q.bezierCurveTo(-l*.55,-w*1.1,l*.4,-w,l,0);q.bezierCurveTo(l*.48,w,-l*.5,w*.9,-l,0);q.closePath()});c.restore();}
 function canopy(x,y,r,col,accent){
  // Irregular large masses, then pointed leaflets and occasionally a vein.
  for(let i=0;i<35;i++){const a=between(0,Math.PI*2),d=Math.sqrt(R())*r;const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.55;leaf(xx,yy,between(9,24),between(4,14),between(-1.3,1.3),col);}
  for(let i=0;i<110;i++){const a=between(0,Math.PI*2),d=Math.sqrt(R())*r;const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.56;leaf(xx,yy,between(2,7),between(1.0,3.8),between(-1.4,1.4),i%4===0?accent+'ae':col);}
 }
 for(const [x,y,h,w,lean] of [[58,424,379,28,-25],[173,412,307,18,14],[479,411,355,25,48],[736,420,408,31,-13]]){
  trunk(x,y,h,w,'#28494a',lean,true);canopy(x+lean,y-h+13,w*3.2,'#294c49','#42665a');canopy(x+lean+27,y-h+38,w*2.7,'#31564f','#507063');
  // Hanging tendrils catch the diffused light, still well behind gameplay.
  for(let i=0;i<9;i++){const X=x+lean+between(-68,65),Y=y-h+between(23,60),l=between(12,65);stroke('#42635c96',between(.6,1.4),q=>{q.moveTo(X,Y);q.bezierCurveTo(X-9,Y+l*.3,X+5,Y+l*.7,X+2,Y+l)});if(i%2===0)oval(X+2,Y+l,3,7,'#65847870',-.45);}
 }
 // Ferns and natural leaf litter, set back from the collision plane.
 function fern(x,y,s,col,light){const stemH=22*s;for(const sign of [-1,1])for(let k=0;k<4;k++){const a=sign*(.23+k*.3),L=(1-k*.13)*stemH,ex=x+Math.sin(a)*L,ey=y-Math.cos(a)*L;stroke(col,1.2*s,q=>{q.moveTo(x,y);q.quadraticCurveTo(x+Math.sin(a)*L*.5,y-L*.53,ex,ey)});for(let j=1;j<=6;j++){const t=j/7,xx=x+(ex-x)*t,yy=y+(ey-y)*t;for(const sg of [-1,1]){oval(xx+sg*(1-t)*5*s,yy-2*s,(1-t)*5*s+1,1.4*s,j%2?col:light,sg*.52-a);}}}}
 for(let i=0;i<45;i++){const x=between(0,800),y=between(361,438),h=between(12,35);path('#2b504a80',q=>{q.moveTo(x-10,y);q.quadraticCurveTo(x-17,y-h,x-25,y-h*.9);q.quadraticCurveTo(x-2,y-h*.9,x,y);q.quadraticCurveTo(x+10,y-h*1.1,x+20,y-h);q.quadraticCurveTo(x+11,y-8,x+6,y);q.closePath()});if(i%3===0)fern(x,y,between(.7,1.6),'#315a50','#4b7461');}
 // Foreground framing behind the action, not an occluding foreground plane.
 for(const [x,y,h,w,lean] of [[-18,455,485,50,-8],[808,452,462,53,18]]){trunk(x,y,h,w,'#17383c',lean,true);canopy(x+lean,y-h+75,116,'#1b3b40','#35574d');}
 // Dappled rays and specks of dust. All static in the background raster.
 for(const [x,w,dx] of [[252,45,-112],[294,28,90],[339,58,136],[404,32,175]]){const beam=c.createLinearGradient(x,0,x+dx,365);beam.addColorStop(0,'#e4ddaa24');beam.addColorStop(.6,'#e4ddaa10');beam.addColorStop(1,'#e4ddaa00');path(beam,q=>{q.moveTo(x-w/2,0);q.lineTo(x+w/2,0);q.lineTo(x+dx+w*1.25,390);q.lineTo(x+dx-w*1.25,390);q.closePath()})}
 for(let i=0;i<2200;i++){const x=R()*800,y=R()*460;oval(x,y,between(.25,1.15),between(.25,.7),R()>.55?'#dfdfb210':'#0a293316');}
 return canvas;
}
// Static platform rasters, limited to four geometries from the Clairière. The
// collision top is exactly y=0 of each canvas: roots and moss go downwards.
const terrainCache=new Map();
function terrain(ctx,a){
 if(!a||a.x<0||a.x+a.w>620||![[620,40],[140,18],[150,18],[80,10]].some(([w,h])=>a.w===w&&a.h===h)||a.moving||a.fragile||a.restoredId)return false;
 const key=a.w+'x'+a.h;if(!terrainCache.has(key)){
  const cn=document.createElement('canvas');cn.width=a.w;cn.height=a.h;const g=cn.getContext('2d'),R=random(a.w*239+a.h),w=a.w,h=a.h;
  const L=(a,b)=>a+(b-a)*R(),poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const line=(x,y,X,Y,col,width=1)=>{g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
  const el=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
  // The actual step has a crisp moss ridge; the underside is chipped stone
  // and bark with dark crevices instead of a generic green rectangle.
  const base=g.createLinearGradient(0,0,0,h);base.addColorStop(0,'#53614a');base.addColorStop(.30,'#3b4b42');base.addColorStop(1,'#182c32');
  const edge=[];for(let x=w;x>=0;x-=7)edge.push([x,Math.max(h*.58,h-L(0,h*.25))]);edge.push([0,h*.65]);
  poly([[0,0],[w,0],...edge],base);
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(w,0);edge.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.clip();
  for(let y=5;y<h;y+=10){for(let x=-15+(y%3)*7;x<w;x+=L(13,25)){const d=L(12,30),b=L(5,11),colors=['#3c4f44','#46584a','#30483e','#56644c','#273e37'];poly([[x,y+L(-2,3)],[x+d*.55,y-L(1,4)],[x+d,y+L(0,4)],[x+d*.8,y+b],[x+d*.18,y+b+L(0,2)]],colors[Math.floor(R()*colors.length)]);line(x+2,y+2,x+d*.55,y,'#8e9b694c',.8);}}
  for(let x=8;x<w;x+=L(13,45)){const u=L(5,10),y=L(5,h*.65);line(x,2,x-u*.5,y,'#243b33',2);line(x-u*.5,y,x+L(-5,7),y+3,'#718663',1.3);}
  g.restore();
  const moss=g.createLinearGradient(0,0,0,8);moss.addColorStop(0,'#b5cb83');moss.addColorStop(.30,'#86a45e');moss.addColorStop(1,'#506c47');
  const grassy=[[0,0],[w,0]];for(let x=w;x>=0;x-=3)grassy.push([x,L(3,Math.min(7,h))]);grassy.push([0,5]);poly(grassy,moss);
  // A continuous top contact line, no grass above the real collision edge.
  g.fillStyle='#c1cb8d';g.fillRect(0,0,w,1);
  for(let x=2;x<w-2;x+=L(3,8)){el(x,L(1,4),L(1,2.1),L(.4,1.2),R()>.5?'#b3c18a':'#5d8050');if(h>18&&R()>.91){line(x,4,x+2,L(8,12),'#739369',1.4);el(x+2,9,2,1.6,'#89a471')}}
  terrainCache.set(key,cn);
 }
 ctx.drawImage(terrainCache.get(key),a.x,a.y);return true;
}
// A small ambient layer sits behind every actor. Never draw over the player,
// never change simulation, and omit movement entirely in reduced-motion mode.
function clearingAtmosphere(ctx,x,width,tick,reduce){
 if(reduce||!Number.isFinite(tick))return;
 ctx.save();ctx.translate(x,0);ctx.scale(width/800,1);ctx.beginPath();ctx.rect(0,0,800,460);ctx.clip();
 for(let i=0;i<19;i++){const q=tick*.017+i*2.37,px=45+(i*137)%708+Math.sin(q*.67)*15,py=75+(i*61)%285+Math.cos(q*.4+i)*7,alpha=.12+.09*(1+Math.sin(q))/2;ctx.fillStyle='rgba(233,237,177,'+alpha+')';ctx.beginPath();ctx.ellipse(px,py,i%6===0?1.6:.8,i%6===0?1.6:.8,0,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}

function make(room,restored){
 const [sky,horizon,far,near]=(restored&&restoredThemes[room])||themes[room]||themes.A, h=room==='G'?920:460;
 const canvas=document.createElement('canvas');canvas.width=800;canvas.height=h;
 const c=canvas.getContext('2d');
 if(room==='A')return clearing(canvas,c);
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
 function poly(points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
 function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
 function stroke(points,col,width){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function arch(x,y,w,height,col){
  c.strokeStyle=col;c.lineWidth=15;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-height+w/2);c.arc(x,y-height+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,y);c.stroke();
  rect(x-w/2-13,y-12,26,12,col);rect(x+w/2-13,y-12,26,12,col);
 }
 function foliage(x,y,s,col){
  ellipse(x,y,42*s,24*s,col);ellipse(x-33*s,y+8*s,28*s,19*s,col);ellipse(x+34*s,y+5*s,29*s,19*s,col);
 }
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,sky);gradient.addColorStop(.58,horizon);gradient.addColorStop(1,sky);rect(0,0,800,h,gradient);
 if(room!=='G'&&room!=='D'){
  const glimmer=c.createRadialGradient(140,72,8,140,72,115);glimmer.addColorStop(0,'#e1cf8b33');glimmer.addColorStop(1,'#e1cf8b00');rect(0,0,800,h,glimmer);
 }
 // Une silhouette distante continue, distincte du sol physique.
 if(room!=='G')poly([[0,460],[0,275],[80,220],[170,270],[270,175],[385,258],[475,200],[600,248],[698,185],[800,250],[800,460]],far);
 if(room==='R'){
  for(const [x,w,height] of [[115,126,185],[300,144,238],[515,158,213],[735,128,172]])arch(x,430,w,height,near);
  for(const x of [70,365,635])stroke([[x-36,430],[x,360],[x+21,313],[x+7,250],[x+43,205]],'#3a5146',13);
 }else if(room==='C'){
  for(let i=0;i<5;i++){
   const x=i*190-20;poly([[x,460],[x+34,250-i%2*100],[x+105,205-i%2*80],[x+150,460]],near);
   for(let j=0;j<4;j++)stroke([[x+19,365-j*32],[x+75,345-j*32],[x+103,362-j*32]],far,3);
  }
 }else if(room==='H'){
  for(let i=0;i<7;i++){const x=i*133;stroke([[x,0],[x+12,80],[x-17,164],[x+4,305],[x-12,460]],near,19);foliage(x+25,40+(i%3)*34,1.3,near);foliage(x-10,230+i%2*18,.6,far);}
   if(restored){
   // Lointains messagers : silhouettes mates, sans interaction.
   for(const [x,y,size] of [[145,128,15],[255,97,11],[480,146,18],[614,112,12]]){
    stroke([[x-size,y],[x-size*.45,y-5],[x,y+3],[x+size*.45,y-5],[x+size,y]],'#a1ad82',3);
   }
   for(const [x,y] of [[48,77],[380,190],[658,74]])foliage(x,y,.42,'#789477');
  }
 }else if(room==='G'){
  // Les parois se prolongent sur toute la hauteur sans démarcation artificielle.
  const deep=c.createLinearGradient(0,0,0,920);deep.addColorStop(0,horizon);deep.addColorStop(.55,sky);deep.addColorStop(1,restored?'#203f43':'#14292f');rect(0,0,800,920,deep);
  for(let j=0;j<6;j++){
   const y=30+j*145;poly([[0,y],[120,y+45],[48,y+98],[0,y+142]],near);poly([[800,y],[680,y+20],[740,y+90],[800,y+140]],near);
   const x=70+(j*139)%610;
   poly([[x,y],[x+28,y+20],[x+21,y+67],[x+3,y+42]],far);
   stroke([[x+13,y+10],[x+15,y+40]],'#4b6860',3);
  }
  for(let i=0;i<7;i++)stroke([[180+i*80,0],[160+i*80,85],[190+i*80,162],[175+i*80,233]],near,7);
  if(restored){
   // Deux veines d'eau incrustées dans les parois, jusqu'au fond; jamais un terrain jouable.
   for(const [x,sign] of [[27,1],[773,-1]]){
    const vein=[];for(let j=0;j<=12;j++)vein.push([x+(j%3===1?32:j%3===2?11:0)*sign,j*78]);
    stroke(vein,'#355e60',14);stroke(vein,'#729998',3);
   }
   for(let j=0;j<6;j++){
    const y=30+j*145,x=70+(j*139)%610;stroke([[x+7,y+24],[x+16,y+14],[x+22,y+25]],'#8ea994',3);
   }
  }
 }else if(room==='S'){
  for(const x of [90,400,710])arch(x,420,150,275,near);
  c.strokeStyle='#4b6255';c.lineWidth=3;c.beginPath();c.arc(400,190,92,0,Math.PI*2);c.stroke();c.beginPath();c.arc(400,190,74,0,Math.PI*2);c.stroke();
  poly([[400,128],[450,190],[400,252],[350,190]],far);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;stroke([[400+80*Math.cos(a),190+80*Math.sin(a)],[400+93*Math.cos(a),190+93*Math.sin(a)]],'#5b6552',3);}
  if(restored){
   // Rosace gravée restaurée : symétrie lisible sans confondre le décor et les glyphes jouables.
   c.strokeStyle='#9b9e72';c.lineWidth=4;c.beginPath();c.arc(400,190,92,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/8,d=a-Math.PI/8;
    poly([[400+26*Math.cos(a),190+26*Math.sin(a)],[400+60*Math.cos(b),190+60*Math.sin(b)],[400+83*Math.cos(a),190+83*Math.sin(a)],[400+60*Math.cos(d),190+60*Math.sin(d)]],'#899671');}
   ellipse(400,190,19,19,'#9b9e72');ellipse(400,190,12,12,near);
  }
 }else if(room==='D'){
  for(const x of [105,400,695]){arch(x,450,150,325,near);rect(x-9,152,18,285,far);}
  for(let i=0;i<7;i++){const x=40+i*120;poly([[x,460],[x+6,339],[x+20,305],[x+28,344],[x+32,460]],near);}
  if(restored){
   // Les anciennes arches portent à nouveau des feuilles et une petite frise florale.
   for(const x of [105,400,695]){
    for(let i=0;i<3;i++){const y=205+i*55;stroke([[x,y+15],[x+4,y],[x+20,y-12]],'#789477',3);ellipse(x+20,y-12,9,5,'#82977b');ellipse(x-5,y+5,6,9,'#688268');}
   }
   for(let i=0;i<8;i++){const x=28+i*105,y=110+(i%3)*16;
    stroke([[x,y+9],[x,y-8]],'#718a6a',2);ellipse(x-5,y-10,6,4,'#a4a27c');ellipse(x+5,y-10,6,4,'#a4a27c');}
  }
 }
 // Dessin de papier gravé: traits mats épars, aucune animation ni scintillement.
 for(let i=0;i<40;i++){const x=(i*173+31)%800,y=56+(i*83)%(h-80);stroke([[x,y],[x+6,y-2]],'#d5d9bb0c',1);}
 return canvas;
}
function getImage(room,restored=false){
 const id=Object.hasOwn(themes,room)?room:'A';
 const active=restored===true&&Object.hasOwn(restoredThemes,id);
 if(cache.get(id)?.restored!==active)cache.set(id,{restored:active,image:make(id,active)});
 return cache.get(id).image;
}
function draw(ctx,room,camY=0,restored=false,x=0,width=800){
 const image=getImage(room,restored),y=Math.max(0,Math.min(image.height-460,Math.round(Number.isFinite(camY)?camY:0)));
 ctx.drawImage(image,0,y,800,460,x,0,width,460);
}
const seamCache=new Map();
function seam(ctx,left,right,x,leftRestored,rightRestored){
 const a=getImage(left,leftRestored),b=getImage(right,rightRestored),key=left+right;
 let entry=seamCache.get(key);
 if(entry?.left!==a||entry?.right!==b){
  // Spatial, never temporal: no fade when the hero crosses a room boundary.
  // Cache only a narrow transparent colour transition (three seams, ~0.5 MiB).
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=460;const t=canvas.getContext('2d');
  for(let offset=-48;offset<48;offset+=4){const alpha=1-Math.abs(offset+2)/48;t.globalAlpha=Math.max(0,alpha)*.5;
   if(offset<0)t.drawImage(b,0,0,1,460,offset+48,0,4,460);else t.drawImage(a,799,0,1,460,offset+48,0,4,460);}
  entry={left:a,right:b,canvas};seamCache.set(key,entry);
 }
 ctx.drawImage(entry.canvas,x-48,0);
}
root.AcademyForestArt=Object.freeze({draw,seam,terrain,clearingAtmosphere});
})(window);
