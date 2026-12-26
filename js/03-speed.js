
(function(){
/* 1. Search boxes: wait for a short pause in typing instead of re-drawing the list on every key */
document.addEventListener("input",function(e){var el=e.target;if(!el||el.type!=="search"||typeof el.oninput!=="function"||e._d)return;
 e.stopImmediatePropagation();clearTimeout(el._dt);el._dt=setTimeout(function(){el._dt=0;try{el.oninput.call(el,{target:el,currentTarget:el,_d:1})}catch(x){}},130)},true);
document.addEventListener("keydown",function(e){var el=e.target;if(e.key==="Enter"&&el&&el._dt){clearTimeout(el._dt);el._dt=0;try{el.oninput.call(el,{target:el,currentTarget:el,_d:1})}catch(x){}}},true);
/* 2. Remember scroll position of each screen so Back returns you exactly where you were */
var SC={};
addEventListener("scroll",function(){try{SC[nSig()]=window.scrollY}catch(e){}},{passive:true});
addEventListener("popstate",function(){requestAnimationFrame(function(){try{var y=SC[nSig()];if(y)window.scrollTo(0,y)}catch(e){}})});
})();
