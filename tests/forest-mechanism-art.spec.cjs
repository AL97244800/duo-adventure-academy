const {test,expect}=require('@playwright/test');
// Synthetic locations and flags only for isolated rendering proof. forest-routes
// exercises the real crate / plate / strike and refuge rest with normal input.
test('sanctuaire : dalle et contrepoids changent réellement de forme et de palette, refuge signalé par deux lanternes',async({page})=>{
 test.setTimeout(90000);
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?autoplay=1');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const seed=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
 await page.addInitScript(()=>{const raw=sessionStorage.getItem('mechanism-art-fixture');if(raw){sessionStorage.removeItem('mechanism-art-fixture');localStorage.setItem('academy-game04',raw)}});
 const fixture=async(x,y,flags)=>{
  const f=structuredClone(seed);f.owned=['jump'];f.rewards=[...new Set([...f.rewards,...flags])];
  Object.assign(f.world.hero,{x:x-13,y:y-32,checkpoint:[x-13,y-32],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp:100});
  await page.evaluate(f=>sessionStorage.setItem('mechanism-art-fixture',JSON.stringify(f)),f);
  await page.reload();await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 };
 const colors=(...hex)=>page.evaluate(hex=>{
  const c=document.querySelector('canvas'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const counts=hex.map(()=>0),rgb=hex.map(x=>[parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)]);
  for(let i=0;i<data.length;i+=4)for(let k=0;k<rgb.length;k++)if(data[i]===rgb[k][0]&&data[i+1]===rgb[k][1]&&data[i+2]===rgb[k][2]&&data[i+3]===255)counts[k]++;
  return counts;
 },hex);
 await fixture(9415,420,[]);
 await expect.poll(async()=>Math.min(...await colors('946c3c','657586','eecb88')),{timeout:10000}).toBeGreaterThan(10);
 await fixture(9415,420,['branch:0:2:weight','branch:0:2:plate','forest:gate:opened']);
 await expect.poll(async()=>Math.min(...await colors('467c62','709880','c5f3be')),{timeout:10000}).toBeGreaterThan(10);
 await fixture(4680,420,['forest:gate:opened']);
 await expect.poll(async()=>Math.min(...await colors('eaf7ce','81ad86')),{timeout:10000}).toBeGreaterThan(4);
 expect(errors).toEqual([]);
});
