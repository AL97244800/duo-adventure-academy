/* One source of control labels. The standard Gamepad API defines button positions,
 * not the printed letters on a Nintendo controller. Unsupported mappings never get
 * guessed labels. This service is session-only and writes no save or storage. */
(function(window){
 'use strict';
 const keyboard={move:'← / → ou Q / D (A / D)',jump:'↑ ou Z (W)',attack:'F',interact:'R',dash:'G',doubleJump:'↑ ou Z (W), puis à nouveau en vol'};
 const touch={move:'◀ / ▶',jump:'↑ Saut',attack:'⚔ Attaque',interact:'Examiner à l’écran',dash:'⚡ Ruée',doubleJump:'↑ Saut, puis à nouveau en vol'};
 const standard={'move':'Stick gauche / croix',jump:'Bouton du bas',attack:'Bouton de gauche',interact:'Bouton de droite',dash:'Bouton du haut / épaule droite',doubleJump:'Bouton du bas, puis à nouveau en vol'};
 Object.assign(keyboard,{down:'↓ ou S',school:'E',inventory:'I',journal:'J',map:'M',menu:'Tab jusqu’au bouton Menu, puis Entrée',shop:'B'});
 Object.assign(touch,{down:'↓ Bas',school:'Noki à l’écran',inventory:'Grimoire → Inventaire',journal:'Grimoire → Journal',map:'Grimoire → Carte',menu:'Menu à l’écran',shop:'Menu → Boutique'});
 Object.assign(standard,{down:'Stick / croix vers le bas',school:'Clic du stick gauche',inventory:'Épaule gauche',journal:'Gâchette gauche',map:'Menu → Carte',menu:'Bouton de menu (Start)',shop:'Menu → Boutique'});
 const compact={
   keyboard:{down:'Bas',jump:'↑ / Z',attack:'F',interact:'R',dash:'G',doubleJump:'↑ / Z ×2'},
   touch:{down:'↓',jump:'↑',attack:'⚔',interact:'Examiner',dash:'⚡',doubleJump:'↑ ×2'},
   'standard-gamepad':{down:'Croix ↓ / stick ↓',jump:'Bouton du bas',attack:'Bouton gauche',interact:'Bouton droit',dash:'Bouton du haut / épaule droite',doubleJump:'Bouton du bas ×2'}
 };
 const subscriptions=new Set();
 let current=window.matchMedia?.('(pointer:coarse)').matches?'touch':'keyboard',fallback=current;
 function note(kind){
   if(!['keyboard','touch','standard-gamepad','unknown-gamepad'].includes(kind))return;
   if(kind==='keyboard'||kind==='touch')fallback=kind;
   if(kind===current)return;
   current=kind;for(const listener of subscriptions)listener(current);
 }
 function label(action,quiet=false){
   if(current==='unknown-gamepad')return (quiet?'':'Manette non reconnue · ')+((fallback==='touch'?touch:keyboard)[action]||'');
   return ({keyboard,touch,'standard-gamepad':standard}[current])[action]||'';
 }
 function shortLabel(action){return compact[current==='unknown-gamepad'?fallback:current]?.[action]||''}
 function setTouchLayout(layout,map){const key=k=>Object.keys(map).find(a=>map[a]===k);const dpad=layout==='dpad';Object.assign(touch,{move:dpad?'◀ / ▶':'Joystick gauche / droite',down:dpad?'↓ Bas':'Joystick vers le bas',jump:key('w')+' · Saut',attack:key('f')+' · Attaque',interact:key('r')+' · Interagir / Examiner',dash:key('g')+' · Ruée',doubleJump:key('w')+' · Saut, puis à nouveau en vol'});Object.assign(compact.touch,{down:dpad?'↓':'Joystick ↓',jump:key('w'),attack:key('f'),interact:key('r'),dash:key('g'),doubleJump:key('w')+' ×2'});for(const listener of subscriptions)listener(current)}
 function subscribe(listener){subscriptions.add(listener);return()=>subscriptions.delete(listener);}
 window.AcademyControlHints=Object.freeze({label,shortLabel,setTouchLayout,device:()=>current,subscribe,note,disconnect:()=>{if(current.endsWith('gamepad'))note(fallback)}});
})(window);
