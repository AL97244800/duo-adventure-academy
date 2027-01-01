/* D34 — credit per form, never per click. Effort is not mastery. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademySchoolRewards=api})(globalThis,()=>{'use strict';
 const isDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
 const levels=Object.freeze({first:[10,3],second:[6,2],third:[4,1],hint:[3,1],correction:[2,1]});
 const helpNames=['none','hint','explanation'];
 function state(history={},day){
   if(!isDay(day))throw Error('Jour d’entraînement invalide');
   const r=history.reward34;
   // Historical successes have already earned their first-reward money;
   // treating them as fully credited prevents a migration windfall.
   const valid=r&&r.version===1&&Number.isInteger(r.points)&&r.points>=0&&r.points<=10&&Number.isInteger(r.coins)&&r.coins>=0&&r.coins<=3&&[[0,0],...Object.values(levels)].some(([p,c])=>r.points===p&&r.coins===c)&&isDay(r.day)&&helpNames.includes(r.help)&&Number.isInteger(r.misses)&&r.misses>=0&&r.misses<=3;
   const base=valid?r:{version:1,points:history.ok===true?10:0,coins:history.ok===true?3:0,day,misses:0,help:'none'};
   // Reset only forward in time, not on reload, re-opening or backwards clock.
   if(day>base.day)return {...base,day,misses:0,help:'none'};
   return {...base};
 }
 function help(history,day,kind){const s=state(history,day);if(!helpNames.includes(kind))throw Error('Aide inconnue');s.help=helpNames[Math.max(helpNames.indexOf(s.help),helpNames.indexOf(kind))];return s}
 function answer({history={},day,correct,assisted=false,autoExplain=true}){
   const s=state(history,day);
   if(typeof correct!=='boolean'||typeof assisted!=='boolean'||typeof autoExplain!=='boolean')throw Error('Réponse invalide');
   if(!correct){s.misses=Math.min(3,s.misses+1);if(autoExplain&&s.misses>=3)s.help='explanation';return {state:s,points:0,coins:0,autonomous:false,tier:'error'};}
   if(assisted&&s.help==='none'&&s.misses===0)s.help='hint';
   const tier=s.help==='explanation'?'correction':s.help==='hint'?'hint':s.misses===0?'first':s.misses===1?'second':s.misses===2?'third':'correction';
   const [points,coins]=levels[tier],deltaPoints=Math.max(0,points-s.points),deltaCoins=Math.max(0,coins-s.coins);
   s.points=Math.max(s.points,points);s.coins=Math.max(s.coins,coins);
   // Same-day re-opening after an error/help cannot become first-try autonomous.
   return {state:s,points:deltaPoints,coins:deltaCoins,autonomous:tier==='first'&&!assisted,tier,effort:points};
 }
 return Object.freeze({state,help,answer,levels});
});
