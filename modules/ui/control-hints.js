/* One source of control labels. The standard Gamepad API defines button positions,
 * not the printed letters on a Nintendo controller. Unsupported mappings never get
 * guessed labels. This service is session-only and writes no save or storage. */
(function(window){
 'use strict';
 const keyboard={move:'← / → ou Q / D',jump:'↑ ou Z',attack:'F',interact:'R',dash:'G',doubleJump:'↑ ou Z, puis à nouveau en vol'};
 const touch={move:'◀ / ▶',jump:'↑ Saut',attack:'⚔ Attaque',interact:'Examiner à l’écran',dash:'⚡ Ruée',doubleJump:'↑ Saut, puis à nouveau en vol'};
 const standard={'move':'Stick gauche / croix',jump:'Bouton du bas',attack:'Bouton de gauche',interact:'Bouton de droite',dash:'Gâchette / épaule droite',doubleJump:'Bouton du bas, puis à nouveau en vol'};
 const subscriptions=new Set();
 let current=window.matchMedia?.('(pointer:coarse)').matches?'touch':'keyboard',fallback=current;
 function note(kind){
   if(!['keyboard','touch','standard-gamepad','unknown-gamepad'].includes(kind))return;
   if(kind==='keyboard'||kind==='touch')fallback=kind;
   if(kind===current)return;
   current=kind;for(const listener of subscriptions)listener(current);
 }
 function label(action){
   if(current==='unknown-gamepad')return 'Manette non reconnue · '+(fallback==='touch'?touch:keyboard)[action];
   return ({keyboard,touch,'standard-gamepad':standard}[current])[action]||'';
 }
 function subscribe(listener){subscriptions.add(listener);return()=>subscriptions.delete(listener);}
 window.AcademyControlHints=Object.freeze({label,device:()=>current,subscribe,note,disconnect:()=>{if(current.endsWith('gamepad'))note(fallback)}});
})(window);
