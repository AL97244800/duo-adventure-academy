const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');const cp=require('node:child_process');const crypto=require('node:crypto');
const root=path.join(__dirname,'..'),scanner=fs.readFileSync(path.join(root,'tools/recovery43.html'),'utf8'),origin='http://127.0.0.1:8080',url=origin+'/tools/recovery43.html';
const ref='d2ea7c984ec6fce229b7277bf625d036924b5f5a';
const historical=JSON.parse("[{\"label\":\"Jalon 0.6.3\",\"prefix\":\"academy-jalon06:\",\"path\":\"../test-jalon-06/\",\"sha\":\"b4adada9f9d13ecfbc83e4bcf8fcf1010131d0f8\",\"sourceVersion\":\"0.6.3\"},{\"label\":\"Progression 0.6.5\",\"prefix\":\"academy-progression065:\",\"path\":\"../test-progression/\",\"sha\":\"5ba2f90f0aedd6e1422d8c2bd0c53fa0ec66863c\",\"sourceVersion\":\"0.6.5\"},{\"label\":\"Progression 0.6.8\",\"prefix\":\"academy-progression068:\",\"path\":\"../test-progression-068/\",\"sha\":\"1d7a1f3f75ef5bffef171ba82966c92fc58fd84e\",\"sourceVersion\":\"0.6.8\"},{\"label\":\"Joy-Con 0.7a\",\"prefix\":\"academy-joycon069:\",\"path\":\"../test-joycon/\",\"sha\":\"438a526ce5e9f0c9936c74bdd3b1560f2af1f7f8\",\"sourceVersion\":\"0.7a\"},{\"label\":\"Metroidvania 0.7p\",\"prefix\":\"academy-metroidvania07:\",\"path\":\"../test-metroidvania-07/\",\"sha\":\"c1a04b38168abf4caf5272c42d2fef5b3e3866c8\",\"sourceVersion\":\"0.7p\"}]");
function blob(buf){return crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex')}
const copies=historical.map(e=>{const dir=e.path.slice(3,-1),buf=cp.execFileSync('git',['show',ref+':'+dir+'/index.html'],{cwd:root});if(blob(buf)!==e.sha)throw Error('Édition historique non vérifiée '+dir);return {...e,dir,body:buf.toString('utf8')}});
test('D45/26 cinq sources historiques créent des sauvegardes distinctes; inventaire consentement et aucune mutation',async({page})=>{
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const req=r.request().url();if(req===url)return r.fulfill({contentType:'text/html; charset=utf-8',body:scanner});const e=copies.find(x=>req===origin+'/'+x.dir+'/');if(e)return r.fulfill({contentType:'text/html; charset=utf-8',body:e.body});network.push(req);return r.abort()});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 for(const e of copies){
  await page.goto(origin+'/'+e.dir+'/');await page.clock.runFor(2500);
  const own=await page.evaluate(prefix=>({index:localStorage.getItem(prefix+'academy-profiles-v1'),save:localStorage.getItem(prefix+'academy-game04')}),e.prefix);
  expect(own.index).not.toBeNull();expect(own.save).not.toBeNull();
  const v=JSON.parse(own.save);expect(v.schema).toBe(2);expect(v.world).not.toBeNull();expect(typeof v.money).toBe('number');
  if(e.sourceVersion==='0.7p')expect(v.world.hero).toHaveProperty('onIndex');else expect(v.world.hero).not.toHaveProperty('onIndex');
 }
 const fixture=await page.evaluate(({scopes})=>{const entries=[];for(const e of scopes){
  const prefix=e.prefix,p=localStorage.getItem(prefix+'academy-game04');entries.push([prefix+'dev:academy-game04',p],[prefix+'dev:academy-profiles-v1','NE PAS LIRE DEV'],[prefix+'academy-nal-fiction-v1','NE PAS LIRE NAL']);}
  // One explicitly valid no-position fixture and one malformed index: both
  // are intentionally separate from the genuine historical source profiles.
  const source=scopes[0].prefix,other='11111111-1111-4111-8111-111111111111',index=JSON.parse(localStorage.getItem(source+'academy-profiles-v1')),base=JSON.parse(localStorage.getItem(source+'academy-game04'));
  index.push({id:other,name:'Fiction ancienne sans position',avatar:'🦊'});
  entries.push([source+'academy-profiles-v1',JSON.stringify(index)],[source+'academy-game04-'+other,JSON.stringify({...base,world:null,money:777})],
   [scopes[1].prefix+'academy-profiles-v1','{INDEX FICTIF CASSÉ']);
  for(const [k,v] of entries)localStorage.setItem(k,v);
  return entries;
 },{scopes:historical});
 // Capture after old game pagehide, before scanner instrumentation. No later
 // opening of historic links occurs. These are entirely fictive contexts.
 await page.addInitScript(()=>{if(!location.pathname.endsWith('/tools/recovery43.html'))return;
  const bytes=()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]}));
  window.beforeScan=bytes();window.audit=[];
  for(const op of ['getItem','setItem','removeItem','clear']){const fn=Storage.prototype[op];Storage.prototype[op]=function(...args){window.audit.push([op,args[0]]);return fn.apply(this,args)}}});
 await page.goto(url);expect(await page.evaluate(()=>window.audit)).toEqual([]);await page.locator('#scan').click();await expect(page.locator('#status')).toContainText('6 aventure(s) retrouvée(s) sur 26');
 for(const e of historical){const cards=page.locator('.card').filter({hasText:e.label});await expect(cards).toHaveCount(e.sourceVersion==='0.6.3'?2:1);for(const c of await cards.all()){await expect(c).toContainText('Date et heure indisponibles');await expect(c).toContainText('Durée indisponible');}}
 const valid=page.locator('.card').filter({hasText:'Fiction ancienne sans position'});await expect(valid.locator('a[href="../test-jalon-06/"]')).toHaveCount(1);
 const broken=page.locator('.card').filter({hasText:'Progression 0.6.5'});await expect(broken.locator('a')).toHaveCount(0);await expect(page.locator('#warnings')).toContainText('Progression 0.6.5');
 for(const label of ['Jalon 0.6.3','Progression 0.6.8','Joy-Con 0.7a']){
  const card=page.locator('.card').filter({hasText:label}).filter({hasNotText:'Fiction ancienne sans position'});await expect(card.locator('a')).toHaveCount(0);
 }
 const audit=await page.evaluate(()=>window.audit);expect(audit.length).toBeGreaterThan(0);expect(audit.every(([op,k])=>op==='getItem'&&!k.includes('dev:')&&!k.includes('nal-fiction'))).toBe(true);
 expect(await page.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})))).toEqual(await page.evaluate(()=>window.beforeScan));
 expect(errors).toEqual([]);expect(network).toEqual([]);
});
