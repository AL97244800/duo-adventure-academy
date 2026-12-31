(function(){'use strict';
 const $=id=>document.getElementById(id),input=$('mission-input'),status=$('mission-status');
 $('accept').addEventListener('click',()=>{
  const result=NokiOriginDescriptor.parse(input.value);input.value='';
  status.textContent=result.ok?'Activité fictive proposée : '+result.label:'Code non reconnu. Aucune activité proposée.';
 });
 $('clear').addEventListener('click',()=>{input.value='';status.textContent='Aucune activité proposée.'});
})( );
