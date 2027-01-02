/* D53 Forge des savoirs: one UI over verified grammatical models.
 * No storage, rewards or autonomous evidence. Caller commits exposure before rendering.
 * Immediate written recall is guided-session training even without a visible model. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyForgeUI53=api})(globalThis,()=>{'use strict';
function mount({panel,model,persist,canOpen,exit,observe,sessionKey=()=>null}){
 if(!panel||!model||!Array.isArray(model.cards)||!model.cards.length||typeof model.group!=='function'||typeof persist!=='function'||typeof canOpen!=='function'||typeof exit!=='function')return null;
 const element=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const button=(id,label,fn,cls='recevoir52-primary')=>{const b=element('button',cls,label);b.id=id;b.type='button';b.onclick=fn;return b};
 const view=element('section','recevoir52');view.id='recevoir52View';view.hidden=true;view.setAttribute('aria-label','Forge des savoirs');panel.append(view);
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

/* D53 shared grammar tokens, never infer partition from answer string. */
#recevoir52View .recevoir52-auxiliary,#recevoir52View .recevoir52-key-auxiliary,#recevoir52View button.recevoir52-rule-auxiliary{background:#b3b0f8;color:#29214f}
#recevoir52View .recevoir52-participle,#recevoir52View .recevoir52-key-participle,#recevoir52View button.recevoir52-rule-participle{background:#f6bda8;color:#49281a}
#recevoir52View .recevoir52-form,#recevoir52View .recevoir52-key-form,#recevoir52View button.recevoir52-rule-form{background:#b9daef;color:#143549}
#recevoir52View .recevoir52-subject{background:#dce7c7;color:#21392e}
#recevoir52View .recevoir52-word{font-size:clamp(23px,5.3vw,40px);gap:0;max-width:100%}
#recevoir52View .recevoir52-token-word{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:stretch;max-width:100%}
#recevoir52View .recevoir52-token-run{display:inline-flex;align-items:stretch;white-space:nowrap;max-width:100%}
#recevoir52View .recevoir52-token-word .recevoir52-token{padding:3px 4px;line-height:1.15;display:inline-block;min-width:0;word-break:normal;overflow-wrap:anywhere}
#recevoir52View .recevoir52-token-word .recevoir52-token.recevoir52-joined-right{border-radius:8px 0 0 8px;padding-right:0}
#recevoir52View .recevoir52-token-word .recevoir52-token.recevoir52-joined-left{border-radius:0 8px 8px 0;padding-left:0}
#recevoir52View .recevoir52-token-word .recevoir52-token.recevoir52-joined-left.recevoir52-joined-right{border-radius:0;padding-left:0;padding-right:0}
#recevoir52View .recevoir52-token-word .recevoir52-token.recevoir52-solo{border-radius:8px}
#recevoir52View .recevoir52-token-word .recevoir52-space{display:inline-block;white-space:pre;width:.3em}
#recevoir52View .recevoir52-word-key{flex-wrap:wrap;gap:4px}
#recevoir52View .recevoir52-rule-grid[data-count="1"]{grid-template-columns:1fr}
#recevoir52View .recevoir52-rule-grid[data-count="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}
#recevoir52View .recevoir52-rule-grid[data-count="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}
#recevoir52View .recevoir52-rule-ending{font-size:clamp(20px,5vw,36px);max-width:100%;overflow-wrap:anywhere}
#recevoir52View .recevoir52-rule-pronoun{overflow-wrap:anywhere}
#recevoir52View .recevoir52-assembly-line{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;min-height:44px;background:#122c38;border:1px dashed #88c5bd;border-radius:8px;padding:5px}
#recevoir52View .recevoir52-assembly-line span{display:inline-flex;align-items:center;font-size:clamp(17px,4vw,25px);padding:3px 6px;border-radius:5px;font-weight:800}
#recevoir52View .recevoir52-assembly-line .recevoir52-slot{border:1px dashed #c5eee6;color:#c5eee6;background:#264854}
#recevoir52View .recevoir52-assembly-choice{font-size:clamp(17px,4vw,26px);font-weight:800}
#recevoir52View .recevoir52-assembly-feedback{min-height:18px;color:#ffe091;font-size:14px;text-align:center}
@media (max-height:420px) and (orientation:landscape){
 #recevoir52View[data-phase="assembly"] .recevoir52-assembly-line,#recevoir52View[data-phase="assembly"] .recevoir52-assembly-feedback,#recevoir52View[data-phase="forge"] .recevoir52-word-area {grid-column:1/-1}
 #recevoir52View .recevoir52-rule-ending{font-size:clamp(16px,3vw,29px)}
 #recevoir52View .recevoir52-token-word .recevoir52-token{font-size:clamp(18px,4vw,30px)}
}
`;document.head.append(style);

 let active=false,session=null,phase='',current=null,group=null,variant=0,attempt=0,activeKey=null;
 const newSession=(g)=>({groupKey:g.cards.map(c=>c.id).join('|'),index:0,correctIds:new Set(),written:0,skipped:0,resuming:false});
 const readKey=()=>{try{return sessionKey()}catch{return null}};
 function valid(){if(active&&canOpen()&&Object.is(readKey(),activeKey))return true;if(active)dismiss(true);return false}
 function expose(ids){
  if(!valid()||!current||!Array.isArray(ids)||ids.some(id=>typeof id!=='string'))return false;
  try{return persist([...new Set([current.id,...ids])],current.id)===true}catch{return false}
 }
 function mark(data,extra=[]){return !!data&&data.cardId===current?.id&&expose([...(Array.isArray(data.exposedCardIds)?data.exposedCardIds:[]),...extra])}
 const labels={subject:'Sujet',radical:'Radical',ending:'Terminaison',auxiliary:'Auxiliaire',participle:'Participe',form:'Forme'};
 function safeKind(kind){return Object.hasOwn(labels,kind)?kind:'form'}
 function briefLabel(s){return s.label||labels[safeKind(s.kind)]}
 function frame(stage,title,hideVerb=false){
  phase=stage;view.dataset.phase=stage;syncShort();view.replaceChildren();
  const header=element('div','recevoir52-header'),heading=element('div','recevoir52-title',hideVerb?'Forge':'Forge · '+(group?.verb||'savoirs')),count=element('small','recevoir52-count',(group?.tense||'')+' · '+title);
  heading.append(count);
  if(session?.correctIds.size)heading.append(element('small','recevoir52-count',session.correctIds.size+' forme'+(session.correctIds.size===1?' retrouvée':'s retrouvées')+' après apprentissage'));
  header.append(heading,button('recevoir52Exit','Retour au jeu',()=>{dismiss();exit()},'recevoir52-secondary'));view.append(header);
  const card=element('div','recevoir52-card'),footer=element('div','recevoir52-footer');view.append(card,footer);
  footer.append(element('small','recevoir52-note','Entraînement guidé · aucun crédit autonome vers un pouvoir.'));
  return {card,footer}
 }
 function h(card,text){const heading=element('h3',null,text);card.append(heading);return heading}
 function focus(heading){view.scrollTop=0;heading.tabIndex=-1;heading.focus({preventScroll:true});view.scrollTop=0}
 function primary(footer,label,fn,id='recevoir52Next'){const b=button(id,label,fn);footer.prepend(b);return b}
 function failure(message='La consultation n’a pas pu être enregistrée. Aucun modèle n’est affiché et rien n’est crédité.'){
  if(!active)return;const {card,footer}=frame('blocked','Pause'),title=h(card,'Atelier suspendu');card.append(element('p',null,message));primary(footer,'Retour au jeu',()=>{dismiss();exit()});focus(title)
 }
 function word(data,{partial=false,legend=true}={}){
  const area=element('div','recevoir52-word-area'),full=element('div','recevoir52-word');
  full.id='recevoir52Word';const parts=Array.isArray(data.segments)?data.segments:[],tokens=element('div','recevoir52-token-word');
  if(!partial&&typeof data.answer==='string')full.setAttribute('aria-label',data.answer);
  else full.setAttribute('aria-label','Construction à compléter');
  const kinds=new Map();
  let run=null;const visible=parts.filter(seg=>typeof seg.text==='string'&&seg.text.length>0);
  for(let i=0;i<visible.length;i++){
   const seg=visible[i];if(seg.kind==='space'){tokens.append(element('span','recevoir52-space',seg.text));run=null;continue}
   const kind=safeKind(seg.kind),unknown=partial&&seg.text==='?';
   const prev=visible[i-1],next=visible[i+1];
   const joinRight=!!next&&next.kind!=='space',joinLeft=!!prev&&prev.kind!=='space';
   const cls='recevoir52-token '+(unknown?'recevoir52-empty':'recevoir52-'+kind)+' '+(joinRight?'recevoir52-joined-right ':'')+(joinLeft?'recevoir52-joined-left ':'')+(!joinRight&&!joinLeft?'recevoir52-solo':'');
   if(!run){run=element('span','recevoir52-token-run');tokens.append(run)}
   const piece=element('span',cls,seg.text);run.append(piece);
   if(kind!=='subject'&&!kinds.has(kind))kinds.set(kind,briefLabel(seg));
  }
  full.append(tokens);area.append(full);
  if(legend&&kinds.size){const key=element('div','recevoir52-word-key');for(const [kind,label] of kinds)key.append(element('span','recevoir52-key-'+kind,label));area.append(key)}
  return area
 }
 function ruleGrid(){
  const grid=element('div','recevoir52-rule-grid');grid.id='recevoir52RuleGrid';grid.dataset.count=String(group.cards.length);grid.setAttribute('role','group');grid.setAttribute('aria-label','Les formes à observer');
  for(let i=0;i<group.cards.length;i++){
   const c=group.cards[i],kind=safeKind(c.gridKind),name=c.gridLabel||c.pronoun||'Forme';
   const b=button('recevoir52Person-'+i,'',()=>{if(!valid()||phase!=='lesson')return;session.index=i;lesson(true)},'recevoir52-rule-cell recevoir52-rule-'+kind);
   b.append(element('span','recevoir52-rule-pronoun',name),element('strong','recevoir52-rule-ending',c.gridValue||'∅'));b.setAttribute('aria-pressed',String(i===session.index));b.setAttribute('aria-label',name+' : '+(c.gridValue||'sans terminaison ajoutée'));b.setAttribute('aria-controls','recevoir52Word');grid.append(b)
  }return grid
 }
 function lesson(keepPersonFocus=false){
  if(!valid())return;current=group.cards[session.index];variant=0;attempt=0;
  const data=model.lesson(current.id);
  if(!data||!mark(data,group.cards.map(c=>c.id))){failure();return}
  const {card,footer}=frame('lesson','1 · Découvrir'),title=h(card,group.title||'La règle à retenir');
  card.append(ruleGrid(),word(data));
  if(data.rule||group.rule)card.append(element('p','recevoir52-rule-caption',data.rule||group.rule));
  primary(footer,'À moi de forger',forge);
  if(session.resuming){footer.append(element('small','recevoir52-note','Forme reprise ; bilan de séance conservé.'));session.resuming=false}
  if(keepPersonFocus){view.querySelector('#recevoir52Person-'+session.index).focus({preventScroll:true});view.scrollTop=0}else focus(title)
 }
 function choosePerson(footer){
  if(group.cards.length<2)return;const details=element('details'),summary=element('summary',null,'Choisir une autre forme');details.append(summary);
  const choices=element('div','recevoir52-choices');
  for(let i=0;i<group.cards.length;i++){const c=group.cards[i],b=button('recevoir52Person-'+i,c.gridLabel||c.pronoun||'Forme',()=>{if(!valid())return;session.index=i;lesson()},'recevoir52-secondary');b.setAttribute('aria-pressed',String(i===session.index));choices.append(b)}
  details.append(choices);footer.append(details)
 }
 function forge(){
  if(!valid())return;const data=model.activity(current.id,'recognize',{variant});
  // A group of one (non-personal form) can still have a missing piece.
  // Never synthesize decoys or reveal a complete target merely for matching.
  if(!data||!Array.isArray(data.options)||data.options.length<2||typeof data.target!=='string'||!Array.isArray(data.segments)||!data.segments.some(seg=>seg.text==='?')){assembly();return}
  if(!mark(data,group.cards.map(c=>c.id))){failure();return}
  const {card,footer}=frame('forge','2 · Forger'),title=h(card,data.prompt||'Choisis le morceau manquant');
  if(data.consigne)card.append(element('p',null,data.consigne));
  card.append(word(data,{partial:true}));
  const options=element('div','recevoir52-choices');
  for(let i=0;i<data.options.length;i++){
   const option=data.options[i];if(typeof option!=='string'){failure();return}
   const cap=option||'∅',b=button('recevoir52Ending-'+i,cap,()=>{if(!valid()||phase!=='forge')return;if(option===data.target)assembly();else alternative(false)},'recevoir52-choice recevoir52-'+safeKind(data.segmentKind));options.append(b)
  }
  card.append(options);focus(title)
 }
 function assembly(){
  if(!valid())return;const data=model.lesson(current.id);
  if(!data||!Array.isArray(data.segments)){failure();return}
  // Only actual verified pieces, in a different order. No invented endings.
  const pieces=data.segments.filter(seg=>seg.kind!=='space'&&seg.text!=='').map((seg,i)=>({...seg,i}));
  if(pieces.length<2){joined();return}
  if(!mark(data)){failure();return}
  const {card}=frame('assembly','3 · Assembler'),title=h(card,'Assemble la forme');
  const instruction=element('p',null,'Touche les morceaux dans le bon ordre.');card.append(instruction);
  const line=element('div','recevoir52-assembly-line');line.setAttribute('aria-label','Tes morceaux assemblés');
  const status=element('small','recevoir52-assembly-feedback','');status.setAttribute('aria-live','polite');
  const options=element('div','recevoir52-choices'),order=[...pieces.slice(1),pieces[0]];
  let accepted=[],wrong=0;
  const draw=()=>{line.replaceChildren();for(const piece of accepted)line.append(element('span','recevoir52-'+safeKind(piece.kind),piece.text));for(let i=accepted.length;i<pieces.length;i++)line.append(element('span','recevoir52-slot','· · ·'))};
  for(let i=0;i<order.length;i++){
   const part=order[i],b=button('recevoir52Tile-'+i,part.text,()=>{if(!valid()||phase!=='assembly'||b.disabled)return;
    const target=pieces[accepted.length];if(part.text!==target.text||part.kind!==target.kind){wrong++;status.textContent='Ce morceau viendra plus tard. '+(wrong===1?'Cherche le début.':'Regardons le modèle autrement.');if(wrong>=2)alternative(false);return}
    accepted.push(part);b.disabled=true;draw();status.textContent='Bien placé !';if(accepted.length===pieces.length)joined();
   },'recevoir52-assembly-choice recevoir52-'+safeKind(part.kind));options.append(b)
  }
  draw();card.append(line,options,status);focus(title)
 }
 function joined(){
  if(!valid())return;const data=model.lesson(current.id);if(!mark(data)){failure();return}
  const {card,footer}=frame('joined','4 · Réussir'),title=h(card,'La forme est forgée !');card.append(word(data));primary(footer,'Écrire sans modèle',written);focus(title)
 }
 function alternative(fromWriting){
  if(!valid())return;const data=model.alternative(current.id);if(!mark(data)){failure();return}
  const {card,footer}=frame('alternative','Aide · autrement'),title=h(card,'Construis-la morceau par morceau');
  card.append(word(data));if(data.rule)card.append(element('p',null,data.rule));card.append(element('p','recevoir52-note','Le modèle disparaîtra avant ta prochaine réponse.'));
  primary(footer,fromWriting?'Réessayer autrement':'Écrire sans modèle',()=>{variant++;written()});focus(title)
 }
 function written(){
  if(!valid())return;const data=model.activity(current.id,'immediate',{variant});
  if(!data||data.cardId!==current.id||typeof data.prompt!=='string'||typeof data.consigne!=='string'){failure();return}
  // Destroy every teaching node (including aria/attributes) before showing input.
  // No options, model, answer, title/aria solution or stored value reach the DOM.
  if(Array.isArray(data.exposedCardIds)&&data.exposedCardIds.length&&!mark(data)){failure();return}
  const {card,footer}=frame('written','5 · Écrire',data.recognitionOnly===true),title=h(card,'À toi, sans modèle');
  if(current.pronoun)card.append(element('p',null,'Sujet : '+current.pronoun));
  card.append(element('p',null,data.prompt),element('p','recevoir52-note',data.consigne));
  const form=element('form'),input=element('input');input.id='recevoir52Answer';input.type='text';input.lang='fr';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.setAttribute('autocorrect','off');input.enterKeyHint='done';input.maxLength=80;input.setAttribute('aria-label','Ta réponse écrite');input.placeholder='Ta réponse';
  const validate=element('button','recevoir52-primary','Valider');validate.id='recevoir52Validate';validate.type='submit';form.append(input,validate);card.append(form);
  form.onsubmit=e=>{e.preventDefault();if(!valid()||phase!=='written')return;if(!input.value.trim()){input.focus();return}
   const result=model.evaluate(current.id,input.value);input.value='';session.written++;
   if(!result||typeof result.ok!=='boolean'){failure('La réponse n’a pas pu être vérifiée. Rien n’est crédité.');return}
   const ok=result.ok;let recorded=true;if(typeof observe==='function')try{recorded=observe({cardId:current.id,kind:'written',success:ok,attempt:attempt+1,assisted:true,variant})===true}catch{recorded=false}
   if(!recorded){failure('La réponse a été vérifiée mais le bilan n’a pas pu être enregistré. Aucun progrès enregistré ni récompense ne sont annoncés.');return}
   if(ok){session.correctIds.add(current.id);resultScreen(true)}else if(attempt++===0)alternative(true);else resultScreen(false)
  };
  const more=element('details'),summary=element('summary',null,'Besoin d’une pause ?');more.append(summary,button('recevoir52Skip','Je ne sais pas encore',()=>{if(!valid())return;session.skipped++;resultScreen(null)},'recevoir52-secondary'));footer.prepend(more);focus(title)
 }
 function resultScreen(ok){
  if(!valid())return;const {card,footer}=frame('result','6 · Bilan'),title=h(card,ok?'Forme retrouvée après apprentissage !':ok===null?'On y reviendra.':'Cette forme peut encore mûrir.');
  card.append(element('p',null,ok?'Tu as écrit sans modèle visible juste après l’apprentissage. Révise plus tard pour consolider.':'Aucune sanction. Tu peux reprendre la leçon une autre fois.'),element('p','recevoir52-status',session.correctIds.size+'/'+group.cards.length+' formes différentes retrouvées après apprentissage.'));
  if(session.index<group.cards.length-1)primary(footer,'Forme suivante',()=>{session.index++;lesson()});else primary(footer,'Terminer la forge',summaryScreen);
  const next=element('details'),sum=element('summary',null,'Rappel demain (J+1)');next.append(sum,element('p',null,'Sur papier, écris les formes travaillées sans modèle. Ton parent vérifie après.'));footer.prepend(next);choosePerson(footer);focus(title)
 }
 function summaryScreen(){
  if(!valid())return;const {card,footer}=frame('summary','Bilan de séance'),title=h(card,'Ta forge aujourd’hui');
  card.append(element('p','recevoir52-status',session.correctIds.size+'/'+group.cards.length+' formes différentes retrouvées, '+session.written+' essai(s), '+session.skipped+' report(s).'),element('p',null,'Demain : retrouve ces formes de mémoire sans regarder le modèle. Ce bilan n’est pas une preuve de maîtrise durable.'));
  primary(footer,'Retour au jeu',()=>{session=null;dismiss();exit()});focus(title)
 }
 function open(cardId){
  if(!canOpen()||active)return false;
  const key=readKey(),requested=typeof cardId==='string'?cardId:model.cards[0]?.id,g=model.group(requested);
  if(!g||!Array.isArray(g.cards)||!g.cards.length||g.cards.length>6||!g.cards.some(c=>c.id===requested))return false;
  const groupKey=g.cards.map(c=>c.id).join('|');
  if(!session||!Object.is(key,activeKey)||session.groupKey!==groupKey)session=newSession(g);else session.resuming=true;
  group=g;activeKey=key;session.index=g.cards.findIndex(c=>c.id===requested);
  active=true;panel.dataset.recevoir52='true';view.hidden=false;lesson();return true
 }
 function dismiss(clearSession=false){
  if(clearSession){session=null;activeKey=null}
  if(!active)return;active=false;delete panel.dataset.recevoir52;view.hidden=true;view.replaceChildren();phase='';current=null;group=null
 }
 view.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();exit()}});
 function syncShort(){view.dataset.short=String(Math.min(innerHeight,window.visualViewport?.height||innerHeight)<=430)}
 const reposition=()=>{if(!active)return;syncShort();if(document.activeElement?.id==='recevoir52Answer')requestAnimationFrame(()=>{if(active){const field=view.querySelector('#recevoir52Answer'),form=field?.closest('form');if(!field||!form)return;const r=form.getBoundingClientRect(),scroll=view.getBoundingClientRect(),v=window.visualViewport,top=Math.max(scroll.top,v?.offsetTop||0),bottom=Math.min(scroll.bottom,(v?.offsetTop||0)+(v?.height||innerHeight));if(r.top<top||r.bottom>bottom)form.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}})};
 window.visualViewport?.addEventListener('resize',reposition);view.addEventListener('focusin',reposition);
 return Object.freeze({open,dismiss,isActive:()=>active})
}
return Object.freeze({mount});
});
