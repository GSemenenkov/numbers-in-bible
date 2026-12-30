'use strict';
// Both policies work offline and load neither analytics nor the contact form.
const themeButton = document.querySelector('#theme');
const codes = Object.keys(locales);
const url = new URL(location.href);
let lang = url.searchParams.get('lang');
if (!codes.includes(lang)) {
  try { lang = localStorage.getItem('numbers-site-locale'); } catch {}
  if (!codes.includes(lang)) {
    lang = navigator.languages.map(code => code.split('-')[0]).find(code => codes.includes(code)) || 'ru';
  }
}
const tr = key => words[key].split('|')[codes.indexOf(lang)];
function updateTheme() {
  const label = tr(document.documentElement.dataset.theme === 'light' ? 'useDark' : 'useLight');
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  if (url.searchParams.has('theme')) {
    for (const link of document.querySelectorAll('a[href*="index.html"]')) {
      const target = new URL(link.href);
      target.searchParams.set('theme',document.documentElement.dataset.theme);
      link.href = target.href;
    }
  }
}
themeButton.onclick = siteTheme.toggle;
new MutationObserver(updateTheme).observe(document.documentElement, {attributeFilter:['data-theme']});

function displayPolicy() {
  const brand = document.querySelector('.brand');
  document.documentElement.lang = lang;
  brand.href = 'index.html?lang=' + lang;
  brand.querySelector('span').textContent = content[lang].name;
  document.title = document.getElementById(lang).querySelector('h1').textContent + ' · ' + content[lang].name;
  for (const article of document.querySelectorAll('article')) article.hidden = article.lang !== lang;
  updateTheme();
}
displayPolicy();
document.querySelector('.tools').hidden = false;
const mountPicker = window.createLanguagePicker || window.createBasicLanguagePicker;
mountPicker?.(lang, code => {
  lang = code;
  displayPolicy();
  scrollTo({top:0,behavior:'instant'});
}, {clearHash:true});
