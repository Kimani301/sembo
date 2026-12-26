
(function(){
const bal=s=>Math.max(0,TF-fPaid(s,S.fy,S.ft)), rem=s=>Math.max(0,arrears(s));
const feeText=s=>'School fees balance, Term '+S.ft+' '+S.fy+': '+fmt(bal(s))+(rem(s)?'. Remedial balance: '+fmt(rem(s)):'');
const DEF='Dear parent of {name} (Adm. {adm}, {class}), the school fees balance for Term {term} {year} is {balance}. Remedial balance: {remedial}.';
const scope=()=>adm()||isSec()?'school':me().cls;
const staff=()=>!!me()&&!isVw()&&(adm()||isSec()||!!me().cls);
const myKids=()=>live().filter(s=>adm()||isSec()||s.cls===me().cls);
const tpl=()=>(S.feeTpl||{})[scope()]||(S.feeTpl||{}).school||DEF;
const fill=(t,s)=>{const v={name:s.name,adm:s.adm,class:s.cls,term:S.ft,year:S.fy,balance:fmt(bal(s)),remedial:fmt(rem(s))};return t.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m)};
const nid=a=>String(a.at||(a.date+'|'+a.text)),who=()=>ui.par?'p'+ui.par:ui.sess;
const readOf=(a,k)=>(S.reads||{})[nid(a)+'~'+k];
const markRead=list=>{const k=who(),p=ui.par&&S.st.find(x=>x.id===ui.par),u=!p&&me();S.reads=S.reads||{};list.forEach(a=>{S.reads[nid(a)+'~'+k]={n:p?'Parent of '+p.name:u.name,at:Date.now()}});save()};
const when=t=>new Date(t).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const receipts=a=>{const R=Object.entries(S.reads||{}).filter(([k])=>k.startsWith(nid(a)+'~')).map(x=>x[1]);
  const no=!annStf(a)?[]:(S.users||[]).filter(u=>!u.suspended&&u.name!==a.by&&(!a.cls||u.cls===a.cls)&&!readOf(a,u.id));
  return `<details style="margin-top:6px"><summary class="m">Read by ${R.length}${annStf(a)?'. Staff not read: '+no.length:''}</summary>${R.map(r=>`<div class="m">✓ ${esc(r.n)}, ${when(r.at)}</div>`).join('')}${no.map(u=>`<div class="m">✗ ${esc(u.name)}</div>`).join('')}</details>`};
window.editAnn=i=>{const a=S.announcements[i],u=me();if(!a||isVw()||!(adm(u)||a.by===u.name))return;
  M(`<div class="ov"><div class="sheet"><h3>Edit announcement</h3><textarea id="edT" rows="7">${esc(a.text)}</textarea>${annSel('edTo',a.to)}<button class="btn" onclick="saveAnn(${i})">Save and notify again</button><button class="btn s" onclick="cm()">Cancel</button></div></div>`)};
window.saveAnn=i=>{const t=$('#edT').value.trim();if(!t)return T('Type the announcement');const a=S.announcements[i];a.text=t;a.to=$('#edTo').value;a.at=Date.now();LOG('Edited announcement');save();cm();R()};
const annFor=cls=>(S.announcements||[]).filter(a=>annPar(a)&&(!a.cls||a.cls===cls));
const mine=s=>(S.pnotes||[]).filter(n=>n.sid===s.id).sort((a,b)=>b.at-a.at);
const byAdmin=()=>!!me()&&(adm()||isSec());
const card=(t,m)=>`<div class="card"><div style="white-space:pre-wrap">${esc(t)}</div><div class="m" style="margin-top:6px">${esc(m)}</div></div>`;

/* stamp new announcements so they can pop up */
const post0=window.postAnn;
window.postAnn=function(){const n=(S.announcements||[]).length;post0();const L=S.announcements||[];if(L.length>n){L[L.length-1].at=Date.now();save()}};

/* parent / student portal tabs */
const par0=window.vParent;
window.vParent=function(){const s=S.st.find(x=>x.id===ui.par&&!x.left);if(!s)return par0();
  const tab=ui.ptab||'child',b=(k,l)=>`<button class="chip ${tab===k?'on':''}" onclick="ui.ptab='${k}';R()">${l}</button>`;
  const d=document.createElement('div');d.innerHTML=par0();const w=d.querySelector('.wrap');
  const chips=`<div class="chips" style="margin-bottom:12px">${b('child','My child')}${b('ann','📢 Announcements')}</div>`;
  if(tab==='ann'){const A=annFor(s.cls).slice().reverse(),N=mine(s);
    w.innerHTML=chips+`<h2 class="sec">For ${esc(s.name)}</h2>`+card(feeText(s),'Updates automatically when a payment is recorded')+N.map(n=>card(n.text,n.date+' · '+n.by)).join('')+
      `<h2 class="sec">Announcements to parents</h2>`+(A.length?A.map(a=>card(a.text,(a.date||'')+' · '+(a.cls||'Whole school'))).join(''):'<div class="card m">No announcements yet.</div>')}
  else w.insertAdjacentHTML('afterbegin',chips);
  return d.innerHTML};

/* staff side: read receipts, fee messages, student notices */
const ann0=window.vAnn;
window.vAnn=function(){const d=document.createElement('div');d.innerHTML=ann0();const u=me();if(!u)return d.innerHTML;
  d.querySelectorAll('a[onclick^="shareAnn"]').forEach(l=>{const i=+l.getAttribute('onclick').match(/\d+/)[0],a=S.announcements[i];
    if(adm()||isSec()||a.by===u.name){const c=l.closest('.card');if(a.by===u.name||adm())c.insertAdjacentHTML('beforeend',`<div><a href="#" onclick="editAnn(${i});return false">Edit</a></div>`);c.insertAdjacentHTML('beforeend',receipts(a))}});
  if(!staff())return d.innerHTML;
  const ids=new Set(myKids().map(s=>s.id)),N=(S.pnotes||[]).filter(n=>ids.has(n.sid)).sort((a,b)=>b.at-a.at).slice(0,60),owing=myKids().filter(s=>bal(s)>0).length;
  return d.innerHTML+`<h2 class="sec">Fee balance message to parents</h2><div class="card"><label>Edit the details to include</label><textarea id="pnTpl" rows="6">${esc(tpl())}</textarea>
  <p class="m">These fill in for each student: {name} {adm} {class} {term} {year} {balance} {remedial}. Add your own details such as deadline or payment account.</p>
  <button class="btn" onclick="pnFees()">Send to ${owing} parents with a balance</button>
  <label style="margin-top:14px">Message one student</label><input id="pnAdm" placeholder="Admission number"><textarea id="pnText" rows="3" placeholder="Message for this parent only"></textarea>
  <button class="btn" style="margin-top:8px" onclick="pnSend()">Send to this parent</button>
  <button class="btn s" style="margin-top:8px" onclick="pnView()">See what this parent sees</button></div>`+
  N.map(n=>{const s=S.st.find(x=>x.id===n.sid),r=readOf(n,'p'+n.sid);return s?`<div class="card"><b>${esc(s.name)}</b> <span class="m">Adm. ${esc(s.adm)}</span><div style="white-space:pre-wrap">${esc(n.text)}</div><div class="m">${esc(n.date)}, ${esc(n.by)}. ${r?'✓ Read '+when(r.at):'Not read yet'}. <a href="#" onclick="pnDel('${n.id}');return false" style="color:var(--no)">Delete</a></div></div>`:''}).join('')};
const note=(s,text,type)=>{S.pnotes=S.pnotes||[];if(type==='fee')S.pnotes=S.pnotes.filter(n=>!(n.sid===s.id&&n.type==='fee'));
  S.pnotes.push({id:'p'+Date.now()+Math.random().toString(36).slice(2,7),sid:s.id,type,text,date:today(),by:me().name,at:Date.now()})};
const find=()=>{const s=parentStudent($('#pnAdm').value.trim());if(!s||!myKids().some(x=>x.id===s.id)){T('No student in your list with that admission number');return null}return s};
window.pnSend=function(){if(!staff())return;const s=find();if(!s)return;const t=$('#pnText').value.trim();if(!t)return T('Type a message first');note(s,t,'msg');LOG('Sent portal notice to '+s.name);save();R();T('Sent to '+s.name)};
window.pnFees=function(){if(!staff())return;const t=$('#pnTpl').value.trim();if(!t)return T('Type the message first');const L=myKids().filter(s=>bal(s)>0);if(!L.length)return T('No fee balances');if(!confirm('Send this fee message to '+L.length+' parents?'))return;
  S.feeTpl=Object.assign({},S.feeTpl,{[scope()]:t});L.forEach(s=>note(s,fill(t,s),'fee'));LOG('Sent fee alerts to '+L.length+' parents');save();R();T('Alerts sent')};
window.pnDel=function(id){if(!staff())return;S.pnotes=(S.pnotes||[]).filter(n=>n.id!==id);save();R()};
window.pnView=function(){if(!staff())return;const s=find();if(!s)return;
  M(`<div class="ov" onclick="if(event.target===this)cm()"><div class="sheet" style="max-height:90vh;overflow:auto"><h3>${esc(s.name)}'s portal</h3>${card(feeText(s),'Live balance')}${mine(s).map(n=>card(n.text,n.date+' · '+n.by)).join('')}${annFor(s.cls).slice().reverse().map(a=>card(a.text,a.date||'')).join('')}<button class="btn s" onclick="cm()">Close</button></div></div>`)};

/* permission gate, phone notification and on-screen pop-up (last 7 days) */
const box=(id,h)=>{const o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';o.innerHTML=`<div class="card" style="max-width:420px;width:100%;max-height:80vh;overflow:auto">${h}</div>`;document.body.appendChild(o);return o};
let skip=0;
function gate(){const ok='Notification' in window&&'serviceWorker' in navigator,p=ok?Notification.permission:'none',g=document.getElementById('ntcgate');
  if(p==='granted'||(!ok&&skip)){g&&g.remove();return true}
  if(g&&g.dataset.p===p)return false;g&&g.remove();
  const o=box('ntcgate',`<h3>🔔 Turn on notifications</h3><p>${!ok?'This browser cannot show notifications. On iPhone, use Share, then Add to Home Screen, and open Edupulse from that icon.':p==='denied'?'Notifications are blocked. Open your phone settings for this app or browser, allow Notifications, then reopen Edupulse.':'School announcements and fee messages are sent as notifications. Allow them to continue.'}</p><button class="btn">${!ok?'Continue':p==='denied'?'Check again':'Allow notifications'}</button>`);
  o.dataset.p=p;o.querySelector('button').onclick=()=>{if(!ok){skip=1;o.remove()}else if(p==='denied')location.reload();else Notification.requestPermission().then(check)};return false}
async function push(a,key,title){try{const r=await navigator.serviceWorker.ready;await r.showNotification(title,{body:a.text,tag:key,icon:'icons/icon-192.png',badge:'icons/favicon-32.png',vibrate:[300,100,300],requireInteraction:true})}catch(e){}}
function check(){try{if(!S)return;
  const par=ui.par&&S.st.find(x=>x.id===ui.par),u=!par&&ui.sess&&!ui.kmOwner&&me();if(!par&&!u){document.getElementById('ntcgate')?.remove();return}
  const allowed=gate();if(!allowed&&!document.hidden)return;
  const since=Date.now()-7*864e5,k=who();
  const items=(par?annFor(par.cls).concat(mine(par)):(S.announcements||[]).filter(a=>annStf(a)&&(seeAll()||!a.cls||a.cls===u.cls)&&a.by!==u.name))
    .filter(a=>a.at>since&&!readOf(a,k)).sort((a,b)=>b.at-a.at);
  if(!items.length)return;
  const nk='os_ntf_'+k,sent=JSON.parse(localStorage.getItem(nk)||'[]');
  if(window.Notification&&Notification.permission==='granted'){const fresh=items.filter(a=>!sent.includes(nid(a)));
    if(fresh.length){localStorage.setItem(nk,JSON.stringify(sent.concat(fresh.map(nid)).slice(-300)));fresh.slice(0,5).forEach(a=>push(a,nid(a),par?'👪 Edupulse: message to parents':'🧑‍🏫 Edupulse: staff notice'))}}
  if(document.hidden||document.getElementById('ntcpop'))return;
  const o=box('ntcpop',`<h3>${par?'👪 Message from school to parents':'🧑‍🏫 New staff notice'}</h3>${items.map(a=>`<div style="padding:8px 0;border-bottom:1px solid var(--line);white-space:pre-wrap">${esc(a.text)}</div>`).join('')}<button class="btn" style="margin-top:12px">I have read this</button>`);
  o.querySelector('button').onclick=()=>{markRead(items);o.remove();R()};
  if(navigator.vibrate)navigator.vibrate([300,100,300])}catch(e){}}
setInterval(check,3000);
setInterval(()=>{if(document.hidden&&window.Notification&&Notification.permission==='granted')syncNow({}).then(check)},30000);
})();
