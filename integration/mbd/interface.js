/* Meteo Beira Douro 3.4.0 · melhorias que não bloqueiam as leituras */
(()=>{
 'use strict';
 function apply(){
   const shell=document.querySelector('[data-mbd]');
   if(!shell)return;
   function size(){
     const offset=Math.ceil(shell.getBoundingClientRect().height);
     if(offset)document.documentElement.style.setProperty('--mbd-topo',offset+'px');
   }
   size();
   if('ResizeObserver' in window)new ResizeObserver(size).observe(shell);
   const launcher=()=>{
     const host=document.getElementById('meteo-ranhados-assistant-host');
     const root=host?.shadowRoot;
     if(!root||root.querySelector('[data-mbd-style]'))return;
     const css=document.createElement('style');css.setAttribute('data-mbd-style','');
     css.textContent='.launcher,.head,.top{background:#033F56!important;color:#fff!important;font-family:"DM Sans",sans-serif!important}.spark{background:#DCE8AE!important}.launcher{border:1px solid #fff!important;border-radius:12px!important}.title{font-family:"DM Sans",sans-serif!important}.title b{font-size:14px!important}@media(max-width:950px){.panel{max-height:calc(100dvh - 177px)!important}.launcher{font-size:12px!important;padding:9px 13px!important}}';
     root.append(css);
     const title=root.querySelector('.title b');
     if(title)title.textContent=title.textContent.replace('Meteo Ranhados','Meteo Beira Douro');
     for(const el of root.querySelectorAll('[title],[aria-label]')){
       for(const key of ['title','aria-label']){
         const value=el.getAttribute(key);
         if(value?.includes('Meteo Ranhados'))el.setAttribute(key,value.replace('Meteo Ranhados','Meteo Beira Douro'));
       }
     }
   };
   launcher();
   window.addEventListener('load',launcher,{once:true});
   const img=document.getElementById('camera-img');
   if(img){
     img.addEventListener('error',()=>{img.hidden=true});
     img.addEventListener('load',()=>{img.hidden=false});
     if(img.complete&&!img.naturalWidth)img.hidden=true;
   }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
