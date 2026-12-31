// Diagnostic synthétique: injecte uniquement un profil fictif et les positions de départ.
// Ne prouve pas le parcours réel jusqu'au sanctuaire; les frappes et passages utilisent clavier.
const {chromium}=require('playwright');const assert=require('node:assert/strict');const http=require('node:http'),fs=require('node:fs');
const bundle=process.env.METRO_BUNDLE||require('node:path').resolve('preview/index.html');
(async()=>{const server=http.createServer((req,res)=>{res.setHeader('content-type','text/html');res.end(req.url.startsWith('/blank')?'<!doctype html><title>Fixture</title>':fs.readFileSync(bundle))});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch(process.env.ACADEMY_CHROMIUM_EXECUTABLE?{executablePath:process.env.ACADEMY_CHROMIUM_EXECUTABLE}:{});try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],outside=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.goto(origin+'/?autoplay=1');await page.locator('#duo11 > canvas').focus();
 const k='academy-preview:'+(process.env.METRO_NAMESPACE||'metro31-s3-slice3')+':play:academy-game04';
 async function read(){return page.evaluate(k=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},k)}
 async function install(raw){await page.goto(origin+'/blank');await page.evaluate(({k,raw})=>localStorage.setItem(k,JSON.stringify(raw)),{k,raw});await page.goto(origin+'/?autoplay=1');await page.locator('#duo11 > canvas').focus()}
 await page.waitForTimeout(300);let raw=await read();raw.owned=['jump'];raw.rewards.push('forest:gate:opened');raw.money=40;
 Object.assign(raw.world.hero,{x:4325-13,y:1418,checkpoint:[4147,1418],vx:0,vy:0,ground:false,onIndex:-1,safe:0});raw.world.roomId='D1';await install(raw);
 const state=async()=>{const r=await read(),p=r.world.hero;return {n:r.level,region:r.world.roomId,x:p.x+13,y:p.y+32,hp:p.hp,boss:p.forestBossHP,clock:p.forestBossClock,phase:(p.forestBossClock||0)%156<54?'warning':(p.forestBossClock||0)%156<68?'impact':'recovery',checkpoint:p.checkpoint,money:r.money,owned:r.owned,rewards:r.rewards}};
 await page.waitForTimeout(100);assert.ok((await state()).boss>0);
 // Retreat and re-engage; verify reset.
 await page.keyboard.down('a');await page.waitForTimeout(650);await page.keyboard.up('a');await page.waitForTimeout(150);assert.equal((await state()).boss,0);
 await page.keyboard.down('d');await page.waitForTimeout(950);await page.keyboard.up('d');await page.waitForTimeout(100);let st=await state();console.log('Approach',st.x,st.boss,st.phase);assert.ok(st.boss>0);
 // Synthetic position only; run accepted attacks in window and real retreat/portal.
 raw=await read();Object.assign(raw.world.hero,{x:4380-13,y:1418,vx:0,vy:0,face:1,safe:9999,onIndex:-1,ground:false});raw.world.roomId='D1';await install(raw);
 for(let i=0;i<80;i++){st=await state();if(st.rewards.includes('forest:donjon:guardian'))break;if(st.phase==='recovery')await page.keyboard.press('f');await page.waitForTimeout(220)}
 st=await state();assert.ok(st.rewards.includes('forest:donjon:guardian'));assert.equal(st.money,65);assert.ok(st.owned.includes('jump'));console.log('Gardien récompense unique',st.boss,st.money);
 await page.keyboard.down('d');await page.waitForTimeout(2900);await page.keyboard.up('d');await page.waitForTimeout(200);st=await state();console.log('Sortie',st.n,st.x,st.y);assert.equal(st.n,1);assert.ok(st.rewards.includes('cleared:0'));
 await page.reload();await page.waitForTimeout(200);await page.locator('#duo11 > canvas').focus();st=await state();assert.equal(st.n,1);
 await page.keyboard.down('a');await page.waitForTimeout(3000);await page.keyboard.up('a');await page.waitForTimeout(200);st=await state();console.log('Retour',st.n,st.x,st.y,st.region);assert.equal(st.n,0);assert.ok(st.money>=65);assert.ok(st.rewards.includes('cleared:0'));assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 console.log('PASS diagnostic synthétique boss/raccord via commandes réelles, pas preuve du trajet complet');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
