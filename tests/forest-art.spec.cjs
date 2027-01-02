const {test,expect}=require('@playwright/test');
const crypto=require('node:crypto');
test('direction artistique forêt : sept fonds distincts, cache déterministe, grotte profonde',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/?autoplay=1');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const scenes=await page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=460;const ctx=canvas.getContext('2d');
  const get=(room,y=0)=>{AcademyForestArt.draw(ctx,room,y);return canvas.toDataURL()};
  return {rooms:['A','R','C','H','G','S','D'].map(id=>[id,get(id)]),again:get('A'),deep:get('G',460),clamped:get('G',10000),fallback:get('unrecognized')};
 });
 expect(new Set(scenes.rooms.map(([,data])=>crypto.createHash('sha256').update(data).digest('hex'))).size).toBe(7);
 expect(scenes.again).toBe(scenes.rooms[0][1]);expect(scenes.fallback).toBe(scenes.again);
 expect(scenes.deep).not.toBe(scenes.rooms[4][1]);expect(scenes.clamped).toBe(scenes.deep);
 expect(errors).toEqual([]);
});

test('restauration statique des quatre salles, retour initial et cache unique par salle',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const scenes=await page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=460;const ctx=canvas.getContext('2d');
  const get=(room,y=0,restored=false)=>{AcademyForestArt.draw(ctx,room,y,restored);return canvas.toDataURL()};
  const orig=document.createElement;let builds=0;
  document.createElement=function(...args){if(args[0]==='canvas')builds++;return orig.apply(this,args)};
  try{
   const pairs=['G','H','S','D'].map(room=>{
    const before=get(room),start=builds,after=get(room,0,true),changed=builds-start;
    const deep=room==='G'?[get(room,460,true),get(room,10000,true)]:null;
    const repeat=get(room,0,true),repeated=builds-start-changed;
    const reset=get(room),resetBuilds=builds-start-changed-repeated;
    const deepReset=room==='G'?get(room,460):null;
    return {room,before,after,repeat,reset,deep,deepReset,changed,repeated,resetBuilds};
   });
   const invariant=['A','R','C','unknown'].map(room=>get(room)===get(room,0,true));
   return {pairs,invariant};
  }finally{document.createElement=orig}
 });
 for(const row of scenes.pairs){
  expect(row.after,row.room).not.toBe(row.before);expect(row.repeat,row.room).toBe(row.after);expect(row.reset,row.room).toBe(row.before);
  expect(row.changed).toBe(1);expect(row.repeated).toBe(0);expect(row.resetBuilds).toBe(1);
  if(row.deep){expect(row.deep[0]).toBe(row.deep[1]);expect(row.deep[0]).not.toBe(row.deepReset);expect(row.deep[0]).not.toBe(row.after)}
 }
 expect(scenes.invariant).toEqual([true,true,true,true]);expect(errors).toEqual([]);
});
