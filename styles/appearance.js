(() => {
 'use strict';
 const key='atelier-appearance';
 const modes=['light','dark'];
 const root=document.documentElement;
 function apply(mode){
  if(modes.includes(mode))root.dataset.atMode=mode;
  else delete root.dataset.atMode;
 }
 try{const saved=localStorage.getItem(key);if(modes.includes(saved)&&!root.hasAttribute('data-at-mode'))apply(saved)}catch{}
 document.addEventListener('DOMContentLoaded',()=>{
  const control=document.querySelector('[data-appearance]');
  if(!control)return;
  control.value=root.dataset.atMode||'auto';
  control.hidden=false;
  control.addEventListener('change',()=>{
   const mode=control.value;
   apply(mode);
   try{if(modes.includes(mode))localStorage.setItem(key,mode);else localStorage.removeItem(key)}catch{}
  });
 });
})();
