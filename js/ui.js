/* © La Bolita Jalisciense · Todos los derechos reservados. Código propietario: prohibida su copia, modificación o reutilización sin permiso escrito. */
(function(){
var d=document.documentElement;
if(!("IntersectionObserver" in window)||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))return;
var els=document.querySelectorAll("section,.hero-media,.hero-copy");
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.06});
d.classList.add("js");
els.forEach(function(el){el.classList.add("rv");io.observe(el)});
})();
(function(){
var btn=document.getElementById("btnInstall"),dlg=document.getElementById("instDlg"),pasos=document.getElementById("instPasos"),ok=document.getElementById("instOk"),ev=null;
if(!btn||!dlg)return;
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}
var standalone=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
if(standalone)return;
var ua=navigator.userAgent||"",ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),android=/android/i.test(ua);
btn.hidden=false;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e});
window.addEventListener("appinstalled",function(){btn.hidden=true;ev=null});
var S={ios:["Toca el botón <b>Compartir</b> (el cuadro con la flecha hacia arriba) de Safari.","Elige <b>Añadir a pantalla de inicio</b>.","Toca <b>Añadir</b>. Si usas otro navegador, ábrela en Safari."],
android:["Abre el menú del navegador (<b>⋮</b>).","Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.","Confirma con <b>Instalar</b>."],
pc:["Busca el icono de <b>instalar</b> en la barra de direcciones (Chrome o Edge) o abre el menú <b>⋮</b>.","Elige <b>Instalar La Bolita Jalisciense</b>.","Confirma con <b>Instalar</b>."]};
var last=null;
function abrir(){var l=ios?S.ios:android?S.android:S.pc;pasos.innerHTML=l.map(function(t){return "<li>"+t+"</li>"}).join("");last=document.activeElement;dlg.hidden=false;ok.focus()}
function cerrar(){dlg.hidden=true;if(last&&last.focus)last.focus()}
btn.addEventListener("click",function(){
if(ev){var p=ev;ev=null;p.prompt();p.userChoice.catch(function(){});return}
abrir();
});
ok.addEventListener("click",cerrar);
dlg.addEventListener("click",function(e){if(e.target===dlg)cerrar()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!dlg.hidden)cerrar()});
})();
(function(){
var btn=document.getElementById("btnMenu"),nav=document.getElementById("menuPrincipal");
if(btn&&nav){
function cerrar(){nav.classList.remove("abierto");btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-label","Abrir menú")}
btn.addEventListener("click",function(){
var abierto=nav.classList.toggle("abierto");
btn.setAttribute("aria-expanded",abierto?"true":"false");
btn.setAttribute("aria-label",abierto?"Cerrar menú":"Abrir menú");
});
nav.addEventListener("click",function(e){if(e.target.closest("a"))cerrar()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")cerrar()});
document.addEventListener("click",function(e){if(nav.classList.contains("abierto")&&!e.target.closest("header"))cerrar()});
}
var top=document.getElementById("btnTop");
if(top){window.addEventListener("scroll",function(){top.hidden=window.scrollY<600},{passive:true})}
var ruta=document.getElementById("rutaActual");
var nombres={inicio:"Inicio",rifasS:"Sorteos disponibles",como:"Cómo participar",beneficios:"Beneficios",transparencia:"Transparencia",historia:"Nuestra historia",preguntas:"Preguntas frecuentes",compra:"Comprar boletos",wa:"WhatsApp",responsable:"Juega con responsabilidad"};
if(ruta&&"IntersectionObserver" in window){
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&nombres[e.target.id])ruta.textContent=nombres[e.target.id]})},{rootMargin:"-40% 0px -55% 0px"});
Object.keys(nombres).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)});
}
})();

/* Botón de voz del anuncio (sin autoplay) */
(function(){
  var b=document.getElementById("btnVozAnuncio"),a=document.getElementById("audioAnuncio");
  if(b&&a){b.addEventListener("click",function(){a.currentTime=0;a.play();});}
})();
