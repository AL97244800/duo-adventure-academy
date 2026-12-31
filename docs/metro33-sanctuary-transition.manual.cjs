// Diagnostic synthétique : injecte uniquement un profil fictif et les positions de départ; aucun drapeau progression injecté.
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
 await page.waitForTimeout(300);let raw=await read();raw.owned=['jump'];raw.money=40;
 async function place(cx,feet,zone){const r=await read();Object.assign(r.world.hero,{x:cx-13,y:feet-32,checkpoint:[24,748],vx:0,vy:0,ground:false,onIndex:-1,safe:0,face:1});r.world.roomId=zone;await install(r);await page.waitForTimeout(100)}
 async function state(){const r=await read();return {x:r.world.hero.x+13,y:r.world.hero.y+32,hp:r.world.hero.hp,crate:r.world.hero.crateX,room:r.world.roomId,money:r.money,flags:r.rewards}}
 async function hold(key,ms){await page.keyboard.down(key);await page.waitForTimeout(ms);await page.keyboard.up(key);await page.waitForTimeout(100)}
 const weight='branch:0:2:weight',plate='branch:0:2:plate',key='forest:gate:opened',shortcut='metro31:gate:d0-g:open';
 Object.assign(raw.world.hero,{x:3340-13,y:748,checkpoint:[24,748],ground:false,onIndex:-1,vx:0,vy:0});raw.world.roomId='S';await install(raw);
 // Try crystal/plate before weight, physically press keys.
 await place(3645,605,'S');await page.keyboard.press('f');await page.waitForTimeout(150);assert.ok(!(await state()).flags.includes(key));
 await place(3475,690,'S');await hold('s',180);assert.ok(!(await state()).flags.includes(plate));
 await place(3340,780,'S');await hold('d',1150);let st=await state();console.log('Push',st.x,st.crate,st.flags.filter(x=>x.startsWith('branch:')));assert.ok(st.flags.includes(weight));assert.equal(st.money,40);
 await page.reload();await page.locator('#duo11 > canvas').focus();await page.waitForTimeout(150);assert.ok((await state()).flags.includes(weight));
 await place(3475,690,'S');await hold('s',170);st=await state();console.log('Plate',st.x,st.y,st.flags.filter(x=>x.startsWith('branch:')));assert.ok(st.flags.includes(plate));assert.equal(st.money,40);
 await page.reload();await page.locator('#duo11 > canvas').focus();await page.waitForTimeout(150);assert.ok((await state()).flags.includes(plate));
 await place(3645,605,'S');await page.keyboard.press('f');await page.waitForTimeout(150);st=await state();console.log('Crystal',st.x,st.y,st.flags.includes(key));assert.ok(st.flags.includes(key));assert.equal(st.money,40);assert.ok(!st.flags.includes('branch:0:2:mechanism'));
 await page.reload();await page.locator('#duo11 > canvas').focus();await page.waitForTimeout(150);assert.ok((await state()).flags.includes(key));
 // The shortcut cannot be opened from west of the shutter. Exact interaction east.
 await place(1400,1450,'D0-service');await page.keyboard.press('r');await page.waitForTimeout(100);assert.ok(!(await state()).flags.includes(shortcut));
 await hold('d',700);st=await state();assert.ok(st.x<=1417.01);console.log('West locked',st.x);
 await place(1510,1450,'D0-service');await page.keyboard.press('r');await page.waitForTimeout(150);st=await state();console.log('Treuil',st.x,st.flags.includes(shortcut));assert.ok(st.flags.includes(shortcut));assert.equal(st.money,40);
 await page.reload();await page.locator('#duo11 > canvas').focus();await page.waitForTimeout(150);
 await hold('a',950);st=await state();console.log('Shortcut west',st.x,st.y);assert.ok(st.x<1430);assert.ok(st.flags.includes(shortcut));
 await hold('d',950);st=await state();assert.ok(st.x>1470);
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('PASS diagnostic synthétique position, vraies actions caisse/plaque/frappe/treuil, reload, passage aller-retour, 0 monnaie, aucun JS/réseau');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
