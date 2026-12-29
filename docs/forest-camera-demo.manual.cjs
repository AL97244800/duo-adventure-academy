// Démonstration vidéo silencieuse : entrée réelle du jeu via CDP tactile.
// ACADEMY_URL=http://127.0.0.1:8091/ ACADEMY_BUNDLE_NAMESPACE=foret-adulte-08
// ACADEMY_CAMERA_FRAMES=/tmp/foret-camera-video PLAYWRIGHT_BROWSERS_PATH=... node docs/forest-camera-demo.manual.cjs
// Génère PNG et légendes séparées ; aucune donnée réelle. Les derniers plans
// sont des positions de sauvegarde FICTIVES, les commandes qui suivent sont réelles.
const fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const url=process.env.ACADEMY_URL||'http://127.0.0.1:8091/';
const out=process.env.ACADEMY_CAMERA_FRAMES||'/tmp/foret-camera-video';
const ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'';
const key=ns?'academy-preview:'+ns+':play:academy-game04':'academy-game04';
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch();
 try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[],external=[],labels=[],measure=[];
 page.on('pageerror',e=>errors.push(e.message));const origin=new URL(url).origin;
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(key=>{
  const raw=sessionStorage.getItem('camera-video-fixture');if(raw){sessionStorage.removeItem('camera-video-fixture');localStorage.setItem(key,raw)}
  const orig=CanvasRenderingContext2D.prototype.fill;window.lastHero=null;
  CanvasRenderingContext2D.prototype.fill=function(...args){
   if(this.canvas===document.querySelector('#duo11 > canvas')&&this.fillStyle==='#254a71'){
    const a=this.getTransform();window.lastHero=[a.e,a.f]
   }return orig.apply(this,args)
  };
 },key);
 await page.clock.install({time:new Date('2026-12-29T11:10:00Z')});await page.clock.pauseAt(new Date('2026-12-29T11:10:01Z'));
 const start=new URL(url);start.searchParams.set('autoplay','1');await page.goto(start.href);await page.clock.runFor(1900);
 const cdp=await ctx.newCDPSession(page);
 const point=async code=>{
  if(code==='a'||code==='d'||code==='s'){
   const r=await page.locator('#virtualJoystick').boundingBox();
   if(r)return {x:r.x+r.width*(code==='a'?.16:code==='d'?.84:.5),y:r.y+r.height*(code==='s'?.84:.5),id:0};
  }
  const r=await page.locator('#controls [data-k="'+code+'"]').boundingBox();
  if(!r)throw Error('Commande introuvable : '+code);
  return {x:r.x+r.width/2,y:r.y+r.height/2,id:code==='w'?1:code==='f'?2:3};
 };
 const snap=async label=>{
  const i=labels.length;labels.push(label);
  const a=await page.evaluate(()=>{
   const c=document.querySelector('#duo11 > canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/460),x=r.left+(r.width-800*s)/2;
   const l=document.querySelector('#controls .pad.move').getBoundingClientRect(),v=document.querySelector('#controls .pad.action').getBoundingClientRect();
   const top=r.top+(r.height-460*s)/2,overlap=q=>q.right>x&&q.left<x+800*s&&q.bottom>top&&q.top<top+460*s;
   const h=window.lastHero;return {hero:h,heroCSS:h?x+h[0]*s:null,left:l.right,right:v.left,laneLeft:Math.max(x+200*s,overlap(l)?l.right+32*s:x),laneRight:Math.min(x+600*s,overlap(v)?v.left-32*s:x+800*s),rect:[r.x,r.y,r.width,r.height]};
  });measure.push(a);
  await page.screenshot({path:path.join(out,'frame-'+String(i).padStart(4,'0')+'.png')});
 };
 const frames=async(count,label)=>{for(let i=0;i<count;i++){await page.clock.runFor(125);await snap(label)}};
 const act=async(keys,count,label)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:await Promise.all(keys.map(point))});await frames(count,label);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const saved=()=>page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},key);
 await frames(4,'Clairière · départ réel');
 await act(['d'],3,'Joystick droit · déplacement');
 await act(['d','w'],3,'Joystick + B · saut en mouvement');
 await act(['a','f'],3,'Joystick inverse + Y · attaque');
 await frames(5,'Atterrissage · caméra stable');
 // Reach the stele through actual joystick commands, no injected location here.
 for(let i=0;i<8;i++){
  const state=await saved(),x=state.world.hero.x+13;
  if((await page.locator('#runeInteract:not([hidden])').count())===1)break;
  await act([x<116?'d':'a'],1,'Recherche de la stèle · approche réelle')
 }
 if((await page.locator('#runeInteract:not([hidden])').count())!==1)throw Error('Approche réelle de la stèle non confirmée');
 await act(['r'],1,'A · Examiner');
 if(!await page.locator('#runeChoices').isVisible())throw Error('Interaction réelle de la stèle non confirmée');
 await frames(5,'Interaction réelle · énigme de la stèle');await page.locator('#runeClose').tap();
 const fixture=async(x,y)=>{
  const state=await saved();
  state.owned=['jump'];state.rewards=[...new Set([...state.rewards,'forest:gate:opened'])];
  Object.assign(state.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100});
  await page.evaluate(s=>sessionStorage.setItem('camera-video-fixture',JSON.stringify(s)),state);
  await page.reload();await page.clock.runFor(450);
 };
 await fixture(5963,388);await frames(4,'Canopée · position fictive, bord gauche');
 await act(['d','w'],2,'Canopée · vrai saut depuis le bord');
 await act(['w'],2,'Canopée · vrai second saut');
 await frames(4,'Canopée · atterrissage');
 await fixture(6705,388);await frames(4,'Canopée · position fictive, bord droit');
 await act(['a','f'],4,'Canopée · retour et attaque');
 await fixture(4880,388);await frames(4,'Donjon · position fictive près du Gardien');
 await act(['f'],2,'Donjon · attaque réelle');
 await frames(4,'Donjon · action visible');
 await fs.writeFile(path.join(out,'frames.json'),JSON.stringify({labels,measure,errors,external,fps:8},null,2));
 if(errors.length||external.length)throw Error(JSON.stringify({errors,external}));
 console.log('Captures :',labels.length,'à 8 images/s ; aucune erreur JS/requête externe.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
