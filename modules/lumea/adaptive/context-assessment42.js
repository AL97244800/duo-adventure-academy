/* D42 contextual recall: compact evidence, never answers or progression credit. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyContext42=api})(globalThis,()=>{'use strict';
 function build(bank){
  const validId=id=>typeof id==='string'&&!!bank.get(id);
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const keys=(x,ks)=>object(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
  const int=(x,max=1000000)=>Number.isInteger(x)&&x>=0&&x<=max;
  const empty=()=>({version:1,seen:[],totals:{novel:{correct:0,incorrect:0},repeat:{correct:0,incorrect:0}},latest:null});
  function clean(raw){
   if(raw===undefined||raw===null)return empty();
   if(!keys(raw,['version','seen','totals','latest'])||raw.version!==1||!Array.isArray(raw.seen)||raw.seen.length>392||new Set(raw.seen).size!==raw.seen.length||!raw.seen.every(validId)||!keys(raw.totals,['novel','repeat']))return null;
   for(const t of Object.values(raw.totals))if(!keys(t,['correct','incorrect'])||!int(t.correct)||!int(t.incorrect))return null;
   if(raw.totals.novel.correct+raw.totals.novel.incorrect>raw.seen.length)return null;
   const l=raw.latest;
   if(l!==null){
    if(!keys(l,['mode','status','target','items'])||!['novel','repeat'].includes(l.mode)||!['active','interrupted','complete'].includes(l.status)||!int(l.target,24)||l.target<1||!Array.isArray(l.items)||l.items.length>l.target)return null;
    const ids=l.items.map(x=>x?.id);
    if(new Set(ids).size!==ids.length||new Set(ids.map(id=>bank.get(id)?.cardId)).size!==ids.length)return null;
    if(l.items.some((x,i)=>!keys(x,['id','ok'])||!validId(x.id)||!raw.seen.includes(x.id)||!(typeof x.ok==='boolean'||x.ok===null&&i===l.items.length-1)))return null;
    if(l.status==='complete'&&(l.items.length!==l.target||l.items.some(x=>x.ok===null)))return null;
    const t=raw.totals[l.mode];
    if(l.items.filter(x=>x.ok===true).length>t.correct||l.items.filter(x=>x.ok===false).length>t.incorrect)return null;
   }
   return JSON.parse(JSON.stringify(raw));
  }
  function recover(raw){const s=clean(raw);if(s?.latest?.status==='active')s.latest.status='interrupted';return s;}
  function start(raw,mode,target){
   const s=clean(raw);if(!s||s.latest?.status==='active'||!['novel','repeat'].includes(mode)||!int(target,24)||target<1)return null;
   s.latest={mode,status:'active',target,items:[]};return s;
  }
  function present(raw,id){
   const s=clean(raw),l=s?.latest;
   if(!l||l.status!=='active'||!validId(id)||l.items.length>=l.target||l.items.some(x=>x.ok===null||bank.get(x.id).cardId===bank.get(id).cardId)||(l.mode==='novel')===s.seen.includes(id))return null;
   if(l.mode==='novel')s.seen.push(id);
   l.items.push({id,ok:null});return s;
  }
  function answer(raw,id,ok){
   const s=clean(raw),l=s?.latest,item=l?.items.at(-1),t=s?.totals[l?.mode],k=ok?'correct':'incorrect';
   if(!l||l.status!=='active'||item?.id!==id||item.ok!==null||typeof ok!=='boolean'||t[k]>=1000000)return null;
   item.ok=ok;t[k]++;if(l.items.length===l.target)l.status='complete';return s;
  }
  function interrupt(raw){const s=clean(raw);if(s?.latest?.status==='active')s.latest.status='interrupted';return s;}
  function report(raw){const s=clean(raw);if(!s)return null;const l=s.latest;return {seen:s.seen.length,totals:s.totals,latest:l?{mode:l.mode,status:l.status,target:l.target,presented:l.items.length,answered:l.items.filter(x=>x.ok!==null).length,correct:l.items.filter(x=>x.ok===true).length}:null};}
  return Object.freeze({clean,recover,start,present,answer,interrupt,report});
 }
 return Object.freeze({build});
});
