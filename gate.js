'use strict';
const device22=(()=>{
 const curve={name:'ECDH',namedCurve:'P-256'};
 const target={name:'AES-GCM',length:256};
 const code=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 function bytes(s,len){
  if(typeof s!=='string'||s.length!==Math.ceil(len*4/3)||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('format');
  const z=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  if(z.length!==len||code(z)!==s)throw Error('format');
  return z
 }
 const pub=raw=>crypto.subtle.importKey('raw',raw,curve,false,[]);
 const generate=()=>crypto.subtle.generateKey(curve,false,['deriveKey']);
 const keyFor=(priv,other,use)=>crypto.subtle.deriveKey({name:'ECDH',public:other},priv,{name:'AES-KW',length:256},false,[use]);
 async function identify(s){
  const raw=bytes(s,65);
  await pub(raw);
  const fp=new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
  return [...fp.slice(0,4)].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase().replace(/^(.{4})/,'$1 ')
 }
 function openDB(){
  return new Promise((ok,no)=>{
   const r=indexedDB.open('fehres.device.22',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('keys');
   r.onsuccess=()=>ok(r.result);r.onblocked=r.onerror=()=>no(Error('storage'))
  })
 }
 async function readLocal(name){
  const db=await openDB();
  try{return await new Promise((ok,no)=>{
   const r=db.transaction('keys').objectStore('keys').get(name);
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error('storage'))
  })}finally{db.close()}
 }
 async function writeLocal(name,value){
  const db=await openDB();
  try{return await new Promise((ok,no)=>{
   const tx=db.transaction('keys','readwrite');
   tx.onabort=tx.onerror=()=>no(Error('storage'));tx.oncomplete=()=>ok();
   tx.objectStore('keys').put(value,name)
  })}finally{db.close()}
 }
 async function request(){
  let pair=await readLocal('device');
  if(!pair){
   const fresh=await generate();
   await writeLocal('device',fresh);
   pair=await readLocal('device')
  }
  return code(await crypto.subtle.exportKey('raw',pair.publicKey))
 }
 async function grant(courseKey,request){
  const other=await pub(bytes(request,65)),sender=await generate();
  const wrapping=await keyFor(sender.privateKey,other,'wrapKey');
  const wrapped=await crypto.subtle.wrapKey('raw',courseKey,wrapping,'AES-KW');
  const raw=await crypto.subtle.exportKey('raw',sender.publicKey);
  const token=new Uint8Array(105);token.set(new Uint8Array(raw));token.set(new Uint8Array(wrapped),65);
  return code(token)
 }
 async function receive(payload){
  const pair=await readLocal('device');
  if(!pair)throw Error('browser');
  const raw=bytes(payload,105),other=await pub(raw.slice(0,65));
  const unwrapping=await keyFor(pair.privateKey,other,'unwrapKey');
  const key=await crypto.subtle.unwrapKey('raw',raw.slice(65),unwrapping,'AES-KW',target,false,['decrypt']);
  return key
 }
 async function remember(key){
  if(key.extractable)throw Error('owner');
  await writeLocal('active',key)
 }
 const stored=()=>readLocal('active');
 return {identify,request,grant,receive,stored,remember}
})();

(() => {
  const form = document.querySelector('#entry');
  const field = document.querySelector('#phrase');
  const unlock = document.querySelector('#unlock');
  const toggle = document.querySelector('#show-phrase');
  const message = document.querySelector('#feedback');
  const view = document.querySelector('#locked');
  const arabicDigits = value => value.replace(/[٠-٩۰-۹]/g, x => String(x.charCodeAt(0) & 15));
  const binary = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
  let busy = false;
  function setVisible(visible) {
    field.type = visible ? 'text' : 'password';
    toggle.textContent = visible ? 'إخفاء' : 'إظهار';
    toggle.setAttribute('aria-pressed', String(visible));
  }
  toggle.addEventListener('click', () => setVisible(field.type === 'password'));
  field.addEventListener('input', () => {
    field.removeAttribute('aria-invalid');
    message.textContent = '';
  });
  async function readPack(secret) {
    const {salt,nonce,owner,iterations} = fehresPack;
    const utf8 = new TextEncoder().encode(secret);
    const base = await crypto.subtle.importKey('raw', utf8, 'PBKDF2', false, ['deriveKey']);
    utf8.fill(0);
    const key = await crypto.subtle.deriveKey({
      name:'PBKDF2', salt:binary(salt), iterations, hash:'SHA-256'
    }, base, {name:'AES-GCM', length:256}, false, ['unwrapKey']);
    const courseKey=await crypto.subtle.unwrapKey('raw',binary(owner),key,{name:'AES-GCM',iv:binary(nonce)},{name:'AES-GCM',length:256},true,['decrypt']);
    return {content:await readContent(courseKey),key:courseKey}
  }
  async function readContent(key){
    const {iv,data}=fehresPack;
    const raw = await crypto.subtle.decrypt({name:'AES-GCM', iv:binary(iv)}, key, binary(data));
    const json = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(json).json();
  }
  function clearField() {
    field.value = '';
    setVisible(false);
  }
  window.addEventListener('pageshow', e => {
    if (e.persisted) location.reload();
    else if (view.isConnected && !busy) clearField();
  });
  window.addEventListener('pagehide', () => {
    clearField();
    if (!view.isConnected) { document.body.replaceChildren(); document.title='فِهرس'; }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    if (!field.value.trim()) {
      message.textContent = 'اكتب كلمة السر الأول.';
      field.focus();
      return;
    }
    busy = true;
    field.disabled = unlock.disabled = toggle.disabled = true;
    form.setAttribute('aria-busy','true');
    unlock.textContent = 'جاري فتح المنصة…';
    message.textContent = '';
    let content;
    try {
      const reading = readPack(arabicDigits(field.value.trim()));
      clearField();
      content = await reading;
    } catch (err) {
      busy = false;
      field.disabled = unlock.disabled = toggle.disabled = false;
      form.removeAttribute('aria-busy');
      unlock.textContent = 'دخول';
      if (err.name === 'OperationError') {
        message.textContent = 'كلمة السر غير صحيحة. جرّب تاني.';
        field.setAttribute('aria-invalid','true');
      } else message.textContent = 'تعذّر فتح المحتوى. حدّث الصفحة وجرّب تاني.';
      field.focus();
      return;
    }
    showStudy(content.content,content.key);
  });
  const homeURL='https://amr-elzoghby.github.io/fehres-study/?v=20261222b#';
  const $id=id=>document.querySelector('#'+id);
  const path=()=>location.hash.slice(1).split('/');
  const slot=$id('deviceBox'),normal=$id('normal'),title=$id('entry-title');
  const plain=()=>{history.replaceState(null,'',location.pathname+location.search+'#home')};
  function shareBox(box,url,action){
    const field=box.querySelector('[data-link]'),copy=box.querySelector('[data-copy]'),send=box.querySelector('[data-send]');
    field.value=url;
    field.onclick=()=>field.select();
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(url);copy.textContent='تم النسخ'}
      catch{field.focus();field.select();copy.textContent='انسخ النص المحدد'}
    };
    if(navigator.share){
      send.textContent=action;send.hidden=false;
      send.onclick=async()=>{
        try{await navigator.share({url})}catch(e){if(e.name!=='AbortError'){field.focus();field.select()}}
      }
    }else copy.textContent=action.replace('شارك','انسخ')
  }
  const shareUI='<input type="text" readonly dir="ltr" aria-label="الرابط" data-link><div class="actions"><button type="button" class="solid" data-send hidden></button><button type="button" class="soft" data-copy>نسخ الرابط</button></div>';
  function guestScreen(heading,html){
    normal.hidden=true;slot.hidden=false;title.textContent=heading;
    slot.innerHTML=html+'<button type="button" class="link switch22" data-owner>دخول صاحب المنصة</button>';
    slot.querySelector('[data-owner]').onclick=()=>{plain();location.reload()}
  }
  const warning='لو بتستخدم متصفح جوّه تطبيق، افتح الرابط في Chrome أو Safari الأول. استخدم الوضع العادي وكمّل التفعيل في نفس المتصفح.';
  async function guestLogin(token){
    if(busy||!view.isConnected)return;
    busy=true;
    guestScreen('جاري التحقق من المتصفح…','');
    let key,content;
    try{
      key=token?await device22.receive(token):await device22.stored();
      if(!key)throw Error('browser');
      content=await readContent(key);
    }catch{
      busy=false;
      guestScreen('الرابط ما فتحش هنا','<p>افتح رابط التفعيل الأصلي في نفس المتصفح اللي بعتّ منه طلبك. متصفح تاني على نفس الموبايل محتاج موافقة جديدة. لو مسحت بيانات الموقع أو اتغيّر الرابط، اطلب تفعيل جديد.</p><a class="soft wide" href="'+homeURL+'join" data-new>طلب جديد</a>');
      slot.querySelector('[data-new]').onclick=e=>{e.preventDefault();location.replace(homeURL+'join');location.reload()};
      return
    }
    if(token){
      try{await device22.remember(key)}catch{
        busy=false;
        guestScreen('تعذّر حفظ التفعيل','<p>اسمح بتخزين بيانات الموقع في المتصفح وافتح رابط التفعيل تاني.</p>');return
      }
    }
    if(['access','join'].includes(path()[0]))plain();
    showStudy(content,null)
  }
  async function checkDevice(){
    const [part,value]=path();
    if(part==='approve'){
      title.textContent='مراجعة طلب دخول';
      $id('ownerHint').textContent='افتح بحساب صاحب المنصة عشان تراجع الطلب. الموافقة بتتم في خطوة منفصلة.';
      return
    }
    if(part==='access'){
      if(!value)return guestScreen('رابط ناقص','<p>اطلب رابط التفعيل كامل وافتحه هنا.</p>');
      return guestLogin(value)
    }
    if(part==='join'){
      guestScreen('طلب دخول من هنا','<p>'+warning+'</p><p>جهّز طلبك وابعت الرابط لصاحب المنصة. لما يوافق، هيرجع لك رابط بيفتح هنا بس.</p><button type="button" class="solid wide" id="registerDevice">جهّز طلب المتصفح</button>');
      $id('registerDevice').onclick=async()=>{
        $id('registerDevice').disabled=true;
        try{
          const req=await device22.request(),fp=await device22.identify(req);
          guestScreen('ابعت طلبك لصاحب المنصة','<p>علامة المتصفح <bdi class="fp22" dir="ltr">'+fp+'</bdi></p>'+shareUI+'<p>لما يوصلك رابط الدخول افتحه هنا. بعد التفعيل مش هتحتاج كلمة سر.</p>');
          shareBox(slot,homeURL+'approve/'+req,'شارك الطلب')
        }catch{
          guestScreen('محتاجين تخزين المتصفح','<p>افتح في المتصفح العادي واسمح بحفظ بيانات الموقع، وجرّب تاني.</p>')
        }
      };
    }
    try{
      if(!await device22.stored()||busy||!view.isConnected)return;
      guestScreen('المتصفح ده متفعّل','<p>افتح موادك وكمّل من آخر مكان وقفت فيه.</p><button type="button" class="solid wide" id="useDevice">دخول من المتصفح ده</button>');
      $id('useDevice').onclick=()=>guestLogin('')
    }catch{}
  }
  function installOwner(key,req){
    const dialog=$id('invitePanel'),body=$id('inviteBody');
    $id('exitInvite').onclick=()=>dialog.close();
    function open(){
      if(!dialog.open)dialog.showModal()
    }
    function manage(){
      body.innerHTML='<h2>دعوة شخص</h2><p>١. ابعت رابط طلب الدخول لصاحبك. خليه يفتحه من المتصفح اللي هيذاكر عليه ويبعتلك طلبه.</p>'+shareUI+'<hr><p>٢. افتح الطلب اللي رجع لك أو الصقه هنا. اتأكد إنه من صاحبك قبل الموافقة.</p><input dir="ltr" type="text" id="pasteReq" autocomplete="off" placeholder="https://…" aria-label="رابط طلب المتصفح"><small id="badReq" role="alert"></small><button type="button" class="soft wide" id="verifyReq">راجع الطلب</button>';
      shareBox(body,homeURL+'join','شارك رابط الطلب');
      $id('verifyReq').onclick=()=>{
        const value=$id('pasteReq').value.trim();
        if(!value.startsWith(homeURL+'approve/')){$id('badReq').textContent='الصق رابط الطلب كاملًا من صاحبك.';return}
        approve(value.slice((homeURL+'approve/').length))
      };
      open()
    }
    async function approve(value){
      let fp;
      try{fp=await device22.identify(value)}catch{manage();$id('badReq').textContent='الطلب ناقص أو غير صحيح. اطلب الرابط كامل من صاحبك.';return}
      body.innerHTML='<h2>موافقة على متصفح واحد</h2><p>اتأكد إن علامة المتصفح اللي ظاهرة عند صاحبك هي نفسها اللي هنا.</p><bdi class="fp22" dir="ltr">'+fp+'</bdi><p>الموافقة هتسمح له بفتح كل المواد من المتصفح ده. مفيش إلغاء عن بُعد بعد تسليم الرابط. ما تبعتش كلمة سرك.</p><button class="solid wide" id="allowDevice">وافق وجهّز رابط الدخول</button><button class="link switch22" id="decline">إلغاء</button>';
      $id('decline').onclick=()=>dialog.close();
      $id('allowDevice').onclick=async()=>{
        $id('allowDevice').disabled=true;
        try{
          const token=await device22.grant(key,value);
          body.innerHTML='<h2>رابط الدخول جاهز</h2><p>ابعت الرابط لصاحب المتصفح <bdi dir="ltr" class="fp22">'+fp+'</bdi> في نفس المحادثة.</p>'+shareUI+'<p>الرابط هيفتح من متصفح الطلب بس. لو مسح بيانات الموقع أو غيّر المتصفح هيحتاج طلب جديد.</p>';
          shareBox(body,homeURL+'access/'+token,'شارك رابط الدخول')
        }catch{manage();$id('badReq').textContent='تعذّر إصدار الدعوة. راجع رابط الطلب.'}
      };
      open()
    }
    document.addEventListener('click',e=>{if(e.target.closest('[data-invite]'))manage()});
    if(req)approve(req)
  }
  function showStudy(content,key){
    const [part,value]=path(),owner=!!key;
    if(part==='approve')plain();
    const template=$id('study');
    document.body.replaceChildren(template.content.cloneNode(true));
    const lock=$id('lock');
    if(!owner)lock.textContent='خروج';
    lock.addEventListener('click',()=>{document.body.replaceChildren();location.reload()});
    startFehres({...content,owner});
    if(owner)installOwner(key,part==='approve'?value:null)
  }
  window.addEventListener('hashchange',()=>{
    if(['access','approve','join'].includes(path()[0]))location.reload()
  });
  if (!window.crypto?.subtle || typeof DecompressionStream !== 'function') {
    message.textContent = 'افتح الرابط في إصدار حديث من كروم أو سفاري عبر HTTPS.';
  } else if (typeof fehresPack === 'undefined' || typeof startFehres !== 'function') {
    message.textContent = 'التحميل ما اكتملش. حدّث الصفحة وتأكد من الاتصال.';
  } else {unlock.disabled = false;checkDevice()}
})();
