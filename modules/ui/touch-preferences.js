/* Local, cosmetic preferences. Storage is supplied by the game's preview-safe adapter. */
(function(root){
  'use strict';
  const actions={g:'Ruée / pouvoir',r:'Interagir',w:'Sauter',f:'Attaquer'};
  const letters=['X','A','B','Y'];
  const defaults=()=>({version:1,layout:'joystick',size:100,left:0,right:0,bottom:0,joystickOpacity:30,actionsOpacity:30,boost:true,actionMap:{X:'g',A:'r',B:'w',Y:'f'}});
  const int=(v,lo,hi,d)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:d;
  function normalize(record){
    const d=defaults();
    if(!record||typeof record!=='object'||record.version!==1)return d;
    const map=record.actionMap;
    if(map&&letters.every(l=>Object.hasOwn(actions,map[l]))&&new Set(letters.map(l=>map[l])).size===4)d.actionMap=Object.fromEntries(letters.map(l=>[l,map[l]]));
    d.layout=['joystick','dpad'].includes(record.layout)?record.layout:d.layout;
    for(const k of ['left','right','bottom'])d[k]=int(record[k],0,24,0);
    d.size=int(record.size,80,120,100);
    d.joystickOpacity=int(record.joystickOpacity,10,100,30);
    d.actionsOpacity=int(record.actionsOpacity,10,100,30);
    if(typeof record.boost==='boolean')d.boost=record.boost;
    return d;
  }
  function key(profile){return 'academy-touch-preferences-v1:'+profile}
  function load(storage,profile){try{return normalize(JSON.parse(storage.getItem(key(profile))))}catch{return defaults()}}
  function purge(storage,profile){try{storage.removeItem(key(profile))}catch{}}
  function apply(game,p){
    game.dataset.touchLayout=p.layout;
    game.dataset.touchBoost=p.boost?'on':'off';
    game.dataset.touchActionMap=JSON.stringify(p.actionMap);
    for(const [name,value] of Object.entries({'size':p.size/100,'left-offset':p.left+'px','right-offset':p.right+'px','bottom-offset':p.bottom+'px','joystick-opacity':p.joystickOpacity/100,'actions-opacity':p.actionsOpacity/100}))game.style.setProperty('--touch-'+name,String(value));
    game.dispatchEvent(new CustomEvent('academy-touch-preferences',{detail:normalize(p)}));
  }
  function mount(game,host,storage,profile){
    let p=load(storage,profile);
    const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
    const panel=el('fieldset');panel.id='touchPreferences';
    panel.style.cssText='min-width:0;margin:6px 0;padding:8px;display:grid;grid-template-columns:minmax(0,1fr);gap:8px';
    panel.append(el('legend','Commandes tactiles · personnalisation'));
    const note=el('small','Réglages propres à ce profil sur cet appareil. La transparence ne réduit pas les zones tactiles.');
    panel.append(note);
    const preview=el('div');preview.id='touchPreferencesPreview';preview.setAttribute('aria-hidden','true');
    preview.style.cssText='min-height:110px;position:relative;overflow:hidden;border:1px solid #8797aa;border-radius:8px;background:linear-gradient(160deg,#344d50,#1a2934 60%,#47513c 61%,#243e39);pointer-events:none';
    const stick=el('span'),pad=el('div');stick.style.cssText='position:absolute;width:60px;height:60px;border-radius:50%;border:2px solid #e8e0bb;background:#20384e;display:grid;place-items:center;transform-origin:bottom left;color:white;font-size:23px';
    pad.style.cssText='position:absolute;width:76px;height:76px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);transform-origin:bottom right';
    const tiles={};
    for(const [letter,area] of Object.entries({X:'1/2',Y:'2/1',A:'2/3',B:'3/2'})){const n=el('span',letter);n.style.cssText='grid-area:'+area+';border:1px solid #eee;border-radius:50%;display:grid;place-items:center;background:#28425a;color:white;font-weight:bold';tiles[letter]=n;pad.append(n)}
    preview.append(stick,pad);panel.append(preview);
    const presets=el('div');presets.style.cssText='display:flex;flex-wrap:wrap;gap:6px';panel.append(presets);
    const inputs={},outputs={},mapSelects={};
    function commit(){apply(game,p);refresh();try{storage.setItem(key(profile),JSON.stringify(p));status.textContent='Préférences mémorisées.'}catch{status.textContent='Stockage indisponible : réglages de cette séance seulement.'}}
    function row(name,id,control){const wrap=el('label',name);wrap.htmlFor=id;wrap.style.cssText='display:grid;gap:4px;min-width:0';control.id=id;control.style.cssText='min-width:0;max-width:100%;width:100%;min-height:44px;touch-action:pan-y';wrap.append(control);panel.append(wrap);return wrap}
    function select(name,id,options){const s=el('select');for(const [v,t] of options)s.add(new Option(t,v));row(name,id,s);return s}
    const layout=select('Direction','touchLayout',[['joystick','Joystick virtuel'],['dpad','Croix directionnelle']]);layout.onchange=()=>{p.layout=layout.value;commit()};
    function range(k,label,lo,hi,unit){const n=el('input');n.type='range';n.min=lo;n.max=hi;n.step=1;const output=el('output');output.htmlFor='touchPref-'+k;const wrap=row(label,'touchPref-'+k,n);wrap.append(output);inputs[k]=n;outputs[k]=output;output.dataset.unit=unit;n.oninput=()=>{p[k]=Number(n.value);commit()}}
    range('joystickOpacity','Opacité joystick / croix',10,100,'%');range('actionsOpacity','Opacité boutons d’action',10,100,'%');
    range('size','Taille des commandes',80,120,'%');range('left','Décalage gauche vers l’intérieur',0,24,' px');range('right','Décalage droit vers l’intérieur',0,24,' px');range('bottom','Décalage depuis le bas',0,24,' px');
    const boost=select('Visibilité accrue lors de l’utilisation','touchBoost',[['on','Activée'],['off','Désactivée']]);boost.onchange=()=>{p.boost=boost.value==='on';commit()};
    panel.append(el('small','Assigne chaque action à un bouton. Deux actions sont échangées si le bouton est déjà occupé.'));
    for(const l of letters){const s=select('Bouton '+l,'touchAction-'+l,Object.entries(actions));mapSelects[l]=s;s.onchange=()=>{const prior=p.actionMap[l],other=letters.find(k=>p.actionMap[k]===s.value);if(other){p.actionMap[other]=prior;p.actionMap[l]=s.value;commit()}}}
    const status=el('small');status.id='touchPreferencesStatus';status.setAttribute('role','status');
    function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b}
    for(const [label,value] of [['Immersif',30],['Équilibré',55],['Très visible',90]])presets.append(button(label,()=>{p.joystickOpacity=p.actionsOpacity=value;commit()}));
    const reset=button('Rétablir les réglages tactiles par défaut',()=>{p=defaults();commit()});reset.id='touchPreferencesReset';panel.append(reset,status);host.append(panel);
    function refresh(){
      layout.value=p.layout;boost.value=p.boost?'on':'off';
      for(const k of Object.keys(inputs)){inputs[k].value=p[k];outputs[k].textContent=p[k]+outputs[k].dataset.unit}
      for(const l of letters){mapSelects[l].value=p.actionMap[l]}
      stick.textContent=p.layout==='dpad'?'✚':'●';stick.style.borderRadius=p.layout==='dpad'?'20%':'50%';
      stick.style.opacity=p.joystickOpacity/100;pad.style.opacity=p.actionsOpacity/100;
      stick.style.left=(8+p.left)+'px';pad.style.right=(8+p.right)+'px';
      stick.style.bottom=pad.style.bottom=(8+p.bottom)+'px';stick.style.transform=pad.style.transform='scale('+p.size/100+')';
    }
    apply(game,p);refresh();
    return {get value(){return normalize(p)}};
  }
  root.AcademyTouchPreferences=Object.freeze({defaults,normalize,key,load,purge,apply,mount});
})(window);
