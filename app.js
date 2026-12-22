'use strict';
function startFehres({BOOKS,meta,firstDay,layout,pose,night,owner=false}) {
const $=s=>document.querySelector(s), app=$('#app'),dlg=$('#dlg');
const paths={
 home:'M3 10l9-8 9 8v9a2 2 0 01-2 2h-5v-7h-4v7H5a2 2 0 01-2-2z',
 books:'M3 4h4v16H3z M10 4h3v16h-3z M16 5l3-1 3 15-3 1z',
 quiz:'M9 4H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-3 M9 2h6v5H9z M8 14l3 3 5-6',
 calendar:'M7 2v4m10-4v4 M3 9h18M5 4h14a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z M7.5 13h.1m4.4 0h.1m4.4 0h.1m-9.1 4h.1m4.4 0h.1',
 stats:'M4 19V9m7 10V4m7 15v-6 M2 21h20',
 find:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0zM16 16l5 5',
 timer:'M20.5 14a8.5 8.5 0 11-17 0 8.5 8.5 0 0117 0M12 14l3-4m-5-8h4m-2 0v3.5M18 7l2-2',
 time:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 6v6l4 2',
 play:'M6 4v16q0 1 1 .5l13-8q1-.5 0-1l-13-8Q6 3 6 4z',
 pause:'M8 5v14m8-14v14',
 bookmark:'M6 3h12a1 1 0 011 1v17l-7-5-7 5V4a1 1 0 011-1z',
 check:'M4 12l5 5L20 6',
 close:'M5 5l14 14M19 5L5 19',
 book:'M12 6C9 4 5 3 2 4v15q6-1 10 2 4-3 10-2V4c-3-1-7 0-10 2v15',
 redo:'M3 4v6h6M3 10a9 9 0 111.5 7',
 down:'M5 9l7 7 7-7',menu:'M4 6h16M4 12h16M4 18h16',
 star:'M12 2l2.85 6.5 7.15.75-5.3 4.9 1.5 7.2L12 17.65 5.8 21.35l1.5-7.2L2 9.25l7.15-.75Z',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
 download:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
 note:'M12 5H4v16h16v-8M8 16l4-1L22 5l-3-3L9 12z',
 stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 alert:'M12 2L1 21h22zM12 9v5m0 3v.2',
};
function ic(k,z=20,fill=false){return '<svg class="ico" aria-hidden="true" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+paths[k]+'"/></svg>'}
const n=x=>(''+x).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),keys=Object.keys,values=Object.values;
const btn=(label,act,cls='solid',i='',attrs='')=>'<button class="'+cls+'" data-act="'+act+'" '+attrs+'>'+(i?ic(i,19,i==='play'):'')+label+'</button>';
const link=(label,h,cls='link',i='')=>'<a class="'+cls+'" href="#'+h+'">'+(i?ic(i,18):'')+label+'</a>';
const pct=(a,b)=>b?Math.round(a*100/b):0,bar=(a,b)=>'<div class="bar"><i style="width:'+pct(a,b)+'%"></i></div>';
const shuffle=list=>{let a=[...list];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
const nav=[['home','الرئيسية'],['books','المواد'],['quiz','التدريب'],['calendar','الجدول'],['stats','تقدّمي']];
// Day zero stays fixed to preserve progress dates and the exam calendar.
const ids=keys(BOOKS),units={},Qs={},all=[],base=Date.UTC(2026,11,15),dayms=86400000;
ids.forEach((id,i)=>{
 const b=BOOKS[id];[b.short,b.name,b.day,b.level,b.reason,b.bg]=meta[i];b.id=id;b.gap=i?b.day-meta[i-1][2]-1:b.day-firstDay;
 b.units.forEach((u,j)=>{u.id=id+'-'+j;u.c=id;u.j=j;units[u.id]=u;all.push(u);u.q=u.quiz.map(([q,o,a,e],t)=>{let id=u.id+(u.c==='edu'?'-tf22-':'-')+t;return Qs[id]={id,q,o,a,e,uid:u.id,c:u.c}})});
 b.q=b.units.flatMap(u=>u.q);
});
const courses=values(BOOKS),qs=values(Qs);
const counters=ids.map(()=>0);
const plan=layout.map((s,d)=>s?s.split(' ').flatMap(tok=>{
 if(tok[0]==='R')return ['review-'+ids[+tok[1]],'mock-'+ids[+tok[1]]];
 const i=+tok[0];return Array.from({length:+tok[1]},()=>{const u=courses[i].units[counters[i]++];u.day=d;return u.id})
}):[]);
function cairo(){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',day:'2-digit',month:'2-digit',year:'numeric',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,+p.value]));
 return {d:(Date.UTC(parts.year,parts.month-1,parts.day)-base)/dayms,hr:parts.hour,m:parts.hour*60+parts.minute}
}
let now=cairo(), today=now.d;
const clamp=d=>Math.max(firstDay,Math.min(32,d));
const date=d=>new Date(base+d*dayms),wd=d=>['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][date(d).getUTCDay()],month=d=>['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][date(d).getUTCMonth()],daynum=d=>n(date(d).getUTCDate()),dt=(d,y=false)=>daynum(d)+' '+month(d)+(y?' '+n(date(d).getUTCFullYear()):'');
const span=d=>d===1?'يوم واحد':d===2?'يومين':n(d)+(d>2&&d<=10?' أيام':' يوم');
const isPast=b=>b.day<today||b.day===today&&now.m>=630;
const nextExam=()=>courses.find(b=>!isPast(b)),delta=d=>d<today?'انتهى':d===today?(now.m<540?'النهارده':now.m<630?'دلوقتي':'انتهى'):d===today+1?'بكرة':'بعد '+span(d-today);
const init=()=>({done:{},marks:{},ans:{},notes:{},history:[],last:'',size:0,sess:null}),key=owner?'fehres.plan.2026':'fehres.guest.2026';
let st=init(),storageOK=true;
try{Object.assign(st,JSON.parse(localStorage.getItem(key)||'{}'))}catch(e){storageOK=false}
if(st.sess?.ids?.some(id=>!Qs[id])){st.olderSession=st.sess;st.sess=null}
function save(){try{localStorage.setItem(key,JSON.stringify(st))}catch{storageOK=false}if(!storageOK)$('footer a').textContent='التخزين غير متاح، احفظ نسخة من تقدّمك'}
let toastId;
function say(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>t.classList.remove('show'),2700)}
const courseDone=b=>b.units.filter(u=>st.done[u.id]!=null).length,done=id=>st.done[id]!=null;
const errors=()=>qs.filter(q=>st.ans[q.id]&&!st.ans[q.id].ok);
const currentErrors=()=>errors().filter(q=>q.c===nextExam()?.id);
const pending=()=>plan.slice(0,Math.max(0,today)).flat().filter(id=>!done(id)&&bookFor(id).id!=='edu'&&!isPast(bookFor(id)));
const bookFor=id=>BOOKS[units[id]?.c||id.split('-')[1]];
const firstTask=()=>[...pending(),...(plan[today]||[])].find(id=>!done(id)&&!isPast(bookFor(id)));
const chaptersOf=b=>[...new Set(b.units.map(u=>u.chapter))];
const subjectSets=arr=>[...new Set(arr.map(id=>units[id]?.c||id))].map(key=>arr.filter(id=>(units[id]?.c||id)===key));
const pagesOf=us=>us[0].pages.split('–')[0]+'–'+us.at(-1).pages.split('–').at(-1);
const chapterOf=u=>BOOKS[u.c].units.filter(x=>x.chapter===u.chapter);
const portion=u=>BOOKS[u.c].units.filter(x=>x.day===u.day);
function planRows(arr){
 return subjectSets(arr).map(group=>{
  const u=units[group[0]];if(!u)return task(group[0]);
  const b=BOOKS[u.c],us=group.map(id=>units[id]),minutes=group.filter(id=>!done(id)).length*20;
  const cs=[...new Set(us.map(t=>t.chapter))];
  return '<a class="task" href="#portion/'+u.id+'">'+img(b)+'<span class="grow"><b>'+b.short+(b.id==='music'?' · نظري':'')+'</b><small>'+cs.map(c=>cs.length>1?c.split(' · ')[0]:c).join('، ')+' · ص <bdi dir="rtl">'+n(pagesOf(us)).replace('–',' إلى ')+'</bdi></small><small class="topics">'+us.map(x=>x.title).join(' · ')+'</small></span><span class="duration">'+(minutes?ic('time',16)+n(minutes)+' د':ic('check')+' تم')+'</span></a>'
 }).join('')
}

function img(b,c='pic'){return '<span class="'+c+'" style="--bg:'+b.bg+'"><img src="assets/'+b.id+'.webp" alt=""></span>'}
function modal(title,body,cl=''){dlg.className=cl;dlg.innerHTML='<div class="row"><h2>'+title+'</h2>'+btn(ic('close'),'close','circle','','aria-label="إغلاق"')+'</div>'+body;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
function drawHeader(tab){
 $('nav').innerHTML=nav.map(([path,title])=>link(title,path,tab===path?'active':'',path)).join('');
 $('#tools').innerHTML=btn(ic('find',22),'search','circle','','aria-label="ابحث في الملخصات"')+btn('<bdi class="tick"></bdi>','timer','timer','timer','aria-label="مؤقت التركيز"')+link('<span aria-label="تقدّمي" role="img">'+ic('stats',20)+'</span>','stats','avatar');tick();
}
const subjectWarning=b=>b.id==='growth'?'<div class="hintline growthNote">'+ic('check')+'كتاب د. رضا مسعد الجمال · المقرر هنا الفصول من الأول للرابع فقط، حتى ص ١٤٨ من الملف.</div>':'';
const order22=[1,2,3,4,5],mins22=[0,40,25,30,25,35],pause22=[2,4,5],essayBank={};
const teach22=ch=>night[ch-1],edu=BOOKS.edu,groups22=chaptersOf(edu);
const chapterNo=u=>groups22.indexOf(u.chapter)+1;
const topic22=ch=>groups22[ch-1].split(' · ')[0],parts22=ch=>edu.units.filter(u=>chapterNo(u)===ch);
const done22=ch=>parts22(ch).every(u=>done(u.id));
const toStudy22=()=>order22.find(ch=>!done22(ch));
const errors22=()=>errors().filter(q=>q.c==='edu');
const essayId=(ch,i)=>'e22-'+ch+'-'+i;
night.forEach(c=>c.essays.forEach(([q,a,ref],i)=>{
 const id=essayId(c.ch,i);essayBank[id]={id,recall:[esc(q),esc(a)],ch:c.ch,ref}
}));
const essayFor=id=>essayBank[id]||units[id];
function set22(ch,mock=false){
 const a=parts22(ch).flatMap(u=>u.q);
 const ix=[0,1,4,5,8,9,12,ch===5?14:13];
 return a.filter((q,i)=>ix.includes(i)!==mock)
}
function mock22(){
 const count=Number(st.round22)||0;
 const selected=night.flatMap(c=>count?shuffle(parts22(c.ch).flatMap(u=>u.q)).slice(0,8):set22(c.ch,true));
 openSet(shuffle(selected),'تجريبي العلوم التربوية',{exam:'edu',essays:[1,5].map(ch=>essayId(ch,count%10))})
}
const active22=()=>st.sess?.exam==='edu'||st.sess?.ids?.every(id=>Qs[id]?.c==='edu');
function start22(){
 const next=toStudy22();
 if(active22())return btn('كمّل المحاولة','resume','solid','play');
 if(next)return link(next===1?'ابدأ الفصل الأول':'كمّل '+topic22(next),'night/'+next,'solid','play');
 return link(done('mock-edu')?'راجع النتيجة والأخطاء':'افتح الامتحان التجريبي','night/end','solid','quiz')
}
function next22(ch){
 const next=order22[order22.indexOf(ch)+1];
 return link((pause22.includes(ch)?'بعد ٥ دقايق راحة · ':'')+(next?topic22(next):'التجريبي'),'night/'+(next||'end'),'soft','play')
}
function overview22(compact=false){
 const finished=order22.filter(done22).length+Number(done('mock-edu'))+Number(done('review-edu'));
 const cards=order22.map((ch,i)=>{
  const ok=done22(ch),essay=teach22(ch).essays.length;
  return '<a class="task step22 '+(ok?'finished':'')+'" href="#night/'+ch+'"><span class="num22">'+(ok?ic('check'):n(i+1))+'</span><span class="grow"><b>'+groups22[ch-1]+'</b><small>'+(essay?'١٠ مقالي بالنماذج · ':'')+'٨ صح وخطأ</small></span><span class="duration">'+n(mins22[ch])+' د</span></a>'+(pause22.includes(ch)?'<div class="pause22">'+ic('time',15)+' راحة ٥ دقايق</div>':'')
 }).join('');
 const section='<section class="card today night22"><div class="row"><div><h2>'+(compact?'خطة الثلاثاء ٢٢ ديسمبر':'العلوم التربوية · الثلاثاء ٢٢ ديسمبر')+'</h2><small>٤ ساعات ونص شاملة ٣ فترات راحة والتجريبي</small></div><strong class="count22">'+n(finished)+' من ٧</strong></div>'+(compact?week(7):'')+bar(finished,7)+'<p>ذاكر بالترتيب من الأول للخامس. هتلاقي المقالي مع الأول ومع الخامس. في كل فصل اقرأ الملخّص، واقفل الشرح وجرّب تجاوب من ذاكرتك. الامتحان الأربعاء ٢٣ ديسمبر من ٩ إلى ١٠:٣٠ صباحًا.</p>'+(active22()?'<div class="actions">'+btn('كمّل المحاولة','resume','solid','play')+'</div>':'')+cards+
 '<a class="task step22" href="#night/end"><span class="num22">'+(done('mock-edu')?ic('check'):'٦')+'</span><span class="grow"><b>امتحان تجريبي كامل</b><small>٤٠ صح وخطأ ومقالي من الأول وآخر من الخامس</small></span><span class="duration">٩٠ د</span></a>'+
 '<a class="task step22" href="#night/fix"><span class="num22">'+(done('review-edu')?ic('check'):'٧')+'</span><span class="grow"><b>تصحيح الأخطاء ومراجعة المقالي</b><small>ارجع للسبب وجرّب تاني</small></span><span class="duration">١٠ د</span></a></section>';
 return compact?section:'<div class="reading">'+crumbs(edu)+section+'<div class="actions blocktitle">'+link('جداول المراجعة','review/edu','soft','stack')+link('تدريب صح وخطأ','quiz/edu','soft','quiz')+'</div></div>'
}
function essays22(ch,solo=false){
 const chapter=teach22(ch),title=topic22(ch);
 const list=chapter.essays.map(([q,a,ref],i)=>{
  const id=essayId(ch,i),val=st.drafts22?.[id]||'';
  return '<details class="essay22'+(i<2?' priority22':'')+'"><summary><span class="num22">'+n(i+1)+'</span><span class="grow"><small>'+esc(ref)+'</small>'+esc(q)+'</span></summary><div class="write22"><label for="'+id+'">جاوب بصوتك أو اكتب رؤوس أقلامك</label><textarea id="'+id+'" data-draft="'+id+'" placeholder="إجابتك بتتحفظ على الجهاز ده…">'+esc(val)+'</textarea><details><summary>اكشف نموذج الإجابة</summary><p>'+esc(a)+'</p></details></div></details>'
 }).join('');
 const pack='<section class="card blocktitle night22" id="essays22"><div class="hint">'+ic('note',18)+' '+title+' · مطلوب سؤال واحد في الامتحان</div><h2>١٠ أسئلة مقالية محتملة</h2><p>ابدأ بأول سؤالين. دول مقالي آخر الفصل في الكتاب، والثالث للمناقشة. السبعة الباقيين للتدريب على أفكار الفصل. الأولوية دي للتمرّن ومفيش ضمان لصيغة الامتحان.</p>'+list+'</section>';
 return solo?'<div class="reading">'+link('ملخّص '+title,'night/'+ch,'link','book')+pack+practice22(ch)+'</div>':pack
}
function practice22(ch){
 return '<section class="card blocktitle night22"><h2>اختبر نفسك في '+topic22(ch)+'</h2><p>جاوب على ٨ عبارات. بعد كل إجابة هتشوف التصحيح والسبب وصفحة الملف. إتمام الأسئلة بيسجّل الفصل في الخطة.</p><div class="actions">'+btn('ابدأ صح وخطأ','rapid:'+ch,'solid','quiz')+next22(ch)+'</div></section>'
}
function chapter22(ch){
 const c=teach22(ch),has=c.essays.length>0,us=parts22(ch);
 const byTime={1:'١٧ دقيقة للشرح، ١٥ للمقالي، ٨ للصح والخطأ.',5:'١٤ دقيقة للشرح، ١٣ للمقالي، ٨ للصح والخطأ.',2:'١٧ دقيقة للشرح والمقارنة، و٨ للصح والخطأ.',3:'٢٢ دقيقة للشرح وترتيب التواريخ، و٨ للصح والخطأ.',4:'١٧ دقيقة للشرح وربط كل وسيط بمثال، و٨ للصح والخطأ.'};
 const details='<details class="card blocktitle deeper22"><summary>لو محتاج شرح أطول أو ملاحظاتك القديمة</summary>'+us.map(u=>link(u.title,'read/'+u.id,'task','book')).join('')+'</details>';
 return '<div class="reading"><div class="crumbs">'+link('خطة ٤ ساعات ونص','night')+'<span>/</span>'+topic22(ch)+'</div><section class="card intro22"><div class="hint">'+ic('time',17)+' '+n(mins22[ch])+' دقيقة · ص '+n(pagesOf(us)).replace('–',' إلى ')+' من الملف</div><h1>'+groups22[ch-1]+'</h1><p>'+byTime[ch]+(has?' اكتب إجابة من ذاكرتك لأول سؤالين، وسمّع الباقي بسرعة.':'')+'</p><div class="actions">'+(has?btn('١٠ مقالي بإجاباتها','jumpEssay','solid','note'):'')+btn('٨ صح وخطأ','rapid:'+ch,'soft','quiz')+btn('مؤقت '+n(mins22[ch])+' د','focus22:'+mins22[ch],'soft','timer')+'</div></section>'+
 '<div class="row tools22"><h2>ملخّص الفصل</h2><div class="actions">'+btn('أ +','size:1','circle','','aria-label="تكبير الخط"')+btn('أ −','size:-1','circle','','aria-label="تصغير الخط"')+'</div></div>'+
 '<article class="card quick22" style="--scale:'+st.size+'px"><div class="explain">'+c.sections.map(([h,v])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(v)+'</p></section>').join('')+'</div><div class="actions">'+btn('اخفِ الشرح','hide22','link','book')+link('رجوع للخطة','night')+'</div></article>'+(has?essays22(ch):'')+practice22(ch)+details+'</div>'
}
function end22(fix=false){
 const errs=errors22(),last=st.last22,active=st.sess?.exam==='edu';
 const box='<section class="card night22"><h2>التجريبي · ٩٠ دقيقة</h2><p>٤٠ عبارة صح وخطأ، وبعدها سؤال مقالي من الأول وسؤال من الخامس. وزّعنا العبارات بالتساوي للتدريب، ٨ من كل فصل. التوزيع الحقيقي ممكن يختلف.</p><p>جرّب ٤٠ دقيقة للعبارات، و٢٠ لكل مقالي، و١٠ لمراجعة إجاباتك. الوقت بيستمر لو خرجت. الدرجة الآلية للصح والخطأ فقط، وبعد التسليم قارن المقالين بنماذجهم.</p>'+btn(active?'كمّل التجريبي':last?'ابدأ محاولة جديدة':'ابدأ الـ٩٠ دقيقة',active?'resume':'mock:edu','solid wide','timer')+'</section>';
 const feedback='<section class="card night22"><h2>آخر ١٠ دقايق · التصحيح</h2>'+(last?'<p>آخر تجريبي · '+n(last.score)+' من ٤٠ في الصح والخطأ. راجع النقاط اللي نسيتها في المقالين.</p>'+btn('إجاباتي ونماذج المقالي','last22','soft wide','note'):'<p>بعد التسليم، هتلاقي هنا نتيجتك وإجاباتك في التجريبي.</p>')+'<p>أخطاء العلوم التربوية المتبقية · '+n(errs.length)+'</p><div class="actions">'+(errs.length?btn('أعد العبارات الغلط','errors22','solid','redo'):'')+btn(done('review-edu')?'إلغاء إتمام المراجعة':'خلصت التصحيح','finish:review-edu','soft','check')+'</div></section>';
 return '<div class="reading">'+link('خطة ليلة الامتحان','night','link','calendar')+'<div class="end22">'+(fix?feedback+box:box+feedback)+'</div></div>'
}
function train22(){
 const sess=st.sess,errs=errors22();
 const desc='٨٠ عبارة صح وخطأ، و٢٠ سؤال مقالي بنماذج إجابة للفصلين الأول والخامس.';
 return heading('تدريب العلوم التربوية',desc)+(sess?'<div class="row card ongoing"><div><h3>عندك محاولة مفتوحة</h3><small>'+esc(sess.label)+' · '+n(sess.i+1)+' من '+n(sess.ids.length+(sess.essays?.length||0))+'</small></div>'+btn('كمّل','resume','solid','play')+'</div>':'')+
 '<div class="dash"><section class="card setup"><h2>صح وخطأ</h2>'+dropdown('qcourse',[...courses.map(b=>[b.id,b.short]),['mixed','كل المواد']],qcourse,'المادة')+
 dropdown('chapter22',[['all','الفصول الخمسة'],...night.map(c=>[''+c.ch,groups22[c.ch-1]])],'all','منين تحب تحل؟')+dropdown('qlen',[[8,'٨ عبارات'],[16,'١٦ عبارة'],['all','كل عبارات الاختيار']],8,'عدد العبارات')+
 '<p>التصحيح بعد كل إجابة. لو عايز تحتفظ بأسئلة التجريبي لوقتها، ابدأ من الخطة.</p>'+btn('ابدأ التدريب','start22','solid wide','play')+'<div class="actions blocktitle">'+link('خطة ٤ ساعات ونص','night','link','book')+'</div></section>'+
 '<aside><section class="card"><h3>امتحان تجريبي</h3><p>٤٠ صح وخطأ ومقالي من كل من الأول والخامس</p>'+link('افتح التجريبي','night/end','soft wide','timer')+'</section><section class="card"><h3>تدرّب على المقالي</h3><div class="actions blocktitle">'+link('١٠ من الأول','essays/1','soft')+link('١٠ من الخامس','essays/5','soft')+'</div></section><section class="card"><h3>دفتر أخطاء المادة</h3><p>جرّب تاني بعد ما تراجع التفسير.</p>'+btn('راجع الغلط ('+n(errs.length)+')','errors22','soft wide','redo',errs.length?'':'disabled')+(st.last22?link('آخر نتيجة','night/fix','link'):'')+'</section></aside></div>'
}

function hero(){
 const b=nextExam(),up=firstTask(),h=now.hr<5||now.hr>=17?'مساء':'صباح',remain=b?b.day-today:0;
 const sub=today===7?'بكرة الساعة ٩ صباحًا امتحان <strong>'+edu.short+'</strong>. خطتك ٤ ساعات ونص بالمراجعة والتجريبي.':today<firstDay?'بداية المذاكرة <strong>'+wd(firstDay)+' '+dt(firstDay)+'</strong>. خصّص ٤ ساعات ونص للعلوم التربوية.':b?(remain>0?'فاضل <strong>'+span(remain)+'</strong> على امتحان <strong>'+b.short+'</strong>':(now.m<540?'امتحان '+b.short+' النهارده الساعة ٩ صباحًا.':'امتحان '+b.short+' لحد الساعة ١٠:٣٠.')):'خلصت فترة الامتحانات. كل الموضوعات والتدريبات لسه متاحة.';
 const cta=today===7?start22():b?.day===today?link('راجع قبل الامتحان','review/'+b.id,'solid','book'):today<firstDay?link('شوف أول يوم','calendar/plan','solid','calendar'):st.sess?btn('كمّل التدريب','resume','solid','play'):up?btn(doneList().length?'كمّل المذاكرة':'ابدأ المذاكرة','planned:'+up,'solid','book'):(due().length?btn('راجع اللي ذاكرته','due','solid','redo'):link(today<=32?'افتح المواد':'راجع المواد','books','solid','books'));
 return '<section class="hero"><div class="heroText"><div class="date">'+ic('calendar',18)+wd(today)+'، '+dt(today,true)+'</div><h1>'+h+' <span>الخير<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10 Q50 -2 97 8" stroke="#ffb524" stroke-width="5" fill="none" stroke-linecap="round"/></svg></span>!</h1><p>'+sub+'</p>'+cta+'</div><div class="art"><div class="orbit"></div><img src="assets/desk.webp" alt="كتب وقبعة تخرّج وساعة وكراسة" fetchpriority="high"><i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><i class="spark s4"></i></div></section>'
}
const doneList=()=>all.filter(u=>done(u.id));
let sel=clamp(today),calendarView='exams',qcourse=nextExam()?.id||'edu',mode='short',qtype='any',filter='all';
function week(d){
 const start=Math.max(firstDay,Math.min(26,d-3));
 return '<div class="week">'+Array.from({length:7},(_,i)=>{let k=start+i,isexam=courses.some(b=>b.day===k);
 return btn('<small>'+(k===today?'اليوم':k===today+1?'بكرة':wd(k).replace(/^ال/,''))+'</small><b>'+daynum(k)+'</b><i></i>','pick:'+k,(k===d?'chosen ':'')+(isexam?'examday ':'')+(plan[k].length&&plan[k].every(done)?'daydone':''),'','aria-pressed="'+(k===d)+'" aria-label="'+(k===today?'النهارده، ':k===today+1?'بكرة، ':'')+wd(k)+' '+dt(k)+(isexam?' يوم امتحان':'')+'"')}).join('')+'</div>'
}
const taskMins=id=>units[id]?.c==='edu'?Math.floor(mins22[chapterNo(units[id])]/chapterOf(units[id]).length)+(chapterOf(units[id]).indexOf(units[id])<mins22[chapterNo(units[id])]%chapterOf(units[id]).length?1:0):units[id]?20:id.startsWith('mock-')?90:25;
function task(id,compact=false){
 const u=units[id],b=bookFor(id),rev=id.startsWith('review-'),ok=done(id);
 const t=u?u.title:(rev?'جداول المراجعة النهائية':'امتحان تجريبي شامل');
 return '<button class="task '+(ok?'finished':'')+'" data-act="task:'+id+'">'+img(b)+'<span class="grow"><small>'+b.short+(u?' &nbsp;·&nbsp; '+u.chapter.split(' · ')[0]:'')+'</small><b>'+t+'</b></span><span class="duration">'+(ok?ic('check',17)+'تم':ic('time',16)+n(taskMins(id))+' د')+'</span></button>'
}
function examNotice(d){const b=courses.find(b=>b.day===d);return !b?'':'<div class="warn">'+ic('calendar')+'<div>امتحان '+b.short+' من ٩ إلى ١٠:٣٠ صباحًا. '+(d===32?'ده آخر امتحان.':'خلّي مهام اليوم لبعد الامتحان وفترة راحة.')+'</div></div>'}
function daily(d){
 if(d===7)return overview22(true);
 const arr=plan[d],groups=subjectSets(arr),count=groups.filter(g=>g.every(done)).length,total=groups.length,progress=pct(arr.filter(done).length,arr.length),mins=arr.filter(x=>!done(x)).reduce((a,id)=>a+taskMins(id),0),backlog=pending();
 const subtitle=mins?(n(mins)+' دقيقة تقريبًا'):arr.length?'اكتملت المهام':'آخر يوم';
 return '<section class="card today"><div class="row"><div><h2>'+(d===today?'خطة النهارده':d===today+1?'خطة بكرة':'خطة '+dt(d))+'</h2><small>'+(d===today||d===today+1?wd(d)+' '+dt(d)+' · ':'')+(total===0?'':new Set(arr.map(id=>bookFor(id).id)).size===1?'مادة واحدة &nbsp;·&nbsp; ':'مراجعة وحل &nbsp;·&nbsp; ')+subtitle+'</small></div><div class="ring" style="--fill:'+progress+'%"><b>'+n(progress)+'٪</b></div></div>'+week(d)+examNotice(d)+(d===today&&backlog.length?'<details class="past"><summary>لسه عندك '+n(backlog.length)+' من مهام الأيام اللي فاتت</summary>'+backlog.map(x=>task(x)).join('')+'</details>':'')+planRows(arr)+(d===today&&due().length?btn('استرجاع سريع · ٥ دقايق','due','soft wide','redo'):'')+'<div class="row bottom">'+(d===today&&d<32?btn('خطة بكرة','pick:'+(d+1),'soft'):d!==clamp(today)?btn(today<firstDay?'أول يوم':'خطة النهارده','pick:'+clamp(today),'soft'):'')+link('الخطة الكاملة','calendar/plan')+(arr.some(id=>units[id])?btn(d===today?'اختبار اليوم':d===today+1?'اختبار بكرة':'اختبار '+dt(d),'daily:'+d,'subtle','quiz'):'')+'</div></section>'
}
function examsCompact(){
 let upcoming=courses.filter(b=>!isPast(b));
 return '<section class="card exams"><div class="row"><h2>الامتحانات الجاية</h2>'+link('عرض الكل','calendar')+'</div>'+(upcoming.length?upcoming.slice(0,4).map((b,i)=>'<a href="#course/'+b.id+'" class="exrow"><span class="calnum '+(i===0?'nearest':'')+'"><b>'+daynum(b.day)+'</b><small>'+month(b.day)+'</small></span><div class="grow"><b>'+b.short+'</b><small>'+wd(b.day)+' &nbsp;·&nbsp; ٩ صباحًا</small></div><small class="delta '+(i===0?'soon':'')+'">'+delta(b.day)+'</small></a>').join(''):'<p>انتهت الامتحانات السبعة.</p>')+'<div class="caption">'+ic('time',17)+'كل امتحان مدته ساعة ونص</div></section>'
}
function home(){
 return hero()+(owner?'<div class="inviteBar"><small>اسمح لصاحبك بالدخول من متصفح واحد</small><button type="button" class="soft" data-invite>دعوة شخص</button></div>':'')+'<div class="shortcuts" aria-label="المواد السبعة">'+courses.map(b=>'<a href="#course/'+b.id+'"><img alt="" src="assets/'+b.id+'.webp"><span>'+b.short+'</span></a>').join('')+'</div><div class="dash"><div id="daily">'+daily(sel)+'</div><aside>'+examsCompact()+(currentErrors().length?btn('راجع أخطاء المادة الحالية ('+n(currentErrors().length)+')','currentErrors','soft wide','redo'):'')+'</aside></div>'
}
function tile(b){
 let k=courseDone(b);
 return '<a href="#course/'+b.id+'" class="card tile">'+img(b,'tilePic')+'<h3>'+b.short+'</h3><div class="row"><small>'+n(chaptersOf(b).length)+' فصول</small><small>'+n(pct(k,b.units.length))+'٪</small></div>'+bar(k,b.units.length)+'</a>'
}
function heading(title,sub='',act=''){return '<div class="row heading"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+act+'</div>'}
function library(){
 return heading('المواد الدراسية','٧ مواد و٣٥ فصل. افتح المادة واختار الفصل عشان تقرأ ملخصه وتحل أسئلته.',btn('ابحث في الموضوعات','search','soft','find'))+'<div class="tiles">'+courses.map(tile).join('')+'</div>'+subjectWarning(BOOKS.growth)+'<section class="card blocktitle"><h2>إزاي تذاكر الجزء؟</h2><p>اقرأ الفكرة والمثال في ٨ دقايق. اقفل الشرح وجاوب سؤال الاسترجاع بصوتك أو بالكتابة في ٤ دقايق. خصص آخر ٨ دقايق للأسئلة وتصحيح الغلط. خُد راحة قصيرة بين الجلسات. التوقيت تقديري، وممكن تضبط المؤقت من فوق.</p><p>تحت كل عنوان هتلاقي أرقام صفحات ملف الكتاب للمراجعة عند الحاجة. الأمثلة والتدريبات من إعداد المنصة. الخطة حسب الكتب المرفقة، مع استبعاد الفصل الخامس من كتاب د. رضا الجمال.</p></section>'
}
function crumbs(b,u){return '<div class="crumbs">'+link('المواد','books')+'<span>/</span>'+(u?link(b.short,'course/'+b.id):b.short)+(u?'<span>/</span>'+u.chapter.split(' · ')[0]:'')+'</div>'}
function course(b){
 const k=courseDone(b),next=b.units.find(u=>!done(u.id)),chapters=[...new Set(b.units.map(u=>u.chapter))];
 return crumbs(b)+'<section class="subject card"><div class="grow"><div class="hint">'+ic('calendar',17)+wd(b.day)+' '+dt(b.day,true)+' &nbsp;·&nbsp; '+delta(b.day)+'</div><h1>'+b.name+'</h1><p>'+b.focus+'</p><div class="actions">'+(b.id==='edu'?link('خطة ٤ ساعات ونص','night','solid','book'):next?btn(k?'كمّل المذاكرة':'ابدأ الفصل الأول','whole:'+next.id,'solid','book'):'')+link(b.id==='music'?'أسئلة تحريرية':'تدرّب','quiz/'+b.id,'soft','quiz')+link('جداول المراجعة','review/'+b.id,'soft','stack')+link('بطاقات الاسترجاع','cards/'+b.id,'soft','book')+'</div></div>'+img(b,'largepic')+'</section>'+subjectWarning(b)+(b.id==='arabic'?'<div class="warn">'+ic('star')+'<div>حسب مراجعة المحاضرة، اتدرّب على ٤٠ سؤال موضوعي وسؤالين مقاليين. ابدأ بالقواعد والبلاغة، وخلي معاك شاهدين من شعر الأطفال. '+link('شوف توجيهات الدكتور','review/arabic')+'</div></div>':'')+'<div class="columns"><section>'+chapters.map(ch=>{
 const us=b.units.filter(x=>x.chapter===ch),id=us[0].id;
 return '<section class="card chapter"><div class="row"><h3>'+ch+'</h3>'+(us.every(u=>done(u.id))?ic('check'):'')+'</div><small>صفحات الملف <bdi dir="rtl">'+n(pagesOf(us)).replace('–',' إلى ')+'</bdi> &nbsp;·&nbsp; '+n(us.flatMap(x=>x.q).length)+' سؤال</small><div class="actions">'+link('ملخص الفصل كامل','chapter/'+id,'solid','book')+(b.id==='edu'?btn('٨ صح وخطأ','rapid:'+chapterNo(us[0]),'soft','quiz')+([1,5].includes(chapterNo(us[0]))?link('١٠ مقالي','essays/'+chapterNo(us[0]),'soft','note'):''):btn('أسئلة الفصل','chquiz:'+id,'soft','quiz'))+'</div><details><summary>موضوعات الفصل</summary>'+us.map(u=>'<a class="lessonrow" href="#read/'+u.id+'"><span class="grow"><b>'+u.title+'</b><small>ص <bdi dir="rtl">'+n(u.pages).replace('–',' إلى ')+'</bdi></small></span>'+(done(u.id)?ic('check'):st.marks[u.id]?ic('bookmark',17,true):'')+'<small>'+dt(u.day)+'</small></a>').join('')+'</details></section>'
 }).join('')
+'</section><aside><div class="card"><h3>تقدّمك في المادة</h3><div class="row"><p>'+n(k)+' من '+n(b.units.length)+' جزء</p><b>'+n(pct(k,b.units.length))+'٪</b></div>'+bar(k,b.units.length)+'<p>'+n(chapters.length)+' فصول &nbsp;·&nbsp; '+n(b.q.length)+' سؤال موضوعي</p><hr><h3>مجهود '+b.level+'</h3><p>'+b.reason+'</p>'+btn('امتحان تجريبي','mock:'+b.id,'soft wide','timer')+'</div></aside></div>'
}
function savedBtn(u){return btn(st.marks[u.id]?'محفوظ':'احفظ الجزء','mark:'+u.id,'subtle','bookmark')}
function lesson(u,embedded=false){
 const b=BOOKS[u.c],q=u.recall;
 if(!embedded){st.last=u.id;save()}
 const figure=(u.id==='sport-12'?'<img class="diagram" alt="رسم توضيحي للأوضاع الخمسة والانبطاح" src="'+pose+'">':'');
 const html='<div class="reading">'+crumbs(b,u)+'<div class="lessonTop row"><div>'+savedBtn(u)+'</div><div class="actions">'+btn('أ +','size:1','circle','','aria-label="كبّر الخط"')+btn('أ −','size:-1','circle','','aria-label="صغّر الخط"')+btn('اختبرني','practice:'+u.id,'solid','quiz')+'</div></div><article class="card" style="--scale:'+st.size+'px"><small class="hint">'+u.chapter+'</small><h1>'+u.title+'</h1><div class="caption">'+ic('book',17)+'صفحات الملف <bdi dir="rtl">'+n(u.pages).replace('–',' إلى ')+'</bdi> &nbsp;·&nbsp; '+n(u.q.length)+' أسئلة &nbsp;·&nbsp; ٢٠ دقيقة مع التطبيق</div><p class="intro">'+u.intro+'</p><div class="explain">'+u.blocks.map(([k,v])=>'<section><h2>'+k+'</h2><p>'+v+'</p></section>').join('')+'<section class="example"><h3>'+ic('sun')+' مثال تطبيقي</h3><p>'+u.example+'</p></section>'+figure+'</div><section class="retrieval"><div class="row"><h2>جرّب تفتكر</h2>'+btn('اخفِ الشرح','hide','link')+'</div><p>'+q[0]+'</p><textarea data-note="'+u.id+'" placeholder="جاوب بصوتك أو اكتب هنا، وإجابتك هتتحفظ تلقائيًا." aria-label="إجابتك وملاحظاتك">'+esc(st.notes[u.id])+'</textarea><details><summary>قارن بالإجابة النموذجية</summary><p>'+q[1]+'</p></details></section><div class="actions footact">'+btn('ابدأ أسئلة الجزء','practice:'+u.id,'solid','quiz')+btn(done(u.id)?'إلغاء إتمام الجزء':'وصلت لحد هنا','finish:'+u.id,'soft',done(u.id)?'redo':'check')+'</div><small>إكمال الأسئلة بيسجّل الجزء تلقائيًا. هتلاقي أي إجابة غلط في صفحة التدريب.</small></article><div class="row bottom">'+link('فصول المادة','course/'+u.c)+(b.units[u.j+1]?link('الموضوع التالي','read/'+b.units[u.j+1].id):link('راجع المادة','review/'+u.c))+'</div></div>'
 if(embedded)return '<div id="at-'+u.id+'" class="unitblock">'+html.slice(html.indexOf('<article'),html.indexOf('</article>')+10).replace('<h1>','<h2 class="topicTitle">').replace('</h1>','</h2>').replace('<div class="actions footact">','<div class="actions footact">'+savedBtn(u))+'</div>';
 return html

}

function fullPage(u,isDaily){
 if(u.c==='edu')return isDaily?overview22():chapter22(chapterNo(u));
 const b=BOOKS[u.c],us=isDaily?portion(u):chapterOf(u),start=us[0].id;
 const cs=[...new Set(us.map(t=>t.chapter))],finish=us.every(x=>done(x.id));
 const action=btn(isDaily?'أسئلة الجزء المطلوب':'أسئلة الفصل',(isDaily?'partquiz:':'chquiz:')+start,'solid','quiz');
 return '<div class="reading">'+crumbs(b)+'<section class="card outlinecard"><div class="hint">'+(isDaily?'خطة '+dt(u.day)+' · '+b.short:b.name)+'</div><h1>'+cs.join('، ')+'</h1><small>صفحات الملف <bdi dir="rtl">'+n(pagesOf(us)).replace('–',' إلى ')+'</bdi> &nbsp;·&nbsp; '+n(us.length*20)+' دقيقة تقريبًا مع الحل</small><div class="contents">'+us.map(x=>btn((done(x.id)?ic('check'):ic('book',16))+x.title,'scroll:'+x.id,'textbtn')).join('')+'</div><div class="actions">'+action+(isDaily?cs.map(ch=>link('ملخص '+ch.split(' · ')[0]+' كامل','chapter/'+us.find(t=>t.chapter===ch).id,'soft')).join(''):'')+btn('أ +','size:1','circle','','aria-label="كبّر الخط"')+btn('أ −','size:-1','circle','','aria-label="صغّر الخط"')+'</div></section>'+us.map(x=>lesson(x,true)).join('')+'<section class="card blocktitle"><h3>'+(isDaily?'اختبر نفسك في الجزء المطلوب':'ثبّت معلوماتك في الفصل')+'</h3><div class="actions">'+action+link('ارجع للمادة','course/'+b.id,'soft')+link('خطة اليوم','home','link')+'</div></section></div>'
}
function review(b){
 const rid='review-'+b.id;
 return crumbs(b)+heading('مراجعة '+b.short,'غطّي العمود الأخير وحاول تفتكر الإجابة. اضغط على أي صف مخفي عشان تكشفه لوحده.',btn('اخفِ الإجابات','cover','soft','book'))+subjectWarning(b)+(b.id==='edu'?'<div class="actions blocktitle">'+link('مقالي الأول','essays/1','soft')+link('مقالي الخامس','essays/5','soft')+link('خطة ليلة الامتحان','night','solid')+'</div>':'')+b.tables.map(t=>'<section class="card tablecard"><div class="row"><h3>'+t.title+'</h3><small>ص <bdi dir="ltr">'+n(t.pages)+'</bdi></small></div><table><thead><tr>'+t.headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td><button data-act="uncover" class="answercell"><span>'+r[2]+'</span></button></td></tr>').join('')+'</tbody></table></section>').join('')+'<div class="actions">'+btn(done(rid)?'إلغاء إتمام المراجعة':'أنهيت المراجعة','finish:'+rid,'soft','check')+btn('امتحان تجريبي','mock:'+b.id,'solid','timer')+'</div>'
}
let cardIndex=0,cardSet=[],again=[];
function flash(b){
 if(!cardSet.length){cardSet=shuffle(b.units);cardIndex=0;again=[]}
 const u=cardSet[cardIndex];
 return '<div class="reading">'+crumbs(b)+heading('بطاقات الاسترجاع',n(cardIndex+1)+' من '+n(cardSet.length)+' &nbsp;·&nbsp; جاوب بصوتك قبل ما تقلب البطاقة.')+'<button class="flash" data-act="flip"><span class="front"><small>'+u.title+'</small><b>'+u.recall[0]+'</b><small>'+ic('redo',16)+' اضغط لعرض الإجابة</small></span><span class="back"><small>الإجابة النموذجية</small><span>'+u.recall[1]+'</span></span></button><div class="row bottom">'+btn('عايز أراجعها','recard:repeat','soft','redo')+btn('فاكرها','rec_confirm','solid','check')+'</div><p class="center">'+link('شرح الجزء','read/'+u.id)+'</p></div>'
}
function flashAdvance(repeat){
 if(repeat)again.push(cardSet[cardIndex]);
 const b=BOOKS[cardSet[0].c];cardIndex++;
 if(cardIndex>=cardSet.length){
  if(!again.length){app.innerHTML='<div class="reading">'+crumbs(b)+'<section class="card center">'+img(b,'tilePic')+'<h2>راجعت كل البطاقات</h2><p>جرّب دلوقتي أسئلة متنوعة على المادة.</p>'+link('ابدأ التدريب','quiz/'+b.id,'solid')+'</section></div>';cardSet=[];return}
  cardSet=again;again=[];cardIndex=0;say('هنكرر البطاقات اللي محتاجة مراجعة')
 }
 app.innerHTML=flash(b)
}
function schedule(view){
 calendarView=view==='plan'?'plan':'exams';
 return heading('جدولك الدراسي','من '+wd(firstDay)+' '+dt(firstDay,true)+' لحد السبت ١٦ يناير ٢٠٢٧، بتوقيت القاهرة.',btn('أضف الامتحانات للتقويم','exportCal','soft','calendar'))+'<div class="tabs">'+link('الامتحانات','calendar',calendarView==='exams'?'sel':'')+link('خطة كل يوم','calendar/plan',calendarView==='plan'?'sel':'')+'</div>'+(calendarView==='plan'?dailyPlan():'<div class="hintline">'+ic('time')+'كل الامتحانات من ٩:٠٠ إلى ١٠:٣٠ صباحًا. الفاصل محسوب من غير يومي الامتحان.</div><div class="calgrid">'+courses.map((b,i)=>'<a href="#course/'+b.id+'" class="card examinfo '+(isPast(b)?'pastExam':'')+'"><div class="row">'+img(b)+'<div class="grow"><small>'+wd(b.day)+' '+dt(b.day,true)+'</small><h3>'+b.name+'</h3></div><span class="badge">'+delta(b.day)+'</span></div><div class="meta"><small>'+(i?'الفاصل &nbsp; '+span(b.gap)+' كاملة':span(b.gap)+' من بداية الخطة')+'</small><small>مجهود '+b.level+'</small></div><p>'+b.reason+'</p></a>').join('')+'</div><p>مستوى المجهود تقدير مبني على حجم المحتوى ونوع التطبيق والفاصل بين الامتحانات. افتح أي مادة عشان تشوف دروسها.</p>'+subjectWarning(BOOKS.growth))
}
function dailyPlan(){
 return '<div class="hintline">'+ic('calendar')+'العلوم التربوية فقط الثلاثاء ٢٢ ديسمبر. ذاكر الفصول بالترتيب من الأول للخامس، وبعدها حلّ التجريبي. وقت الثلاثاء شامل الراحة. بعد كل امتحان وفترة راحة تبدأ المادة اللي بعدها. آخر يوم قبل كل امتحان فيه مراجعة وامتحان تجريبي؛ العربي والنمو فيهما كمان آخر أجزاء الشرح لضيق الفاصل. وقت باقي الأيام من غير الراحة. راجع أخطاء المادة الحالية بين الجلسات.</div><div class="reading planlist">'+(pending().length?'<details class="card"><summary>مهام فاتتك لمواد لسه امتحانها مجاش ('+n(pending().length)+')</summary>'+pending().map(id=>task(id)).join('')+'</details>':'')+plan.map((arr,d)=>{if(d<firstDay)return '';if(d===7)return '<details id="d7" class="card '+(today===7?'isToday':'')+'" '+(today===7?'open':'')+'><summary><span class="grow"><b>الثلاثاء ٢٢ ديسمبر</b><small>العلوم التربوية · ٥ فصول وتجريبي</small></span><small>٢٧٠ د</small></summary><p>١٥٥ دقيقة للفصول، ١٥ للراحة، ٩٠ للتجريبي و١٠ للتصحيح.</p>'+link('افتح خطة ليلة الامتحان','night','solid','book')+'</details>';let b=courses.find(x=>x.day===d);return '<details id="d'+d+'" class="card '+(d===today?'isToday':'')+'" '+(d===clamp(today)?'open':'')+'><summary><span class="grow"><b>'+(d===today?'النهارده · ':d===today+1?'بكرة · ':'')+wd(d)+' '+dt(d)+'</b><small>'+(b?'امتحان '+b.short+' &nbsp; ':'')+[...new Set(arr.map(id=>bookFor(id).short))].join('، ')+'</small></span><small>'+n(arr.reduce((a,id)=>a+taskMins(id),0))+' د</small></summary>'+examNotice(d)+planRows(arr)+(arr.some(x=>units[x])?btn(d===today?'اختبار اليوم':d===today+1?'اختبار بكرة':'اختبار '+dt(d),'daily:'+d,'soft','quiz'):'')+'</details>'}).join('')+'</div>'
}
function stats(){
 let seen=qs.filter(q=>st.ans[q.id]),right=seen.filter(q=>st.ans[q.id].ok).length,marked=all.filter(u=>st.marks[u.id]),notes=all.filter(u=>st.notes[u.id]?.trim()),k=doneList().length;
 return heading('تقدّمك','متابعة الموضوعات وآخر إجابة لكل سؤال، حتى لو حلّيته أكتر من مرة.')+'<div class="metrics">'+[['أجزاء مكتملة',n(k)+' / '+n(all.length)],['أسئلة اتحلّت',n(seen.length)],['دقّة آخر إجاباتك',seen.length?n(pct(right,seen.length))+'٪':'—'],['أخطاء للمراجعة',n(errors().length)]].map(([a,x])=>'<div class="card"><b>'+x+'</b><small>'+a+'</small></div>').join('')+'</div><div class="columns"><section class="card"><h2>متابعة المواد</h2>'+courses.map(b=>{let a=b.q.filter(q=>st.ans[q.id]),err=a.filter(q=>!st.ans[q.id].ok);return '<a class="lessonrow" href="#course/'+b.id+'">'+img(b)+'<div class="grow"><b>'+b.short+'</b><small>'+n(courseDone(b))+' من '+n(b.units.length)+' جزء &nbsp;·&nbsp; '+n(a.length)+' سؤال &nbsp;·&nbsp; أخطاء '+n(err.length)+'</small>'+bar(courseDone(b),b.units.length)+'</div></a>'}).join('')+'</section><aside><div class="card"><h3>نتائج آخر التدريبات</h3>'+(st.history.slice(0,8).map(h=>'<p class="row"><span>'+esc(h.label)+'<small>'+dt(h.day)+'</small></span><bdi>'+n(h.score)+' / '+n(h.count)+'</bdi></p>').join('')||'<p>أول ما تخلّص تدريب هتلاقي نتيجتك هنا.</p>')+btn('مراجعة الأخطاء','errors','soft wide','redo')+'</div></aside></div><div class="dash"><div class="card"><h2>المحفوظات</h2>'+(marked.map(u=>task(u.id)).join('')||'<p>اضغط على «احفظ الجزء» عشان ترجع له بسرعة.</p>')+'<hr><h3>ملاحظاتك</h3>'+(notes.map(u=>'<details><summary>'+u.title+'</summary><p class="break">'+esc(st.notes[u.id])+'</p>'+link('افتح الجزء','read/'+u.id)+'</details>').join('')||'<p>إجاباتك المكتوبة في الموضوعات هتظهر هنا.</p>')+'</div><div class="card"><h3>احتفظ بنسخة من تقدّمك</h3><p>النتائج والملاحظات بتتحفظ في المتصفح على الجهاز ده. النسخة ما بتشملش امتحان لسه مفتوح. عشان تنقلها لموبايل أو كمبيوتر تاني، نزّل نسخة وافتحها عليه من هنا.</p><div class="actions">'+btn('تنزيل نسخة','backup','soft','download')+btn('استيراد','import','subtle')+'</div><input id="import" type="file" accept=".json" hidden></div></div>'
}
function dropdown(id,opts,selected,label){
 return '<label>'+label+'<div class="select"><select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+t+'</option>').join('')+'</select>'+ic('down',16)+'</div></label>'
}
function pool(){return (qcourse==='mixed'?qs:BOOKS[qcourse].q).filter(q=>qtype==='any'||(qtype==='tf'?q.o.length===2:q.o.length>2))}
const due=()=>all.filter(u=>done(u.id)&&u.c===nextExam()?.id&&[1,3,7].includes(today-st.done[u.id])).flatMap(u=>u.q);
function trainer(){
 if(qcourse==='edu')return train22();
 let b=BOOKS[qcourse],errs=errors(),sess=st.sess;
 return heading('ساحة التدريب',n(qs.length)+' سؤال بتصحيح مفسّر، و'+n(all.length)+' سؤال استرجاع تقدر تجاوب عليه بنفسك.')+(sess?'<div class="row card ongoing"><div><h3>عندك تدريب مفتوح</h3><small>'+esc(sess.label)+' · '+n(sess.i+1)+' من '+n(sess.ids.length)+'</small></div>'+btn('كمّل','resume','solid','play')+'</div>':'')+'<div class="dash"><section class="card setup"><h2>حضّر اختبارك</h2>'+dropdown('qcourse',[...courses.map(b=>[b.id,b.short]),['mixed','كل المواد']],qcourse,'المادة')+'<div class="tabs">'+btn('تدريب سريع','mode:short',mode==='short'?'sel':'')+btn('امتحان تجريبي','mode:exam',mode==='exam'?'sel':'')+'</div>'+(mode==='short'?dropdown('qtype',[['any','اختيار وصح وغلط'],['choice','اختيار من متعدد'],['tf','صح وغلط']],qtype,'نوع الأسئلة')+dropdown('qlen',[[10,'١٠ أسئلة'],[20,'٢٠ سؤالًا'],['all','كل الأسئلة ('+n(pool().length)+')']],10,'عدد الأسئلة')+'<p>هتعرف الإجابة والسبب بعد كل سؤال، مع أولوية للأسئلة اللي لسه ما حلّتهاش.</p>'+btn('ابدأ التدريب','startq','solid wide','play'):'<h3>٩٠ دقيقة &nbsp;·&nbsp; ٤٠ سؤال موضوعي'+(qcourse==='arabic'?' وسؤالين مقاليين':'')+'</h3><p>'+(qcourse==='arabic'?'تقسيم التدريب مستوحى من مراجعة المحاضرة. الأسئلة مأخوذة من بنك المادة، والمقالي بتقيّمه بنفسك قدّام نموذج الإجابة.':'ده تدريب مقترح لمدة الامتحان، وشكل الورقة الفعلي ممكن يختلف.')+' النتيجة والتفسير بعد التسليم. الوقت بيستمر لو خرجت.</p>'+btn('ابدأ الامتحان','mock:'+qcourse,'solid wide','timer'))+'</section><aside><section class="card"><div class="row"><h2>دفتر الأخطاء</h2><span class="number">'+n(errs.length)+'</span></div><p>'+(errs.length?'كل إجابة غلط اتسجّلت مع جزءها. لما تجاوب صح هتخرج من الدفتر.':'لما تغلط في سؤال، هيتسجّل هنا تلقائيًا عشان تجربه مرة تانية.')+'</p>'+btn('اختبرني في أخطائي','errors','soft wide','redo',errs.length?'':'disabled')+'</section><section class="card"><h3>مراجعة متباعدة</h3><p>بعد يوم و٣ و٧ أيام من إتمام كل جزء، هنرجّع لك أسئلة منه هنا لحد امتحان المادة.</p>'+(due().length?btn('راجع دلوقتي','due','soft wide','redo'):'<small>مفيش موضوعات مستحقة حاليًا.</small>')+'</section>'+(b?'<section class="card"><h3>استرجاع '+b.short+'</h3><p>جرّب تشرح الإجابة من ذاكرتك قبل ما تقلب البطاقة.</p>'+link('افتح البطاقات','cards/'+b.id,'soft wide','stack')+'</section>':'')+'</aside></div>'+(errs.length?'<details class="card blocktitle"><summary>الموضوعات اللي محتاجة مراجعة</summary>'+[...new Set(errs.map(q=>q.uid))].map(x=>task(x)).join('')+'</details>':'')
}
let queued=null,result=null;
function openSet(selection,label,options={}){
 if(!selection.length){say('مفيش أسئلة في الاختيار ده حاليًا');return}
 let obj={ids:selection.map(q=>q.id),label,i:0,answers:{},essay:{},...options};
 if(st.sess){queued=obj;modal('في تدريب لسه ما خلصش','<p>'+esc(st.sess.label)+' · لو بدأت غيره هتستبدل المحاولة المفتوحة.</p><div class="actions">'+btn('كمّل المحاولة','resume','solid')+btn('ابدأ الجديد','replace','soft')+'</div>');return}
 newQuiz(obj)
}
function newQuiz(obj){
 dlg.close();if(obj.exam)obj.until=Date.now()+5400000;
 st.sess=obj;result=null;save();go('session')
}
function exam(id){
 if(id==='edu')return mock22();
 const pool=BOOKS[id]?.q||qs;
 const list=id==='arabic'?[...shuffle(pool.filter(q=>units[q.uid].j<8)).slice(0,20),...shuffle(pool.filter(q=>units[q.uid].j>=8)).slice(0,20)]:shuffle(pool).slice(0,40);
 const essays=id==='arabic'?[shuffle(BOOKS.arabic.units.slice(0,8))[0].id,shuffle(BOOKS.arabic.units.slice(8))[0].id]:[];
 openSet(shuffle(list),'امتحان '+(BOOKS[id]?.short||'شامل'),{exam:id,essays})
}
function qpanel(){
 let s=st.sess;
 if(!s)return '<div class="card center"><p>مفيش تدريب مفتوح.</p>'+link('اختار تدريب','quiz','solid')+'</div>';
 let count=s.ids.length+(s.essays?.length||0),qid=s.ids[s.i],q=Qs[qid],essayU=q?null:essayFor(s.essays[s.i-s.ids.length]),i=s.i,a=s.answers[qid],reveal=!s.exam&&a!=null,last=i===count-1;
 let content=q?'<span class="hint">'+BOOKS[q.c].short+' &nbsp;·&nbsp; '+(q.o.length===2?'صح ولا غلط؟':'اختار الإجابة الصحيحة')+'</span><h2>'+q.q+'</h2><div class="choices '+(q.c==='edu'?'twoway22':'')+'">'+q.o.map((o,j)=>'<button data-act="choose:'+j+'" class="choice '+(reveal?(j===q.a?'correct':j===a?'wrong':''):j===a?'picked':'')+'" '+(reveal?'disabled':'')+'>'+(q.c==='edu'?'':'<span class="letter">'+'أبجد'[j]+'</span>')+'<span class="grow">'+o+'</span>'+(reveal&&j===q.a?ic('check'):reveal&&a===j?ic('close'):'')+'</button>').join('')+'</div>'+(reveal?'<div class="feedback '+(q.a===a?'good':'bad')+'"><b>'+(q.a===a?'إجابة صحيحة':'الإجابة الصحيحة هي «'+q.o[q.a]+'»')+'</b><p>'+q.e+'</p><small>'+units[q.uid].title+' · ص <bdi dir="ltr">'+n(units[q.uid].pages)+'</bdi></small></div>':''):'<span class="hint">مقالي '+(essayU.ch?topic22(essayU.ch):'')+' &nbsp;·&nbsp; تقييم ذاتي بعد التسليم</span><h2>'+essayU.recall[0]+'</h2><textarea class="essay" data-essay="'+essayU.id+'" aria-label="الإجابة المقالية" placeholder="اكتب إجابتك مع أمثلة…">'+esc(s.essay[essayU.id])+'</textarea>';
 return '<div class="reading"><div class="row heading"><div><h3>'+esc(s.label)+'</h3><small>السؤال '+n(i+1)+' من '+n(count)+'</small></div>'+(s.exam?'<b class="timer" id="examTimer" dir="ltr">'+clock(s.until-Date.now())+'</b>':link('خروج وحفظ','quiz'))+'</div>'+bar(i+(a!=null?1:0),count)+'<section class="card qpanel">'+content+'<div class="row bottom">'+(s.exam?btn('السابق','prevQ','soft','',!i?'disabled':''):btn('احفظ الجزء','saveQ','link','bookmark'))+btn(last?(s.exam?'تسليم الامتحان':'عرض النتيجة'):'التالي','nextQ','solid','',''+(!s.exam&&!reveal?'disabled':''))+'</div></section>'+(s.exam?'<div class="card blocktitle"><div class="row"><h3>ورقة الإجابة</h3>'+btn('تسليم مبكر','submit','link')+'</div><div class="qmap">'+Array.from({length:count},(_,k)=>btn(n(k+1),'jump:'+k,(k===i?'current ':'')+((k<s.ids.length?s.answers[s.ids[k]]!=null:s.essay[s.essays[k-s.ids.length]]?.trim())?'answered':''))).join('')+'</div><small>المؤقّت مستمر لو خرجت. '+link('خروج وحفظ','quiz')+'</small></div>':'')+'</div>'
}
function clock(t){let v=Math.max(0,Math.ceil(t/1000));return [Math.floor(v/60),v%60].map(x=>('0'+x).slice(-2)).join(':')}
function answer(q,a){st.ans[q.id]={ok:q.a===a,day:today,pick:a}}
function finishQuiz(timeout=false){
 let s=st.sess;if(!s)return;
 dlg.close();
 let arr=s.ids.map(x=>Qs[x]),wrong=arr.filter(q=>q.a!==s.answers[q.id]),score=arr.length-wrong.length;
 arr.forEach(q=>answer(q,s.answers[q.id]));
 if(s.lesson)st.done[s.lesson]=today;
 if(s.covered)s.covered.forEach(id=>st.done[id]=today);
 if(s.exam&&s.exam!=='mixed'&&keys(s.answers).length===s.ids.length&&s.essays.every(id=>s.essay[id]?.trim()))st.done['mock-'+s.exam]=today;
 if(s.exam==='edu'){
  st.last22={s,score,timeout};st.round22=(st.round22||0)+1;
  delete st.done['review-edu'];
 }
 st.history.unshift({label:s.label,score,count:arr.length,day:today});st.history=st.history.slice(0,70);
 result={s,score,wrong,arr,timeout};st.sess=null;save();go('result');if(score/arr.length>=.8)celebrate()
}
function resultPanel(){
 if(!result)return trainer();
 let {s,score,wrong,arr,timeout}=result;
 const upcoming=firstTask();
 return '<div class="reading"><div class="card center results">'+(timeout?'<p>انتهى وقت الامتحان واتسلّمت إجاباتك.</p>':'')+'<div class="ring" style="--fill:'+pct(score,arr.length)+'%"><b>'+n(pct(score,arr.length))+'٪</b></div><h2>'+n(score)+' من '+n(arr.length)+' إجابة صحيحة</h2><p>'+(wrong.length?'راجع تفسير الأسئلة اللي محتاجة شغل وجرّبها تاني.':'أحسنت! كل إجاباتك الموضوعية صح.')+'</p>'+(s.exam&&s.essays.length?'<small>النسبة للأسئلة الموضوعية فقط. قارن إجابتك المقالية بالنموذج تحت.</small>':'')+'<div class="actions">'+(wrong.length?btn('أعد أسئلة الغلط','retry','solid','redo'):'')+(s.nightCh?next22(s.nightCh):s.exam==='edu'?link('وقت التصحيح','night/fix','soft','check'):arr.every(q=>q.c==='edu')?link('خطة المذاكرة','night','soft','book'):upcoming?btn('المهمة التالية','planned:'+upcoming,wrong.length?'soft':'solid','play'):'')+link('الخطة','home','soft')+'</div></div>'+(s.essays||[]).map(id=>'<section class="card blocktitle"><h3>'+essayFor(id).recall[0]+'</h3><p class="break">'+esc(s.essay[id]||'مفيش إجابة مكتوبة.')+'</p><div class="example"><b>نموذج للإجابة</b><p>'+essayFor(id).recall[1]+'</p></div></section>').join('')+'<h2 class="blocktitle">راجع إجاباتك</h2>'+[...wrong,...arr.filter(q=>!wrong.includes(q))].map(q=>{let a=s.answers[q.id];return '<details class="card response" '+(a!==q.a?'open':'')+'><summary><span class="'+(a===q.a?'yes':'no')+'">'+ic(a===q.a?'check':'close')+'</span>'+q.q+'</summary><p>إجابتك &nbsp; <b>'+esc(q.o[a]||'من غير إجابة')+'</b></p><p>الصحيح &nbsp; <b>'+q.o[q.a]+'</b></p><p>'+q.e+'</p>'+link(units[q.uid].title+' · ص <bdi dir="ltr">'+n(units[q.uid].pages)+'</bdi>','read/'+q.uid)+'</details>'}).join('')+'</div>'
}
function promptSubmit(){
 let s=st.sess,miss=s.ids.length-keys(s.answers).length+s.essays.filter(id=>!s.essay[id]?.trim()).length;
 modal('تسلّم الامتحان؟','<p>'+(miss?'لسه فيه '+n(miss)+' من غير إجابة. الأسئلة الموضوعية المتروكة هتتحسب غلط.':'جاوبت على كل الأسئلة.')+'</p><div class="actions">'+btn('تسليم وعرض النتيجة','confirmSubmit','solid')+btn('مراجعة','close','soft')+'</div>')
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let j=0;j<28;j++){const t=document.createElement('i');t.className='confetti';t.style.background=['#ffbd3c','#198778','#f68160','#9893f5'][j%4];t.style.left=Math.random()*100+'vw';document.body.append(t);t.animate([{transform:'translateY(-20px)'},{transform:'translateY(90vh) rotate('+j*53+'deg)',opacity:0}],{duration:1200+Math.random()*900}).onfinish=()=>t.remove()}
}
let duration=20*60000,remain=duration,deadline=0;
function tick(){
 let left=deadline?deadline-Date.now():remain;
 if(deadline&&left<=0){deadline=0;remain=duration;left=remain;say('خلصت الجلسة، خُد راحة قصيرة');if(dlg.open&&$('#bigTime'))timerModal()}
 document.querySelectorAll('.tick').forEach(el=>el.textContent=clock(left));
 $('.timer')?.classList.toggle('running',!!deadline);
 if(st.sess?.exam){const t=st.sess.until-Date.now();if(t<=0)finishQuiz(true);else if($('#examTimer'))$('#examTimer').textContent=clock(t)}
}
function timerModal(){modal('مؤقت التركيز','<div class="center"><b id="bigTime" class="tick" dir="ltr"></b><div class="actions">'+[5,15,20,25,45].map(m=>btn(n(m)+' د','setTime:'+m,m*60000===duration?'soft':'subtle')).join('')+'</div><p>المؤقت هيكمّل وإنت بتتنقل بين الموضوعات طول ما الصفحة مفتوحة.</p><div class="actions">'+btn(deadline?'وقّف مؤقتًا':'ابدأ','toggleTime','solid',deadline?'pause':'play')+btn('إعادة','resetTime','soft','redo')+'</div></div>');tick()}
function norm(t){return t.toLowerCase().replace(/[\u064b-\u065fـ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
function searchInput(v){
 let query=norm(v.trim()),list=all.filter(u=>norm([BOOKS[u.c].name,u.title,u.chapter,u.intro,u.blocks.flat().join(' '),u.example,...u.recall,...u.q.map(x=>x.q)].join(' ')).includes(query));
 if(!query)list=[...new Set([units[st.last],...all.filter(u=>st.marks[u.id]),...all.filter(u=>u.day===today),...all.slice(0,3)].filter(Boolean))];
 $('#matches').innerHTML='<small>'+(query?n(list.length)+' نتيجة':'موضوعات مقترحة')+'</small>'+list.map(u=>task(u.id)).join('')
}
function download(file,type,body){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=file;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)
}
function exportCalendar(){
 let rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fehres//Study//AR','CALSCALE:GREGORIAN'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 courses.forEach(b=>{let k=date(b.day).toISOString().slice(0,10).replaceAll('-','');rows.push('BEGIN:VEVENT','UID:fehres-'+b.id+'-'+k+'@study.local','DTSTAMP:'+stamp,'DTSTART:'+k+'T070000Z','DTEND:'+k+'T083000Z','SUMMARY:امتحان '+b.name,'END:VEVENT')});rows.push('END:VCALENDAR','');download('Fehres-Exams.ics','text/calendar;charset=utf-8',rows.map(l=>l.match(/.{1,34}/gu)?.join('\r\n ')||'').join('\r\n'))
}
let importing=null;
async function readBackup(file){
 if(!file)return;
 try{
  let x=JSON.parse(await file.text());if(x.app!=='fehres-1')throw Error();
  let y=init(),raw=x.progress;
  y.drafts22={};
  for(const [id,t] of Object.entries(raw.drafts22||{}))if(essayBank[id]&&typeof t==='string')y.drafts22[id]=t;
  if(Number.isSafeInteger(raw.round22)&&raw.round22>=0)y.round22=raw.round22;
  const s=raw.last22?.s;
  if(s?.exam==='edu'&&Array.isArray(s.ids)&&s.ids.length===40&&s.ids.every(id=>Qs[id]?.c==='edu')&&Array.isArray(s.essays)&&s.essays.length===2&&s.essays.every(id=>essayBank[id])&&s.answers&&s.essay){
   y.last22={s:{exam:'edu',ids:s.ids,essays:s.essays,answers:s.answers,essay:s.essay},timeout:!!raw.last22.timeout,score:s.ids.filter(id=>s.answers[id]===Qs[id].a).length}
  }
  const validTasks=new Set(plan.flat());
  for(let [id,d] of Object.entries(raw.done))if(validTasks.has(id)&&Number.isInteger(d))y.done[id]=d;
  for(let id of keys(raw.marks))if(units[id]&&raw.marks[id])y.marks[id]=true;
  for(let [id,v] of Object.entries(raw.notes))if(units[id]&&typeof v==='string')y.notes[id]=v;
  for(let [id,v] of Object.entries(raw.ans))if(Qs[id]&&typeof v.ok==='boolean')y.ans[id]={ok:v.ok,day:Number(v.day),pick:Number(v.pick)};
  y.history=raw.history.filter(h=>typeof h.label==='string'&&[h.day,h.score,h.count].every(Number.isInteger)).slice(0,70);importing=y;
  modal('استيراد التقدّم','<p>النسخة فيها '+n(all.filter(u=>y.done[u.id]!=null).length)+' جزء مكتمل. هتحل محل التقدّم الحالي على الجهاز ده، بما فيه أي محاولة مفتوحة.</p><div class="actions">'+btn('استبدال التقدّم','doImport','solid')+btn('إلغاء','close','soft')+'</div>')
 }catch{say('اختار ملف نسخة احتياطية من فِهرس.')}
}
const route=()=>location.hash.slice(1).split('/');
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function render(top=true){
 if(dlg.open)dlg.close();
 let [path,id]=route();if(!path)path='home';
 const tab={night:'books',essays:'books',course:'books',chapter:'books',portion:'books',read:'books',review:'books',cards:'quiz',session:'quiz',result:'quiz'}[path]||path;
 drawHeader(tab);let v;
 const b=BOOKS[id];
 if(path==='books')v=library();
 else if(path==='night')v=order22.includes(+id)?chapter22(+id):['end','fix'].includes(id)?end22(id==='fix'):overview22();
 else if(path==='essays'&&[1,5].includes(+id))v=essays22(+id,true);
 else if(path==='course'&&b)v=course(b);
 else if((path==='chapter'||path==='portion')&&units[id])v=fullPage(units[id],path==='portion');
 else if(path==='read'&&units[id])v=lesson(units[id]);
 else if(path==='review'&&b)v=review(b);
 else if(path==='cards'&&b){cardSet=[];v=flash(b)}
 else if(path==='calendar')v=schedule(id);
 else if(path==='quiz'){if(top)qcourse=b?id:nextExam()?.id||qcourse;v=trainer()}
 else if(path==='stats')v=stats();
 else if(path==='session')v=qpanel();
 else if(path==='result')v=resultPanel();
 else v=home();
 app.className=path==='review'?'wrap tables':'wrap';
 app.innerHTML=v;
 document.title='فِهرس | '+(units[id]?.title||b?.short||nav.find(x=>x[0]===tab)?.[1]||'مذاكرة رياض الأطفال');
 if(top){window.scrollTo(0,0);if(['portion','chapter'].includes(path)&&units[id]){const set=path==='portion'?portion(units[id]):chapterOf(units[id]);const next=set.find(x=>!done(x.id));if(next&&next!==set[0])$('#at-'+next.id)?.scrollIntoView({block:'start'})}if(path==='calendar'&&id==='plan'&&today>1&&today<=32)$('#d'+today)?.scrollIntoView({block:'center'})}
 if(!storageOK)save()
}
function openTask(id){
 if(units[id])go('read/'+id);
 else if(id.startsWith('review-'))go('review/'+id.split('-')[1]);
 else if(id.startsWith('mock-'))exam(id.split('-')[1])
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-act]');if(!el){if(ev.target.closest('a[href="#home"]')){sel=clamp(today);if(route()[0]==='home')render()} return}
 const [action,id]=el.dataset.act.split(':'),s=st.sess;
 switch(action){
 case 'jumpEssay':$('#essays22').scrollIntoView({block:'start'});break;
 case 'focus22':duration=+id*60000;remain=duration;deadline=Date.now()+duration;tick();say('بدأ مؤقت الفصل · '+n(id)+' دقيقة');break;
 case 'hide22':{const a=el.closest('article'),x=a.querySelector('.explain');x.hidden=!x.hidden;el.textContent=x.hidden?'اعرض الشرح':'اخفِ الشرح';a.scrollIntoView({block:'start'});break}
 case 'rapid':{const ch=+id;openSet(shuffle(set22(ch)),topic22(ch)+' · صح وخطأ',{covered:parts22(ch).map(x=>x.id),nightCh:ch});break}
 case 'start22':{const ch=+$('#chapter22').value,limit=+$('#qlen').value;let arr=ch?parts22(ch).flatMap(u=>u.q):edu.q;arr=shuffle(arr).sort((a,b)=>Number(!!st.ans[a.id])-Number(!!st.ans[b.id]));openSet(arr.slice(0,limit||arr.length),(ch?topic22(ch):edu.short)+' · صح وخطأ');break}
 case 'errors22':openSet(shuffle(errors22()),'تصحيح العلوم التربوية');break;
 case 'last22':{const prev=st.last22;if(!prev)break;const arr=prev.s.ids.map(id=>Qs[id]);result={...prev,arr,wrong:arr.filter(q=>q.a!==prev.s.answers[q.id])};go('result');break}
 case 'pick':sel=+id;$('#daily').innerHTML=daily(sel);if($('#daily').getBoundingClientRect().top<0)$('#daily').scrollIntoView({block:'start'});break;
 case 'whole':go('chapter/'+id);break;
 case 'planned':if(units[id])go('portion/'+id);else openTask(id);break;
 case 'scroll':$('#at-'+id).scrollIntoView({behavior:'smooth'});break;
 case 'chquiz':case 'partquiz':{
 const us=action==='chquiz'?chapterOf(units[id]):portion(units[id]);
 openSet(shuffle(us.flatMap(x=>x.q)),BOOKS[units[id].c].short+' · '+(action==='chquiz'?units[id].chapter.split(' · ')[0]:dt(units[id].day)),{covered:us.map(x=>x.id)});break}
 case 'task':dlg.close();openTask(id);break;
 case 'close':dlg.close();break;
 case 'timer':timerModal();break;
 case 'toggleTime':if(deadline){remain=Math.max(0,deadline-Date.now());deadline=0}else deadline=Date.now()+remain;timerModal();break;
 case 'setTime':duration=+id*60000;
 case 'resetTime':deadline=0;remain=duration;timerModal();break;
 case 'search':modal('ابحث في الملخصات','<input id="search" type="search" placeholder="مثال، التربية أو الهمزة أو المازورة" aria-label="بحث"><div id="matches"></div>','searchDlg');searchInput('');$('#search').focus();break;
 case 'mark':if(st.marks[id])delete st.marks[id];else st.marks[id]=true;save();el.outerHTML=savedBtn(units[id]);say(st.marks[id]?'هتلاقيه في تقدّمي':'اتشال من المحفوظات');break;
 case 'finish':if(done(id)){delete st.done[id];say('رجّعنا المهمة للخطة')}else{st.done[id]=today;say('اتسجّلت في تقدّمك');celebrate()}save();el.innerHTML=done(id)?'إلغاء الإتمام':'تسجيل الإتمام';const jump=document.querySelector('[data-act="scroll:'+id+'"]');if(jump)jump.innerHTML=ic(done(id)?'check':'book',16)+units[id].title;break;
 case 'size':st.size=Math.min(7,Math.max(-1,st.size+(+id)));save();document.querySelectorAll('article').forEach(node=>node.style.setProperty('--scale',st.size+'px'));break;
 case 'hide':{let node=el.closest('article').querySelector('.explain');node.hidden=!node.hidden;el.textContent=node.hidden?'اعرض الشرح':'اخفِ الشرح';el.closest('article').querySelector('.retrieval').scrollIntoView({block:'center'});break}
 case 'cover':{let hide=app.classList.toggle('covered');el.textContent=hide?'اعرض كل الإجابات':'اخفِ الإجابات';document.querySelectorAll('.answercell').forEach(t=>{t.classList.remove('reveal');if(hide)t.setAttribute('aria-label','اكشف الخانة');else t.removeAttribute('aria-label')});break}
 case 'uncover':if(app.classList.contains('covered')){el.classList.toggle('reveal');if(el.classList.contains('reveal'))el.removeAttribute('aria-label');else el.setAttribute('aria-label','اكشف الخانة')}break;
 case 'flip':el.classList.toggle('flip');break;
 case 'rec_confirm':case 'recard':flashAdvance(action==='recard');break;
 case 'exportCal':exportCalendar();break;
 case 'backup':download('Fehres-progress.json','application/json',JSON.stringify({app:'fehres-1',progress:{...st,sess:null}}));break;
 case 'import':$('#import').click();break;
 case 'doImport':st=importing;save();render();say('استوردنا التقدّم');break;
 case 'mode':mode=id;app.innerHTML=trainer();break;
 case 'practice':openSet(units[id].q,BOOKS[units[id].c].short+' · '+units[id].chapter.split(' · ')[0],{lesson:id});break;
 case 'mock':exam(id);break;
 case 'startq':{let p=shuffle(pool()).sort((a,b)=>Number(!!st.ans[a.id])-Number(!!st.ans[b.id]));openSet(p.slice(0,Number($('#qlen').value)||p.length),BOOKS[qcourse]?.short||'تدريب شامل');break}
 case 'daily':openSet(shuffle(plan[+id].filter(x=>units[x]).flatMap(x=>shuffle(units[x].q).slice(0,3))),'اختبار '+dt(+id));break;
 case 'due':openSet(shuffle(due()).slice(0,6),'مراجعة متباعدة');break;
 case 'currentErrors':openSet(shuffle(currentErrors()),'أخطاء المادة الحالية');break;
 case 'errors':openSet(shuffle(errors()),'مراجعة الأخطاء');break;
 case 'retry':openSet(shuffle(result.wrong),'تثبيت الإجابات');break;
 case 'replace':newQuiz(queued);break;
 case 'resume':dlg.close();go('session');break;
 case 'choose':{let q=Qs[s.ids[s.i]];if(!s.exam&&s.answers[q.id]!=null)break;s.answers[q.id]=+id;if(!s.exam)answer(q,+id);save();app.innerHTML=qpanel();if(!s.exam&&$('.feedback').getBoundingClientRect().bottom>innerHeight-90)$('.feedback').scrollIntoView({block:'center',behavior:'smooth'});break}
 case 'saveQ':st.marks[Qs[s.ids[s.i]].uid]=true;save();say('الجزء اتحفظ في تقدّمي');break;
 case 'nextQ':if(s.i+1>=s.ids.length+(s.essays?.length||0)){if(s.exam)promptSubmit();else finishQuiz()}else{s.i++;save();render()}break;
 case 'prevQ':case 'jump':s.i=action==='jump'?+id:Math.max(0,s.i-1);save();render();break;
 case 'submit':promptSubmit();break;
 case 'confirmSubmit':finishQuiz();break;
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='search')searchInput(el.value);
 if(el.dataset.draft){(st.drafts22??={})[el.dataset.draft]=el.value;save()}
 if(el.dataset.note){st.notes[el.dataset.note]=el.value;save()}
 if(el.dataset.essay&&st.sess){st.sess.essay[el.dataset.essay]=el.value;save()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='qcourse'){qcourse=e.target.value;app.innerHTML=trainer()}
 if(e.target.id==='qtype'){qtype=e.target.value;app.innerHTML=trainer()}
 if(e.target.id==='import')readBackup(e.target.files[0]);
});
window.addEventListener('hashchange',()=>render());
function refresh(){
 const old=now;now=cairo();today=now.d;
 if(old.d!==today){sel=clamp(today)}
 if((old.d!==today||old.m<630&&now.m>=630||old.m<540&&now.m>=540)&&!dlg.open&&['home','','calendar','books','quiz'].includes(route()[0]))render(false)
}
setInterval(tick,1000);setInterval(refresh,30000);window.addEventListener('pageshow',refresh);
render();tick();
}
