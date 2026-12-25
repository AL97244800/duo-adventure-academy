(function(){'use strict';
const types={spider:[4,'#a96a85',1.8],turtle:[8,'#6b9b68',.65],electric:[4,'#8feaff',1.7],plant:[4,'#8ac65a',0],dragon:[6,'#ef7850',1.5],mage:[5,'#b17ae0',.7],slime:[1,'#7fda79',1.2],hopper:[2,'#edba66',1.4],knight:[3,'#7f9fbd',.8],archer:[2,'#dd8761',.7],ghost:[2,'#a79ce9',1.7],bat:[2,'#c391e9',1.5],wasp:[2,'#eac34c',2],scorpion:[2,'#dcb067',1.7],golem:[5,'#91d5ec',.6],chameleon:[2,'#70bc76',1.1],magma:[3,'#ff7548',1.1],harpy:[3,'#e3c9f5',2],sentinel:[3,'#8655b4',.8]};
const pools={forest:['slime','hopper','archer','spider','turtle'],desert:['scorpion','knight','archer','turtle'],ice:['golem','hopper','knight','electric'],jungle:['chameleon','wasp','spider','plant'],lava:['magma','knight','dragon'],cloud:['harpy','bat','electric'],dark:['ghost','sentinel','mage']};

// Gardien de fin de forêt : onde au sol, puis alternance avec des ronces
// hautes à mi-vie. Même télégraphie et fenêtre sûre, aucune hausse de PV.
const forestGuardian=Object.freeze({
 x:4970,y:374,range:145,cycle:156,warning:54,impact:14,
 max:scale=>Math.max(3,Math.round(6*scale)),
 phase:clock=>clock%156<54?'warning':clock%156<68?'impact':'recovery',
 period:(hp,max)=>hp<=max/2?312:156,
 pattern:(clock,hp,max)=>hp<=max/2&&clock>=156?'canopy':'ground',
 hitsGround:p=>Math.abs(p.x+13-4970)<145+13&&p.y+32>380,
 hitsCanopy:p=>Math.abs(p.x+13-4970)<145+13&&p.y<348&&p.y+32>240
});
window.AcademyEnemies={types,pools,forestGuardian};
})();
