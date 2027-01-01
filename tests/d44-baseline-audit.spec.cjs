const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const path='/audit-d44-baseline/';
const namespace='conjugaison-defis-academie-03';
const preview=renderPreview({namespace});
async function open(page){
  const errors=[];const outside=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:8080'){outside.push(u.hostname);return r.abort()}if(u.pathname===path)return r.fulfill({contentType:'text/html; charset=utf-8',body:preview});return r.continue()});
  page.on('dialog',d=>d.dismiss());
  await page.goto(path);await expect(page.locator('#academyHome')).toBeVisible();
  return {errors,outside};
}
for(const [width,height,touch] of [[1365,632,false],[1366,768,false],[390,844,true],[844,390,true],[568,320,true],[768,1024,true]])test('baseline visual '+width+'×'+height,async({browser})=>{
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await ctx.newPage();await page.goto('http://127.0.0.1:8080/');const {errors,outside}=await open(page);
  const a=await page.evaluate(()=>{
    const root=document.querySelector('#academyHome'),select=s=>root.querySelector(s),bounds=e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};
    const controls=[...root.querySelectorAll('button,select,input')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    const shown=controls.filter(e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight});
    return {viewport:[innerWidth,innerHeight],scroll:[root.scrollWidth,root.scrollHeight,root.clientHeight],continue:bounds(select('#homePlay')),profiles:bounds(select('#homeProfiles')),settings:bounds(select('#homeSettingsGroup')),visibleControls:shown.map(e=>e.id||e.textContent.trim()),allControls:controls.length,visibleFocus:document.activeElement?.id||document.activeElement.tagName};
  });
  console.log('BASELINE_LAYOUT '+JSON.stringify(a));expect(a.scroll[0]).toBeLessThanOrEqual(width);expect(errors).toEqual([]);expect(outside).toEqual([]);
  await page.screenshot({path:test.info().outputPath('baseline.png')});
  await ctx.close();
});
test('baseline profile and menu navigation',async({page})=>{
  /* Playwright test context baseURL provided by config. */
  const {errors,outside}=await open(page);
  const first=await page.evaluate(()=>document.activeElement.id||document.activeElement.tagName);
  await page.keyboard.press('Tab');console.log('BASELINE_TAB '+first+' -> '+await page.evaluate(()=>document.activeElement.id||document.activeElement.tagName));
  await page.locator('#homeProfiles').click();await expect(page.locator('#profilePanel')).toBeVisible();
  const a=await page.evaluate(()=>{const panel=document.querySelector('#profilePanel'),name=panel.querySelector('#profileName'),r=name.getBoundingClientRect();return {nameY:Math.round(r.y),active:document.activeElement.id||document.activeElement.tagName,scroll:panel.querySelector('section').scrollHeight,buttons:[...panel.querySelectorAll('button')].map(e=>[e.id,e.textContent.trim(),e.disabled])}});
  console.log('BASELINE_PROFILE '+JSON.stringify(a));
  await page.keyboard.press('Escape');console.log('BASELINE_ESCAPE_PROFILE '+await page.locator('#profilePanel').isVisible());
  if(await page.locator('#profilePanel').isVisible())await page.locator('#profileClose').click();
  await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();
  await page.locator('#noki').click();await expect(page.locator('#schoolPanel')).toBeVisible();
  const f=await page.evaluate(()=>({active:document.activeElement.id,toolbarInert:document.querySelector('#gameToolbar').inert,canvasInert:document.querySelector('canvas').inert}));console.log('BASELINE_SCHOOL_FOCUS '+JSON.stringify(f));
  await page.keyboard.press('Escape');console.log('BASELINE_ESCAPE_SCHOOL '+await page.locator('#schoolPanel').isVisible());
  expect(errors).toEqual([]);expect(outside).toEqual([]);
});
