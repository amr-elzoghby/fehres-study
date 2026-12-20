'use strict';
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
    const {salt, iv, data, iterations} = fehresPack;
    const utf8 = new TextEncoder().encode(secret);
    const base = await crypto.subtle.importKey('raw', utf8, 'PBKDF2', false, ['deriveKey']);
    utf8.fill(0);
    const key = await crypto.subtle.deriveKey({
      name:'PBKDF2', salt:binary(salt), iterations, hash:'SHA-256'
    }, base, {name:'AES-GCM', length:256}, false, ['decrypt']);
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
    const template = document.querySelector('#study');
    document.body.replaceChildren(template.content.cloneNode(true));
    document.querySelector('#lock').addEventListener('click', () => {
      document.body.replaceChildren();
      location.reload();
    });
    startFehres(content);
  });
  if (!window.crypto?.subtle || typeof DecompressionStream !== 'function') {
    message.textContent = 'افتح الرابط في إصدار حديث من كروم أو سفاري عبر HTTPS.';
  } else if (typeof fehresPack === 'undefined' || typeof startFehres !== 'function') {
    message.textContent = 'التحميل ما اكتملش. حدّث الصفحة وتأكد من الاتصال.';
  } else unlock.disabled = false;
})();
