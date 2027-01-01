/* D49: view-only pedagogical workspace. Moves existing controls, never creates
 * questions, interprets answers, changes learning state or persists anything.
 * All transitions invoke the existing game handlers supplied by the caller. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyWorkspace49=api})(globalThis,()=>{'use strict';
function mount({panel,state,goMission,goOther}){
 if(!panel||typeof state!=='function'||typeof goMission!=='function'||typeof goOther!=='function')return null;
 const section=panel.querySelector(':scope > section'),header=section?.firstElementChild;
 if(!section||!header?.matches('.row'))return null;
 const q=id=>panel.querySelector('#'+id);
 if(!['schoolClose','schoolExercise','schoolAnswer','schoolValidate','schoolFeedback','study35Activities','study35Content','context42Panel','jan15Extras'].every(id=>q(id)))return null;
 const el=(tag,id,text)=>{const n=document.createElement(tag);if(id)n.id=id;if(text)n.textContent=text;return n};
 const button=(id,label,fn)=>{const b=el('button',id,label);b.type='button';b.addEventListener('click',fn);return b};
 const move=(host,ids)=>{for(const id of ids){const n=q(id);if(n)host.append(n)}};
 const setHidden=(node,on)=>{if(node.hidden!==on)node.hidden=on;};
 const focus=node=>{if(node&&!node.disabled&&node.getClientRects().length)node.focus({preventScroll:true});};
 const overview=el('div','workspace49Overview'),work=el('div','workspace49Work'),left=el('div','workspace49Left'),right=el('aside','workspace49Right'),secondary=el('div','workspace49Secondary');
 right.setAttribute('aria-label','Aide et correction');secondary.setAttribute('aria-label','Programme, progression et autres savoirs');
 const caption=el('h3','workspace49HelpLabel','À ton rythme'),placeholder=el('p','workspace49HelpPlaceholder','Tu peux essayer seul, puis demander une explication ou comparer ta réponse.');
 const goal=el('small','workspace49Goal');caption.append(goal);const examProgress=el('p','workspace49ExamProgress');examProgress.setAttribute('aria-live','polite');
 const detailsHeading=el('h3','workspace49DetailsHeading','Programme, progression et autres savoirs');
 secondary.append(detailsHeading);
 move(overview,['study35Activities','study35Content']);
 move(left,['schoolExercise','accentToggle','accentKeys','accentHint','schoolNext']);
 right.append(caption,examProgress);move(right,['reward34Help','plumeLessonButton','plumeLesson']);right.append(placeholder);move(right,['schoolFeedback']);
 move(secondary,['schoolIntro','schoolPlume','nalMissionButton','schoolCategories','schoolBackGrimoire','plumeStory','plumeGoMerchant','masteryProgress','jan15Extras','schoolWallet','schoolTree','schoolStats']);
 work.append(left,right);
 const context=q('context42Panel');section.insertBefore(overview,context);section.insertBefore(work,context);section.insertBefore(secondary,context);
 const actions=el('div','workspace49HeaderActions'),close=q('schoolClose');
 const backButton=button('workspace49Back','← Académie',()=>back());
 const detailsButton=button('workspace49Details','Programme et progression',()=>{detailsOpen=!detailsOpen;sync(false);section.scrollTop=0;focus(detailsOpen?secondary.querySelector('button:not([hidden]):not(:disabled),summary,input:not(:disabled)'):detailsButton)});
 detailsButton.setAttribute('aria-controls',secondary.id);detailsButton.setAttribute('aria-expanded','false');
 const concentration=button('workspace49Concentration','Concentration',()=>{concentrate=!concentrate;detailsOpen=false;sync(false);focus(concentration)});
 concentration.setAttribute('aria-pressed','false');
 actions.append(backButton,detailsButton,concentration,close);header.append(actions);
 q('schoolAnswer').setAttribute('aria-label','Ta réponse');
 panel.dataset.workspace49='true';
 let detailsOpen=false,concentrate=false,previous='',previousView='',wasOpened=false;
 const expose=(open,view)=>{panel.dataset.workspace49View=view;panel.dataset.workspace49Focus=String(concentrate);setHidden(overview,!open||view!=='overview');setHidden(work,!open||view!=='question');setHidden(secondary,!open||!(view==='details'||view==='overview'&&state().mode==='program'))};
 function sync(allowFocus=true){
  const s=state(),opened=s.open&&!panel.hidden;
  const question=!s.context&&(s.exam||s.jan&&['practice','memoryRecall','reviewRecall','examResult'].includes(s.mode)||!s.jan&&s.hasCard);
  const identity=(s.context?'context':question?'question':'overview')+'|'+s.mode+'|'+(s.cardId||'')+'|'+String(s.exam);
  if(!opened){detailsOpen=false;previous='';previousView='';wasOpened=false;return;}
  if(previous!==identity)detailsOpen=false;
  const view=s.context?'context':detailsOpen&&!s.exam?'details':question?'question':'overview';
  const viewChanged=view!==previousView;
  // In very narrow portrait or short landscape, optional accent controls are
  // kept after the five essential task actions. Move the original nodes only.
  const compactWidth=window.innerWidth<=370,compactLandscape=window.innerWidth>=550&&window.innerHeight<=519;
  const accentHost=compactWidth||compactLandscape?right:left;
  const accents=['accentToggle','accentKeys','accentHint'].map(q).filter(Boolean);
  if(accents.some(n=>n.parentElement!==accentHost)){const active=document.activeElement,restoreFocus=accents.some(n=>n===active||n.contains(active));for(const n of accents){if(accentHost===left)left.insertBefore(n,q('schoolNext'));else right.append(n);}if(restoreFocus)focus(active);}
  expose(opened,view);panel.dataset.workspace49Result=String(s.mode==='examResult');const v=window.visualViewport;panel.dataset.workspace49Keyboard=String(!!v&&window.innerHeight-v.height>70);
  setHidden(backButton,s.exam||s.context&&s.contextActive||view==='overview'&&s.mode==='mission'&&!s.context);
  const backLabel=view==='details'?'← Retour à l’activité':'← Académie';if(backButton.textContent!==backLabel)backButton.textContent=backLabel;
  setHidden(detailsButton,s.exam||s.context||concentrate||view==='overview'&&s.mode==='program');
  detailsButton.setAttribute('aria-expanded',String(view==='details'));
  const detailLabel=view==='details'?'Revenir à l’activité':'Programme et progression';if(detailsButton.textContent!==detailLabel)detailsButton.textContent=detailLabel;
  setHidden(concentration,view!=='question'||s.exam);
  concentration.setAttribute('aria-pressed',String(concentrate));
  setHidden(caption,s.exam);const mastery=q('masteryPoints')?.textContent||'',status=q('masteryStatus')?.textContent||'',count=mastery.match(/^\d+\/\d+/)?.[0];const goalText=s.jan?(status.startsWith('✓ Pouvoir acquis')?'Plume acquise':count?'Objectif Plume · '+count+' formes autonomes':''):'';if(goal.textContent!==goalText)goal.textContent=goalText;setHidden(goal,s.exam||concentrate||!goalText);
  const feedback=q('schoolFeedback');
  setHidden(placeholder,s.exam||!!feedback?.textContent?.trim()||!q('plumeLesson')?.hidden);
  setHidden(examProgress,!s.exam);
  if(s.exam){const text=q('jan15Plan')?.textContent||'Contrôle sans aide';if(examProgress.textContent!==text)examProgress.textContent=text;}
  // Existing contextual controls stay functional. Place the submit before
  // optional accents in DOM and visual order, without touching form handlers.
  if(s.context){const input=q('context42Answer'),submit=q('context42Validate');if(input&&submit&&input.nextElementSibling!==submit)input.after(submit);}
  if(viewChanged){section.scrollTop=0;left.scrollTop=0;right.scrollTop=0;}
  // Never steal focus after a validation or explanation. Only presentation of
  // a new work view (e.g. activating practice) gets a safe initial focus.
  if(allowFocus&&view==='question'&&viewChanged&&wasOpened&&!s.exam){
   const active=document.activeElement;
   if(!work.contains(active)&&!actions.contains(active))focus(q('schoolAnswer'));
  }
  previous=identity;previousView=view;wasOpened=true;
 }
 function back(){
  const s=state();if(!s.open||panel.hidden||s.exam||s.context&&s.contextActive)return false;
  if(detailsOpen){detailsOpen=false;sync(false);section.scrollTop=0;focus(detailsButton.hidden?backButton:detailsButton);return true;}
  if(s.context){const b=q('context42Back');if(b&&!b.disabled){b.click();sync(false);focus(q('study35Activities')?.querySelector('[data-study35="exam"]'));return true;}return false;}
  if(s.jan&&s.mode!=='mission'){goMission();sync(false);section.scrollTop=0;focus(q('study35Activities')?.querySelector('[data-study35="mission"]'));return true;}
  if(!s.jan&&s.hasCard){detailsOpen=true;sync(false);section.scrollTop=0;focus(detailsButton);return true;}
  return false;
 }
 q('schoolQuestion').tabIndex=-1;
 const observer=new MutationObserver(()=>sync());
 observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['hidden','class','disabled','data-card-id'],childList:true,characterData:true});
 // The existing engine handles visualViewport for schoolAnswer. Extend the
 // same inner scroll-only comfort to context42Answer without moving the canvas.
 function contextKeyboard(){if(panel.hidden||document.activeElement?.id!=='context42Answer')return;requestAnimationFrame(()=>{
  if(panel.hidden||document.activeElement?.id!=='context42Answer')return;
  const input=q('context42Answer'),submit=q('context42Validate'),b=section.getBoundingClientRect(),a=input.getBoundingClientRect(),z=submit?.getBoundingClientRect()||a;
  const end=z.bottom-a.top<=section.clientHeight-12?z.bottom:a.bottom;
  if(a.top<b.top+6)section.scrollTop+=a.top-b.top-6;else if(end>b.bottom-6)section.scrollTop+=end-b.bottom+6;
 });}
 const onViewport=()=>{sync(false);contextKeyboard()};window.visualViewport?.addEventListener('resize',onViewport);window.visualViewport?.addEventListener('scroll',onViewport);window.addEventListener('resize',()=>sync(false));
 panel.addEventListener('focusin',contextKeyboard);panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.repeat&&!e.defaultPrevented&&back()){e.preventDefault();e.stopPropagation();}});
 sync(false);return Object.freeze({back,sync});
}
return Object.freeze({mount});
});
