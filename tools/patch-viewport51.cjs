'use strict';
const patchViewport51=function(html){
const once=(a,b)=>{if(html.split(a).length!==2)throw Error(a.slice(0,120));html=html.replace(a,b)};
const css=`
/* D51: viewport proportionnel et HUD superposé, indépendant des messages. */
@media(orientation:landscape){
 #duo11[data-viewport51="true"]{position:fixed;inset:0;display:block;isolation:isolate;width:100%;height:100dvh;max-width:none;max-height:none;min-height:0;margin:0;padding:0;border-radius:0!important;overflow:hidden}
 #duo11[data-viewport51="true"]>canvas{position:absolute;inset:0;width:100%;height:100%;min-height:0;object-fit:contain;z-index:0}
 #duo11[data-viewport51="true"]>#gameToolbar{position:absolute;left:auto;right:calc(env(safe-area-inset-right) + 6px);top:calc(env(safe-area-inset-top) + 3px);width:max-content;max-width:calc(100% - 148px - env(safe-area-inset-left) - env(safe-area-inset-right));height:44px;display:flex;flex-wrap:nowrap!important;align-items:center;justify-content:flex-end;gap:3px;padding:0;overflow:visible;z-index:2;pointer-events:none}
 #duo11[data-viewport51="true"]>#gameToolbar :is(#worldMap,#noki,#inventory,#gameMenu){pointer-events:auto;font-size:clamp(10px,1.5vw,13px);padding:3px 6px;min-width:44px;min-height:44px;white-space:nowrap;background:#18263bbb}
 #duo11[data-viewport51="true"]>#gameToolbar #score{white-space:nowrap;font-size:10px;padding:3px;margin:0;background:#172033b3;border-radius:5px}
 #duo11[data-viewport51="true"]>#gameToolbar #saveStatus{position:absolute;right:0;top:47px;width:max-content;max-width:150px;height:auto;max-height:28px;min-height:0;margin:0;padding:2px 4px;overflow:auto;background:#172033b3;border-radius:5px;pointer-events:auto}
 #duo11[data-viewport51="true"]>#gameToolbar #runeInteract:not([hidden]){position:absolute;right:0;top:76px;width:min(145px,24vw);min-height:44px;max-height:44px;overflow:auto;pointer-events:auto}
 #duo11[data-viewport51="true"]>#gameToolbar+.row{position:absolute;top:calc(env(safe-area-inset-top) + 3px);left:calc(env(safe-area-inset-left) + 6px);width:132px;height:auto;padding:0;z-index:2;pointer-events:none}
 #duo11[data-viewport51="true"] #h0{font-size:11px;padding:4px 5px;background:#172033a8;height:auto;line-height:1.2}
 #duo11[data-viewport51="true"] #h0 small{display:none}
 #duo11[data-viewport51="true"] #h0 .track{height:3px!important;margin:2px 0}
 #duo11[data-viewport51="true"]>:is(#message,#keyboardHint){position:absolute;left:50%;right:auto;transform:translateX(-50%);width:min(380px,calc(100% - 310px));max-width:380px;top:calc(env(safe-area-inset-top) + 49px);bottom:auto;height:auto;min-height:0;max-height:none;overflow:visible;padding:3px 7px!important;font-size:12px;line-height:1.2;background:#172033c9;pointer-events:none;border-radius:6px;box-sizing:border-box;z-index:2}
 #duo11[data-viewport51="true"][data-context-edge="bottom"]>:is(#message,#keyboardHint){top:auto;bottom:calc(env(safe-area-inset-bottom) + 8px)}
 #duo11[data-viewport51="true"]>#controls{position:absolute;left:calc(env(safe-area-inset-left) + 8px);right:calc(env(safe-area-inset-right) + 8px);bottom:calc(env(safe-area-inset-bottom) + 8px + var(--touch-safe-bottom-offset,0px));height:auto;min-height:0;padding:0;gap:0;z-index:3;pointer-events:none}
 #duo11[data-viewport51="true"]>#controls .pad.move{margin-left:min(var(--touch-left-offset),max(0px,calc((100vw - 2*var(--touch-panel) - 128px - env(safe-area-inset-left) - env(safe-area-inset-right))/2)))}
 #duo11[data-viewport51="true"]>#controls .pad.action{margin-right:min(var(--touch-right-offset),max(0px,calc((100vw - 2*var(--touch-panel) - 128px - env(safe-area-inset-left) - env(safe-area-inset-right))/2)))}
 #duo11[data-viewport51="true"]>#store{position:absolute;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);max-height:none;z-index:6;background:#172033;overflow:auto}
}
@media(orientation:landscape) and (max-width:650px){
 #duo11[data-viewport51="true"]>#gameToolbar{max-width:calc(100% - 118px - env(safe-area-inset-left) - env(safe-area-inset-right));gap:2px}
 #duo11[data-viewport51="true"]>#gameToolbar+.row{width:102px}
 #duo11[data-viewport51="true"]>#gameToolbar :is(#worldMap,#noki,#inventory,#gameMenu){font-size:10px;padding:2px 3px;white-space:normal}
 #duo11[data-viewport51="true"]>#gameToolbar #score{display:none}
}
`;
once('</style>\n<div class="row" id="gameToolbar">',css+'</style>\n<div class="row" id="gameToolbar">');
once("if(menu44)root.dataset.ui44='true';if(correction47)root.dataset.correction47='true';","if(menu44)root.dataset.ui44='true';if(correction47)root.dataset.correction47='true';\nconst viewport51=window.__ACADEMY_VIEWPORT51__===true;if(viewport51)root.dataset.viewport51='true';");
once('let camY=0;',`let camY=0;
// D51: legacy logical coordinates remain at the centre of the wider scene.
let sceneWidth=800,sceneLeft=0,sceneRight=800,sceneOffset=0,viewport51Dirty=true,viewport51Desired=800;
function updateViewport51(){
 if(!viewport51)return;
 if(viewport51Dirty){const r=c.getBoundingClientRect();viewport51Desired=r.width>r.height&&r.height>0?cl(Math.round(460*r.width/r.height),560,1920):800;viewport51Dirty=false}
 const w=soloAdventure()?viewport51Desired:800;
 if(w===sceneWidth&&c.width===w)return;
 sceneWidth=w;sceneOffset=(w-800)/2;sceneLeft=-sceneOffset;sceneRight=800+sceneOffset;
 if(c.width!==w)c.width=w;touchLaneDirty=true;
}
if(viewport51){
 const dirty=()=>{viewport51Dirty=true;touchLaneDirty=true};
 window.addEventListener('resize',dirty);window.addEventListener('orientationchange',dirty);document.addEventListener('fullscreenchange',dirty);
 if(typeof ResizeObserver==='function')new ResizeObserver(dirty).observe(c);
}`);
const pairs=[
['const box=c.getBoundingClientRect(),scale=Math.min(box.width/800,box.height/460);','const box=c.getBoundingClientRect(),scale=Math.min(box.width/sceneWidth,box.height/460);'],
['const x=box.left+(box.width-800*scale)/2,y=box.top+(box.height-460*scale)/2;','const x=box.left+(box.width-sceneWidth*scale)/2,y=box.top+(box.height-460*scale)/2;'],
['r.left<x+800*scale','r.left<x+sceneWidth*scale'],
['const l=Math.max(200,overlaps(left)?cl((left.right-x)/scale+32,32,800):32);','const l=Math.max(sceneLeft+sceneWidth*.25,overlaps(left)?cl(sceneLeft+(left.right-x)/scale+32,sceneLeft+32,sceneRight):sceneLeft+32);'],
['const r=Math.min(600,overlaps(right)?cl((right.left-x)/scale-32,0,768):768);','const r=Math.min(sceneLeft+sceneWidth*.75,overlaps(right)?cl(sceneLeft+(right.left-x)/scale-32,sceneLeft,sceneRight-32):sceneRight-32);'],
['if(center<cam-24||center>cam+824)cam=goal;','if(center<cam+sceneLeft-24||center>cam+sceneRight+24)cam=goal;'],
['if(bounds&&cam<bounds.minX){','if(bounds&&cam+sceneLeft<bounds.minX){'],
['if(bounds&&cam+800>bounds.maxX){','if(bounds&&cam+sceneRight>bounds.maxX){'],
['if(maxX<=cam||minX>=cam+800)continue;','if(maxX<=cam+sceneLeft||minX>=cam+sceneRight)continue;'],
['if(x<=-48||x>=848)continue;','if(x<=sceneLeft-48||x>=sceneRight+48)continue;'],
['cam<680&&cam+800>0','cam+sceneLeft<680&&cam+sceneRight>0'],
['view+800<forestArena.artLeft||view>forestArena.end','view+sceneRight<forestArena.artLeft||view+sceneLeft>forestArena.end'],
['b.x+32<view||b.x-32>view+800','b.x+32<view+sceneLeft||b.x-32>view+sceneRight'],
['x+68<view||x-68>view+800','x+68<view+sceneLeft||x-68>view+sceneRight'],
['a.x+a.w<view||a.x>view+800','a.x+a.w<view+sceneLeft||a.x>view+sceneRight'],
['x<view-40||x>view+840','x<view+sceneLeft-40||x>view+sceneRight+40'],
['x+w+64<view||x-64>view+800','x+w+64<view+sceneLeft||x-64>view+sceneRight'],
['x+100<view||x-100>view+800','x+100<view+sceneLeft||x-100>view+sceneRight'],
['a.x>=view-48&&a.x<=view+848','a.x>=view+sceneLeft-48&&a.x<=view+sceneRight+48'],
['x+40>view&&x-20<view+800','x+40>view+sceneLeft&&x-20<view+sceneRight'],
["if(L.dark){f.globalCompositeOperation='source-over';f.fillStyle='#030209';f.fillRect(0,0,800,460);","if(L.dark){if(fog.width!==sceneWidth)fog.width=sceneWidth;f.globalCompositeOperation='source-over';f.fillStyle='#030209';f.fillRect(0,0,sceneWidth,460);"],
['x=p.x+13-view,y=p.y+16,d=f.createRadialGradient','x=p.x+13-view+sceneOffset,y=p.y+16,d=f.createRadialGradient'],
['g.drawImage(fog,0,0)}}','g.drawImage(fog,sceneLeft,0)}}'],
['function draw(){beginCanvasFrame(g,c);forestLabels.length=0;','function draw(){updateViewport51();beginCanvasFrame(g,c);g.save();g.translate(sceneOffset,0);forestLabels.length=0;'],
['bounds=!L.shop&&adventureCameraBounds(n,P[0]);','bounds=!L.shop&&(adventureCameraBounds(n,P[0])||(viewport51&&sceneWidth!==800&&soloAdventure()?{minX:0,maxX:L.w}:null));'],
['const lane=sampleTouchLane();','const lane=sampleTouchLane()||(sceneWidth!==800?{left:sceneLeft+sceneWidth*.22,right:sceneLeft+sceneWidth*.78}:null);'],
['if(p.x<cam-24||p.x+26>cam+824)','if(p.x<cam+sceneLeft-24||p.x+26>cam+sceneRight+24)'],
["g.fillRect(0,0,800,460);g.fillStyle='#152630';g.fillRect(0,550-camY,800,460)","g.fillRect(sceneLeft,0,sceneWidth,460);g.fillStyle='#152630';g.fillRect(sceneLeft,550-camY,sceneWidth,460)"],
["g.fillStyle=sky;g.fillRect(0,0,800,460);circle(90,85,34,'#fff0c0');for(let i=0;i<8;i++)triangle(i*130-50,460,220,190+i%2*80,'#18223c22');","g.fillStyle=sky;g.fillRect(sceneLeft,0,sceneWidth,460);circle(90,85,34,'#fff0c0');for(let i=Math.min(0,Math.floor(sceneLeft/130));i<Math.max(8,Math.ceil(sceneRight/130)+1);i++)triangle(i*130-50,460,220,190+Math.abs(i%2)*80,'#18223c22');"],
['g.fillRect(0,Math.max(0,350-camY),800,460);','g.fillRect(sceneLeft,Math.max(0,350-camY),sceneWidth,460);'],
["if(mode==='next'||mode==='victory'){rr(0,0,800,460,0,'#100b20dd');","if(mode==='next'||mode==='victory'){rr(sceneLeft,0,sceneWidth,460,0,'#100b20dd');"],
["label(L.boss==='shadow'?'Le Seigneur des ombres est vaincu !':'Prochaine étape : la boutique',400,240,18)}}","label(L.boss==='shadow'?'Le Seigneur des ombres est vaincu !':'Prochaine étape : la boutique',400,240,18)}g.restore()}"],
['if(x<-12||x>812||y<-12||y>472)continue;','if(x<sceneLeft-12||x>sceneRight+12||y<-12||y>472)continue;'],
["$('#fitScreen').onclick=()=>{if(saveAcademy())location.reload();};","$('#fitScreen').onclick=viewport51?async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}if(!root.requestFullscreen)throw Error('not supported');await root.requestFullscreen()}catch{nokiSay('Le navigateur ne permet pas le plein écran. Le mode immersif reste actif.',3)}}:()=>{if(saveAcademy())location.reload();};"],
["moved(settings,'fitScreen','⛶ Rétablir l’affichage');","moved(settings,'fitScreen',viewport51?'⛶ Plein écran / quitter':'⛶ Rétablir l’affichage');"]
];
for(const [a,b] of pairs)once(a,b);

once("viewport51Desired=r.width>r.height&&r.height>0?cl(Math.round(460*r.width/r.height),560,1920):800;","const landscape=matchMedia('(orientation:landscape)').matches,touchPortrait=matchMedia('(pointer:coarse) and (orientation:portrait)').matches;viewport51Desired=r.height>0&&(landscape||touchPortrait)?cl(Math.round(460*r.width/r.height),landscape?560:480,landscape?1920:800):800;");
once("if(c.width!==w)c.width=w;touchLaneDirty=true;","if(c.width!==w)c.width=w;touchLaneDirty=true;layoutPortraitDetail();");
once("const edge=bounds.minX-cam;g.save();g.translate(2*edge,0);g.scale(-1,1);drawPanel(panels[0]);g.restore();","const edge=bounds.minX-cam,r=panels[0],w=r.bounds.maxX-r.bounds.minX;for(let k=1;k<=(viewport51?Math.min(4,Math.ceil((edge-sceneLeft)/w)):1);k++){g.save();if(k%2){g.translate(2*edge-(k-1)*w,0);g.scale(-1,1)}else g.translate(-k*w,0);drawPanel(r);g.restore();}");
once("const edge=bounds.maxX-cam;g.save();g.translate(2*edge,0);g.scale(-1,1);drawPanel(panels.at(-1));g.restore();","const edge=bounds.maxX-cam,r=panels.at(-1),w=r.bounds.maxX-r.bounds.minX;for(let k=1;k<=(viewport51?Math.min(4,Math.ceil((sceneRight-edge)/w)):1);k++){g.save();if(k%2){g.translate(2*edge+(k-1)*w,0);g.scale(-1,1)}else g.translate(k*w,0);drawPanel(r);g.restore();}");
once("const bx=cl(x-w/2,8,792-w);","const bx=cl(x-w/2,sceneLeft+8,sceneRight-8-w);");
once("cl(bx+dx,8,792-w)","cl(bx+dx,sceneLeft+8,sceneRight-8-w)");
once("scale=Math.min(r.width/800,r.height/460),spare=(r.height-460*scale)/2;","scale=Math.min(r.width/sceneWidth,r.height/460),spare=(r.height-460*scale)/2;");
once("x=cl(p.x+12-cam-120,0,560)","x=cl(p.x+12-cam+sceneOffset-120,0,sceneWidth-240)");
return html
};
module.exports={patchViewport51};
