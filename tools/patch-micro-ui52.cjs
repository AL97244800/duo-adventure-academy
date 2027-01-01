'use strict';
function patchIndex(s){
 const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('D52 UI anchor '+a.slice(0,70));s=s.replace(a,()=>b)};
 edit('<script src="modules/lumea/adaptive/study-memory.js"></script>','<script src="modules/lumea/adaptive/study-memory.js"></script>\n<script src="modules/lumea/adaptive/microcycle52.js"></script>\n<script src="modules/lumea/adaptive/micro-content52.js"></script>');
 edit('const janProgramArgs=()=>janPermanent?{program:janProgram}:{};',`const janProgramArgs=()=>janPermanent?{program:janProgram}:{};
const micro52=correction47&&window.__ACADEMY_MICROCYCLE52__===true;
const micro52Policy=micro52?AcademyMicrocycle52.build(AcademySchool,jan15,study35):null;
const micro52Content=micro52?AcademyMicroContent52.build(AcademySchool,studyContent,jan15):null;
let micro52Deferred=[],micro52GuideStep=0,micro52Stage='diagnostic';
function micro52Active(){return micro52&&schoolOpen&&janPractice()&&study35Mode==='practice'&&!janExam&&!context42Queue&&!!schoolCard&&!schoolDone&&study35.hasCard(schoolCard.id)}
function micro52Button(id,label,callback){const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.style.minHeight='44px';b.style.whiteSpace='normal';b.onclick=callback;return b;}
function micro52Sync(){
 if(!micro52)return;
 let host=$('#micro52Actions');
 if(!host){host=document.createElement('div');host.id='micro52Actions';host.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:6px 0';host.append(micro52Button('micro52Guide','Un mini-défi pour apprendre',micro52Guide),micro52Button('micro52Defer','Je ne sais pas encore',micro52Defer));$('#schoolExercise').append(host);}
 const visible=micro52Active();host.hidden=!visible;host.style.display=visible?'flex':'none';
 if(!visible)return;
 const count=correction47Attempt?.id===schoolCard.id?correction47Attempt.count:0;
 const policy=micro52Policy.afterError({cardId:schoolCard.id,attempts:count});
 const methods=['worked','assembly','transform','correction'].filter(m=>micro52Content.methods(schoolCard.id)?.includes(m));
 const recommend=policy?.offerGuide&&count>=2;
 const exhausted=micro52GuideStep>=methods.length;
 const guide=$('#micro52Guide'),defer=$('#micro52Defer');
 const label=exhausted?'Mini-défis parcourus':recommend?'Changer de méthode · mini-défi':['guided','memory'].includes(micro52Stage)?'Découvrir avec un mini-défi':'Un mini-défi pour apprendre';
 if(guide.textContent!==label)guide.textContent=label;
 guide.disabled=exhausted;guide.style.background=recommend&&!exhausted?'#326d58':'';guide.style.fontWeight=recommend&&!exhausted?'700':'';
 defer.style.background=recommend&&exhausted?'#326d58':'';defer.style.fontWeight=recommend&&exhausted?'700':'';
 if(recommend&&$('#schoolValidate').textContent==='Réessayer')$('#schoolValidate').textContent='Réessayer sans nouvel indice';
}
function micro52Defer(){
 if(!micro52Active())return;
 const decision=micro52Policy.defer({cardId:schoolCard.id,seen:janSession,deferredIds:micro52Deferred});
 janSession=decision.seen;micro52Deferred=decision.deferredIds;
 janPick();
 const feedback=$('#schoolFeedback');
 const note=document.createElement('p');note.textContent=schoolCard?'C’est noté pour cette séance. On change de défi, sans sanction ni perte d’acquis.':'Tu peux reprendre cette notion plus tard. Rien n’est perdu.';
 feedback.prepend(note);
 if(schoolCard)$('#schoolAnswer').focus({preventScroll:true});
}
function micro52Guide(){
 if(!micro52Active()||storageConflict||recoveryRequired)return;
 const id=schoolCard.id,methods=['worked','assembly','transform','correction'].filter(m=>micro52Content.methods(id)?.includes(m));
 if(!methods.length)return;
 if(micro52GuideStep>=methods.length)return;
 const method=methods[micro52GuideStep],activity=micro52Content.activity(id,method,{variant:micro52GuideStep});
 if(!activity||activity.cardId!==id||activity.assisted!==true)return;
 // Persist the target as helped as well as all displayed examples BEFORE revealing.
 const ids=[...new Set([id,...activity.exposedCardIds])];
 if(!correction47PersistExposure(ids,id,'explanation')){$('#schoolFeedback').textContent='Mini-défi non affiché : sauvegarde indisponible. Tu peux reprendre plus tard.';return;}
 micro52GuideStep++;schoolMistake=true;
 $('#plumeLesson').hidden=true;$('#plumeLesson').replaceChildren();const feedback=$('#schoolFeedback');feedback.replaceChildren();
 const panel=document.createElement('div');panel.id='micro52GuidePanel';panel.style.cssText='display:grid;gap:6px';const add=(tag,text)=>{if(typeof text!=='string'||!text)return;const x=document.createElement(tag);x.textContent=text;panel.append(x)};
 add('h3','Mini-défi guidé · ' + (method==='worked'?'Observer':method==='assembly'?'Assembler':method==='transform'?'Transformer':'Corriger'));
 const returnButton=micro52Button('micro52ReturnAnswer','Répondre · retour au champ',()=>{if(!micro52Active()||schoolCard.id!==id)return;const field=$('#schoolAnswer');field.focus({preventScroll:true});field.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});});
 returnButton.style.justifySelf='start';panel.append(returnButton);
 add('p',activity.consigne);
 if(activity.example){add('p',activity.example.label);add('strong',activity.example.answer);add('p',activity.example.operation)}
 if(activity.fault)add('strong','À corriger : '+activity.fault);
 if(activity.prompt&&method!=='worked')add('p',activity.prompt);
 const input=$('#schoolAnswer');input.value='';caret=[0,0];
 if(method==='assembly'&&Array.isArray(activity.tiles)){
  const tiles=document.createElement('div');tiles.style.cssText='display:flex;gap:4px;flex-wrap:wrap';tiles.setAttribute('aria-label','Morceaux à assembler');
  const buttons=[];activity.tiles.forEach((tile,i)=>{if(typeof tile!=='string')return;const b=micro52Button('micro52Tile-'+i,tile===' '?'Espace':tile,()=>{if(!micro52Active()||schoolCard.id!==id||b.disabled)return;input.value+=tile;b.disabled=true;caret=[input.value.length,input.value.length];});buttons.push(b);tiles.append(b)});
  tiles.append(micro52Button('micro52ClearTiles','Recommencer l’assemblage',()=>{if(!micro52Active()||schoolCard.id!==id)return;input.value='';buttons.forEach(b=>b.disabled=false);caret=[0,0];}));panel.append(tiles);
 }
 add('p','Écris ensuite la forme demandée (tu peux modifier ta réponse). Cet essai est accompagné ; il ne valide pas à lui seul ton autonomie.');
 feedback.append(panel);micro52Sync();const heading=panel.querySelector('h3');correction47Focus(heading);
}
`);
 edit('janUpdatePlan();const day=janDay();\n const poolDay=',`janUpdatePlan();const day=janDay();
 if(micro52&&study35Mode==='practice'){
  const picked=micro52Policy.next({...janProgramArgs(),history:schoolHistory,events:janEvents,state:study35State,now:Date.now(),day,seen:janSession,previousId:schoolCard?.id,deferredIds:micro52Deferred,includeReserved:$('#jan15All').checked,plumeObjective:!has(0,'jump')&&!janGoalReady()});
  micro52Stage=picked?.stage||'diagnostic';const card=picked?.card||null;if(card&&!janSession.includes(card.id))janSession.push(card.id);janShowCard(card);return;
 }
 const poolDay=`);
 edit("else $('#schoolQuestion').textContent='Toutes les formes disponibles ont été parcourues. Ferme l’atelier puis reprends plus tard.';",`else {if(micro52){delete $('#schoolQuestion').dataset.cardId;$('#schoolQuestion').textContent='Tu as parcouru les défis proposés pour cette séance. Fais une pause, choisis une autre activité ou reviens plus tard pour consolider.';}else $('#schoolQuestion').textContent='Toutes les formes disponibles ont été parcourues. Ferme l’atelier puis reprends plus tard.';}`);
 edit('function closeSchool(){','function closeSchool(){if(micro52){micro52Deferred=[];micro52Stage=\'diagnostic\';}');
 edit('function janShowCard(card,exam=false){','function janShowCard(card,exam=false){\n if(micro52)micro52GuideStep=0;');
 edit("if(academy35)study35Chrome()}\nfunction renderSchoolQuestion", "if(academy35)study35Chrome();if(micro52)micro52Sync()}\nfunction renderSchoolQuestion");
 edit("if(eventLost)$('#schoolFeedback').textContent+=' Bilan détaillé saturé : tentative non ajoutée au journal.';",`if(micro52Active()&&!ok&&correction47Attempt?.count>=2){const note=document.createElement('p');note.textContent='Changeons de méthode : choisis un mini-défi concret ou laisse cette difficulté pour plus tard. Tu peux aussi réessayer sans nouvel indice.';$('#schoolFeedback').append(note);}
 if(eventLost)$('#schoolFeedback').textContent+=' Bilan détaillé saturé : tentative non ajoutée au journal.';`);
 edit(' schoolStats();\n}\nif(janPermanent){\n const box=document.createElement'," schoolStats();if(micro52Active()&&!ok&&correction47Attempt?.count>=2)($('#micro52Guide').disabled?$('#micro52Defer'):$('#micro52Guide')).focus({preventScroll:true});\n}\nif(janPermanent){\n const box=document.createElement");
 return s;
}
module.exports={patchIndex};
if(require.main===module){const fs=require('node:fs');const f=process.argv[2];fs.writeFileSync(f,patchIndex(fs.readFileSync(f,'utf8')));}
