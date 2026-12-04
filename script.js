/* =====================================================================
   إعدادات المنصة  (PLATFORM CONFIG)
   - لو سبت firebaseConfig فاضي، الموقع بيشتغل بوضع تجريبي (البيانات على نفس الجهاز بس).
   - علشان الموافقات توصل لموبايلات الطلاب: املا بيانات Firebase (الخطوات في ملف التعليمات).
   ===================================================================== */
const firebaseConfig = {
  apiKey: "AIzaSyDZuhjniJqLoDS69OQRfvo2IQP9kxvJ54E",
  authDomain: "my-projek-95c58.firebaseapp.com",
  projectId: "my-projek-95c58",
  storageBucket: "my-projek-95c58.firebasestorage.app",
  messagingSenderId: "647978993676",
  appId: "1:647978993676:web:4c09a94788140ada024629"
};
const DEMO_ADMIN_PASSWORD = "admin123";   // للوضع التجريبي فقط. مع Firebase بيتم استخدام حساب المشرف.

const COURSES = [
  {id:'python',name:'بايثون',ar:true,desc:'من الصفر إلى الاحتراف',ico:'<svg width="64" height="64" viewBox="0 0 64 64"><path d="M31 6c-12 0-12 5-12 5v6h13v2H14S6 18 6 32s7 13 7 13h5v-7s0-7 7-7h12s7 0 7-7V13S45 6 31 6zm-7 6a2.5 2.5 0 110 5 2.5 2.5 0 010-5z" fill="#3b82f6"/><path d="M33 58c12 0 12-5 12-5v-6H32v-2h18s8 1 8-13-7-13-7-13h-5v7s0 7-7 7H27s-7 0-7 7v11s-1 7 13 7zm7-6a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" fill="#facc15"/></svg>'},
  {id:'data',name:'Data Analysis',desc:'تحليل البيانات باحتراف',ico:'<svg width="64" height="64" viewBox="0 0 64 64"><rect x="8" y="34" width="12" height="22" rx="2" fill="#1e90ff"/><rect x="26" y="20" width="12" height="36" rx="2" fill="#2ea0ff"/><rect x="44" y="6" width="12" height="50" rx="2" fill="#4db2ff"/></svg>'},
  {id:'frontend',name:'Front-End Development',desc:'HTML + CSS + JS',ico:'<svg width="96" height="64" viewBox="0 0 96 64"><path d="M4 12h26l-2.4 28L17 44 6.400 40z" fill="#e44d26"/><path d="M17 16v24l9-2.600 1.800-21.400z" fill="#f16529"/><text x="20" y="32" font-size="14" fill="#fff" font-weight="800" font-family="Arial">5</text><path d="M34 6h26l-2.400 28L47 38l-10.600-4z" fill="#f7c600"/><text x="57" y="28" font-size="14" fill="#222" font-weight="800" font-family="Arial">JS</text><path d="M64 12h26l-2.400 28L77 44l-10.600-4z" fill="#2d9cdb"/><text x="81" y="32" font-size="14" fill="#fff" font-weight="800" font-family="Arial">3</text></svg>'},
  {id:'cyber',name:'Cyber Security',desc:'أمن المعلومات',ico:'<svg width="64" height="64" viewBox="0 0 64 64"><path d="M32 4l22 8v18c0 14-9 24-22 30C19 54 10 44 10 30V12z" fill="none" stroke="#2ea0ff" stroke-width="4"/><rect x="22" y="28" width="20" height="16" rx="3" fill="#2ea0ff"/><path d="M26 28v-5a6 6 0 0112 0v5" fill="none" stroke="#2ea0ff" stroke-width="3"/></svg>'}
];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cname=id=>(COURSES.find(c=>c.id===id)||{}).name||id;
const FB = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

/* ---------------- طبقة البيانات ---------------- */
let DB;
const docId=(course,email)=>course+'__'+email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g,'_');
if(!FB){
  const K='stk_demo_db';
  const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{requests:{},videos:{}}}catch(e){return {requests:{},videos:{}}}};
  const save=d=>{localStorage.setItem(K,JSON.stringify(d));fire()};
  const subs=new Set(); const fire=()=>subs.forEach(f=>f());
  addEventListener('storage',e=>{if(e.key===K)fire()});
  const sub=fn=>{subs.add(fn);fn();return()=>subs.delete(fn)};
  DB={
    demo:true,
    async login(email,pass){ if(pass!==DEMO_ADMIN_PASSWORD) throw new Error('كلمة المرور غير صحيحة'); localStorage.setItem('stk_demo_admin','1'); },
    async logout(){localStorage.removeItem('stk_demo_admin')},
    async isAdmin(){return localStorage.getItem('stk_demo_admin')==='1'},
    async getReq(id){return load().requests[id]||null},
    async createReq(id,o){const d=load(); if(d.requests[id]) throw new Error('exists'); d.requests[id]=o; save(d)},
    watchReq(id,cb){return sub(()=>cb(load().requests[id]||null))},
    watchReqs(cb){return sub(()=>cb(Object.entries(load().requests).map(([id,v])=>({id,...v}))))},
    async setStatus(id,s){const d=load(); if(d.requests[id]){d.requests[id].status=s;save(d)}},
    async delReq(id){const d=load();delete d.requests[id];save(d)},
    watchVideos(cb){return sub(()=>cb(Object.entries(load().videos).map(([id,v])=>({id,...v}))))},
    async addVideo(o){const d=load();d.videos['v'+Date.now()]=o;save(d)},
    async delVideo(id){const d=load();delete d.videos[id];save(d)}
  };
}else{
  let db,auth;
  const loadJs=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('تعذر تحميل Firebase، تأكد من الاتصال بالإنترنت'));document.head.appendChild(s)});
  const ready=(async()=>{
    const v='10.12.2',b='https://www.gstatic.com/firebasejs/'+v+'/';
    await loadJs(b+'firebase-app-compat.js');
    await Promise.all([loadJs(b+'firebase-firestore-compat.js'),loadJs(b+'firebase-auth-compat.js')]);
    firebase.initializeApp(firebaseConfig); db=firebase.firestore(); auth=firebase.auth();
  })();
  const R=()=>db.collection('requests'), V=()=>db.collection('videos');
  DB={
    demo:false,
    async login(email,pass){await ready; await auth.signInWithEmailAndPassword(email.trim(),pass)},
    async logout(){await ready; await auth.signOut()},
    async isAdmin(){await ready; return new Promise(r=>{const u=auth.onAuthStateChanged(x=>{u();r(!!x)})})},
    async getReq(id){await ready; const s=await R().doc(id).get(); return s.exists?s.data():null},
    async createReq(id,o){await ready; await R().doc(id).set({...o,createdAt:Date.now()})},
    watchReq(id,cb){let un=()=>{};ready.then(()=>{un=R().doc(id).onSnapshot(s=>cb(s.exists?s.data():null))});return()=>un()},
    watchReqs(cb){let un=()=>{};ready.then(()=>{un=R().onSnapshot(s=>cb(s.docs.map(d=>({id:d.id,...d.data()}))))});return()=>un()},
    async setStatus(id,s){await ready; await R().doc(id).update({status:s})},
    async delReq(id){await ready; await R().doc(id).delete()},
    watchVideos(cb){let un=()=>{};ready.then(()=>{un=V().onSnapshot(s=>cb(s.docs.map(d=>({id:d.id,...d.data()}))))});return()=>un()},
    async addVideo(o){await ready; await V().add(o)},
    async delVideo(id){await ready; await V().doc(id).delete()}
  };
}

/* ---------------- الصفحة الرئيسية ---------------- */
$('#cgrid').innerHTML=COURSES.map(c=>`<div class="cc"><div class="ico">${c.ico}</div><h3 class="${c.ar?'ar':''}">${c.name}</h3><p>${c.desc}</p><button data-c="${c.id}"><svg class="i" viewBox="0 0 24 24" style="width:.9em"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg> عرض الكورس</button></div>`).join('');
$('#a_course').innerHTML='<option value="">اختر الكورس</option>'+COURSES.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
$('#a_course').required=true;
let curCourse=null;
$('#cgrid').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)openCourse(b.dataset.c)});
function lastInfo(c){try{return JSON.parse(localStorage.getItem('stk_s_'+c))}catch(e){return null}}
function openCourse(c){
  curCourse=c; const s=lastInfo(c);
  if(s){showCourse(c,s.id,s.code)}else{ $('#cm_t').textContent='الدخول إلى كورس '+cname(c); $('#c_err').textContent=''; $('#cmodal').classList.remove('hidden')}
}
$('#cmx').onclick=()=>$('#cmodal').classList.add('hidden');
async function submitStudent(c,name,mail,code,errEl,btn){
  errEl.textContent='';
  if(btn)btn.disabled=true;
  try{
    const id=docId(c,mail);
    let r=await DB.getReq(id);
    if(r){ if(String(r.code).trim()!==code.trim()) throw new Error('الكود غير مطابق لطلبك السابق'); }
    else{ await DB.createReq(id,{course:c,name:name.trim(),email:mail.trim().toLowerCase(),code:code.trim(),status:'pending',ts:Date.now()}); }
    localStorage.setItem('stk_s_'+c,JSON.stringify({id,code:code.trim()}));
    return id;
  }catch(e){errEl.textContent=e.message&&e.message!=='exists'?e.message:'حدث خطأ، حاول مرة أخرى';}
  finally{if(btn)btn.disabled=false}
}
$('#f1').onsubmit=async e=>{e.preventDefault();
  const id=await submitStudent(curCourse,$('#c_name').value,$('#c_mail').value,$('#c_code').value,$('#c_err'),e.submitter);
  if(id){$('#cmodal').classList.add('hidden');showCourse(curCourse,id,$('#c_code').value.trim())}};
$('#f0').onsubmit=async e=>{e.preventDefault();const c=$('#a_course').value;
  const id=await submitStudent(c,$('#a_name').value,$('#a_mail').value,$('#a_code').value,$('#a_err'),e.submitter);
  if(id){curCourse=c;showCourse(c,id,$('#a_code').value.trim())}};

let unR=()=>{},unV=()=>{};
function showCourse(c,id,code){
  $('#cpage').classList.remove('hidden'); $('#cp_t').textContent=cname(c);
  let req=null,vids=[];
  const draw=()=>{
    const b=$('#cp_body');
    if(req===undefined||req===null&&!drawn.r){b.innerHTML='<div class="stat"><p>جاري التحميل...</p></div>';return}
    if(!req){b.innerHTML='<div class="stat"><div class="big">⚠️</div><h3>الطلب غير موجود</h3><p>تم حذف طلبك. ارجع وسجّل مرة أخرى.</p></div>';localStorage.removeItem('stk_s_'+c);return}
    if(req.status==='pending'){b.innerHTML=`<div class="stat"><div class="big">⏳</div><h3>طلبك قيد المراجعة</h3><p>أهلاً ${esc(req.name)}، هيتم إشعارك فور موافقة المشرف. ممكن تسيب الصفحة مفتوحة وهتتفتح لوحدها.</p></div>`;return}
    if(req.status==='rejected'){b.innerHTML=`<div class="stat"><div class="big">🚫</div><h3>تم رفض الطلب</h3><p>تواصل مع المشرف لو شايف إن في خطأ.</p></div>`;return}
    const list=vids.filter(v=>v.course===c).sort((a,b)=>(a.ts||0)-(b.ts||0));
    b.innerHTML=list.length?`<div class="vgrid">${list.map((v,i)=>`<div class="vcard"><h4>${i+1}. ${esc(v.title)}</h4><div class="vbox">${embed(v.url)}</div></div>`).join('')}</div>`:'<div class="empty">لا توجد فيديوهات مضافة بعد. تابعنا قريباً.</div>';
  };
  const drawn={r:false};
  unR();unV(); $('#cp_body').innerHTML='<div class="stat"><p>جاري التحميل...</p></div>';
  unR=DB.watchReq(id,r=>{req=r;drawn.r=true;draw()});
  unV=DB.watchVideos(v=>{vids=v;draw()});
}
$('#cpback').onclick=()=>{unR();unV();$('#cpage').classList.add('hidden');$('#cp_body').innerHTML=''};
function embed(u){
  u=String(u).trim(); let m;
  if(m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/))return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0" allow="accelerometer;encrypted-media;picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  if(m=u.match(/vimeo\.com\/(\d+)/))return `<iframe src="https://player.vimeo.com/video/${m[1]}" allowfullscreen loading="lazy"></iframe>`;
  if(m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))return `<iframe src="https://drive.google.com/file/d/${m[1]}/preview" allowfullscreen loading="lazy"></iframe>`;
  if(/^https?:\/\//i.test(u))return `<video controls playsinline preload="metadata" src="${esc(u)}"></video>`;
  return '';
}

/* ---------------- لوحة التحكم ---------------- */
$('#btnAdmin').onclick=async()=>{ if(await DB.isAdmin())enterAdmin(); else{$('#l_err').textContent='';$('#alog').classList.remove('hidden')} };
$('#alx').onclick=()=>$('#alog').classList.add('hidden');
$('#f2').onsubmit=async e=>{e.preventDefault();$('#l_err').textContent='';
  try{await DB.login($('#l_mail').value,$('#l_pass').value);$('#alog').classList.add('hidden');$('#l_pass').value='';enterAdmin()}
  catch(er){$('#l_err').textContent=er.code&&er.code.startsWith('auth/')?'بيانات الدخول غير صحيحة':(er.message||'خطأ')}};
let REQS=[],VIDS=[],view='dash',tab='pending',unA=[];
function enterAdmin(){
  $('#admin').classList.remove('hidden');
  unA.forEach(f=>f());
  unA=[DB.watchReqs(r=>{REQS=r;render()}),DB.watchVideos(v=>{VIDS=v;render()})];
  render();
}
$('#logout').onclick=async()=>{unA.forEach(f=>f());unA=[];await DB.logout();$('#admin').classList.add('hidden')};
$$('.side a[data-v]').forEach(a=>a.onclick=()=>{view=a.dataset.v;render()});
$('#bell').onclick=()=>{view='reqs';tab='pending';render()};
const ini=n=>(String(n).trim()[0]||'?').toUpperCase();
const fmt=t=>{if(!t)return'';const d=new Date(t);return d.toLocaleDateString('en-CA')+'<br>'+d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})};
function reqCard(r,mode){
  const acts=r.status==='pending'?`<button class="ab y" data-a="ok" data-id="${r.id}">✓ موافقة</button><button class="ab n" data-a="no" data-id="${r.id}">✕ رفض</button>`
   :r.status==='approved'?`<button class="ab n" data-a="no" data-id="${r.id}">إيقاف</button><button class="ab g" data-a="del" data-id="${r.id}">حذف</button>`
   :`<button class="ab y" data-a="ok" data-id="${r.id}">✓ موافقة</button><button class="ab g" data-a="del" data-id="${r.id}">حذف</button>`;
  const st=r.status==='pending'?'':`<span class="tag2 ${r.status}">${r.status==='approved'?'مقبول':'مرفوض'}</span>`;
  return `<div class="rq"><div class="av">${esc(ini(r.name))}</div><div class="inf"><b>${esc(r.name)}</b><small>${esc(r.email)}</small><em>${esc(cname(r.course))}</em> ${st}</div><div class="code"><small>الكود</small><b>${esc(r.code)}</b><span>${fmt(r.ts||r.createdAt)}</span></div><div class="ac">${acts}</div></div>`;
}
function render(){
  const pend=REQS.filter(r=>r.status==='pending'),appr=REQS.filter(r=>r.status==='approved');
  $('#bd1').textContent=pend.length;$('#bd1').style.display=pend.length?'':'none';
  $('#bd2').textContent=pend.length;$('#bd2').style.display=pend.length?'':'none';
  $$('.side a[data-v]').forEach(a=>a.classList.toggle('act',a.dataset.v===view));
  const today=REQS.filter(r=>new Date(r.ts||r.createdAt||0).toDateString()===new Date().toDateString()).length;
  const sorted=a=>[...a].sort((x,y)=>(y.ts||y.createdAt||0)-(x.ts||x.createdAt||0));
  const stats=`<div class="stats"><div class="sc a"><div><small>إجمالي الطلاب</small><b>${appr.length}</b></div><svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 8M22 21c0-3-2-5-4-5.5"/></svg></div><div class="sc b"><div><small>الكورسات</small><b>${COURSES.length}</b></div><svg class="i" viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/></svg></div><div class="sc c"><div><small>طلبات اليوم</small><b>${today}</b></div><svg class="i" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM9 14l2 2 4-4"/></svg></div></div>`;
  const head=(t,s)=>`<div class="ph"><div class="sh">🛡️</div><div><h2>${t}</h2><p>${s}</p></div></div>`;
  const demoNote=DB.demo?'<div class="note">⚠️ وضع تجريبي: البيانات محفوظة على هذا الجهاز فقط. اربط Firebase (الخطوات في ملف التعليمات) علشان الموافقات توصل لموبايلات الطلاب.</div>':'';
  let h='';
  if(view==='dash'){
    h=demoNote+head('طلبات الاشتراك','راجع طلبات الطلاب وقم بالموافقة أو الرفض')+stats+(pend.length?sorted(pend).map(reqCard).join(''):'<div class="panel empty" style="color:#5b6f9a">لا توجد طلبات جديدة</div>');
  }else if(view==='reqs'){
    const cnt={pending:pend.length,approved:appr.length,rejected:REQS.filter(r=>r.status==='rejected').length};
    const T={pending:'قيد المراجعة',approved:'مقبول',rejected:'مرفوض'};
    const list=sorted(REQS.filter(r=>r.status===tab));
    h=demoNote+head('طلبات الاشتراك','كل طلبات التسجيل في الكورسات')+`<div class="tabs">${Object.keys(T).map(k=>`<button data-t="${k}" class="${tab===k?'act':''}">${T[k]} (${cnt[k]})</button>`).join('')}</div>`+(list.length?list.map(reqCard).join(''):'<div class="panel empty" style="color:#5b6f9a">لا توجد طلبات</div>');
  }else if(view==='courses'){
    h=head('الكورسات','أضف فيديوهات الشرح لكل كورس')+`<div class="panel"><h3>إضافة فيديو جديد</h3><form id="fv"><div class="fld"><select id="v_c" required>${COURSES.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></div><div class="fld"><input id="v_t" placeholder="عنوان الفيديو" required></div><div class="fld"><input id="v_u" placeholder="رابط الفيديو (YouTube / Vimeo / Google Drive / رابط mp4)" required dir="ltr" style="text-align:right"></div><button class="go" type="submit">+ إضافة الفيديو</button><div class="err" id="v_e"></div></form></div>`+
    COURSES.map(c=>{const l=VIDS.filter(v=>v.course===c.id).sort((a,b)=>(a.ts||0)-(b.ts||0));return `<div class="panel"><h3>${c.name} <small style="color:#5b6f9a">(${l.length} فيديو)</small></h3>${l.length?l.map(v=>`<div class="vrow"><span>${esc(v.title)}</span><small>${esc(v.url)}</small><button class="ab n" style="min-width:60px;padding:4px 10px" data-a="dv" data-id="${v.id}">حذف</button></div>`).join(''):'<div style="color:#5b6f9a">لا توجد فيديوهات</div>'}</div>`}).join('');
  }else if(view==='students'){
    h=head('الطلاب','الطلاب المقبولون')+(appr.length?sorted(appr).map(reqCard).join(''):'<div class="panel empty" style="color:#5b6f9a">لا يوجد طلاب مقبولون بعد</div>');
  }else if(view==='stats'){
    const mx=Math.max(1,...COURSES.map(c=>REQS.filter(r=>r.course===c.id).length));
    h=head('الإحصائيات','نظرة عامة على المنصة')+stats+`<div class="panel"><h3>الطلبات لكل كورس</h3>${COURSES.map(c=>{const n=REQS.filter(r=>r.course===c.id).length,a=REQS.filter(r=>r.course===c.id&&r.status==='approved').length;return `<div style="margin-bottom:12px"><b>${c.name}</b> <small style="color:#5b6f9a">${n} طلب، ${a} مقبول</small><div class="bar"><i style="width:${n/mx*100}%"></i></div></div>`}).join('')}</div>`;
  }else{
    h=head('الإعدادات','حالة الاتصال')+`<div class="panel"><h3>قاعدة البيانات</h3><p>${DB.demo?'وضع تجريبي (بيانات على هذا الجهاز فقط)':'متصل بـ Firebase ✅ ('+esc(firebaseConfig.projectId)+')'}</p></div><div class="panel"><h3>معلومات</h3><p>النسخة 1.0 · Stackora</p></div>`;
  }
  $('#pg').innerHTML=h;
  const fv=$('#fv'); if(fv)fv.onsubmit=async e=>{e.preventDefault();
    if(!embed($('#v_u').value)){$('#v_e').textContent='الرابط غير صالح';return}
    await DB.addVideo({course:$('#v_c').value,title:$('#v_t').value.trim(),url:$('#v_u').value.trim(),ts:Date.now()})};
}
$('#pg').addEventListener('click',async e=>{
  const t=e.target.closest('[data-t]'); if(t){tab=t.dataset.t;render();return}
  const b=e.target.closest('[data-a]'); if(!b)return; const id=b.dataset.id,a=b.dataset.a;
  try{
    if(a==='ok')await DB.setStatus(id,'approved');
    else if(a==='no')await DB.setStatus(id,'rejected');
    else if(a==='del'){if(confirm('حذف هذا الطلب؟'))await DB.delReq(id)}
    else if(a==='dv'){if(confirm('حذف الفيديو؟'))await DB.delVideo(id)}
  }catch(er){alert('تعذر تنفيذ العملية: '+(er.message||er))}
});
DB.isAdmin().then(ok=>{if(ok&&location.hash==='#admin')enterAdmin()});

/* ---------------- Service worker (للتثبيت على الموبايل) ---------------- */
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
