// Diagnostic synthétique : injecte uniquement un profil fictif et les positions de départ; des drapeaux et positions de départ fictifs, quota injecté pour le test.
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
 await page.waitForTimeout(300);let raw=await read();raw.owned=['jump'];raw.money=40;raw.rewards.push('forest:gate:opened');raw.world.roomId='D1';
 Object.assign(raw.world.hero,{x:4450-13,y:1418,checkpoint:[4147,1418],hp:1,safe:0,regen:0,ground:false,onIndex:-1,vx:0,vy:0});await install(raw);
 // Real unprotected impact kills 1HP hero; let timer respawn at D0 refuge.
 let dead=false,restored=false;
 for(let i=0;i<35;i++){await page.waitForTimeout(200);const r=await read();if(r.world.hero.dead>0)dead=true;if(dead&&r.world.hero.dead===0&&Math.abs(r.world.hero.x+13-4160)<2){restored=true;assert.equal(r.world.hero.forestBossHP,0);assert.ok(r.world.hero.hp>1);break}}
 assert.ok(dead&&restored);console.log('Real death and refuge respawn PASS');
 // Simulate victorious, source checkpoint immediately before frontier. Artificial quota solely in fresh context.
 raw=await read();raw.rewards.push('forest:donjon:guardian');raw.world.roomId='E';Object.assign(raw.world.hero,{x:5025-13,y:1418,checkpoint:[4717,1418],hp:100,dead:0,safe:90,ground:false,onIndex:-1,vx:0,vy:0});await install(raw);await page.waitForTimeout(150);
 const source=await read();assert.equal(source.level,0);
 const durable=await page.evaluate(k=>localStorage.getItem(k),k);
 await page.evaluate(k=>{const original=Storage.prototype.setItem;window.__quotaOriginal=original;Storage.prototype.setItem=function(key,value){if(key===k||key===k+'-backup')throw new DOMException('synthetic quota','QuotaExceededError');return original.call(this,key,value)}},k);
 await page.keyboard.down('d');await page.waitForTimeout(800);await page.keyboard.up('d');await page.waitForTimeout(100);
 assert.equal(await page.locator('#level').inputValue(),'0');assert.equal(await page.evaluate(k=>localStorage.getItem(k),k),durable);console.log('Synthetic quota refused crossing, source byte identical PASS');
 await page.evaluate(()=>{Storage.prototype.setItem=window.__quotaOriginal;delete window.__quotaOriginal});
 await page.keyboard.down('d');await page.waitForTimeout(1700);await page.keyboard.up('d');await page.waitForTimeout(150);
 const dest=await read();assert.equal(dest.level,1);assert.ok(dest.rewards.includes('cleared:0'));assert.equal(dest.money,source.money);assert.deepEqual(dest.owned,source.owned);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('Retry after quota PASS; destination saved with same powers/money');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
