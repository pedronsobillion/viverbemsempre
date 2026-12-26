/* Live Well Always (US) — funil separado, Abacus, sem identificar pessoas.
   Chaves prefixo us- no mesmo namespace do painel. Testes: ?naocontar=1 */
(function(){"use strict";var NS="viverbemsempre-132efe7758";var API="https://abacus.jasoncameron.dev/hit/"+NS+"/";
try{var p=new URLSearchParams(location.search);if(p.get("naocontar")==="1")localStorage.setItem("vbs-naocontar","1");if(p.get("contar")==="1")localStorage.removeItem("vbs-naocontar");if(localStorage.getItem("vbs-naocontar")==="1")return;}catch(e){}
if(!/(^|\.)viverbemsempre\.online$/.test(location.hostname))return;
function dia(){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Fortaleza",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
function hit(k){try{fetch(API+k,{mode:"cors",cache:"no-store",keepalive:true}).catch(function(){});}catch(e){}}
function umaVez(k){try{if(sessionStorage.getItem(k))return false;sessionStorage.setItem(k,"1");return true;}catch(e){return true;}}
var d=dia(),ref=document.referrer||"",qs=location.search||"";
var canal=/fbclid=|utm_medium=(cpc|ppc|paid|paidsocial)/i.test(qs)?"anuncio":/instagram\./i.test(ref)?"instagram":/facebook\.|fb\.com/i.test(ref)?"facebook":ref?"outro":"direto";
if(umaVez("us-visita-"+d)){hit("us-visitas-"+d);hit("us-canal-"+canal+"-"+d);hit("us-dispositivo-"+(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent||"")?"celular":"computador")+"-"+d);}
function rolou(){var t=Math.max(document.documentElement.scrollHeight-window.innerHeight,1);if(window.scrollY/t>=0.5&&umaVez("us-rolou-"+d)){hit("us-funil-rolou-metade-"+dia());window.removeEventListener("scroll",rolou);}}
window.addEventListener("scroll",rolou,{passive:true});
try{var oferta=document.querySelector(".offer");if(oferta&&"IntersectionObserver"in window){var obs=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&umaVez("us-viu-oferta-"+d)){hit("us-funil-viu-oferta-"+dia());obs.disconnect();}});},{threshold:0.25});obs.observe(oferta);}}catch(e){}
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest('a[href*="checkout-ds24.com/product/801450"]'):null;if(!a)return;var hoje=dia();hit("us-checkout-live-well-"+hoje);hit("us-posicao-"+(a.closest(".bar")?"barra-fixa":a.closest(".offer")?"oferta":"topo")+"-"+hoje);if(umaVez("us-checkout-unico-"+hoje))hit("us-checkout-unico-"+hoje);},true);
})();