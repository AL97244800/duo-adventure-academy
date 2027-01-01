/* D52 progress display only. Never awards coins or changes learning state.
 * Counts evidence already committed by the existing journal, not answer text,
 * claimed mastery, seen-only consultations, or a guessed emotional state. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyProgress52=api})(globalThis,()=>{'use strict';
const learning=e=>e&&['practice','memorize'].includes(e.mode)&&typeof e.cardId==='string'&&['autonomous','assisted','error'].includes(e.outcome);
function summarize(before,after,oldTried=[]){
 if(!Array.isArray(before)||!Array.isArray(after)||after.length<before.length)return null;
 // Journals are append-only under the existing record contract. Prefix mismatch
 // means a profile/other reset: do not infer a delta or pretend it was committed.
 if(before.some((e,i)=>e!==after[i]&&JSON.stringify(e)!==JSON.stringify(after[i])))return null;
 const old=new Set([...oldTried,...before.filter(learning).map(e=>e.cardId)]);
 const first=new Set(),pending=new Set(),corrected=new Set();let autonomous=0,assisted=0;
 for(const e of after.slice(before.length).filter(learning)){
  if(!old.has(e.cardId))first.add(e.cardId);
  if(e.outcome==='error')pending.add(e.cardId);
  else{if(pending.has(e.cardId))corrected.add(e.cardId);if(e.outcome==='autonomous')autonomous++;else assisted++;}
 }
 return Object.freeze({newForms:first.size,autonomous,assisted,corrected:corrected.size});
}
function label(n,one,many){return n+' '+(n===1?one:many)}
function summaryText(s){return !s?'Bilan temporairement indisponible.':s.newForms||s.autonomous||s.assisted||s.corrected?[label(s.newForms,'nouvelle forme essayée','nouvelles formes essayées'),label(s.autonomous,'réussite sans aide','réussites sans aide'),label(s.assisted,'réussite avec aide','réussites avec aide'),label(s.corrected,'erreur surmontée','erreurs surmontées')].join(' · '):''}
function mount({panel,state,goMerchant}){
 const q=id=>panel.querySelector('#'+id),overview=q('study35Activities'),right=q('workspace49Right'),direct=q('study39DirectPractice');if(!overview||!right||!direct)return null;
 direct.textContent='✦ Défi direct · essayer sans aide';overview.prepend(direct);
 const create=(host,suffix)=>{const box=document.createElement('div');box.id='progress52'+suffix;box.hidden=true;box.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;line-height:1.25;color:#e5efdc;font-size:12px;margin:4px 0';const summary=document.createElement('small');summary.setAttribute('role','status');summary.style.flex='1 1 190px';const button=document.createElement('button');button.type='button';button.id='progress52Merchant'+suffix;button.textContent='Voir Merlin pour la Plume';button.style.minHeight='44px';button.onclick=()=>{const s=state();if(s.open&&s.jan&&!s.exam&&!s.context&&s.canMerchant)goMerchant()};box.append(summary,button);host.append(box);return {box,summary,button}};
 const a=create(overview,'Overview'),b=create(right,'Question');
 let opened=false,baseline=[],historical=[];
 const hide=(n,v)=>{if(n.hidden!==v)n.hidden=v;const display=v?'none':n===a.box||n===b.box?'flex':'';if(n.style.display!==display)n.style.display=display;};
 const write=(n,v)=>{if(n.textContent!==v)n.textContent=v};
 function sync(){
  const s=state(),active=s.open&&!panel.hidden;
  if(!active){opened=false;for(const x of [a,b])hide(x.box,true);return;}
  if(!opened){baseline=s.events.slice();historical=s.oldTried.slice();opened=true}
  const text=summaryText(summarize(baseline,s.events,historical));
  const plume=s.owned?'Plume acquise.':s.ready?'Défi Plume réussi (achat séparé : 20 pièces'+(s.money<20?', il manque '+(20-s.money):' disponibles')+').':'Plume : '+Math.min(8,s.goal.count)+'/8 formes sans aide, '+s.goal.verbs+'/4 verbes, '+Math.min(3,s.goal.tenses)+'/3 catégories. Ce n’est pas une note.';
  const display=[text,plume].filter(Boolean).join(' — ');
  const view=panel.dataset.workspace49View;
  for(const [x,applicable] of [[a,view==='overview'],[b,view==='question']]){
   const valid=applicable&&s.jan&&!s.exam&&!s.context&&s.mode!=='examResult';
   const can=valid&&s.canMerchant&&!s.owned;
   write(x.summary,display);hide(x.button,!can);hide(x.box,!valid||(!display&&!can));
  }
 }
 const observer=new MutationObserver(sync);observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['hidden','data-workspace49-view','class'],childList:true,characterData:true});sync();return Object.freeze({sync});
}
return Object.freeze({mount,summarize,summaryText});
});
