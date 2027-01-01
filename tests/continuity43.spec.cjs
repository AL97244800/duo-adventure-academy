const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../modules/saves/continuity43.js'),'utf8');
test('D43 actual IDB : archive atomic, concurrent conflict, transaction rollback',async({page})=>{
 await page.route('**/d43-continuity.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Fictif D43</title>'}));await page.goto('/d43-continuity.html');await page.addScriptTag({content:src});
 const result=await page.evaluate(async()=>{
  const api=AcademyContinuity43,id='22222222-2222-4222-8222-222222222222',key=api.key(id),archive=api.backupKey(id,1);
  const payload=JSON.stringify({schema:2,difficulty:'expert',world:null,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['puzzle:forest'],level:0,history:{},jan15State:{events:[],seen:[]}});
  const validate=x=>x===payload;
  const raw=api.prepare({id,sourceKind:'legacy-play',sourceEdition:api.SOURCE,sourceKey:'academy-game04',payload,preferences:null,validate});
  localStorage.setItem('academy-game04','SENTINEL FICTION');
  const db=await new Promise((ok,ko)=>{const q=indexedDB.open('fiction-continuity43',1);q.onupgradeneeded=()=>q.result.createObjectStore('continuity');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
  const write=(value)=>new Promise((ok,ko)=>{const t=db.transaction('continuity','readwrite');t.objectStore('continuity').add(value,key);t.oncomplete=ok;t.onabort=()=>ko(t.error)});
  const read=()=>new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(key),a=s.get(archive);t.oncomplete=()=>ok([p.result,a.result??null]);t.onabort=()=>ko(t.error)});
  await write(raw);
  let aborted=false;try{await api.indexedTransaction(db,id,raw)(t=>{t.add(archive,raw);t.put(key,'BAD FICTION');throw Error('interruption')})}catch{aborted=true}
  const afterAbort=await read();
  const migrate=()=>api.operation({id,expectedRaw:raw,validate,tx:api.indexedTransaction(db,id,raw)});
  const concurrent=await Promise.allSettled([migrate(),migrate()]);
  const afterRace=await read();db.close();
  return {aborted,afterAbort,raw,concurrent:concurrent.map(x=>x.status),afterRace,decoded:api.decode(afterRace[0],id,validate),sentinel:localStorage.getItem('academy-game04')};
 });
 expect(result.aborted).toBe(true);expect(result.afterAbort).toEqual([result.raw,null]);expect(result.concurrent.sort()).toEqual(['fulfilled','rejected']);expect(result.afterRace[1]).toBe(result.raw);expect(result.decoded.schema).toBe(2);expect(result.decoded.revision).toBe(2);expect(result.sentinel).toBe('SENTINEL FICTION');
});
