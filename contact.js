'use strict';

// Public identifiers only. The matching Turnstile secret belongs in Formspree.
const formspreeId = 'xwlbywyj';
const turnstileSiteKey = '0x4AAAAAAHHmjaWI5nIJsGBA';

let turnstileLoader;
function loadTurnstile() {
  if (turnstileLoader) return turnstileLoader;
  turnstileLoader=new Promise((resolve,reject)=>{
    const script=element('script',{async:'',src:'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'});
    const timer=setTimeout(fail,15000);
    function fail() {
      clearTimeout(timer);
      script.remove();
      turnstileLoader=null;
      reject(new Error('Turnstile unavailable',{cause:'script'}));
    }
    script.onerror=fail;
    script.onload=()=>{
      // For an async script, load signals readiness. Turnstile rejects ready() in this mode.
      if (typeof window.turnstile?.render!=='function') return fail();
      clearTimeout(timer);
      resolve(window.turnstile);
    };
    document.head.append(script);
  });
  return turnstileLoader;
}

// Render only on a valid submission. Each retry needs its own single-use token.
async function verifyContact(container,note,signal) {
  const api=await loadTurnstile();
  signal.throwIfAborted();
  let widget;
  try {
    return await new Promise((resolve,reject)=>{
      const fail=code=>{
        reject(new Error('Verification failed',{cause:code}));
        return true;
      };
      signal.addEventListener('abort',fail,{once:true});
      widget=api.render(container,{
        sitekey:turnstileSiteKey,language:lang,theme:document.documentElement.dataset.theme,
        appearance:'interaction-only',size:container.clientWidth<300?'compact':'normal',
        retry:'never','response-field':false,
        callback:token=>token?resolve(token):fail(),
        'before-interactive-callback':()=>{
          note.textContent=tr('mailVerify');
          requestAnimationFrame(()=>{
            if (container.isConnected) container.scrollIntoView({block:'nearest'});
          });
        },
        'error-callback':fail,'expired-callback':fail,'timeout-callback':fail,'unsupported-callback':fail
      });
    });
  } finally {
    if (widget!=null) api.remove(widget);
    container.replaceChildren();
  }
}

function contactContent(id) {
  const node=$(id).content.firstElementChild.cloneNode(true);
  node.querySelectorAll('[data-t]').forEach(el=>{el.textContent=tr(el.dataset.t);});
  return node;
}

function showContactSuccess() {
  const success=contactContent('#contact-success');
  success.querySelector('button').onclick=()=>dialog.close();
  pane.replaceChildren(success);
  dialog.scrollTop=0;
  success.querySelector('h2').focus({preventScroll:true});
}

$('#write-author').onclick=()=>{
  modal(tr('writeAuthor'),'contact-dialog');
  const form=contactContent('#contact-template');
  form.querySelector('a[data-t="privacyPolicy"]').href=privacyHref();
  const fields=form.elements;
  fields._language.value=lang;
  for (const option of fields.subject.options) option.value=current().name+' · '+option.textContent;
  const enabled=/^https?:$/.test(location.protocol) && !!formspreeId && !!turnstileSiteKey;
  const submit=form.querySelector('button');
  const label=submit.querySelector('span');
  const note=form.querySelector('#contact-note');
  const verification=form.querySelector('#contact-verification');
  const hint=tr(enabled?'mailNotice':'mailPreview');
  const send=tr(enabled?'sendMessage':'checkForm');
  label.textContent=send;
  note.textContent=hint;
  let attempt;
  dialog.addEventListener('close',()=>attempt?.abort(),{once:true});

  function showError(field,error) {
    field.setAttribute('aria-invalid',String(!!error));
    form.querySelector('#'+field.name+'-error').textContent=error;
  }
  function setBusy(busy) {
    for (const field of [fields.namedItem('name'),fields.email,fields.subject,fields.message,submit])
      field.disabled=busy;
    submit.setAttribute('aria-busy',String(busy));
    label.textContent=busy?tr('mailSending'):send;
  }
  function failure(key,code='') {
    setBusy(false);
    note.classList.add('mail-error');
    note.textContent=tr(key)+(code?' ('+code+')':'');
    label.textContent=tr('mailRetry');
    submit.focus();
  }
  form.oninput=({target})=>{
    if (submit.disabled) return;
    if (target.getAttribute('aria-invalid')==='true') showError(target,'');
    note.classList.remove('mail-error');
    note.textContent=hint;
    label.textContent=send;
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if (fields._gotcha.value || submit.disabled) return;
    showError(fields.email,fields.email.validity.valid?'':tr('emailError'));
    showError(fields.message,fields.message.value.trim()?'':tr('messageError'));
    const invalid=form.querySelector('[aria-invalid=true]');
    if (invalid) return invalid.focus();
    if (!enabled) {
      note.textContent=tr('mailChecked');
      return;
    }
    if (!navigator.onLine) return failure('mailOffline');

    const data=new FormData(form);
    setBusy(true);
    note.classList.remove('mail-error');
    note.textContent=tr('mailChecking');
    attempt=new AbortController();
    const active=()=>form.isConnected && dialog.open;
    let timer=setTimeout(()=>attempt.abort(),120000);
    let error='mailVerificationError';
    try {
      const token=await verifyContact(verification,note,attempt.signal);
      clearTimeout(timer);
      if (!active() || attempt.signal.aborted) return;
      data.set('cf-turnstile-response',token);
      note.textContent=tr('mailSending');
      error='mailUnconfirmed';
      timer=setTimeout(()=>attempt.abort(),25000);
      const response=await fetch('https://formspree.io/f/'+formspreeId,{
        method:'POST',headers:{Accept:'application/json'},body:data,signal:attempt.signal,
        credentials:'omit',redirect:'error'
      });
      if (!response.ok) {
        if (active()) failure('mailError');
        return;
      }
      const result=await response.json();
      if (!active()) return;
      // Formspree returns a next URL on success. Never navigate to it.
      if (result?.error || result?.errors?.length || result?.ok===false) failure('mailError');
      else if (result?.ok===true || typeof result?.next==='string') showContactSuccess();
      else failure('mailUnconfirmed');
    } catch (err) {
      if (!active()) return;
      if (error!=='mailVerificationError') return failure(error);
      const code=/^\d{6}$/.test(err?.cause)?String(err.cause):'';
      if (err?.cause==='script' || code==='200500') failure('mailLoadError',code);
      else if (code==='110200') failure('mailHostError',code);
      else failure(error,code);
    } finally {
      clearTimeout(timer);
      attempt=null;
    }
  };
  pane.append(form);
  if (matchMedia('(pointer:fine)').matches) fields.namedItem('name').focus({preventScroll:true});
};

// A direct request from the policy opens the form without loading Turnstile.
if (location.hash === '#write-author') {
  $('#write-author').focus({preventScroll:true});
  $('#write-author').click();
}
