'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const codes = Object.keys(locales);
let lang = new URLSearchParams(location.search).get('lang');
if (!codes.includes(lang)) {
  try { lang = localStorage.getItem('numbers-site-locale'); } catch {}
  if (!codes.includes(lang)) lang = 'ru';
}
let expanded = false;
const current = () => content[lang];
const local = value => value.split('|')[codes.indexOf(lang)];
const tr = key => local(words[key]);
const editions = () => ({ru:'Синодальный перевод',en:'King James Version',de:'Lutherbibel 1912',fr:'Louis Segond 1910',uk:'Open Word Bible ('+tr('draft')+')'});
function element(name,attrs={},...children) {
  const node=document.createElement(name);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  node.append(...children);
  return node;
}
function icon(id) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#'+id);
  svg.append(use);
  return svg;
}
const put = (sel, str) => { $(sel).textContent = str; };
const dialog = $('#popup');
const pane = $('#pane');
// Local previews and copies of the site must work without any external requests.
function startAnalytics() {
  if (location.origin !== 'https://gsemenenkov.github.io') return () => {};
  const script=element('script',{
    async:'',src:'https://gc.zgo.at/count.js',
    'data-goatcounter':'https://numbers-in-bible.goatcounter.com/count',
    'data-goatcounter-settings':JSON.stringify({path:location.pathname+'?lang='+lang})
  });
  const ready=new Promise(resolve=>{
    script.onload=()=>resolve(window.goatcounter);
    script.onerror=()=>resolve(null);
  });
  document.head.append(script);
  return (path,title)=>ready.then(counter=>{
    counter?.count?.({event:true,path,title,no_session:true});
  }).catch(()=>{ /* A blocked or unavailable counter must not interrupt the UI. */ });
}

// Browser zoom and moving a window between displays both change the size of a CSS pixel.
function watchPixelRatio() {
  const ratio=window.devicePixelRatio||1;
  document.documentElement.style.setProperty('--pixel-ratio',ratio);
  matchMedia('(resolution: '+ratio+'dppx)').addEventListener('change',watchPixelRatio,{once:true});
}
watchPixelRatio();

function themeLabel() {
  const light = document.documentElement.dataset.theme === 'light';
  const label = tr(light ? 'useDark' : 'useLight');
  $('#theme use').setAttribute('href', light ? '#moon' : '#sun');
  $('#theme').title = label;
  $('#theme').setAttribute('aria-label', label);
}
function updatePrivacyLinks(root=document) {
  const params = new URLSearchParams({lang});
  if (new URLSearchParams(location.search).has('theme')) params.set('theme', document.documentElement.dataset.theme);
  for (const link of root.querySelectorAll('a[data-t="appPrivacy"], a[data-t="sitePrivacy"]')) {
    link.search = params.toString();
  }
}
$('#theme').onclick = siteTheme.toggle;
new MutationObserver(()=>{
  themeLabel();
  updatePrivacyLinks();
  for(const image of $$('.shot-image')) image.dispatchEvent(new Event('themechange'));
}).observe(document.documentElement, {attributeFilter:['data-theme']});

function hideMenus() {
  $('#chapters').hidden = true;
  $('#chapter-picker').setAttribute('aria-expanded','false');
  $('#langs').hidden = true;
  $('#language').setAttribute('aria-expanded', 'false');
  $('#navigation').classList.remove('open');
  $('#hamburger').setAttribute('aria-expanded', 'false');
}
$('#chapter-picker').onclick = () => {
  const show = $('#chapters').hidden;
  hideMenus();
  $('#chapters').hidden = !show;
  $('#chapter-picker').setAttribute('aria-expanded',String(show));
  if (show) $('#chapters').scrollIntoView({block:'nearest',behavior:'instant'});
};
$('.film-control').addEventListener('focusout', e => {
  if (!e.currentTarget.contains(e.relatedTarget) && !$('#chapters').hidden) hideMenus();
});
$('#language').onclick = () => {
  const show = $('#langs').hidden;
  hideMenus();
  $('#langs').hidden = !show;
  $('#language').setAttribute('aria-expanded', String(show));
};
$('#hamburger').onclick = () => {
  const show = !$('#navigation').classList.contains('open');
  hideMenus();
  $('#navigation').classList.toggle('open',show);
  $('#hamburger').setAttribute('aria-expanded',String(show));
  if(show) $('nav a').focus({preventScroll:true});
};
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape' || dialog.open) return;
  if (!$('#chapters').hidden) $('#chapter-picker').focus({preventScroll:true});
  if (!$('#langs').hidden) $('#language').focus();
  if ($('#navigation').classList.contains('open')) $('#hamburger').focus();
  hideMenus();
});
document.addEventListener('click', e => {
  if (!e.target.closest('.picker,#hamburger,#chapter-picker')) hideMenus();
  const a = e.target.closest('a[href^="#"]');
  if(a && $(a.hash)?.matches('details')) {
    $(a.hash).open = true;
    requestAnimationFrame(() => $(a.hash).scrollIntoView({block:'center'}));
  }
  const play = e.target.closest('[data-video]');
  if(play) {
    if (play.closest('#chapters')) $('#chapter-picker').focus({preventScroll:true});
    movie(Number(play.dataset.video));
  }
});
$('#langs').onclick = e => {
  const btn = e.target.closest('[data-locale]');
  if (!btn) return;
  if (lang!==btn.dataset.locale) track('language-'+btn.dataset.locale,locales[btn.dataset.locale]);
  lang = btn.dataset.locale;
  try { localStorage.setItem('numbers-site-locale',lang); } catch {}
  try {
    const url = new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(null,'',url);
  } catch {}
  hideMenus();
  translate();
  $('#language').focus({preventScroll:true});
};
function updateNavigation() {
  const links = $$('#navigation a');
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight-4;
  const atFAQ = location.hash==='#faq' && $('#faq h2').getBoundingClientRect().top>0;
  const active = end ? links.at(atFAQ ? -2 : -1) : links.findLast(a => $(a.hash).getBoundingClientRect().top < 150);
  for(const link of links) {
    if(link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',updateNavigation,{passive:true});
window.addEventListener('hashchange',updateNavigation);

function modal(title,kind) {
  dialog.onkeydown = dialog.oncancel = null;
  $('#dismiss').onclick = () => dialog.close();
  $('#dismiss').setAttribute('aria-label',tr('close'));
  dialog.className = kind;
  put('#popupTitle',title);
  pane.replaceChildren();
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#dismiss').focus({preventScroll:true});
}
dialog.addEventListener('click',e => {
  if(e.target!==dialog) return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
});
dialog.onclose = () => {
  if(dialog.open) return;
  const player = pane.querySelector('video');
  if (player) player.pause();
  dialog.onkeydown = dialog.oncancel = $('#dismiss').onclick = null;
  pane.replaceChildren();
};

function movie(start) {
  modal(tr('videoTitle'),'cinema');
  const video = document.createElement('video');
  video.controls = video.playsInline = true;
  video.lang = lang;
  video.src = 'assets/media/temple-'+lang+'.mp4';
  video.setAttribute('aria-label',tr('videoTitle'));
  video.addEventListener('playing',()=>track('video-start','Запуск ролика'),{once:true});
  video.addEventListener('ended',function checkCompletion() {
    // Playing the final chapter or seeking to the end is not a full viewing.
    let watched=0;
    const ranges=video.played;
    for(let i=0;i<ranges.length;i++) watched+=ranges.end(i)-ranges.start(i);
    if(watched>=video.duration-.25) {
      track('video-complete','Полный просмотр ролика');
      video.removeEventListener('ended',checkCompletion);
    }
  });
  pane.append(video);
  const captions = video.addTextTrack('subtitles',locales[lang],lang);
  if (typeof VTTCue !== 'undefined') {
    subtitles.forEach(([from,str],i)=>{
      // Leave a short gap so seeking to a chapter cannot activate two cues in Edge.
      const until = subtitles[i+1]?.[0] ?? 40.12;
      const cue = new VTTCue(from,until-0.08,local(str));
      if(from===21) cue.line=1;
      captions.addCue(cue);
    });
    // Every edition has localized on-screen titles and desktop footage.
    captions.mode = 'disabled';
  }
  if(start) video.addEventListener('loadedmetadata',()=>{ video.currentTime = start + 0.05; },{once:true});
  video.play().catch(()=>{ /* Native controls remain available when autoplay is blocked. */ });
}
function credits() {
  modal(tr('licenses'),'credits');
  const files = {
    SYNODAL:editions().ru, KJV1769_INFO:editions().en, LUTHER1912_INFO:editions().de,
    LSG1910_INFO:editions().fr, OWB_UK_INFO:editions().uk,
    APACHE2:'elfifo4/numbers-in-bible · Elad Finish · Apache 2.0',
    HEBREW_SOURCES:'Westminster Leningrad Codex · Aleppo Codex',
    RP2018_CC0:'Robinson–Pierpont 2018 · CC0', THEONIZE:'Theonize Timeline · MIT',
    GENTIUM_OFL:'Gentium · SIL OFL', NOTO_SERIF_HEBREW_OFL:'Noto Serif Hebrew · SIL OFL',
    INTER:'Inter · SIL OFL', LUCIDE:'Lucide · ISC / MIT', PHOSPHOR:'Phosphor Icons · MIT',
  };
  const links=Object.entries(files).map(([file,label]) =>
    element('a',{target:'_blank',rel:'noopener',href:'assets/licenses/'+(file==='INTER'?'OFL-Inter':'LICENSE_'+file)+'.txt'},label));
  pane.append(element('div',{class:'licenses'},...links));
}
$$('[data-licenses]').forEach(btn => {btn.onclick=credits;});

function datingHelp() {
  const data=current().dating;
  const {before,ref,after}=data.opening;
  modal(data.title,'dating-page');
  const source=element('figcaption',{},data.author+', ',element('cite',{},data.book));
  if(lang==='uk')source.append(element('small',{},'Переклад для цього видання'));
  const quote=element('blockquote',{},...data.epigraph.split(/(?<=\.) /).map(line=>element('span',{},line+' ')));
  const link=element('button',{class:'passage-link','aria-expanded':'false','aria-controls':'dating-verse'},ref);
  const verse=element('aside',{id:'dating-verse',hidden:''},
    element('strong',{},editions()[lang]+' · '+ref),element('p',{},data.verse));
  link.onclick=()=>{
    verse.hidden=!verse.hidden;
    link.setAttribute('aria-expanded',String(!verse.hidden));
    if(!verse.hidden)verse.scrollIntoView({block:'nearest'});
  };
  pane.append(element('article',{lang,tabindex:0},
    element('figure',{},quote,source),
    element('img',{class:'dating-well',src:'assets/well.webp',width:870,height:290,alt:''}),
    element('p',{class:'dating-opening'},before,element('span',{class:'dating-reference'},'(',link,')'),after),verse,
    element('p',{},data.explanation),element('p',{},data.purpose),
    element('p',{class:'dating-guide'},data.guide)));
  pane.scrollTop=0;
}

function listStories() {
  const gallery=$('#stories');
  const columns=matchMedia('(min-width:701px) and (max-width:950px)').matches?4:3;
  gallery.replaceChildren(...current().stories.slice(0,expanded ? 14 : columns).map((story,i)=>
    element('button',{class:'story','data-id':i,'data-story':story.id,'aria-haspopup':'dialog'},
      element('img',{loading:'lazy',src:'assets/atlas/'+story.id+'.webp',alt:''}),
      element('span',{class:'story-category'},story.theme,element('small',{},story.testament)),
      element('strong',{},story.title,icon('plus')),element('span',{},story.question))));
  $('.expand').setAttribute('aria-expanded',String(expanded));
  put('.expand span',tr(expanded?'fewer':'all'));
}
$('#stories').onclick = e=>{
  const btn=e.target.closest('button');
  if(btn)storyDetail(Number(btn.dataset.id));
};
matchMedia('(min-width:701px) and (max-width:950px)').addEventListener('change',()=>{if(!expanded) listStories();});
$('.expand').onclick = () => {
  const previous=$$('.story').length;
  expanded=!expanded;listStories();
  if(!expanded) $('#atlas').scrollIntoView();
  else {
    const first=$$('#stories button')[previous];
    first.focus({preventScroll:true});
    first.scrollIntoView({block:'start'});
  }
};
function screenPath(file) {
  return ['assets/screens',lang,document.documentElement.dataset.theme,file+'.webp'].join('/');
}
function clickedPoint(event,image) {
  if(!event.detail)return null;
  const r=image.getBoundingClientRect();
  return {x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height};
}

// Atlas opens fitted. A screen already visible on the page opens directly at 1:1.
function openScreens(title,frames,{index=0,next,onShow,point}) {
  modal(title,'story-dialog show-screens');
  const image=element('img',{class:'shot-image',width:1800,height:1200,draggable:false});
  const photo=element('button',{class:'shot-photo'},image);
  const stage=element('div',{class:'shot-stage'},photo);
  const control=key=>element('button',{'aria-label':tr(key),title:tr(key)},icon(key));
  const back=control('prevShot'), forward=control('nextShot');
  const count=element('span',{class:'shot-count'});
  const caption=element('span',{class:'shot-caption','aria-live':'polite','aria-atomic':true});
  const bar=element('div',{class:'shot-bar'},element('div',{class:'shot-nav'},back,count,forward),caption);
  if(next) {
    const more=element('button',{class:'next-story'},tr('next'),icon('nextShot'));
    more.onclick=next;
    bar.append(more);
  }
  pane.append(element('div',{class:'shots'},stage,bar));
  const enlarged=()=>dialog.classList.contains('zoomed');
  function show(n) {
    index=(n+frames.length)%frames.length;
    const frame=frames[index];
    image.src=screenPath(frame.file);
    image.alt=[tr('screenshot'),title,frame.title||frame.label].join(' · ');
    onShow?.(index);
    photo.setAttribute('aria-label',image.alt+' · '+tr(enlarged()?'zoomOut':'zoomIn'));
    count.textContent=(index+1)+' / '+frames.length;
    caption.textContent=frame.label;
    stage.scrollTo(0,0);
  }
  image.addEventListener('themechange',()=>{image.src=screenPath(frames[index].file);});
  back.onclick=()=>show(index-1);
  forward.onclick=()=>show(index+1);

  function resize(point) {
    if(onShow&&enlarged()) {dialog.close();return;}
    const large=dialog.classList.toggle('zoomed');
    const key=large?'zoomOut':'zoomIn';
    photo.setAttribute('aria-label',image.alt+' · '+tr(key));
    $('#dismiss').setAttribute('aria-label',tr(large?'closeZoom':'close'));
    if(large&&point) {
      const size=image.getBoundingClientRect();
      stage.scrollLeft=point.x*size.width-stage.clientWidth/2;
      stage.scrollTop=point.y*size.height-stage.clientHeight/2;
    } else stage.scrollTo(0,0);
    photo.focus({preventScroll:true});
  }
  $('#dismiss').onclick=()=>enlarged()?resize():dialog.close();
  dialog.oncancel=e=>{if(enlarged()){e.preventDefault();resize();}};
  dialog.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const delta={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(delta) { e.preventDefault(); show(index+delta); }
  };
  // Swipe between fitted shots. When enlarged, touch scrolling stays native.
  let start,dragged;
  photo.onpointerdown=e=>{
    dragged=false;
    if(!e.isPrimary||e.button!==0||(enlarged()&&e.pointerType!=='mouse'))return;
    start={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};
    photo.setPointerCapture(e.pointerId);
  };
  photo.onpointermove=e=>{
    if(!start||!enlarged()||!e.isPrimary)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dx)+Math.abs(dy)>5)dragged=true;
    if(dragged)stage.scrollTo(start.left-dx,start.top-dy);
  };
  photo.onpointerup=e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start.x;
    if(!enlarged()&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.clientY-start.y)) {
      dragged=true;
      show(index+(dx<0?1:-1));
    }
    start=null;
  };
  photo.onpointercancel=()=>{start=null;};
  photo.onclick=e=>{
    if(e.detail&&dragged)return;
    resize(clickedPoint(e,image));
  };
  show(index);
  if(onShow)resize(point);
}

function storyDetail(i) {
  const story=current().stories[i];
  const frames=screens[lang][story.id].map((label,n)=>({label,file:story.id+'/'+(n+1)}));
  openScreens(story.title,frames,{next:()=>storyDetail((i+1)%current().stories.length)});
  track('atlas-'+story.id,content.ru.stories[i].title);
}

const selections={numbers:0,patterns:0,timeline:0};
function renderShowcase(id) {
  const title=tr(id==='timeline'?'timeTitle':id);
  const frames=showcases[id].map(item=>({
    file:item.file,label:local(item.label),title:local(item.title),text:local(item.text)
  }));
  const section=$('#'+id);
  const copy=element('div',{class:'showcase-copy','aria-live':'polite'});
  const image=element('img',{width:1800,height:1200,loading:'lazy',class:'shot-image'});
  const enlarge=element('button',{class:'showcase-open','aria-haspopup':'dialog'},image);
  const position=element('span',{class:'showcase-count'});
  const caption=element('figcaption',{},element('span',{},icon('monitor'),tr('appScreen')),position);
  const buttons=frames.map(({label,title,text},n)=>{
    const btn=element('button',{},label);
    btn.onclick=()=>select(n);
    copy.append(element('div',{},element('h3',{},title),element('p',{},text)));
    return btn;
  });
  const choices=element('div',{class:'choices',role:'group','aria-label':title},...buttons);
  const heading=element('h2',{class:'eyebrow',id:id+'-title'},title);
  const info=element('div',{class:'showcase-text'},heading,copy,choices);
  const figure=element('figure',{},enlarge,caption);
  const wrap=element('div',{class:'showcase-wrap'},info,figure);
  section.replaceChildren(wrap);
  if(id==='timeline') {
    const help=element('button',{class:'dating-help','aria-haspopup':'dialog'},icon('info'),current().dating.title);
    help.onclick=datingHelp;
    wrap.append(help);
  }

  function select(n) {
    selections[id]=n;
    buttons.forEach((b,k)=>{
      b.setAttribute('aria-pressed',String(k===n));
      copy.children[k].setAttribute('aria-hidden',String(k!==n));
    });
    const item=frames[n];
    image.alt=tr('appScreen')+' · '+item.title;
    image.src=screenPath(item.file);
    enlarge.setAttribute('aria-label',tr('zoomIn')+' · '+image.alt);
    position.textContent=item.label+' · '+(n+1)+' / '+frames.length;
  }
  image.addEventListener('themechange',()=>select(selections[id]));
  enlarge.onclick=e=>openScreens(title,frames,{index:selections[id],onShow:select,point:clickedPoint(e,image)});
  select(selections[id]);
}

function translate() {
  document.documentElement.lang=lang;
  themeLabel();
  updatePrivacyLinks();
  document.title=current().name;
  $('meta[name=description]').content=tr('summary');
  $$('[data-brand]').forEach(el=>{el.textContent=current().name;});
  for (const el of $$('[data-t]')) {
    const {t,short}=el.dataset;
    el.textContent=tr(short || t);
    if (short) el.setAttribute('aria-label',tr(t));
  }
  for(const [id,key] of Object.entries({language:'lang',hamburger:'menu',dismiss:'close',chapters:'chapters'}))
    $('#'+id).setAttribute('aria-label',tr(key));
  $('#chapter-picker').setAttribute('aria-label',tr('chapters'));
  $('#chapter-picker').title=tr('chapters');
  put('#language span',lang.toUpperCase());
  $('#langs').replaceChildren(...codes.map(k=>element('button',{lang:k,'data-locale':k,'aria-pressed':k===lang},locales[k])));
  listStories();
  for(const id of Object.keys(showcases))renderShowcase(id);
  $('#chapters').replaceChildren(element('small',{id:'film-language'},tr('captions')),
    ...[[0,'fromStart'],[5,'numbers'],[10,'atlas'],[18,'patterns'],[25,'time']].map(([n,k])=>
    element('button',{'data-video':n},element('span',{},'0:'+String(n).padStart(2,'0')),tr(k))));
  $('#translations').replaceChildren(...Object.values(editions()).map(e=>element('li',{},e)));
  updateNavigation();
}
translate();
const track=startAnalytics();
if(['#windows','#editions'].includes(location.hash))$(location.hash).open=true;
document.fonts.ready.then(updateNavigation);
