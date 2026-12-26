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
const cache=new Map();
function make(room){
 const [sky,horizon,far,near]=themes[room]||themes.A, h=room==='G'?920:460;
 const canvas=document.createElement('canvas');canvas.width=800;canvas.height=h;
 const c=canvas.getContext('2d');
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
 function poly(points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
 function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
 function stroke(points,col,width){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function arch(x,y,w,height,col){
  c.strokeStyle=col;c.lineWidth=15;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-height+w/2);c.arc(x,y-height+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,y);c.stroke();
  rect(x-w/2-13,y-12,26,12,col);rect(x+w/2-13,y-12,26,12,col);
 }
 function tree(x,y,s,col){
  poly([[x-12*s,y],[x-8*s,y-135*s],[x-22*s,y-181*s],[x-5*s,y-159*s],[x+5*s,y-213*s],[x+12*s,y-159*s],[x+36*s,y-183*s],[x+13*s,y-133*s],[x+17*s,y]],col);
  for(const [a,b,r] of [[-31,-181,33],[8,-210,45],[40,-184,40],[-8,-172,50]])ellipse(x+a*s,y+b*s,r*s,24*s,col);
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
 if(room==='A'){
  for(let i=0;i<7;i++)tree(35+i*125,430,.92+(i%3)*.17,near);
  for(let i=0;i<8;i++)foliage(45+i*110,425,.78,near);
 }else if(room==='R'){
  for(const [x,w,height] of [[115,126,185],[300,144,238],[515,158,213],[735,128,172]])arch(x,430,w,height,near);
  for(const x of [70,365,635])stroke([[x-36,430],[x,360],[x+21,313],[x+7,250],[x+43,205]],'#3a5146',13);
 }else if(room==='C'){
  for(let i=0;i<5;i++){
   const x=i*190-20;poly([[x,460],[x+34,250-i%2*100],[x+105,205-i%2*80],[x+150,460]],near);
   for(let j=0;j<4;j++)stroke([[x+19,365-j*32],[x+75,345-j*32],[x+103,362-j*32]],far,3);
  }
 }else if(room==='H'){
  for(let i=0;i<7;i++){const x=i*133;stroke([[x,0],[x+12,80],[x-17,164],[x+4,305],[x-12,460]],near,19);foliage(x+25,40+(i%3)*34,1.3,near);foliage(x-10,230+i%2*18,.6,far);}
 }else if(room==='G'){
  // Les parois se prolongent sur toute la hauteur sans démarcation artificielle.
  const deep=c.createLinearGradient(0,0,0,920);deep.addColorStop(0,horizon);deep.addColorStop(.55,sky);deep.addColorStop(1,'#14292f');rect(0,0,800,920,deep);
  for(let j=0;j<6;j++){
   const y=30+j*145;poly([[0,y],[120,y+45],[48,y+98],[0,y+142]],near);poly([[800,y],[680,y+20],[740,y+90],[800,y+140]],near);
   const x=70+(j*139)%610;
   poly([[x,y],[x+28,y+20],[x+21,y+67],[x+3,y+42]],far);
   stroke([[x+13,y+10],[x+15,y+40]],'#4b6860',3);
  }
  for(let i=0;i<7;i++)stroke([[180+i*80,0],[160+i*80,85],[190+i*80,162],[175+i*80,233]],near,7);
 }else if(room==='S'){
  for(const x of [90,400,710])arch(x,420,150,275,near);
  c.strokeStyle='#4b6255';c.lineWidth=3;c.beginPath();c.arc(400,190,92,0,Math.PI*2);c.stroke();c.beginPath();c.arc(400,190,74,0,Math.PI*2);c.stroke();
  poly([[400,128],[450,190],[400,252],[350,190]],far);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;stroke([[400+80*Math.cos(a),190+80*Math.sin(a)],[400+93*Math.cos(a),190+93*Math.sin(a)]],'#5b6552',3);}
 }else if(room==='D'){
  for(const x of [105,400,695]){arch(x,450,150,325,near);rect(x-9,152,18,285,far);}
  for(let i=0;i<7;i++){const x=40+i*120;poly([[x,460],[x+6,339],[x+20,305],[x+28,344],[x+32,460]],near);}
 }
 // Dessin de papier gravé: traits mats épars, aucune animation ni scintillement.
 for(let i=0;i<40;i++){const x=(i*173+31)%800,y=56+(i*83)%(h-80);stroke([[x,y],[x+6,y-2]],'#d5d9bb0c',1);}
 return canvas;
}
function draw(ctx,room,camY=0){
 const id=Object.hasOwn(themes,room)?room:'A';
 if(!cache.has(id))cache.set(id,make(id));
 const image=cache.get(id),y=Math.max(0,Math.min(image.height-460,Math.round(Number.isFinite(camY)?camY:0)));
 // Taille fixe 800×460 du moteur; cache maximal 7 tableaux, pas de calcul par image.
 ctx.drawImage(image,0,y,800,460,0,0,800,460);
}
root.AcademyForestArt=Object.freeze({draw});
})(window);
