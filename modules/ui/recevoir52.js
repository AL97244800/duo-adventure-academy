/* D52 prototype "Forge des terminaisons" : recevoir au futur simple seulement.
 * No storage, rewards or game evidence. Exposures are committed by caller
 * before rendering a taught form. Written immediate recall remains learning. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyRecevoirUI52=api})(globalThis,()=>{'use strict';
function mount({panel,model,persist,canOpen,exit}){
 if(!panel||!model||!Array.isArray(model.cards)||model.cards.length!==6||typeof persist!=='function'||typeof canOpen!=='function'||typeof exit!=='function')return null;
 const element=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const button=(id,label,fn,cls='recevoir52-primary')=>{const b=element('button',cls,label);b.id=id;b.type='button';b.onclick=fn;return b};
 const view=element('section','recevoir52');view.id='recevoir52View';view.hidden=true;view.setAttribute('aria-label','Forge des terminaisons · recevoir au futur simple');panel.append(view);
 const style=document.createElement('style');style.textContent=`
#schoolPanel[data-recevoir52="true"]>section:not(#recevoir52View){display:none!important}
#schoolPanel #recevoir52View[hidden]{display:none!important}
#schoolPanel[data-recevoir52="true"]{padding:4px;align-items:center}
#schoolPanel #recevoir52View{width:min(720px,100%);max-width:100%;max-height:100%;min-width:0;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:clamp(8px,2vw,16px);background:#122c38;color:#f5f8ee;border:1px solid #6f9c91;border-radius:14px;box-shadow:none;line-height:1.28;text-align:left;}
#recevoir52View .recevoir52-header{display:flex;justify-content:space-between;align-items:center;gap:6px;position:sticky;top:0;z-index:2;background:#122c38;padding:0 0 4px;min-width:0}
#recevoir52View .recevoir52-title{font-size:clamp(16px,3vw,23px);line-height:1.15;font-weight:800;min-width:0}
#recevoir52View .recevoir52-count{display:block;color:#a6d9cd;font-size:12px;margin:2px 0}
#recevoir52View .recevoir52-card{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:clamp(8px,2vw,14px);border:1px solid #426e73;border-radius:12px;background:#1a3b46;min-width:0}
#recevoir52View h3{margin:0;font-size:clamp(20px,4.4vw,27px);line-height:1.15;color:#ffdd91}
#recevoir52View p{margin:0;line-height:1.28;font-size:clamp(15px,3vw,17px)}
#recevoir52View .recevoir52-person{font-size:clamp(22px,6vw,36px);font-weight:800;text-align:center;color:#e8f4ec}
#recevoir52View .recevoir52-forge{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:6px}
#recevoir52View .recevoir52-block{display:grid;gap:2px;align-content:center;justify-items:center;min-height:74px;padding:6px;border-radius:10px;box-sizing:border-box;border:2px solid #0006;overflow-wrap:anywhere}
#recevoir52View .recevoir52-block strong{font-size:clamp(24px,6vw,44px);line-height:1.08;letter-spacing:-.02em}
#recevoir52View .recevoir52-block small{font-weight:800;font-size:12px}
#recevoir52View .recevoir52-radical{background:#ffcf77;color:#342313}
#recevoir52View .recevoir52-ending,#recevoir52View .recevoir52-rule-cell{background:#78dfce;color:#0b322c}
#recevoir52View .recevoir52-rule-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-width:0}
#recevoir52View button.recevoir52-rule-cell{position:relative;display:grid;align-content:center;justify-items:center;min-height:82px;padding:7px 3px;border:3px solid transparent;border-radius:10px;font-weight:800;gap:3px}
#recevoir52View .recevoir52-rule-pronoun{font-size:clamp(13px,3vw,16px);line-height:1.15;text-align:center;overflow-wrap:normal}
#recevoir52View .recevoir52-rule-ending{font-size:clamp(24px,6vw,36px);line-height:1.05;font-weight:900;letter-spacing:-.02em}
#recevoir52View button.recevoir52-rule-cell[aria-pressed="true"]{border-color:#163a3c;box-shadow:0 0 0 2px #ffefb4;transform:none}
#recevoir52View button.recevoir52-rule-cell[aria-pressed="true"]::after{content:"✓";position:absolute;top:2px;right:4px;font-size:12px;font-weight:900;line-height:1}
#recevoir52View .recevoir52-word-area{display:grid;justify-items:center;gap:4px;min-width:0}
#recevoir52View .recevoir52-word{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;font-size:clamp(25px,6vw,42px);line-height:1.2;font-weight:850;min-width:0}
#recevoir52View .recevoir52-word-subject{white-space:pre}
#recevoir52View .recevoir52-word-letters{display:inline-flex;white-space:nowrap;align-items:stretch}
#recevoir52View .recevoir52-word-letters>span{display:inline-block;padding:3px 4px;line-height:1.15}
#recevoir52View .recevoir52-word-letters>.recevoir52-radical{border-radius:8px 0 0 8px;padding-right:0}
#recevoir52View .recevoir52-word-letters>.recevoir52-ending{border-radius:0 8px 8px 0;padding-left:0}
#recevoir52View .recevoir52-word-key{display:flex;justify-content:center;gap:8px;font-size:12px;font-weight:800}
#recevoir52View .recevoir52-word-key span{display:inline-block;border-radius:4px;padding:2px 6px}
#recevoir52View .recevoir52-key-radical{background:#ffcf77;color:#342313}
#recevoir52View .recevoir52-key-ending{background:#78dfce;color:#0b322c}
#recevoir52View .recevoir52-rule-caption{font-size:14px;color:#e9f2ed;text-align:center}
@media(max-width:370px){#recevoir52View button.recevoir52-rule-cell{min-height:66px;padding:4px 2px}#recevoir52View .recevoir52-rule-grid{gap:5px}}
@media(max-height:420px) and (orientation:landscape){
 #recevoir52View .recevoir52-rule-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;grid-column:1/-1}
 #recevoir52View button.recevoir52-rule-cell{min-height:53px;padding:3px 2px;gap:1px}
 #recevoir52View .recevoir52-rule-ending{font-size:26px}
 #recevoir52View .recevoir52-rule-pronoun{font-size:12px}
 #recevoir52View .recevoir52-word-area,#recevoir52View .recevoir52-rule-caption{grid-column:1/-1}
 #recevoir52View .recevoir52-word{font-size:30px}
 #recevoir52View .recevoir52-word-key{font-size:11px}
}
#recevoir52View .recevoir52-empty{background:#284e58;color:#c5eee6;border:2px dashed #88c5bd}
#recevoir52View .recevoir52-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#recevoir52View button{min-height:44px;min-width:0;max-width:100%;margin:0;padding:7px 10px;font-size:15px;line-height:1.15;border-radius:9px;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}
#recevoir52View .recevoir52-primary{background:#84e1cb;color:#102e27;border:2px solid #a6f1dc;font-weight:800;width:100%;font-size:16px}
#recevoir52View .recevoir52-choice{background:#78dfce;color:#0b322c;border:1px solid #b4f1e4;font-size:20px;font-weight:800;min-height:48px}
#recevoir52View .recevoir52-secondary{background:#264854;color:#f5f8ee;border:1px solid #749999;font-size:13px;width:auto}
#recevoir52View .recevoir52-footer{display:grid;gap:6px}
#recevoir52View form{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin:0}
#recevoir52View input{width:100%;height:48px;box-sizing:border-box;min-width:0;max-width:none;font-size:18px;margin:0;padding:9px;background:#f8faf4;color:#14292e}
#recevoir52View .recevoir52-note{font-size:12px;color:#c5dcd5;line-height:1.2}
#recevoir52View details{font-size:13px;color:#c5dcd5}
#recevoir52View details summary{min-height:44px;display:flex;align-items:center;cursor:pointer}
#recevoir52View .recevoir52-status{color:#c6f4cf;font-weight:700}
@media(max-height:420px) and (orientation:landscape){#schoolPanel #recevoir52View{gap:4px;padding:6px;max-height:100%;grid-template-columns:minmax(0,1fr)}#recevoir52View .recevoir52-header{padding:0}#recevoir52View .recevoir52-card{gap:4px;padding:6px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}#recevoir52View .recevoir52-card h3,#recevoir52View .recevoir52-card form,#recevoir52View .recevoir52-card .recevoir52-choices{grid-column:1/-1}#recevoir52View .recevoir52-block{min-height:50px}#recevoir52View .recevoir52-block strong{font-size:30px}#recevoir52View .recevoir52-person{font-size:22px}#recevoir52View .recevoir52-choices{grid-template-columns:repeat(6,minmax(0,1fr))}#recevoir52View .recevoir52-footer{gap:3px}#recevoir52View .recevoir52-title{font-size:16px}#recevoir52View .recevoir52-card p{font-size:14px}}
#duo11 #schoolPanel[data-recevoir52="true"]>#recevoir52View{width:min(720px,100%);max-width:100%;max-height:100%;display:grid;align-content:start;grid-template-columns:minmax(0,1fr);margin:0;overflow:auto}\n#duo11 #schoolPanel[data-recevoir52="true"] #recevoir52View form{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}\n#duo11 #schoolPanel[data-recevoir52="true"] #recevoir52View input{width:100%;max-width:none;min-width:0;height:48px;margin:0}\n@media(max-width:370px){#duo11 #schoolPanel[data-recevoir52="true"]>#recevoir52View{padding:6px;gap:4px}#recevoir52View .recevoir52-card{padding:6px;gap:4px}#recevoir52View .recevoir52-block{min-height:56px;padding:4px}#recevoir52View .recevoir52-person{font-size:23px}#recevoir52View h3{font-size:20px}#recevoir52View .recevoir52-card p{font-size:14px;line-height:1.2}#recevoir52View .recevoir52-card .recevoir52-note{font-size:12px;line-height:1.2}#recevoir52View .recevoir52-footer{gap:3px}}\n/* The sticky header can cover the first cue when WebKit scrolls to the
 * focused field in a short visual viewport. Keep it in normal flow here. */
#duo11 #schoolPanel[data-recevoir52="true"]>#recevoir52View[data-phase="written"][data-short="true"]{gap:4px;padding:5px;align-content:start}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-header{position:static;padding:0;gap:4px}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-title{font-size:15px}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-count{font-size:11px;margin:0}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-card{gap:4px;padding:6px}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-card h3{font-size:19px}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-card p{font-size:14px;line-height:1.2}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-card .recevoir52-note{font-size:12px}
#recevoir52View[data-phase="written"][data-short="true"] .recevoir52-footer>small{display:none}
#recevoir52View :focus-visible{outline:3px solid #ffdc83;outline-offset:2px}
`;document.head.append(style);
 let active=false,session=null,phase='',current=null,variant=0,attempt=0;
 const newSession=()=>({index:0,correctIds:new Set(),written:0,skipped:0,resuming:false});
 function valid(){return active&&canOpen()}
 function mark(data){if(!valid()||!data||data.cardId!==current.id)return false;const ids=[...new Set([current.id,...(Array.isArray(data.exposedCardIds)?data.exposedCardIds:[])])];return persist(ids,current.id);}
 function frame(stage,title){
  phase=stage;view.dataset.phase=stage;syncShort();view.replaceChildren();
  const header=element('div','recevoir52-header'),heading=element('div','recevoir52-title','Forge · recevoir'),count=element('small','recevoir52-count',(current?'Sujet : '+current.pronoun+' · futur · ':'')+title);heading.append(count);if(session.correctIds.size)heading.append(element('small','recevoir52-count',session.correctIds.size+' forme'+(session.correctIds.size===1?' retrouvée':'s retrouvées')+' après apprentissage'));
  header.append(heading,button('recevoir52Exit','Retour au jeu',()=>{dismiss();exit()},'recevoir52-secondary'));view.append(header);
  const card=element('div','recevoir52-card'),footer=element('div','recevoir52-footer');view.append(card,footer);
  const status=element('small','recevoir52-note','Prototype fictif · aucun point, pièce ou preuve de maîtrise ajouté.');footer.append(status);
  return {card,footer,status};
 }
 function h(card,text){const heading=element('h3',null,text);card.append(heading);return heading}
 function focus(heading){view.scrollTop=0;heading.tabIndex=-1;heading.focus({preventScroll:true});view.scrollTop=0;}
 function primary(footer,label,fn,id='recevoir52Next'){const b=button(id,label,fn);footer.prepend(b);return b}
 function parts(radical,ending,empty=false){const box=element('div','recevoir52-forge');const part=(kind,label,value)=>{const el=element('div','recevoir52-block recevoir52-'+kind);el.append(element('strong',null,value),element('small',null,label));return el};box.append(part('radical','Radical',radical),part(empty?'empty':'ending','Terminaison',empty?'?':ending));return box;}
 function failure(){const {card,footer}=frame('blocked','Pause');const title=h(card,'Atelier suspendu');card.append(element('p',null,'La consultation n’a pas pu être enregistrée. Aucun modèle n’est affiché et rien n’est crédité.'));primary(footer,'Retour au jeu',()=>{dismiss();exit()});focus(title)}
 // Display layer deliberately takes ordered grammatical cards rather than
 // hard-coding the six terminations. Further tenses require verified explicit
 // segments (radical/termination, or auxiliary/participle) and a separate review.
 function word(data){const area=element('div','recevoir52-word-area'),full=element('div','recevoir52-word');full.id='recevoir52Word';full.setAttribute('aria-label',data.answer);const letters=element('span','recevoir52-word-letters');
  const radical=element('span','recevoir52-radical'),ending=element('span','recevoir52-ending');radical.append(element('strong',null,data.radical));ending.append(element('strong',null,data.ending));letters.append(radical,ending);full.append(element('span','recevoir52-word-subject',data.pronoun+' '),letters);
  const key=element('div','recevoir52-word-key');key.append(element('span','recevoir52-key-radical','Radical'),element('span','recevoir52-key-ending','Terminaison'));area.append(full,key);return area;
 }
 function ruleGrid(){
  const grid=element('div','recevoir52-rule-grid');grid.id='recevoir52RuleGrid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Les six terminaisons du futur simple');
  const displayPronoun=c=>c.pronoun==='il'?'il / elle / on':c.pronoun==='ils'?'ils / elles':c.pronoun;
  for(let i=0;i<model.cards.length;i++){
   const c=model.cards[i],pronoun=displayPronoun(c),b=button('recevoir52Person-'+i,'',()=>{if(!valid()||phase!=='lesson')return;session.index=i;lesson(true)},'recevoir52-rule-cell');
   b.append(element('span','recevoir52-rule-pronoun',pronoun),element('strong','recevoir52-rule-ending','-'+c.ending));b.setAttribute('aria-pressed',String(i===session.index));b.setAttribute('aria-label',pronoun+' : -'+c.ending);b.setAttribute('aria-controls','recevoir52Word');grid.append(b);
  }return grid;
 }
 function lesson(keepPersonFocus=false){
  if(!valid())return;current=model.cards[session.index];variant=0;attempt=0;const data=model.lesson(current.id);if(!data||!mark({...data,exposedCardIds:[...data.exposedCardIds,...model.cards.map(c=>c.id)]})){failure();return}
  const {card,footer}=frame('lesson','1 · Découvrir');const title=h(card,'Les terminaisons du futur');
  card.append(ruleGrid(),word(data),element('p','recevoir52-rule-caption','Même radical recevr- (sans cédille). Change la terminaison selon le sujet.'));
  primary(footer,'À moi de forger',forge);if(session.resuming){footer.append(element('small','recevoir52-note','Sujet repris ; bilan de séance conservé.'));session.resuming=false;}
  if(keepPersonFocus){view.querySelector('#recevoir52Person-'+session.index).focus({preventScroll:true});view.scrollTop=0;}else focus(title);
 }
 function choosePerson(footer){
  const details=element('details'),summary=element('summary',null,'Choisir une autre personne');details.append(summary);
  const choices=element('div','recevoir52-choices');
  for(let i=0;i<model.cards.length;i++){const c=model.cards[i],b=button('recevoir52Person-'+i,c.pronoun,()=>{if(!valid())return;session.index=i;lesson()},'recevoir52-secondary');b.setAttribute('aria-pressed',String(i===session.index));choices.append(b)}
  details.append(choices);footer.append(details);
 }
 function forge(){
  if(!valid())return;const data=model.activity(current.id,'recognize',{variant});if(!data){failure();return}const contrastId=model.cards.find(c=>c.pronoun==='nous')?.id;const teaching={...data,exposedCardIds:[...data.exposedCardIds,...model.cards.map(c=>c.id),...(contrastId?[contrastId]:[])]};if(!mark(teaching)){failure();return}
  const {card,footer}=frame('forge','2 · Forger');const title=h(card,'Choisis la terminaison');card.append(element('div','recevoir52-person',current.pronoun),parts(model.lesson(current.id).radical,'',true));
  const options=element('div','recevoir52-choices');const endings=[...new Set(model.cards.map(c=>c.ending))];for(let i=0;i<endings.length;i++){const end=endings[i];options.append(button('recevoir52Ending-'+i,'-'+end,()=>{if(!valid()||phase!=='forge')return;if(end===current.ending)joined();else alternative(false)},'recevoir52-choice'))}card.append(options);focus(title);
 }
 function joined(){
  if(!valid())return;const data=model.lesson(current.id);if(!mark(data)){failure();return}
  const {card,footer}=frame('joined','3 · Réussir');const title=h(card,'Le futur est forgé !');
  card.append(word(data));
  primary(footer,'Écrire sans modèle',written);focus(title);
 }
 function alternative(fromWriting){
  if(!valid())return;const data=model.alternative(current.id);if(!mark(data)){failure();return}
  const {card,footer}=frame('alternative','Aide · autrement');const title=h(card,'Une autre façon de comprendre');
  card.append(word(data),element('p',null,'Lis « '+data.pronoun+' », puis colle -'+data.ending+' au radical. Sans espace.'),element('p','recevoir52-note','Le modèle disparaîtra avant ta prochaine réponse.'));
  primary(footer,fromWriting?'Réessayer dans une nouvelle phrase':'Écrire sans modèle',()=>{variant++;written()});focus(title);
 }
 function written(){
  if(!valid())return;const data=model.activity(current.id,'immediate',{variant});if(!data||data.cardId!==current.id){failure();return}
  const {card,footer}=frame('written','4 · Écrire');const title=h(card,'Une nouvelle phrase');
  card.append(element('p',null,'Sujet : '+current.pronoun),element('p',null,data.prompt),element('p','recevoir52-note','Écris le sujet et le verbe au futur. Aucun modèle n’est affiché.'));
  const form=element('form'),input=element('input');input.id='recevoir52Answer';input.type='text';input.lang='fr';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.setAttribute('autocorrect','off');input.enterKeyHint='done';input.maxLength=80;input.setAttribute('aria-label','Ta réponse écrite');input.placeholder='Ta réponse';
  const validate=element('button','recevoir52-primary','Valider');validate.id='recevoir52Validate';validate.type='submit';form.append(input,validate);card.append(form);
  form.onsubmit=e=>{e.preventDefault();if(!valid()||phase!=='written')return;if(!input.value.trim()){input.focus();return}const result=model.evaluate(current.id,input.value);input.value='';session.written++;
   if(result?.ok){session.correctIds.add(current.id);resultScreen(true)}else if(attempt++===0)alternative(true);else resultScreen(false)};
  const more=element('details'),summary=element('summary',null,'Besoin d’une pause ?');more.append(summary,button('recevoir52Skip','Je ne sais pas encore',()=>{if(!valid())return;session.skipped++;resultScreen(null)},'recevoir52-secondary'));footer.prepend(more);
  focus(title);
 }
 function resultScreen(ok){
  if(!valid())return;const {card,footer}=frame('result','5 · Bilan');const title=h(card,ok?'Forme retrouvée après apprentissage !':ok===null?'On peut revenir plus tard.':'Cette forme peut encore mûrir.');
  card.append(element('p',null,ok?'Réponse écrite sans modèle affiché, juste après apprentissage. C’est une réussite d’entraînement, pas une preuve de maîtrise durable.':'Aucune sanction. Tu peux reprendre le modèle une autre fois.'),element('p','recevoir52-status',session.correctIds.size+'/6 formes différentes retrouvées après apprentissage.'));
  if(session.index<5)primary(footer,'Personne suivante',()=>{session.index++;lesson()});else primary(footer,'Terminer la forge',summaryScreen);
  const next=element('details'),sum=element('summary',null,'Rappel demain (J+1)');next.append(sum,element('p',null,'Sur papier, écris les six formes de recevoir au futur sans modèle, puis une phrase nouvelle. Ton parent vérifie après. Ce rappel n’est pas encore mesuré dans le jeu.'));footer.prepend(next);choosePerson(footer);focus(title)
 }
 function summaryScreen(){
  if(!valid())return;const {card,footer}=frame('summary','Bilan de séance');const title=h(card,'Ta forge aujourd’hui');
  card.append(element('p','recevoir52-status',session.correctIds.size+'/6 formes différentes retrouvées après apprentissage, '+session.written+' essai(s), '+session.skipped+' report(s).'),element('p',null,'Demain : sur papier, écris recevoir au futur avec les six personnes, puis une nouvelle phrase, sans regarder le modèle. Ton parent vérifie après. Ce rappel n’est pas mesuré ici.'));
  primary(footer,'Retour au jeu',()=>{session=null;dismiss();exit()});focus(title)
 }
 function open(cardId){if(!canOpen()||active)return false;if(!session)session=newSession();else session.resuming=true;const wanted=model.cards.findIndex(c=>c.id===cardId);if(wanted>=0)session.index=wanted;active=true;panel.dataset.recevoir52='true';view.hidden=false;lesson();return true}
 function dismiss(){if(!active)return;active=false;delete panel.dataset.recevoir52;view.hidden=true;view.replaceChildren();phase='';current=null}
 view.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();exit()}});
 function syncShort(){view.dataset.short=String(Math.min(innerHeight,window.visualViewport?.height||innerHeight)<=430)}
 const reposition=()=>{if(!active)return;syncShort();if(document.activeElement?.id==='recevoir52Answer')requestAnimationFrame(()=>{if(active){const field=view.querySelector('#recevoir52Answer'),form=field?.closest('form');if(!field||!form)return;const r=form.getBoundingClientRect(),scroll=view.getBoundingClientRect(),v=window.visualViewport,top=Math.max(scroll.top,v?.offsetTop||0),bottom=Math.min(scroll.bottom,(v?.offsetTop||0)+(v?.height||innerHeight));if(r.top<top||r.bottom>bottom)form.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}});};
 window.visualViewport?.addEventListener('resize',reposition);view.addEventListener('focusin',reposition);
 return Object.freeze({open,dismiss,isActive:()=>active});
}
return Object.freeze({mount});
});