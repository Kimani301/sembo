
/* Auto-update: look for a new version often and offer a one-tap refresh */
(function(){if(!("serviceWorker" in navigator)||location.protocol==="file:")return;
function showUpd(){window.__updReady=1;document.querySelectorAll("[data-upd]").forEach(function(b){b.classList.add("upd")});if(document.getElementById("osupd"))return;var d=document.createElement("div");d.id="osupd";d.setAttribute("role","status");
d.style.cssText="position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:100;background:#7E0F22;color:#fff;border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)";
d.innerHTML='<span>A new version of Edupulse is ready.</span><button style="border:0;border-radius:8px;padding:8px 14px;background:#D7B477;color:#7E0F22;font:700 14px system-ui,sans-serif;cursor:pointer">Update now</button>';
d.querySelector("button").onclick=function(){try{flush(1)}catch(e){}location.reload()};document.body.appendChild(d)}
addEventListener("load",function(){
 var had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener("controllerchange",function(){if(!had){had=true;return}showUpd()});
 navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(reg){
  var chk=function(){try{reg.update()}catch(e){}};chk();
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")chk()});
  setInterval(chk,20*60*1000)}).catch(function(){});
 /* also notice a newly uploaded page while the app is left open */
 var sig0=null,sig=function(){return fetch(location.pathname,{method:"HEAD",cache:"no-store"}).then(function(r){return(r.headers.get("etag")||"")+"|"+(r.headers.get("last-modified")||"")+"|"+(r.headers.get("content-length")||"")}).catch(function(){return null})};
 sig().then(function(x){sig0=x});
 var look=function(){sig().then(function(x){if(x&&sig0&&x!==sig0)showUpd()})};
 document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")look()});setInterval(look,20*60*1000);window.__osLook=look;
});
})();
