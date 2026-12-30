'use strict';

function createLanguagePicker(initial, onChange, {beforeOpen, clearHash=false}={}) {
  const picker=document.querySelector('.picker');
  picker.innerHTML=`
    <button type="button" id="language" aria-controls="langs" aria-expanded="false">
      <span></span><svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div id="langs" hidden></div>`;
  const button=picker.querySelector('#language');
  const list=picker.querySelector('#langs');
  const codes=Object.keys(locales);

  function setOpen(open) {
    list.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  }
  function display(code) {
    button.querySelector('span').textContent=code.toUpperCase();
    button.setAttribute('aria-label',words.lang.split('|')[codes.indexOf(code)] + ', ' + locales[code]);
    for (const item of list.children) item.setAttribute('aria-pressed',String(item.lang===code));
  }
  // Older cached versions of languages.js only define the translation order.
  const menuOrder=typeof languageMenuOrder==='undefined'?codes:languageMenuOrder;
  for (const code of menuOrder) {
    const item=document.createElement('button');
    item.type='button';
    item.lang=code;
    item.dataset.locale=code;
    item.textContent=locales[code];
    item.onclick=()=>{
      setOpen(false);
      try { localStorage.setItem('numbers-site-locale',code); } catch {}
      try {
        const url=new URL(location.href);
        if (clearHash) url.hash='';
        url.searchParams.set('lang',code);
        history.replaceState(null,'',url);
      } catch {}
      display(code);
      onChange(code);
      button.focus({preventScroll:true});
    };
    list.append(item);
  }
  display(initial);
  button.onclick=()=>{
    if (list.hidden) beforeOpen?.();
    setOpen(list.hidden);
  };
  document.addEventListener('click',event=>{
    if (!list.hidden && !picker.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !list.hidden) {
      setOpen(false);
      button.focus({preventScroll:true});
    }
  });
}
