
/* phone: fold the Year / Term / Class filters into one bar */
(()=>{const open={};
function fold(){document.querySelectorAll('#app .wrap .card').forEach(c=>{
  if(c.dataset.f||c.querySelector('button,input,table'))return;
  const l=[...c.querySelectorAll('label')].map(x=>x.textContent.trim());
  if(!l.includes('Year')||!l.includes('Term'))return;
  c.dataset.f=1;const k=ui.tab,b=document.createElement('button');b.type='button';b.className='fsum noprt';
  const draw=()=>{c.classList.toggle('shut',!open[k]);b.setAttribute('aria-expanded',!!open[k]);
    b.textContent=[...c.querySelectorAll('select')].map(x=>x.options[x.selectedIndex]?.text).join(' · ')+(open[k]?'  ▴':'  ▾')};
  b.onclick=()=>{open[k]=!open[k];draw()};c.before(b);draw()})}
new MutationObserver(fold).observe(document.body,{childList:true,subtree:true});fold()})();
