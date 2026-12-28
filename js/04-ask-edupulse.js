
/* ===== Ask Edupulse: in-app guide + general assistant ===== */
(function(){
/* Set this to your Ask Edupulse proxy URL (see ask-osembo-worker.js). Empty = guide mode only (works offline). */
const EP=()=>{let v="";try{v=localStorage.getItem("os_ask_ep")||""}catch(e){}return v||window.ASK_OSEMBO_ENDPOINT||""};
const AKEY=()=>{try{return localStorage.getItem("os_ask_key")||""}catch(e){return""}};
const AMODEL=()=>{try{return localStorage.getItem("os_ask_model")||"openai"}catch(e){return"openai"}};
const GEN="https://gen.pollinations.ai/v1/chat/completions";
const FREE="https://text.pollinations.ai/openai";
try{const l=document.createElement("link");l.rel="preconnect";l.href="https://text.pollinations.ai";l.crossOrigin="";document.head.appendChild(l)}catch(e){}
const ACACHE=new Map();
const APPMAP=`APP MAP (this is exactly how the Edupulse app is laid out; use these exact labels):
LOGIN: tabs Admin, Secretary, Teacher (select your name from the list + password, optional "Keep me signed in"), Parent portal (first time: child's admission number such as OS178, then create a password; afterwards admission number + password; the admin resets it from the student's record > Parent portal login > Reset parent password). 5 wrong tries lock the account for 10 minutes; passwords cannot be recovered on the login page, the admin issues a new one.
TOP BAR: ‹ Back, ☰ Menu, school name, 🔍 Search (admission number, student name, parent name or phone number).\nMAIN MENU: Dashboard, Classes (My Class for a class teacher), Results, Fees, Timetable, Messages, Admin (admin). Sub-tabs: Classes has Class lists, Register, Leaders, Books. Fees has School fees, Remedial, Other money. Timetable has School timetable and Remedial timetable. Messages has Announcements and Broadcast SMS. Admin has Teachers, Settings, Place students, Activity log.\nHOME: greeting and summary cards (attendance marked today, remedial paid this week, results entered, fees collected) with shortcuts. Teachers also see Enter marks and Message parents.
CLASSES: tap a class to see its students (search by name or admission number, remedial status for the current week). Class teachers/admin can + Add student, Paste list, Upload list (Excel .xlsx or CSV with names, parent phone, marks; admission numbers OS... are created automatically), download an empty class list, Edit (✎) a student.
REMEDIAL (Fees > Remedial): weekly payments, default KSh 50 per week over 13 weeks. Use ‹ › to choose the week, tap a student to record a payment, or Mark all paid. Holiday weeks show No collection. Defaulters are listed by amount owed.
REGISTER (class register): week view; tap a day cell to cycle Present, Absent, Late; future days are locked; Print register; cards or grid view toggle.
RESULTS tab has three sub-tabs: Class results, Enter marks, Rank a list (admin only).
 - Class results: pick class, year, term and exam. Actions: Enter marks, Rank & insights, Print report cards (one A4 page per student), Send to parents, Publish to parents (shows results in the parent portal), All classes (PDF), Top 3 per class, Place students. Also Subject averages and a Students list.
 - Enter marks: choose exam, class and subject, type each mark (0-100); it saves as you type. Next subject ›, Paste from spreadsheet, Download template. Teachers only enter marks for subjects the admin assigned to them.
 - Rank a list (admin): Upload a list with marks (Excel/CSV) or Paste list, Download template. Shows Rankings, Class performance, Subject means and Overall ranking; Download PDF or Excel (CSV); Clear this list.
FEES tab (per term): Class comparison, School fees summary, Student fee records (search; filter All statuses / Fully Paid / Partially Paid / Not Paid); Download PDF, Excel (CSV), Print report; admin also has Transactions (PDF/CSV). To record a payment: open the student, tap Pay, enter Amount received (or Full balance / Half), choose Paid by Cash or M-Pesa, optionally change the date, then Save payment. Who can record fees: admin, secretary, and a class teacher for their own class.
ADMIN (admin only) has sub-tabs Settings, Place students, Activity log. Settings sections: School fees and period, Term setup (Start next week), School phone number, Report card details, Subject teachers, Class teachers, New school year (Promote all grades), Backup (Download backup, restore), Clear demo students, Secretary login, Admin password, and a danger zone: Erase everything (cannot be undone; download a backup first).
PLACE STUDENTS: put students into classes by uploading or pasting class lists; a preview is shown before anything is saved.
TEACHERS: Add a teacher (name, class, password), 🔑 Password to issue a new password, Remove. 
TIMETABLE: school timetable (admin) or My timetable (teacher), with the current lesson highlighted; Remedial timetable is separate (By class / By teacher); both can be printed.
STUDENT LEADERS: list of prefects and class leaders. BOOKS has Issued, Clearance and Lists. MESSAGES: Announcements (Post announcement; choose Staff only, Parents only or Both), Fee balance message to parents, Message one student (parent portal), and Broadcast SMS. OTHER MONEY: + New collection for trips and projects, tracked separately from fees. Broadcast SMS (inside Messages): one message to many parents by SMS or WhatsApp.
SYNC DEVICES: two steps, Collect teachers' updates and Get the latest from the admin; updates are sent as a WhatsApp message or a file and imported by pasting from the clipboard or opening the file.
BACKUPS: Admin > Settings > Backup > Download backup. The app also saves safety copies automatically before imports, resets and promotions, and warns when the last backup is old.
PARENT PORTAL: parents see only their own child's attendance, fees, remedial payments and published results and cannot change anything.
ROLES: Admin = everything. Secretary = records school fees. Class teacher = own class attendance, remedial and fees, plus marks for assigned subjects. Teacher without a class = view only except assigned marks.`;

const KEY="os_ask_chat",$$=id=>document.getElementById(id);
const ROUTES={home:"Home",classes:"Classes",academics:"Results",fees:"School fees",marks:"Enter marks",rank:"Rankings",tt:"Timetable",rx:"Remedial timetable",adm:"Settings",place:"Place students",rights:"Teacher rights",log:"Activity log",sync:"Sync devices",prof:"My profile",teachers:"Teachers",leaders:"Student leadership",sms:"Messages: Broadcast SMS",books:"Books",coll:"Other money",scl:"Class lists",ann:"Messages",attendance:"Class register",class:"Remedial"};
const KB=[
[["login","log in","sign in","cant enter","password","forgot"],"Logging in","The login screen has tabs for each kind of user:\n- **Admin / Secretary:** enter the password.\n- **Teacher:** your **name, picked from the list,** plus the password the admin gave you.\n- **Parent:** the child's **admission number** (e.g. OS178). The first time you then create a password; after that you need both. The admin can reset it.\nAfter 5 wrong tries the account locks for 10 minutes. Passwords can't be recovered on the login page, so ask the admin to issue a new one.",null],
[["change password","new password","reset password"],"Changing a password","Open the **☰ menu** (top left) and choose **Change password**. Teachers should set their own password the first time they sign in. If someone forgot theirs, the admin issues a new one from **Teachers**.","teachers"],
[["roles","who can","permission","access","rights","cannot edit","view only","can't edit"],"Who can do what","- **Admin:** everything.\n- **Secretary:** records school fees for any student.\n- **Class teacher:** attendance, remedial payments and fees for their own class, plus marks for subjects assigned to them.\n- **Teacher with no class:** view-only, except marks for assigned subjects.\n- **Parent:** sees only their own child.\n","rights"],
[["remedial","weekly payment","week payment","collect","pay week","mark all paid"],"Remedial payments","1. Tap **Classes** (or **My Class**) and pick the class.\n2. Use ‹ › to choose the week.\n3. Tap a student to record the payment, or tap **Mark all paid** for the whole class.\nHoliday weeks show **No collection**. Defaulters are listed by how much they owe.","classes"],
[["school fees","term fees","fee balance","fees"],"School fees","Open the **Fees** tab to see paid and balance amounts for the term. The admin, the secretary and the class teacher (own class) can record a payment: open the student, then choose the school fees payment button. Receipts appear under recent receipts.","fees"],
[["receipt"],"Receipts","After recording a payment, a receipt is saved. See the latest ones on the Remedial/Classes screens under **Recent receipts**, and print from the student's details.","fees"],
[["attendance","register","present","absent","late"],"Attendance register","Open the **Class register**. Tap a day cell to cycle between present, absent and late. Future days are locked. Class teachers can mark only their own class; the admin can mark all.","attendance"],
[["marks","enter marks","exam","score","results"],"Entering marks","1. Open **Results**, then **Enter marks**.\n2. Choose the exam, class and subject.\n3. Type each student's mark (0 to 100); it saves as you go.\nYou can only enter marks for subjects the admin assigned to you.","marks"],
[["rank","ranking","position","best student","merit"],"Rankings","The admin opens **Results > Rank a list** to rank students by total or mean, per class or across the whole grade. You can also upload a list to rank.","rank"],
[["report card","report form","print report","transcript"],"Report cards","Open **Results > Class results**, choose the class, year, term and exam, then tap **Print report cards** (one A4 page per student, with the school crest). **Send to parents** and **Publish to parents** share the results.","academics"],
[["timetable","lesson","schedule","remedial timetable"],"Timetables","**Timetable** shows the school timetable (admin) or **My timetable** (teachers), with the current lesson highlighted. **Remedial timetable** is the separate remedial schedule. You can print either.","tt"],
[["add student","new student","import","upload","excel","csv","class list","paste names"],"Adding students","Open **Classes** (admin/class teacher) and use the upload option. You can upload Excel/CSV or paste names; the file needs a **Name** column. Admission numbers (OS...) are created automatically for anyone without one, and phone numbers are tidied.","scl"],
[["admission number","adm no","os1"],"Admission numbers","Every student has an admission number starting with **OS** (e.g. OS178). Parents use it, with their password, to log in. Find a student by typing it into the search icon at the top.",null],
[["search","find student"],"Finding a student","Tap the search icon at the top and type an admission number, a name, a parent's name or a phone number. Press Enter to open the first match.",null],
[["place","move student","transfer","change class"],"Placing students","The admin uses **Settings > Place students** to put students in classes or move them between classes.","place"],
[["teacher","add teacher","assign","class teacher"],"Teachers","The admin manages teachers in **Teachers**: add them, assign a class, issue passwords.","teachers"],
[["parent","portal","my child"],"Parent portal","Parents log in with the child's admission number and their password, and see the child's attendance, fees, remedial payments and results. They cannot change anything.",null],
[["announcement","notice","news"],"Announcements","Open **Messages > Announcements**, choose who it is for, type it and tap **Post announcement**. Or just ask me: **post announcement to parents: your message**.","ann"],
[["sms","message","broadcast","whatsapp"],"Messages to parents","Open **Messages**. **Announcements** reaches the parent portal; **Broadcast SMS** sends SMS or WhatsApp to many parents. You can also ask me: **message parent of OS178: your message**.","sms"],
[["books","booklist","book list"],"Books","Open **Books** to manage the booklist and who has received what.","books"],
[["other money","coll","contribution","trip"],"Other money","**Other money** tracks extra collections (trips, projects) separately from fees and remedial.","coll"],
[["leader","prefect","student leadership"],"Student leadership","**Student leadership** keeps the list of prefects and class leaders.","leaders"],
[["backup","back up","restore","lost data","safe"],"Backing up","The app warns you when a backup is older than a week. Back up from **Settings** and keep the file safe (e.g. send it to yourself on WhatsApp). Use **Sync devices** to share the same data across phones.","adm"],
[["sync","another phone","two phones","devices"],"Sync devices","Open **Sync devices** from the **☰ menu**. It has two steps: **Collect teachers' updates** and **Get the latest from the admin**. Updates travel as a WhatsApp message or a file, and are imported by pasting from the clipboard or opening the file.","sync"],
[["settings","term","week","holiday","fee amount","setup"],"Settings","The admin sets the current term, week, holidays and fee amounts under **Settings**. Change the current week there so the correct week shows in remedial.","adm"],
[["log","activity","who changed","history"],"Activity log","**Activity log** shows who did what and when (the latest 200 actions).","log"],
[["delete","erase","wipe","remove all"],"Erase everything","**Erase everything** (admin only) wipes all data and cannot be undone. Make a backup first.","erase"],
[["install","home screen","offline","app"],"Installing the app","On your phone, open the browser menu and choose **Add to Home screen**. The app then opens like a normal app and works offline.",null],
[["print","pdf"],"Printing","Most screens print cleanly: report cards, registers, timetables and receipts. Use the print/PDF buttons or your browser's print option.",null]
];
const SUG={home:["What can I do on Home?","How do I record a payment?","How do I back up my data?"],classes:["How do I mark all paid?","How do I add students?","Who are defaulters?"],academics:["How do I enter marks?","How do I print report cards?","How are rankings made?"],fees:["How do I record school fees?","Who can record fees?","Where are receipts?"],tt:["How do I read the timetable?","What is the remedial timetable?"],attendance:["How do I mark attendance?","What do the colours mean?"]};
const DEF=["How do I log in?","Who has a fees balance?","Post announcement to parents","How do I enter marks?"];
const LK="os_ask_lib";let lib=[],chat=[],cid=null,busy=false,view="chat",G=0,live=null;
try{lib=JSON.parse(localStorage.getItem(LK))||[]}catch(e){}
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.length){lib.unshift({id:"m"+Date.now(),at:o[0].at,u:o[o.length-1].at,m:o});localStorage.removeItem(KEY)}}catch(e){}
let owner=null;const lkey=()=>{const w=who();return !w||w==="uadmin"?LK:LK+"_"+w};
const sync=()=>{const w=who();if(w===owner)return;owner=w;try{lib=JSON.parse(localStorage.getItem(lkey()))||[]}catch(e){lib=[]}fresh()};
const persist=()=>{try{localStorage.setItem(lkey(),JSON.stringify(lib))}catch(e){}};
const save=()=>{if(!chat.length)return;let c=lib.find(x=>x.id===cid);if(!c){cid=cid||"c"+Date.now()+Math.random().toString(36).slice(2,6);c={id:cid,at:chat[0].at};lib.unshift(c)}c.m=chat.slice(-60);c.u=Date.now();lib=lib.slice(0,50);persist()};
const fresh=()=>{live=null;chat=[];cid=null;busy=false;view="chat";G++;const x=$$("aoX");if(x)x.disabled=false};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* ===== Assistant helper: reads records and does tasks ON THIS DEVICE, with the signed-in user's permissions ===== */
const who=()=>{try{if(ui.par)return"p"+ui.par;return me()?"u"+me().id:""}catch(e){return""}};
const par=()=>!!ui.par&&!me();
const priv=(t,x)=>Object.assign({t,priv:1},x||{});
const canAnn=()=>!!me()&&!isVw()&&(adm()||isSec()||!!me().cls);
const canNote=s=>canAnn()&&(adm()||isSec()||s.cls===me().cls);
const seen=()=>par()?S.st.filter(s=>s.id===ui.par&&!s.left):me()?S.st.filter(s=>canViewStudent(s)):[];
const bal=s=>Math.max(0,TF-fPaid(s,S.fy,S.ft));
const words=t=>String(t||"").toLowerCase().replace(/['’]s\b/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
const STOP=new Set("a an the of for on in to is are was me my i we us our you your please pls can could would will kindly show give get find tell about extract pull fetch check see view open display list send search look up need want know information info details detail profile record records data student students pupil learner child parent parents guardian teacher teachers mr mrs madam mwalimu sir phone number contact contacts fee fees balance remedial attendance marks mark results result performance class grade adm admission no and or with his her their what who whose which how much does do has have owe owes paid pay all any this that today s him them message sms whatsapp record payment edit update change full personal".split(" "));
const nameToks=q=>words(q).filter(w=>w.length>1&&!STOP.has(w)&&!/^\d+$/.test(w)&&!/^os\d+/.test(w));
function match(q,list){const id=(q.toUpperCase().match(/\bOS\s?\d+\b/)||[])[0];
if(id){const L=list.filter(s=>admN(s.adm)===admN(id));return{L,exact:1,id}}
const T=nameToks(q);if(!T.length)return{L:[],T};let best=0,L=[];
list.forEach(s=>{const n=words(s.name),c=T.filter(t=>n.includes(t)).length;if(!c)return;if(c>best){best=c;L=[s]}else if(c===best)L.push(s)});
return{L,T,exact:best===T.length}}
const clsIn=q=>{const t=" "+words(q).join(" ")+" ";const c=CL.filter(x=>t.includes(" "+words(x).join(" ")+" "));if(c.length)return c;const g=t.match(/ (?:grade|class) (\d+) /);return g?CL.filter(x=>gradeOf(x)===g[1]):[]};
const pick=(L,pre)=>priv("I found "+L.length+" possible matches. Which one do you mean?",{qs:L.slice(0,8).map(s=>[s.name+" · "+s.cls,pre+" "+s.adm])});

function profile(s){const A=Object.keys(S.attendance).filter(k=>k.endsWith("|"+s.id)).map(k=>S.attendance[k].status),n=v=>A.filter(x=>x===v).length;
const L=["**"+s.name+"**","","- **Admission number:** "+s.adm,"- **Class:** "+s.cls+(s.left?" (released)":""),"- **Class teacher:** "+((clsT(s.cls)||{}).name||"Not set"),"- **Parent / guardian:** "+(s.parent||"Not recorded"),"- **Parent phone:** "+(s.phone||"Not recorded"),
"- **School fees, Term "+S.ft+" "+S.fy+":** paid "+fmt(fPaid(s,S.fy,S.ft))+", balance "+fmt(bal(s)),"- **Remedial owed:** "+fmt(arrears(s)),"- **Attendance:** "+(A.length?n("Present")+" present, "+n("Absent")+" absent, "+n("Late")+" late":"nothing marked yet")];
if(!par()){const r=lastRes(s);if(r)L.push("- **Latest mean:** "+Math.round(rmean(r.r))+"%");Object.entries(s.extra||{}).forEach(([k,v])=>L.push("- **"+k+":** "+v))}
return priv(L.join("\n"),par()?{}:{open:s.id})}

function tprofile(u){const full=adm()||u.id===me().id,S2=subjOf(u);
const L=["**"+u.name+"**","","- **Role:** "+(u.role==="teacher"?"Teacher":u.role),"- **Class teacher of:** "+(u.cls||"none"),"- **Subjects:** "+(S2.length?S2.map(o=>o.n+" ("+o.c.join(", ")+")").join("; "):"none assigned")];
if(full){L.push("- **Phone:** "+(u.phone||"Not recorded"));if(u.sphone)L.push("- **Number given to parents:** "+u.sphone);L.push("- **In charge of:** "+((u.resp||[]).join(", ")||"nothing assigned"));if(u.suspended)L.push("- **Status:** suspended")}
return priv(L.join("\n"))}

/* ---- tasks that change data: always shown for confirmation first ---- */
function annAct(text,to){if(!canAnn())return priv("Your account cannot post announcements. Ask the admin or secretary.");
text=String(text||"").trim();if(!text)return priv("What should the announcement say? Type it like this: **post announcement to parents: School closes on Friday.**");
to=["parents","staff","all"].includes(to)?to:"all";const cls=adm()||isSec()?null:me().cls;text=text.charAt(0).toUpperCase()+text.slice(1);
return priv("**Ready to post. Please check it.**\n\n- **To:** "+annWho({to})+", "+(cls||"whole school")+"\n- **Message:** "+text,{act:{k:"ann",text,to,cls,by:who()}})}
function noteAct(s,text){if(!s||!canNote(s))return priv("Your account cannot message that parent.");text=String(text||"").trim();
if(!text)return priv("What should I tell the parent? Type: **message parent of "+s.adm+": your message**");
return priv("**Ready to send. Please check it.**\n\n- **To:** parent of "+s.name+" ("+s.adm+"), in the parent portal\n- **Message:** "+text,{act:{k:"note",sid:s.id,text,by:who()}})}
function confirmAct(a){if(a.done)return;if(a.by!==who())return T("Sign in again as the person who asked for this");
if(a.k==="ann"){if(!canAnn())return;S.announcements.push({text:a.text,to:a.to,date:today(),by:me().name,cls:adm()||isSec()?null:me().cls,at:Date.now()});LOG("Posted announcement (Ask Edupulse)")}
else{const s=S.st.find(x=>x.id===a.sid);if(!s||!canNote(s))return;S.pnotes=S.pnotes||[];S.pnotes.push({id:"p"+Date.now(),sid:s.id,type:"msg",text:a.text,date:today(),by:me().name,at:Date.now()});LOG("Sent portal notice to "+s.name)}
a.done=1;save();R();return 1}
function smsAct(text,cls){if(!canAnn())return priv("Your account cannot message parents.");const u=me();ui.sk="custom";ui.smsg=String(text||"");ui.sa=cls||"all";go(adm()||u.role==="secretary"?"sms":"prof");
return priv("I opened the SMS screen"+(text?" with your message filled in":"")+". Check who it goes to, then send from there.",{hide:1})}

function list(kind,q){if(par())return null;const C=clsIn(q);let L=seen().filter(s=>!s.left&&(!C.length||C.includes(s.cls))),title,f;
if(kind==="fees"){L=L.filter(s=>bal(s)>0).sort((a,b)=>bal(b)-bal(a));title="Students with a school fees balance";f=s=>fmt(bal(s))}
else if(kind==="remedial"){L=L.filter(s=>arrears(s)>0).sort((a,b)=>arrears(b)-arrears(a));title="Students who owe remedial";f=s=>fmt(arrears(s))}
else if(kind==="absent"){L=L.filter(s=>attStatus(today(),s.id)==="Absent");title="Absent today";f=()=>""}
else{title="Students";f=s=>s.parent||s.phone?(s.parent||"Parent")+" "+(s.phone||""):""}
const head="**"+title+(C.length?" · "+C.join(", "):"")+": "+L.length+"**";
return priv(head+(L.length?"\n\n"+L.slice(0,40).map(s=>"- "+s.name+" ("+s.adm+", "+s.cls+") "+f(s)).join("\n")+(L.length>40?"\n\nShowing the first 40. Name a class to narrow it.":""):"\n\nNone found."))}
const staffList=()=>S.users.filter(u=>u.role==="teacher");
function teachers(){if(!me())return null;if(!(adm()||isVw()||isSec()))return priv("Only the admin can list all teachers.");const L=staffList();
return priv("**Teachers: "+L.length+"**\n\n"+L.map(u=>"- "+u.name+(u.cls?" · class "+u.cls:"")+(adm()&&u.phone?" · "+u.phone:"")).join("\n"))}

function student(q,pre){const m=match(q,seen());if(par()){const s=seen()[0];if(!s)return null;
if((m.id||nameToks(q).length)&&!(m.L.length&&m.exact))return priv("In the parent portal I can only show your own child's records.");return profile(s)}
if(m.L.length===1&&m.exact)return profile(m.L[0]);
if(m.L.length)return pick(m.L,pre||"Details of");return null}
function teacher(q){const list=staffList(),m=match(q.replace(/\bteacher\b/ig," "),list);if(!m.L||!m.L.length||!m.exact)return null;
if(!(adm()||isSec()||isVw()||m.L[0].id===me().id))return priv("Only the admin can see other teachers' details.");return m.L.length===1?tprofile(m.L[0]):priv("More than one teacher matches: "+m.L.map(u=>"**"+u.name+"**").join(", ")+". Type the full name.")}

/* plain requests are understood here, so they work offline */
function command(q){const s=q.trim(),l=s.toLowerCase();if(!who()||/^(how|why|where do i|can i|explain)\b/.test(l))return null;let m;
if((m=s.match(/^(?:please\s+|kindly\s+)?(?:post|send|make|create|publish|add)?\s*(?:an?\s+)?(?:new\s+)?(?:announcement|notice)(?:\s+(?:to|for)\s+(?:all\s+)?(?:the\s+)?(parents|staff|teachers|everyone|all))?\s*(?::|\bsaying\b|\bthat\b)\s*([\s\S]+)$/i))||(m=s.match(/^(?:please\s+)?(?:announce|tell|notify|inform)\s+(?:to\s+)?(?:all\s+)?(?:the\s+)?(parents|staff|teachers|everyone)\s*(?::|\bthat\b)\s*([\s\S]+)$/i)))
return par()?priv("Parents cannot post announcements."):annAct(m[2],/parent/i.test(m[1]||"")?"parents":/staff|teacher/i.test(m[1]||"")?"staff":"all");
if(!par()&&(m=s.match(/^(?:please\s+)?(?:send\s+)?(?:a\s+)?(?:message|notify|tell|text|sms)\s+(?:to\s+)?(?:the\s+)?parent\s+(?:of\s+)?(.+?)\s*(?::|\bthat\b|\bsaying\b)\s*([\s\S]+)$/i))){const r=match(m[1],seen());
if(r.L.length===1&&r.exact)return noteAct(r.L[0],m[2]);return r.L.length?priv("Several students match. Use the admission number:\n\n"+r.L.slice(0,8).map(x=>"- "+x.name+" "+x.adm).join("\n")):priv("I could not find that student.")}
if(s.length>140)return null;
if(/\b(who|list|show|which|students?|learners?)\b.*\b(owe|owes|owing|defaulters?|balances?|not paid|unpaid|arrears)\b|\bdefaulters\b/.test(l))return list(/remedial/.test(l)?"remedial":"fees",s);
if(/\b(who|list|show|which)\b.*\babsent\b/.test(l))return list("absent",s);
if(/\b(list|show|all)\b.*\bteachers\b/.test(l))return teachers();
if(clsIn(s).length&&/\b(list|show|all)\b.*\b(students|learners|pupils)\b|\bstudents in\b/.test(l))return list("class",s);
if(par())return /\b(my child|details|fees?|balance|attendance|remedial)\b/.test(l)?student(s):null;
if((m=l.match(/^(?:please\s+)?(record|receive|enter)\b.*\b(fee|fees|payment)\b|^(?:please\s+)?(edit|update|change)\b.*\b(details|record|phone|parent|name)\b/))){const r=match(s,seen());
if(r.L.length===1&&r.exact){const x=r.L[0],pay=!!m[1];if(pay?!canFeePay(x):!canEdit(x.cls))return priv("Your account cannot do that for "+x.name+".");
if(pay){ui.fy=S.fy;ui.ft=S.ft;if(/remedial/.test(l)){if(!canRem(x.cls))return priv("Your account cannot record remedial for "+x.name+".");ui.week=S.week;payM(x.id)}else fpayM(x.id)}else editM(x.id);
return priv("I opened the form for **"+x.name+"**. Fill it in and save.",{hide:1})}return r.L.length?pick(r.L,pay_(m)):null}
const asks=/\bos\s?\d+\b|\b(details?|info|information|profile|records?|phone|contacts?|parent|guardian|balance|fees?|attendance|about|who is|find|search|extract|show|pull|check)\b/.test(l);
if(!asks&&s.split(/\s+/).length>3)return null;
if(/\b(teacher|mr|mrs|madam|mwalimu)\b/.test(l)){const t=teacher(s);if(t)return t}
const st=student(s);if(st)return st;const t=teacher(s);if(t)return t;
if(/\b(student|pupil|learner)\b|\bos\s?\d+\b/.test(l)&&(nameToks(s).length||/os\s?\d+/.test(l)))return priv("I could not find that student in the records you can see. Check the spelling or use the admission number.");
return null}
const pay_=m=>m[1]?"Record fees for":"Edit details of";

/* requests the AI understood from free wording: it names the task, this device does it */
function run(d){const a=d&&d.a,q=String(d&&d.q||"");if(!who())return priv("Please sign in first.");
if(a==="student")return student(q)||priv("I could not find that student.");
if(par())return priv("That is only available to school staff.");
if(a==="teacher")return teacher(q)||priv("I could not find that teacher.");
if(a==="teachers")return teachers();
if(a==="list")return list(d.kind,String(d.cls||""));
if(a==="announce")return annAct(d.text,d.to);
if(a==="note"){const r=match(q,seen());return r.L.length===1&&r.exact?noteAct(r.L[0],d.text):priv("Tell me the admission number of the student.")}
if(a==="sms")return smsAct(d.text,CL.includes(d.cls)?d.cls:"");
return null}
function fromAI(a){const m=a&&a.t.match(/\[\[do:(\{[\s\S]*?\})\]\]/);if(!m)return a;let r=null;try{r=run(JSON.parse(m[1]))}catch(e){}return r||{t:"I did not understand that task. Try naming the student or saying exactly what to send."}}

/* the menu is read from the app itself, so renamed or new tabs are picked up automatically */
function liveNav(){try{if(!me())return"";const keys=[...document.querySelectorAll(".sd-main .si")].map(b=>{const k=((b.getAttribute("onclick")||"").match(/go\('([^']+)'\)/)||[])[1],c=b.cloneNode(true);const i=c.querySelector("span");if(i)i.remove();return[k,c.textContent.trim()]}).filter(x=>x[0]);
if(!keys.length)return"";return"LIVE MENU (read from the app now; it overrides any older name in the map): "+keys.map(([k,n])=>{const g=document.createElement("div"),old=ui.tab;let sub="";try{ui.tab=k;g.innerHTML=grpBar();sub=[...g.querySelectorAll("button")].map(b=>b.textContent.trim()).join(", ")}finally{ui.tab=old}return n+(sub?" ["+sub+"]":"")}).join("; ")+"."}catch(e){return""}}
function ctx(){let role="not signed in",tab="login";try{if(typeof me==="function"&&me())role=me().role+(me().cls?" (class "+me().cls+")":"");else if(typeof ui!=="undefined"&&ui.par)role="parent";if(typeof ui!=="undefined"&&ui.tab)tab=ui.tab}catch(e){}return{role,tab,screen:ROUTES[tab]||tab}}
function md(s){s=esc(s).replace(/\[\[go:([a-z]+)\|[^\]]*\]\]/g,"");const L=s.split("\n"),o=[];let m=null,p=[];
const inl=x=>x.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>");
const fp=()=>{if(p.length){o.push("<p>"+inl(p.join("<br>"))+"</p>");p=[]}},fl=()=>{if(m){o.push("</"+m+">");m=null}};
L.forEach(l=>{l=l.replace(/^\s*#{1,4}\s+(.*)/,"**$1**");let a=l.match(/^\s*[-*•]\s+(.*)/),n=l.match(/^\s*\d+[.)]\s+(.*)/);
if(a||n){fp();const t=a?"ul":"ol";if(m!==t){fl();o.push("<"+t+">");m=t}o.push("<li>"+inl((a||n)[1])+"</li>")}
else if(!l.trim()){fp();fl()}else{fl();p.push(l)}});fp();fl();return o.join("")}
const gos=s=>[...String(s).matchAll(/\[\[go:([a-z]+)\|([^\]]*)\]\]/g)].filter(x=>ROUTES[x[1]]).slice(0,2).map(x=>[x[1],x[2]||ROUTES[x[1]]]);
const tm=t=>new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const day=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?"Today":d.toLocaleDateString([],{day:"numeric",month:"short"})};
function renderLib(){const M=$$("aoM"),L=lib.slice().sort((a,b)=>b.u-a.u);
M.innerHTML=`<div class="aoLh"><b>📚 Library</b><span>${L.length} saved chat${L.length===1?"":"s"}</span></div>`+(L.length?L.map(c=>{const f=(c.m.find(x=>x.r==="u")||{}).t||"Chat";return `<div class="aoLi" data-open="${c.id}"><div><b>${esc(f.slice(0,70))}</b><small>${day(c.u)} · ${tm(c.u)} · ${c.m.length} messages</small></div><button data-del="${c.id}" aria-label="Delete chat">🗑</button></div>`}).join(""):`<div class="aoHi"><b>No saved chats yet</b><p>Your conversations are saved here automatically when you close Ask Edupulse or start a new chat.</p></div>`);M.scrollTop=0}
function extra(c,i){let h="";if(c.qs)h+=c.qs.map(x=>`<button data-q="${esc(x[1])}">${esc(x[0])}</button>`).join("");if(c.open)h+=`<button data-st="${esc(c.open)}">Open full record →</button>`;if(c.act)h+=c.act.done?"<b>✅ Done</b>":c.act.no?"<b>Cancelled</b>":`<button data-ok="${i}">✔ Confirm and send</button><button data-no="${i}">Cancel</button>`;return h?`<div class="aoG">${h}</div>`:""}
function render(){sync();$$("aoP").classList.toggle("lib",view==="lib");if(view==="lib")return renderLib();const M=$$("aoM");let h="",last="";
if(!chat.length){const s=SUG[ctx().tab]||DEF;h=`<div class="aoHi"><b>Hello, I'm Ask Edupulse 👋</b><p>Ask for a student's or teacher's details, tell me to post an announcement or message a parent, or ask how to use the app.</p><div class="aoS">${s.map(x=>`<button data-q="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`}
chat.forEach((c,i)=>{const d=day(c.at);if(d!==last){h+=`<div class="aoD">${d}</div>`;last=d}
const u=c.r==="u",g=!u&&c.go?`<div class="aoG">${c.go.map(x=>`<button data-go="${x[0]}">${esc(x[1])} →</button>`).join("")}</div>`:"";
h+=`<div class="aoR ${u?"u":"a"}">${u?"":'<div class="aoA">O</div>'}<div class="aoW"><div class="aoB">${u?"<p>"+esc(c.t).replace(/\n/g,"<br>")+"</p>":md(c.t)}${g}${u?"":extra(c,i)}</div><div class="aoT"><span>${tm(c.at)}</span>${u?"":`<button data-cp="${i}">Copy</button>`}</div></div></div>`});
if(busy&&!live)h+=`<div class="aoR a"><div class="aoA">O</div><div class="aoB"><div class="aoTy"><i></i><i></i><i></i></div></div></div>`;
M.innerHTML=h;M.scrollTop=M.scrollHeight}
const KW=(t,w,k)=>k.indexOf(" ")>=0?t.includes(" "+k+" "):(w.has(k)||w.has(k+"s")||(k.length>3&&k.slice(-1)==="s"&&w.has(k.slice(0,-1))));
const QN=q=>{const raw=String(q||"").toLowerCase().replace(/[^a-z0-9' ]/g," ").replace(/\s+/g," ").trim();return[" "+raw+" ",new Set(raw.split(" ").filter(Boolean))]};
function local(q){const[t,w]=QN(q);
if(/^\s*(hi|hello|hey|habari|jambo)\b/.test(q.toLowerCase())&&q.length<20)return{t:"Hello! 👋 I can guide you through the app. Ask things like **how do I record a payment?** or **how do I enter marks?**"};
let best=null,bs=0;KB.forEach(e=>{let s=0;e[0].forEach(k=>{if(KW(t,w,k))s+=k.length>4?2:1});if(s>bs){bs=s;best=e}});
if(best&&bs>=2)return{t:"**"+best[1]+"**\n\n"+best[2]+(best[3]?"\n\n[[go:"+best[3]+"|Open "+ROUTES[best[3]]+"]]":""),go:best[3]?[[best[3],"Open "+ROUTES[best[3]]]]:null,sc:bs};
return{miss:1,t:"I can only answer questions about this app right now (no internet or no AI connection).\n\nTry asking about:\n- Logging in\n- Remedial and school fees\n- Attendance\n- Marks and rankings\n- Timetables\n- Adding students\n- Backups and syncing\n\nWhen the AI is connected I can answer any other question too."}}
function rel(q){const[t,w]=QN(q);return KB.map(e=>{let s=0;e[0].forEach(k=>{if(KW(t,w,k))s+=k.length>4?2:1});return[s,e]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])}
function sys(q){const c=ctx(),r=rel(q),d=new Date().toDateString();return `You are "Ask Edupulse", a brilliant, friendly AI assistant built into the Edupulse school management app (Kenya). This school is "${SN()}". You are as capable as the best general AI assistants: you answer ANY question (school subjects, maths, science, writing, lesson plans, exams, health, careers, coding, daily life, general knowledge, advice) accurately and in depth when it deserves it, briefly when it is simple. Think the problem through first; show working for maths; give examples; never refuse harmless requests; be honest when unsure. Reply in the language the user writes in (English, Kiswahili or Sheng). Today is ${d}.
You are also the in-app guide, and you know this app completely. For ANY question about using the app, answer from the APP MAP below, using its exact button and menu names, and give the exact route (for example "Results > Enter marks"). Only describe actions the user's role can do; if they cannot, say who can. If something is not in the map, say you are not sure and suggest asking the administrator; never invent features. Never ask for passwords. You are the school helper: you can look up students and teachers and do tasks. You do not see the records yourself; the app runs the task on this device with the user's permissions. When the user wants one of these, reply with ONLY one line, nothing else: [[do:{"a":"student","q":"name or OS number"}]] | [[do:{"a":"teacher","q":"name"}]] | [[do:{"a":"teachers"}]] | [[do:{"a":"list","kind":"fees|remedial|absent|class","cls":"class name or empty"}]] | [[do:{"a":"announce","to":"parents|staff|all","text":"finished announcement you wrote from their request"}]] | [[do:{"a":"note","q":"student","text":"message to that parent"}]] | [[do:{"a":"sms","text":"message","cls":"class or empty"}]]. Never invent a record, and never claim something was posted or sent: the user confirms it first.
${APPMAP}
${liveNav()}
${r.length?"Extra detail:\n"+r.map(e=>"- "+e[1]+": "+e[2].replace(/\n/g," ")).join("\n")+"\n":""}USER: role = ${c.role}; currently on screen "${c.screen}".
FORMAT (always organised): start with one short sentence that answers directly. For "how do I..." questions give numbered steps, one action per step, starting with a verb, with the **bold** app labels. For explanations use short bold headings or 3-6 bullets, each starting with a **bold key term**. End with a one-line **Tip:** when useful. Leave a blank line between parts. Plain markdown only: no tables, no code blocks unless asked for code. For app navigation you may end with at most two buttons written as [[go:KEY|Label]] where KEY is one of: ${Object.keys(ROUTES).join(", ")}.`}
function liveUpd(gen,t){if(gen!==G)return;t=t.replace(/\[\[go:[^\]]*$/,"");if(!live){live={r:"a",t:t,at:Date.now()};chat.push(live);render()}else live.t=t;if(!liveUpd.f){liveUpd.f=requestAnimationFrame(()=>{liveUpd.f=0;if(!live)return;const bs=document.querySelectorAll("#aoM .aoB"),b=bs[bs.length-1];if(b){b.innerHTML=md(live.t);const M=$$("aoM");M.scrollTop=M.scrollHeight}})}}
async function ask(q,gen){const ep=EP(),key=AKEY();
/* nothing that identifies a person leaves the device */
function redact(t){const o=String(t).replace(/(\+?254|\b0)[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/g,"[phone]").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"[email]");
  const names=new Set(),adm=new Set();try{S.st.concat(S.users).forEach(x=>{String(x.name||"").toLowerCase().split(/[^\p{L}']+/u).forEach(w=>w.length>2&&!/^(admin|teacher|secretary|the|and)$/.test(w)&&names.add(w));if(x.adm)adm.add(String(x.adm).toLowerCase())})}catch(e){}
  return o.replace(/[\p{L}\p{N}']+/gu,w=>{const k=w.toLowerCase().replace(/'s$/,"");return adm.has(k)?"[adm]":names.has(k)?"[name]":w})}
const msgs=chat.slice(-16).map(c=>({role:c.r==="u"?"user":"assistant",content:c.priv?"(School records or a task were handled on the device.)":redact(c.t.replace(/\[\[go:[^\]]*\]\]/g,"")).slice(0,1500)}));
ask.err="";const ctl=new AbortController();let to=setTimeout(()=>ctl.abort(),20000),got="";
try{
let url,hd={"Content-Type":"application/json"},body;
if(ep){url=ep;body={system:sys(q),messages:msgs,stream:true}}
else{url=key?GEN:FREE;if(key)hd.Authorization="Bearer "+key;body={model:AMODEL(),stream:true,max_tokens:1500,temperature:.7,messages:[{role:"system",content:sys(q)}].concat(msgs)}}
const r=await fetch(url,{method:"POST",headers:hd,body:JSON.stringify(body),signal:ctl.signal});
if(!r.ok){ask.err="the AI server said "+r.status;throw 0}
const ct=r.headers.get("content-type")||"";
if(!r.body||ct.indexOf("event-stream")<0){const d=await r.json();const t=d.reply||(d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content)||(d.content||[]).map(x=>x.text||"").join("")||"";if(!t.trim())throw 0;return{t:t.trim(),go:gos(t)}}
const rd=r.body.getReader(),dec=new TextDecoder();let buf="",first=1;
for(;;){const x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});const ls=buf.split("\n");buf=ls.pop();
for(const l of ls){const s=l.trim();if(s.indexOf("data:")!==0)continue;const j=s.slice(5).trim();if(j==="[DONE]")continue;try{const o=JSON.parse(j),dl=o.choices&&o.choices[0]&&o.choices[0].delta&&o.choices[0].delta.content;if(dl){got+=dl;if(first){first=0;clearTimeout(to);to=setTimeout(()=>ctl.abort(),90000)}if(!/^\s*\[(\[(d(o(:|$))?|$)|$)/.test(got))liveUpd(gen,got)}}catch(e){}}}
if(!got.trim())throw 0;return{t:got.trim(),go:gos(got)}
}catch(e){if(got.trim().length>40)return{t:got.trim(),go:gos(got)};if(!ask.err)ask.err=e&&e.name==="AbortError"?"it took too long to answer":"could not connect to the AI server";throw e}
finally{clearTimeout(to)}}
async function send(q){q=(q||"").trim();sync();if(!q||busy)return;chat.push({r:"u",t:q,at:Date.now()});$$("aoI").value="";$$("aoI").style.height="auto";busy=true;$$("aoX").disabled=true;save();const gen=G,sid=cid;live=null;render();
const key=who()+"|"+q.toLowerCase().replace(/\s+/g," ").slice(0,200),first=chat.length===1;
let a=null,cmd=null;try{cmd=command(q)}catch(e){}const lc=cmd||local(q);
if(cmd)a=cmd;
else if(first&&ACACHE.has(key))a=ACACHE.get(key);
else if(navigator.onLine){try{a=await ask(q,gen)}catch(e){a=null}if(a&&/\[\[do:/.test(a.t))a=fromAI(a);else if(a&&first)ACACHE.set(key,a);if(!a)a=(lc&&!lc.miss)?{t:lc.t+"\n\n(The AI could not be reached, so this answer comes from the built-in app guide.)",go:lc.go}:{t:"I couldn't reach the AI just now ("+(ask.err||"no reply")+").\n\n**What you can do:**\n1. Check your internet connection and try again.\n2. Tap the **⚙** button above and connect a better AI. The free server is limited and is often busy or blocked.\n3. Questions about the app still work from the built-in guide: ask about marks, fees, attendance, timetables or backups."}}
else a=lc;
const msg={r:"a",priv:a.priv,qs:a.qs,act:a.act,open:a.open,t:a.t,go:a.go||gos(a.t),at:Date.now()};
if(gen!==G){live=null;const c=lib.find(x=>x.id===sid);if(c){c.m.push(msg);persist()}return}
if(live){const i=chat.indexOf(live);if(i>=0)chat[i]=msg;live=null}else chat.push(msg);
busy=false;$$("aoX").disabled=false;save();render();if(a.hide)open(false)}
function open(v){sync();const P=$$("aoP");if(!v&&P.classList.contains("on")){save();fresh()}P.classList.toggle("on",v);$$("aoL").style.display=v?"none":"flex";if(v){render();setTimeout(()=>$$("aoI").focus(),50)}}
const st=document.createElement("style");st.id="ask-osembo-css";st.textContent="/* ===== Ask Edupulse ===== */\n#aoL{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;align-items:center;gap:8px;border:2px solid #D7B477;border-radius:999px;padding:10px 16px 10px 10px;background:linear-gradient(135deg,#96162D,#480915);color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 8px 22px rgba(75,17,29,.35);cursor:pointer;transition:transform .16s}\n#aoL:active{transform:scale(.96)}#aoL i{width:30px;height:30px;border-radius:50%;background:#FFF7F0;color:#7E0F22;display:grid;place-items:center;font:800 17px Georgia,serif;font-style:normal}\n#aoP{position:fixed;z-index:41;left:0;right:0;bottom:0;height:min(88vh,720px);display:none;flex-direction:column;background:#FFFEFC;border:1px solid #E8DCDD;border-radius:20px 20px 0 0;box-shadow:0 -10px 50px rgba(41,37,42,.3);overflow:hidden;font-family:system-ui,-apple-system,\"Segoe UI\",sans-serif;color:#29252A}\n#aoP.on{display:flex;animation:aoUp .22s ease}@keyframes aoUp{from{transform:translateY(30px);opacity:0}}\n.aoH{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(110deg,#480915,#7E0F22 70%,#96162D);color:#fff;border-bottom:2px solid #C69A55}\n.aoH .mk{width:38px;height:38px;border-radius:50%;background:#FFF7F0;color:#7E0F22;border:2px solid #D7B477;display:grid;place-items:center;font:800 21px Georgia,serif;flex:none}\n.aoH b{display:block;font:700 17px Georgia,serif}.aoH small{display:block;font-size:11.5px;opacity:.85}.aoH>div{flex:1;min-width:0}\n.aoH button{width:36px;height:36px;border-radius:10px;border:1px solid #ffffff40;background:#ffffff14;color:#fff;font-size:16px;cursor:pointer;padding:0;flex:none}\n#aoM{flex:1;overflow-y:auto;padding:14px 12px 6px;background:#F7F4F0;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth}\n.aoR{display:flex;gap:8px;max-width:92%;align-items:flex-end}.aoR.u{align-self:flex-end;flex-direction:row-reverse}\n.aoA{width:28px;height:28px;border-radius:50%;background:#7E0F22;color:#F4D9A8;display:grid;place-items:center;font:800 14px Georgia,serif;flex:none;border:1.5px solid #D7B477}\n.aoW{min-width:0}.aoB{padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.5;overflow-wrap:anywhere}\n.aoR.a .aoB{background:#fff;border:1px solid #E8DCDD;border-bottom-left-radius:5px;box-shadow:0 2px 8px rgba(41,37,42,.05)}\n.aoR.u .aoB{background:linear-gradient(135deg,#96162D,#6B0C1D);color:#fff;border-bottom-right-radius:5px}\n.aoB p{margin:0 0 8px}.aoB p:last-child,.aoB ul:last-child,.aoB ol:last-child{margin-bottom:0}.aoB ul,.aoB ol{margin:0 0 8px;padding-left:20px}.aoB li{margin:3px 0}\n.aoB code{background:#F5E7E8;color:#7E0F22;padding:1px 6px;border-radius:5px;font-size:13px}.aoB b{color:#5A0E1A}.aoR.u .aoB b{color:#fff}\n.aoT{font-size:10.5px;color:#8a8180;margin:3px 6px 0;display:flex;gap:10px}.aoR.u .aoT{justify-content:flex-end}.aoT button{border:0;background:none;color:#7E0F22;font:600 10.5px system-ui;cursor:pointer;padding:0}\n.aoG{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.aoG button{border:1.5px solid #C69A55;background:#FFF8F0;color:#5A0E1A;border-radius:999px;padding:7px 13px;font:700 12.5px system-ui;cursor:pointer;min-height:34px}\n.aoD{align-self:center;font-size:11px;color:#8a8180;background:#EFE8E4;border-radius:99px;padding:2px 12px}\n.aoHi{background:#fff;border:1px solid #E8DCDD;border-radius:16px;padding:16px;text-align:center}.aoHi b{font:700 18px Georgia,serif;color:#5A0E1A;display:block;margin-bottom:4px}.aoHi p{margin:0;font-size:13.5px;color:#746B6A}\n.aoS{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:12px}.aoS button{border:1px solid #E8DCDD;background:#FFFEFC;color:#29252A;border-radius:999px;padding:8px 13px;font:600 13px system-ui;cursor:pointer;min-height:38px}.aoS button:hover{border-color:#C69A55;background:#FFF8F0}\n.aoTy{display:flex;gap:4px;padding:4px 2px}.aoTy i{width:7px;height:7px;border-radius:50%;background:#A81E36;animation:aoB 1.1s infinite}.aoTy i:nth-child(2){animation-delay:.15s}.aoTy i:nth-child(3){animation-delay:.3s}@keyframes aoB{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-4px)}}\n.aoF{display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:#FFFEFC;border-top:1px solid #E8DCDD}\n#aoI{flex:1;resize:none;max-height:120px;min-height:44px;margin:0;padding:11px 13px;border:1px solid #DCCBCD;border-radius:14px;font:15px/1.35 system-ui;background:#fff;color:#29252A}\n#aoX{width:44px;height:44px;border-radius:50%;border:0;background:linear-gradient(135deg,#96162D,#6B0C1D);color:#fff;font-size:18px;cursor:pointer;flex:none}#aoX:disabled{opacity:.45}\n.aoN{font-size:10.5px;color:#8a8180;text-align:center;padding:0 12px 6px;background:#FFFEFC}\n@media(min-width:700px){#aoP{left:auto;right:18px;bottom:18px;width:420px;height:min(78vh,680px);border-radius:20px}#aoL{left:auto;right:18px}}\n@media(min-width:1000px){#aoL{left:auto;right:22px}}\n@media print{#aoL,#aoP{display:none!important}}\n.aoLh{display:flex;justify-content:space-between;align-items:baseline;padding:2px 4px}.aoLh b{font:700 17px Georgia,serif;color:#5A0E1A}.aoLh span{font-size:12px;color:#746B6A}\n.aoLi{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E8DCDD;border-radius:14px;padding:11px 12px;cursor:pointer}.aoLi:hover{border-color:#C69A55;background:#FFF8F0}.aoLi>div{flex:1;min-width:0}.aoLi b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.aoLi small{color:#8a8180;font-size:11.5px}.aoLi button{border:0;background:none;font-size:16px;cursor:pointer;width:36px;height:36px;border-radius:8px}.aoLi button:hover{background:#FCE8EA}\n#aoP.lib .aoF,#aoP.lib .aoN{display:none}\n/* side menu: hidden everywhere until the ☰ button is tapped */\n@media(min-width:1000px){.has-side{margin-left:0!important}.has-side .hd .mnu{display:flex!important}.side:not(.open){transform:translateX(-105%)!important;box-shadow:none!important}.side.open{transform:none!important;box-shadow:6px 0 30px rgba(0,0,0,.28)!important}.scrim.show{display:block!important}.has-side .tabs{padding-left:0!important}.has-side .hd{padding-left:max(16px,calc((100% - 1116px)/2))}}\n";document.head.appendChild(st);
const w=document.createElement("div");w.innerHTML=`<button id="aoL" aria-label="Ask Edupulse"><i>E</i>Ask Edupulse</button><section id="aoP" role="dialog" aria-label="Ask Edupulse"><div class="aoH"><div class="mk">E</div><div><b>Ask Edupulse</b><small id="aoSt"></small></div><button id="aoCfg" title="AI settings" aria-label="AI settings">⚙</button><button id="aoNew" title="New chat" aria-label="New chat">＋</button><button id="aoLb" title="Library" aria-label="Library">📚</button><button id="aoQ" aria-label="Close">✕</button></div><div id="aoM"></div><div class="aoN">Never share passwords here.</div><div class="aoF"><textarea id="aoI" rows="1" placeholder="Ask anything…"></textarea><button id="aoX" aria-label="Send">➤</button></div></section>`;
while(w.firstChild)document.body.appendChild(w.firstChild);
const stt=()=>{$$("aoSt").textContent=navigator.onLine?(EP()?"🟢 Online · Edupulse AI":AKEY()?"🟢 Online · AI assistant":"🟢 Online · free AI (basic)"):"⚪ Offline · app guide only"};stt();addEventListener("online",stt);addEventListener("offline",stt);
$$("aoCfg").onclick=()=>{const v=prompt("AI connection\n\nPaste ONE of these:\n- your AI proxy link (starts with https://)\n- a Pollinations key (starts with pk_ or sk_)\n\nLeave empty to use the free basic server.",EP());if(v===null)return;const t=v.trim();try{if(!t){localStorage.removeItem("os_ask_ep");localStorage.removeItem("os_ask_key")}else if(/^https:\/\//i.test(t)){localStorage.setItem("os_ask_ep",t);localStorage.removeItem("os_ask_key")}else if(/^(pk|sk)_/i.test(t)){localStorage.setItem("os_ask_key",t);localStorage.removeItem("os_ask_ep")}else{alert("That does not look like a link (https://...) or a key (pk_... / sk_...).");return}}catch(e){}ACACHE.clear();stt()};
$$("aoL").onclick=()=>open(true);$$("aoQ").onclick=()=>open(false);
$$("aoNew").onclick=()=>{save();fresh();render();$$("aoI").focus()};
$$("aoLb").onclick=()=>{if(view==="lib"){view="chat"}else{save();view="lib"}render()};
$$("aoX").onclick=()=>send($$("aoI").value);
$$("aoI").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(e.target.value)}});
$$("aoI").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(120,e.target.scrollHeight)+"px"});
$$("aoM").addEventListener("click",e=>{const li=e.target.closest("[data-open]");if(li&&!e.target.closest("[data-del]")){const c=lib.find(x=>x.id===li.dataset.open);if(c){save();G++;chat=c.m.slice();cid=c.id;view="chat";busy=false;render()}return}const b=e.target.closest("button");if(!b)return;
if(b.dataset.ok){const c=chat[+b.dataset.ok];if(c&&c.act&&confirmAct(c.act)){save();render()}}
else if(b.dataset.no){const c=chat[+b.dataset.no];if(c&&c.act){c.act.no=1;save();render()}}
else if(b.dataset.st){const id=b.dataset.st;open(false);det(id)}
else if(b.dataset.q)send(b.dataset.q);
else if(b.dataset.del){if(confirm("Delete this chat?")){lib=lib.filter(x=>x.id!==b.dataset.del);if(cid===b.dataset.del){chat=[];cid=null}persist();render()}}
else if(b.dataset.go){open(false);try{go(b.dataset.go)}catch(x){}}
else if(b.dataset.cp!=null){const t=chat[+b.dataset.cp].t.replace(/\[\[go:[^\]]*\]\]/g,"").trim();try{navigator.clipboard.writeText(t);b.textContent="Copied"}catch(x){}}});
document.addEventListener("click",e=>{if(e.target.closest(".side .si"))setTimeout(()=>{const s=document.querySelector(".side.open");if(s){s.classList.remove("open");const c=document.querySelector(".scrim.show");if(c)c.classList.remove("show")}},0)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")open(false)});
})();


const lo0=window.logout;if(lo0)window.logout=function(){const P=document.getElementById("aoP");if(P&&P.classList.contains("on"))document.getElementById("aoQ").click();return lo0.apply(this,arguments)};
