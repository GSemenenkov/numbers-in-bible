'use strict';
// The policy works offline. It deliberately loads neither analytics nor the contact form.
const picker = document.querySelector('select');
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
for (const code of codes) {
  const option = new Option(locales[code], code);
  option.lang = code;
  picker.add(option);
}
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

for (const section of document.querySelectorAll('article section')) {
  const link = document.createElement('a');
  link.textContent = section.querySelector('h2').textContent;
  link.href = '#' + section.id;
  section.closest('article').querySelector('aside').append(link);
}
function markSection() {
  const article = document.getElementById(lang);
  const sections = [...article.querySelectorAll('section')];
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= 126).at(-1) || sections[0];
  for (const link of article.querySelectorAll('aside a')) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function displayPolicy() {
  const brand = document.querySelector('.brand');
  document.documentElement.lang = lang;
  brand.href = 'index.html?lang=' + lang;
  brand.querySelector('span').textContent = content[lang].name;
  document.title = tr('privacyPolicy') + ' · ' + content[lang].name;
  picker.value = lang;
  picker.setAttribute('aria-label', tr('lang'));
  for (const article of document.querySelectorAll('article')) article.hidden = article.lang !== lang;
  updateTheme();
  markSection();
}
picker.onchange = () => {
  lang = picker.value;
  try { localStorage.setItem('numbers-site-locale', lang); } catch {}
  const next = new URL(location.href);
  next.hash = '';
  next.searchParams.set('lang',lang);
  try { history.replaceState(null,'',next); } catch {}
  displayPolicy();
  scrollTo({top:0,behavior:'instant'});
};
window.addEventListener('scroll', markSection, {passive:true});
displayPolicy();
document.querySelector('.tools').hidden = false;
