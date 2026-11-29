(() => {
 'use strict';
 const key='atelier-appearance', root=document.documentElement;
 const supported=mode=>mode==='light'||mode==='dark';
 let current=root.dataset.atMode;
 if(!supported(current)){
   try{current=localStorage.getItem(key)}catch{}
 }
 if(!supported(current))current='light';
 const apply=mode=>{
   current=mode;
   root.dataset.atMode=mode;
   for(const control of document.querySelectorAll('[data-at-set-mode]'))
      control.setAttribute('aria-pressed',String(control.dataset.atSetMode===mode));
 };
 root.dataset.atMode=current;
 document.addEventListener('DOMContentLoaded',()=>{
   apply(current);
   for(const control of document.querySelectorAll('[data-at-set-mode]')){
     control.addEventListener('click',()=>{
       const mode=control.dataset.atSetMode;
       if(!supported(mode))return;
       apply(mode);
       try{localStorage.setItem(key,mode)}catch{}
     });
   }
   window.addEventListener('storage',event=>{if(event.key===key&&supported(event.newValue))apply(event.newValue)});
 });
})();
