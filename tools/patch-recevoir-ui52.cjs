'use strict';
function patchIndex(s){
 const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('Forge D52 : ancre inattendue '+a.slice(0,70));s=s.replace(a,()=>b)};
 edit('<script src="modules/lumea/adaptive/micro-content52.js"></script>','<script src="modules/lumea/adaptive/micro-content52.js"></script>\n<script src="modules/lumea/adaptive/recevoir-futur52.js"></script>\n<script src="modules/ui/recevoir52.js"></script>');
 edit("let micro52Deferred=[],micro52GuideStep=0,micro52Stage='diagnostic';",`let micro52Deferred=[],micro52GuideStep=0,micro52Stage='diagnostic';
const recevoir52= micro52&&window.__ACADEMY_RECEVOIR52__===true&&devMode&&window.top!==window&&self.origin==='null';
let recevoir52Controller=null;
function recevoir52Target(){return recevoir52&&schoolCard?.verb==='recevoir'&&schoolCard.id?.split('|')[1]==='futur simple'&&schoolOpen&&!janExam&&!context42Queue&&!schoolDone&&study35Mode==='practice'&&janPractice()}
function recevoir52Open(){if(!recevoir52Controller)return false;return recevoir52Controller.open(recevoir52Target()?schoolCard.id:null);}
`);
 edit("$('#schoolExercise').append(host);}","$('#schoolExercise').append(host);if(recevoir52)host.append(micro52Button('recevoir52FromPractice','Forge · recevoir au futur',recevoir52Open));}");
 edit("if(guide.textContent!==label)guide.textContent=label;","const caption=recevoir52Target()?'Forge · apprendre recevoir au futur':label;if(guide.textContent!==caption)guide.textContent=caption;if(recevoir52&&$('#recevoir52FromPractice'))$('#recevoir52FromPractice').hidden=!recevoir52Target();");
 edit("guide.disabled=exhausted;","guide.disabled=recevoir52Target()?false:exhausted;");
 edit("function micro52Guide(){\n if(!micro52Active()||storageConflict||recoveryRequired)return;","function micro52Guide(){\n if(!micro52Active()||storageConflict||recoveryRequired)return;\n if(recevoir52Target()){recevoir52Open();return;}");
 edit("function remediation48Hint(){","function remediation48Hint(){\n if(recevoir52Target()){recevoir52Open();return true;}");
 edit("function closeSchool(){if(micro52)","function closeSchool(){recevoir52Controller?.dismiss();if(micro52)");
 edit("function workspace49Back(){return workspace49Controller?.back()===true;}",`if(recevoir52){
 const model=AcademyRecevoirFutur52.build(AcademySchool,jan15);
 recevoir52Controller=AcademyRecevoirUI52.mount({panel:$('#schoolPanel'),model,canOpen:()=>schoolOpen&&janPractice()&&!janExam&&!context42Queue,
 persist:(ids,target)=>{if(!correction47PersistExposure(ids,target,'hint'))return false;if(ids.includes(schoolCard?.id))schoolMistake=true;return true;},
 exit:()=>closeSchool()});
 const overview=$('#study35Activities');if(overview&&recevoir52Controller)overview.append(micro52Button('recevoir52FromAcademy','Forge · recevoir au futur',recevoir52Open));
}
function workspace49Back(){return workspace49Controller?.back()===true;}`);
 return s;
}
module.exports={patchIndex};