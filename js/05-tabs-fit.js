
(function(){
  var raf=0,lastSL=0,lastOn="";
  function edges(t){var max=t.scrollWidth-t.clientWidth;t.dataset.l=max>2&&t.scrollLeft>2?"1":"0";t.dataset.r=max>2&&t.scrollLeft<max-2?"1":"0"}
  function fit(){raf=0;
    var hd=document.querySelector("#app .hd");
    if(hd){var h=hd.getBoundingClientRect().height;if(h>20)document.documentElement.style.setProperty("--hdh",(Math.floor(h*10)/10)+"px")}
    var t=document.querySelector("#app .tabs");if(!t)return;
    if(!t._fit){t._fit=1;t.addEventListener("scroll",function(){lastSL=t.scrollLeft;edges(t)},{passive:true})}
    var on=t.querySelector("button.on"),name=on?on.textContent:"";
    if(t.scrollWidth>t.clientWidth+2){
      if(on&&name!==lastOn)t.scrollLeft=Math.max(0,on.offsetLeft-(t.clientWidth-on.offsetWidth)/2);
      else t.scrollLeft=lastSL}
    lastOn=name;edges(t);
    var g=document.querySelector("#app .seg"),o=g&&g.querySelector("button.on");if(o&&g.scrollWidth>g.clientWidth)g.scrollLeft=o.offsetLeft-g.offsetLeft-(g.clientWidth-o.offsetWidth)/2}
  function sched(){if(!raf)raf=requestAnimationFrame(fit)}
  var app=document.getElementById("app");
  if(app&&window.MutationObserver)new MutationObserver(sched).observe(app,{childList:true});
  addEventListener("resize",sched);addEventListener("orientationchange",sched);
  if(window.ResizeObserver&&app)new ResizeObserver(sched).observe(app);
  sched();
})();
