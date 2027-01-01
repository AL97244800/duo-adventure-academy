'use strict';
function patchIndex(html){
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Ancre D52 progression : '+a.slice(0,80));html=html.replace(a,()=>b)};
 once('<script src="modules/ui/workspace49.js"></script>','<script src="modules/ui/progress52.js"></script>\n<script src="modules/ui/workspace49.js"></script>');
 once('function workspace49Back(){return workspace49Controller?.back()===true;}',`const progress52Enabled=academy42&&window.__ACADEMY_MICROCYCLE52__===true&&!!workspace49Controller;
function openDirect52(){
 if(!progress52Enabled){openSchool();return}
 if(homeOpen||schoolOpen||profileOpen||runeOpen||mode!=='play'||P[0]?.dead)return;
 activeSection=sections[0];schoolKind='verb';openSchool();
 if(schoolOpen&&janPractice()&&!janExam&&!storageConflict&&!recoveryRequired){study35Activate('practice');$('#schoolClose').textContent='Reprendre l’aventure';}
}
const progress52=progress52Enabled?AcademyProgress52.mount({panel:$('#schoolPanel'),state:()=>({open:schoolOpen,jan:janPractice(),mode:study35Mode,exam:!!janExam,context:!!context42Queue||$('#schoolPanel').classList.contains('context42-open'),events:janEvents,oldTried:Object.keys(schoolHistory).filter(id=>schoolHistory[id]?.tries>0),owned:has(0,'jump'),ready:sectionReady(sections[0]),goal:janObjective(),money:team.money,canMerchant:schoolOpen&&!storageConflict&&!recoveryRequired&&!has(0,'jump')&&sectionReady(sections[0])&&(n===0||L.shop&&merchant==='merlin'&&saved?.n===0)&&!L.arena}),goMerchant:()=>$('#plumeGoMerchant').click()}):null;
function workspace49Back(){return workspace49Controller?.back()===true;}`);
 once("if(!e.repeat)openSchool();return","if(!e.repeat)openDirect52();return");
 once("$('#noki').onclick=openSchool","$('#noki').onclick=openDirect52");
 once("if(fresh('school'))openSchool()","if(fresh('school'))openDirect52()");
 once("if(Math.hypot(x-noki.screenX,y-noki.screenY)<36)openSchool()","if(Math.hypot(x-noki.screenX,y-noki.screenY)<36)openDirect52()");
 return html;
}
module.exports={patchIndex};
if(require.main===module){const fs=require('node:fs'),p=process.argv[2];fs.writeFileSync(p,patchIndex(fs.readFileSync(p,'utf8')))}
