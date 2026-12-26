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
