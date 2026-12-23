(() => {
 const key='cajamarca-cookie-preferences',id='G-HXM22WWPKP';let loaded=false;
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
 function stop(){window['ga-disable-'+id]=true;document.cookie.split(';').forEach(cookie=>{const name=cookie.split('=')[0].trim();if(/^_ga(?:_|$)/.test(name))for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');});}
 function start(){window['ga-disable-'+id]=false;if(loaded)return;loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config',id,{anonymize_ip:true});const tag=document.createElement('script');tag.async=true;tag.dataset.ga4='true';tag.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(tag);}
 window.setCajamarcaAnalytics=allow=>{stop();const value=JSON.stringify({necessary:true,analytics:allow,preferences:allow,marketing:false});let saved=false;try{localStorage.setItem(key,value);saved=localStorage.getItem(key)===value;}catch{}if(saved&&allow)start();return saved;};
 window['ga-disable-'+id]=true;const previous=read();if(previous?.analytics===true)start();
 window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
  if (read()?.analytics === true) start();
  else stop();
 });
 const banner=document.querySelector('[data-cookie-banner]');if(banner&&previous&&typeof previous.analytics==='boolean')banner.hidden=true;
 document.querySelectorAll('[data-cookie-action]').forEach(button=>button.addEventListener('click',()=>{const saved=window.setCajamarcaAnalytics(button.dataset.cookieAction==='accept');const english=document.documentElement.lang==='en';document.querySelectorAll('[data-cookie-status]').forEach(status=>{status.textContent=saved?(english?'Choice saved. Previously sent data cannot be recalled.':'Elección guardada. No se pueden retirar datos ya enviados.'):(english?'Analytics is off on this page, but the choice could not be saved. A later page or reload may use an older stored choice; use browser storage controls to remove it.':'Analytics está desactivado en esta página, pero no se pudo guardar la elección. Otra página o una recarga puede usar una elección anterior; eliminá ese dato desde los controles de almacenamiento del navegador.');});if(banner)banner.hidden=saved;}));
})();
