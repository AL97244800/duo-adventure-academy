/* D43: Testeur panel. No storage, network, or game globals. Only a trusted isolated
 * game adapter may mount this UI, after the broker handshake. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyLab43=api})(globalThis,()=>{'use strict';
const version=1,DAY=86400000,keys=['power','equipment','flag','resource','zone','point'];
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_:.|/-]{1,100}$/.test(x);
const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,k)=>object(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.prototype.hasOwnProperty.call(x,v));
function build(catalog){
 if(!exact(catalog,keys)||keys.some(k=>!Array.isArray(catalog[k])||catalog[k].length>256||catalog[k].some(x=>!exact(x,['id','label'])||!safeId(x.id)||typeof x.label!=='string'||x.label.length>120)||new Set(catalog[k].map(x=>x.id)).size!==catalog[k].length))throw Error('Catalogue Testeur invalide');
 const by=Object.fromEntries(keys.map(k=>[k,new Set(catalog[k].map(x=>x.id))]));
 const arrays=(x,k)=>Array.isArray(x)&&x.length<=by[k].size&&new Set(x).size===x.length&&x.every(y=>by[k].has(y));
 const fields=['version','power','equipment','flag','resource','zone','point','coins','hp','invincible','dayOffset'];
 function clean(x){
  if(!exact(x,fields)||x.version!==version||!['power','equipment','flag'].every(k=>arrays(x[k],k))||!object(x.resource)||Object.keys(x.resource).length!==by.resource.size||Object.entries(x.resource).some(([k,v])=>!by.resource.has(k)||!int(v,9999))||!by.zone.has(x.zone)||!(x.point===null||by.point.has(x.point))||!int(x.coins,99999)||!int(x.hp,200)||x.hp<1||typeof x.invincible!=='boolean'||!int(x.dayOffset,365))return null;
  return JSON.parse(JSON.stringify(x));
 }
 function preset(name,{bossZone,exploreZone,bossPoint=null,explorePoint=null}={}){
  if(!['beginner','full','boss','explore','school'].includes(name)||!catalog.zone.length)return null;
  const full=['full','boss','explore'].includes(name),zone=name==='boss'?bossZone:name==='explore'?exploreZone:catalog.zone[0].id;
  return clean({version,power:full?[...by.power]:[],equipment:full?[...by.equipment]:[],flag:[],resource:Object.fromEntries([...by.resource].map(k=>[k,full?50:0])),zone,point:name==='boss'?bossPoint:name==='explore'?explorePoint:null,coins:full?500:10,hp:100,invincible:false,dayOffset:0});
 }
 function pedagogicalClock(offset,now){if(!int(offset,365)||!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(now+offset*DAY))throw Error('Horloge Testeur invalide');return now+offset*DAY;}
 return Object.freeze({clean,preset,pedagogicalClock});
}
function mount({document:doc,host,catalog,adapter,presets}={}){
 // This is a second guard, not the boundary: the host must authorize the
 // opaque sandbox and provide an adapter that never uses real storage.
 if(globalThis.origin!=='null'||globalThis.parent===globalThis||!doc||!host||!adapter||typeof adapter.apply!=='function'||typeof adapter.snapshot!=='function')throw Error('Laboratoire isolé requis');
 const api=build(catalog),slots=new Map(),d=doc,section=d.createElement('section');
 section.setAttribute('aria-label','Laboratoire de développement');section.style.cssText='max-width:640px;margin:auto;padding:12px;background:#20313d;color:#fff;box-sizing:border-box;font:16px system-ui;overflow:auto;max-height:90vh';
 const heading=d.createElement('h2');heading.textContent='TESTEUR · données fictives';section.append(heading);
 const info=d.createElement('p');info.textContent='Configure un scénario de test. Aucune partie Aventurier n’est accessible. Les configurations de cette session restent en mémoire seulement.';section.append(info);
 const status=d.createElement('p');status.setAttribute('role','status');
 const button=(label,fn)=>{const b=d.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:44px;margin:4px;padding:8px;white-space:normal';b.onclick=fn;return b};
 const form=d.createElement('form');form.onsubmit=e=>e.preventDefault();
 const arrays={},inputs={};
 const field=(k,label,controls)=>{const f=d.createElement('fieldset');f.style.cssText='margin:.5rem 0;padding:8px;min-width:0';const h=d.createElement('legend');h.textContent=label;f.append(h,...controls);form.append(f);return f};
 function labelled(text,el){const l=d.createElement('label');l.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px;flex-wrap:wrap';l.append(el,d.createTextNode(text));return l}
 for(const [k,label] of [['power','Pouvoirs'],['equipment','Équipements'],['flag','Progression et mécanismes']]){
 arrays[k]=new Map();field(k,label,catalog[k].map(x=>{const el=d.createElement('input');el.type='checkbox';el.style.cssText='width:24px;height:24px';arrays[k].set(x.id,el);return labelled(x.label,el)}));
 }
 function num(k,min,max){const el=d.createElement('input');el.type='number';el.min=min;el.max=max;el.step=1;el.required=true;el.style.cssText='min-height:44px;width:100px';inputs[k]=el;return el}
 const inv=d.createElement('input');inv.type='checkbox';inv.style.cssText='width:24px;height:24px';inputs.invincible=inv;
 field('stats','État du joueur',[labelled('Pièces',num('coins',0,99999)),labelled('Points de vie',num('hp',1,200)),labelled('Invincibilité',inv)]);
 const resources=new Map();field('resources','Ressources',catalog.resource.map(x=>{const input=num('resource:'+x.id,0,9999);resources.set(x.id,input);return labelled(x.label,input)}));
 function select(k){const e=d.createElement('select');e.style.cssText='min-height:44px;max-width:100%';if(k==='point')e.add(new Option('Départ sûr',''));for(const x of catalog[k]){const o=d.createElement('option');o.value=x.id;o.textContent=x.label;e.append(o)}inputs[k]=e;return e}
 field('travel','Destination',[labelled('Niveau / zone',select('zone')),labelled('Point de test',select('point'))]);
 field('time','Calendrier pédagogique',[labelled('Jours simulés à partir d’aujourd’hui (0–365)',num('dayOffset',0,365))]);
 function read(){if(!form.checkValidity())return null;return api.clean({version,power:[...arrays.power].filter(x=>x[1].checked).map(x=>x[0]),equipment:[...arrays.equipment].filter(x=>x[1].checked).map(x=>x[0]),flag:[...arrays.flag].filter(x=>x[1].checked).map(x=>x[0]),resource:Object.fromEntries([...resources].map(([k,v])=>[k,Number(v.value)])),zone:inputs.zone.value,point:inputs.point.value||null,coins:Number(inputs.coins.value),hp:Number(inputs.hp.value),invincible:inv.checked,dayOffset:Number(inputs.dayOffset.value)})}
 function fill(x){x=api.clean(x);if(!x)return false;for(const k of ['power','equipment','flag'])for(const [id,el] of arrays[k])el.checked=x[k].includes(id);for(const [id,el] of resources)el.value=x.resource[id];for(const k of ['zone','point','coins','hp','dayOffset'])inputs[k].value=x[k]??'';inv.checked=x.invincible;return true}
 const toolbar=d.createElement('div');for(const [k,label] of [['beginner','Débutant'],['full','Tous pouvoirs'],['boss','Combat de boss'],['explore','Exploration avancée'],['school','Test pédagogique']])toolbar.append(button(label,()=>{if(fill(api.preset(k,presets)))status.textContent='Scénario préparé. Clique sur Appliquer.';else status.textContent='Scénario non disponible dans ce catalogue.'}));
 const saved=d.createElement('select');saved.setAttribute('aria-label','Configurations de test');saved.style.minHeight='44px';
 function sync(){saved.replaceChildren();for(const id of slots.keys()){const o=d.createElement('option');o.value=id;o.textContent=id;saved.append(o)}}
 section.append(toolbar,form,button('Appliquer les réglages',async()=>{const x=read();if(!x){status.textContent='Réglages invalides.';return}try{if(await adapter.apply(x)!==true)throw Error();status.textContent='Configuration fictive appliquée.'}catch{status.textContent='Configuration refusée par le jeu.'}}),button('Lire l’état du test',()=>{status.textContent=fill(adapter.snapshot())?'État fictif chargé.':'État indisponible.'}),button('Mémoriser la configuration',()=>{const x=read();if(!x||slots.size>=5){status.textContent='Configuration invalide ou cinq emplacements occupés.';return}let i=1;while(slots.has('Test '+i))i++;slots.set('Test '+i,x);sync();saved.value='Test '+i;status.textContent='Configuration mémorisée pour cette session.'}),saved,button('Restaurer les réglages',()=>{status.textContent=fill(slots.get(saved.value))?'Réglages restaurés. Clique sur Appliquer.':'Aucun emplacement.'}),button('Effacer les configurations de cette session',()=>{slots.clear();sync();status.textContent='Configurations fictives effacées.'}),button('Ouvrir l’Académie',async()=>{if(typeof adapter.school==='function'&&await adapter.school()===true)status.textContent='Académie ouverte.';else status.textContent='Académie indisponible.'}),status);
 if(!fill(adapter.snapshot())&&!fill(api.preset('beginner',presets)))throw Error('État fictif indisponible');
 host.append(section);return {section};
}
return Object.freeze({build,mount});
});
