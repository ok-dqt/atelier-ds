'use strict';
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.hasAttribute('data-print')) window.print();
 if(button.dataset.dialog){
  const d=document.getElementById(button.dataset.dialog);
  if(d&&typeof d.showModal==='function')d.showModal();
 }
});
