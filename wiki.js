'use strict';
const $=s=>document.querySelector(s);
const create=(tag,cls,text)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
};
const drawings={
  menu:'M3 5h18M3 12h14M3 19h18',
  close:'M5 5l14 14M19 5 5 19',
  tune:'M4 5h5m5 0h6M4 12h9m5 0h2M4 19h2m5 0h9M9 3v4h5V3H9zm4 7v4h5v-4h-5zM6 17v4h5v-4H6z',
  home:'M3 11 12 3l9 8v9H3z M9 20v-6h6v6',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M10 18h4',
  desktop:'M3 4h18v13H3zM12 17v4m-5 0h10',
  route:'M4 18V8a3 3 0 1 1 3 3h10a3 3 0 1 1 3 3V4m-4 4 4-4 3 4M2 16l2 3 3-3',
  help:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18M9 9a3 3 0 1 1 5 2l-2 2v1M12 17h.1',
  about:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18M12 11v5m0-9h.1',
  play:'M4 4h16v16H4zM10 8l6 4-6 4z',
  down:'m6 9 6 6 6-6',
  next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',
  paint:'M4 4h16v7a9 9 0 1 1-16 0zM4 9h16M8 6.5h.2M12 6.5h.2M12 13v4',
  layers:'M3 7l9-4 9 4-9 4-9-4M3 12l9 4 9-4M3 17l9 4 9-4',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  replay:'M3 5v6h6M4 10a8 8 0 1 1 1 6',
  done:'M4 12l5 5L20 6',
  arrow:'M4 12h16m-6-6 6 6-6 6'
};
function icon(name){
  const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
  node.classList.add('glyph');
  node.setAttribute('viewBox','0 0 24 24');
  node.setAttribute('aria-hidden','true');
  const path=document.createElementNS(node.namespaceURI,'path');
  path.setAttribute('d',drawings[name]);
  node.append(path);
  return node;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
function link(hash,cls,text,symbol){
  const a=create('a',cls,text);
  if(symbol)a.prepend(icon(symbol));
  a.href='#'+hash;
  return a;
}
function action(text,fn,cls='',symbol){
  const b=create('button',cls,text);
  b.type='button';b.onclick=fn;
  if(symbol)b.prepend(icon(symbol));
  return b;
}


// User preferences work inside an embedded Google Sites page even if storage is unavailable.
const theme=$('#theme'),font=$('select[aria-label="Шрифт"]');
for(const [key,input] of [['theme',theme],['font',font]]){
  let saved;
  try {saved=localStorage.getItem('wiki-'+key)}catch{ /* embedded storage */ }
  if([...input.options].some(o=>o.value===saved))input.value=saved;
  function apply(value){
    if(input===theme)document.documentElement.dataset.theme=value;
    else document.body.style.setProperty('--face',value);
  }
  apply(input.value);
  input.onchange=()=>{
    const choice=input.value;
    const paint=()=>{
      if(input.value!==choice)return;
      uiMotion.change(input,()=>{
        apply(choice);
        try{localStorage.setItem('wiki-'+key,choice)}catch{ /* session only */ }
      });
    };
    if(input===font)document.fonts.load('18px "'+choice+'"').then(paint,paint);
    else paint();
  };
}

const rail=$('#rail'),railLinks=$('.rail-links'),prefs=$('#prefs');
const compact=matchMedia('(max-width: 960px)');
const hidePrefs=matchMedia('(max-width: 1180px)');
function preferences(open){
  $('#prefs-toggle').setAttribute('aria-expanded',open);
  prefs.hidden=hidePrefs.matches&&!open;
  if(open)uiMotion.reveal(prefs,0,0,-9);
}
preferences(false);
hidePrefs.addEventListener('change',()=>preferences(false));
$('#prefs-toggle').onclick=()=>preferences(prefs.hidden);
function menu(open,focus=false){
  const shown=compact.matches&&open;
  rail.inert=compact.matches&&!shown;
  $('#veil').hidden=!shown;
  document.body.classList.toggle('menu-open',shown);
  $('#open-rail').setAttribute('aria-expanded',String(shown));
  $('.workspace').inert=shown;
  if(shown){
    preferences(false);hideSearch();
    $('#close-rail').focus({preventScroll:true});
    uiMotion.cascade(railLinks.querySelectorAll('.top-link'),33);
    requestAnimationFrame(revealSelection);
  }else if(focus)$('#open-rail').focus({preventScroll:true});
}
$('#open-rail').onclick=()=>menu(true);
$('#close-rail').onclick=$('#veil').onclick=()=>menu(false,true);
menu(false);
compact.addEventListener('change',()=>menu(false));
const drawers=[];
const films=[
 ['Подписка',2,'import'],['VPN',1,'vpn'],['Автовыбор',3,'auto'],['Звонки VK',5,'vk'],
 ['Правила',7,'rule'],['Расписание',7,'routing-demo'],['DNS',8,'dns'],
 ['Все темы',9,'variants'],['Обзор оформления',9,'look'],['Конструктор',9,'builder'],['Фон',9,'background'],['Шрифты',9,'fonts-demo'],
 ['Приглашение',11,'invite'],['WARP',11,'warp'],['Telegram WS',11,'tgws'],
 ['Движки',6,'modules'],['Автодеплой',12,'deploy'],['Настройки',13,'settings-tour'],['Расширенные',13,'expert'],
 ['Боковая панель',9,'panel'],['Восстановление',10,'recovery'],['Фон и уведомления',10,'work'],
 ['БС по названию',3,'pattern'],['Поиск по настройкам',13,'search'],
 ...windowsFilms.map(id=>[guides[id].label,id,'win-'+id])
];
function railGroup(name,title,symbol,items){
  const drawer=create('div','drawer'),body=create('div','rail-items'),links=create('div');
  const control=action(title,()=>expand(!drawer.hasAttribute('data-open')),'top-link',symbol);
  const marker=icon('down');
  marker.classList.add('carat');
  control.append(marker);
  body.id='group-'+name;
  control.setAttribute('aria-controls',body.id);
  function expand(on){
    if(on)for(const close of drawers)if(close!==expand)close(false);
    if(control.hasAttribute('aria-expanded')&&on===drawer.hasAttribute('data-open'))return;
    drawer.toggleAttribute('data-open',on);
    control.setAttribute('aria-expanded',String(on));
    body.inert=!on;
    if(on)uiMotion.cascade(links.children,29);
  }
  items.forEach(([slug,text])=>links.append(link(slug,'sub-link',text)));
  body.append(links);drawer.append(control,body);railLinks.append(drawer);
  drawers.push(expand);expand(false);
  return expand;
}
railLinks.append(link('home','top-link','Первый запуск','home'));
const platforms=['Android','Windows'].map((name,i)=>{
  const items=guides.flatMap((item,id)=>Number(id>=14)===i?[['topic-'+id,item.label]]:[]);
  return railGroup('os-'+i,name,i?'desktop':'phone',items);
});
railLinks.append(create('div','rail-break'));
railLinks.append(link('routes','top-link','Схемы маршрутов','route'));
const videos=railGroup('lessons','Видеоуроки','play',films.map(([label,,key])=>['clip-'+key,label]));
const filmMenu=$('#group-lessons>div');
const filmOptions=create('div','video-platform');
filmOptions.setAttribute('role','group');
filmOptions.setAttribute('aria-label','Платформа видеоуроков');
const filmLinks=Array.from(filmMenu.children);
function videoPlatform(windows,animate=false){
  uiMotion.mark(filmOptions,filmOptions.children[Number(windows)]);
  filmLinks.forEach((item,i)=>{item.hidden=(films[i][1]>=14)!==windows});
  if(animate)uiMotion.cascade(filmLinks,24);
}
filmOptions.append(action('Android',()=>videoPlatform(false,true)),action('Windows',()=>videoPlatform(true,true)));
filmMenu.prepend(filmOptions);
videoPlatform(false);
railLinks.append(link('faq','top-link','Частые вопросы','help'),link('about','top-link','О проекте','about'));
function revealSelection(){
  const active=railLinks.querySelector('[aria-current="page"]');
  if(!active?.getClientRects().length||active.closest('[inert]'))return;
  const r=active.getBoundingClientRect(),box=railLinks.getBoundingClientRect();
  if(r.top<box.top||r.bottom>box.bottom)railLinks.scrollTop+=r.top-box.top-box.height*.35;
}
railLinks.addEventListener('transitionend',event=>{
  if(event.propertyName==='grid-template-rows'&&event.target.closest('.drawer[data-open]'))revealSelection();
});
function selectMenu(slug){
  const a=Array.from(railLinks.querySelectorAll('a')).find(el=>el.hash==='#'+slug);
  if(!a)return;
  if(a.classList.contains('top-link')){
    drawers.forEach(close=>close(false));
    railLinks.scrollTop=0;
  }
  rail.querySelectorAll('[aria-current]').forEach(n=>n.removeAttribute('aria-current'));
  a.setAttribute('aria-current','page');
  if(!compact.matches||document.body.classList.contains('menu-open')){
    requestAnimationFrame(revealSelection);
  }
}


const search=$('#find'),results=$('#results');
const synonyms=new Map(Object.entries({
  впн:'vpn',днс:'dns',вк:'vk',тимс:'teams',варп:'warp',телеграм:'telegram',телеграмм:'telegram',самсунг:'samsung',
  андроид:'android',виндовс:'windows',виндоус:'windows',винда:'windows',апк:'apk',инвайт:'invite',
  хэш:'хеш',хэши:'хеши',хэшей:'хешей',сплит:'split',туннелинг:'туннелирование',маршрутизация:'маршруты',
  иксрей:'xray',куар:'qr'
}));
function normalize(text){
  return text.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim().split(' ')
    .map(word=>synonyms.get(word)||word).join(' ');
}
const searchIndex=[];
const keywords={
  'topic-2':'добавить сервер ссылка qr импорт буфер обмена',
  'topic-8':'нет интернета не загружаются сайты',
  'topic-11':'куда вставить код приглашение',
  'topic-13':'где настройки логов экспорт',
  'topic-27':'не грузит страницы нет интернета после подключения',
  'topic-48':'vk teams аккаунт вход хеш хеши без хеша без хешей',
  'topic-51':'исключения split туннелирование приложения',
  'topic-58':'обои изображение фоновый узор',
  'topic-59':'пропала вкладка скрыть вернуть показать разделы',
  'clip-panel':'показать вернуть убрать скрыть закрепить открепить боковая панель',
  'clip-builder':'переставить передвинуть вкладки порядок разделов',
  'clip-fonts-demo':'поменять изменить выбрать шрифт приложения'
};
function indexEntry(slug,title,kind,body=''){
  searchIndex.push({slug,title,kind,words:normalize(title),all:normalize([title,kind,body,keywords[slug]].join(' '))});
}
guides.forEach((g,i)=>indexEntry('topic-'+i,g.name,i<14?'Android':'Windows',[g.path,g.label,g.steps,g.extra].flat(Infinity).join(' ')));
Object.entries(questions).forEach(([id,q])=>indexEntry('topic-'+id,q.name,'Вопрос',q.content.replace(/<[^>]*>/g,' ')));
films.forEach(([name,id,clip])=>indexEntry('clip-'+clip,name,id>=14?'Видео · Windows':'Видео · Android',clips[clip]?.help||guides[id].name));
indexEntry('routes','Смешанная маршрутизация','Схемы','геоданные split сплит туннелирование приложения маршруты DNS расписание БС трафик блокировка');
indexEntry('about','О проекте','MCRF','исходники GitHub скачать сообщить об ошибке');
let focused=-1;
function hideSearch(){
  results.hidden=true;
  search.setAttribute('aria-expanded','false');
  search.removeAttribute('aria-activedescendant');
  focused=-1;
}
function focusResult(i){
  if(!results.children.length)return;
  focused=(i+results.children.length)%results.children.length;
  Array.from(results.children).forEach((el,j)=>el.setAttribute('aria-selected',j===focused));
  const el=results.children[focused];
  search.setAttribute('aria-activedescendant',el.id);
  el.scrollIntoView({block:'nearest'});
}
function listResults(){
  const query=normalize(search.value);
  const words=query.split(' ');
  let rows;
  if(query){
    const score=item=>item.words===query?4:item.words.startsWith(query)?3:words.every(w=>item.words.includes(w))?2:1;
    rows=searchIndex.filter(item=>words.every(word=>item.all.includes(word)));
    rows.sort((a,b)=>score(b)-score(a));
  }else rows=['topic-0','topic-2','topic-9','routes','topic-49'].map(key=>searchIndex.find(item=>item.slug===key));
  results.replaceChildren();
  rows.forEach(({slug,title,kind},i)=>{
    const a=link(slug,'result',title);
    a.id='match-'+i;
    a.setAttribute('role','option');a.tabIndex=-1;
    a.append(create('small','',kind));results.append(a);
  });
  const first=results.hidden;
  focused=-1;
  search.removeAttribute('aria-activedescendant');
  search.setAttribute('aria-expanded','true');
  results.hidden=false;
  results.scrollTop=0;
  if(!rows.length)results.textContent='Ничего не найдено. Попробуйте другое слово.';
  $('#matches').textContent='Найдено — '+rows.length;
  if(first)uiMotion.reveal(results,0,0,-6);
}
search.onfocus=search.oninput=listResults;
search.onclick=()=>{if(results.hidden)listResults()};
search.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    if(results.hidden)listResults();
    focusResult(focused===-1&&e.key==='ArrowUp'?-1:focused+(e.key==='ArrowDown'?1:-1));
  }else if(e.key==='Enter'&&!results.hidden){
    e.preventDefault();results.children[Math.max(0,focused)]?.click();
  }else if(e.key==='Tab')hideSearch();
};
document.addEventListener('pointerdown',event=>{
  if(!event.target.closest('.search-bar'))hideSearch();
  if(!event.target.closest('#prefs,#prefs-toggle'))preferences(false);
});
document.addEventListener('keydown',event=>{
  if($('#zoomed').open)return;
  if(event.key==='Escape'){
    if(!results.hidden){event.preventDefault();hideSearch();search.blur()}
    else if(document.body.classList.contains('menu-open'))menu(false,true);
    else if(hidePrefs.matches&&!prefs.hidden){preferences(false);$('#prefs-toggle').focus()}
  }
  if(((event.key==='/'&&!event.metaKey&&!event.ctrlKey)||((event.ctrlKey||event.metaKey)&&(event.code==='KeyK'||event.key.toLowerCase()==='k')))&&
     !event.target.matches('input,textarea,select')){
     event.preventDefault();menu(false);preferences(false);
     search.focus();search.select();
  }
});


// Exactly one chapter and one active display at a time.
let viewer=null;
const chapters=$('#reader'),faq=$('#faq'),preview=$('#preview');
function stopViewer(){
  viewer?.dispose();
  viewer=null;
}
function table(container,headers,rows,apk=false){
  const grid=create('table');
  const top=grid.createTHead().insertRow();
  headers.forEach(text=>{const cell=create('th','',text);cell.scope='col';top.append(cell)});
  const body=grid.createTBody();
  for(const cells of rows){
    const row=body.insertRow();
    cells.forEach((text,i)=>{
      const td=row.insertCell();
      if(apk && i===1){
        const a=create('a','',text);
        a.href='https://github.com/vnenapravo7-source/mcrf/releases/download/android-v2.1.1/'+text;
        a.target='_blank';a.rel='noopener';td.append(a);
      }else td.textContent=text;
    });
  }
  container.append(grid);
}
function notes(container,g,panel){
  for(const [role,a,b,...rest] of g.extra){
    if(role==='table')table(container,[a,b],rest);
    else if(role==='apk')table(container,['Устройство','Файл для скачивания'],[
      ['ARM64','arm64-v8a-release.apk'],['ARMv7 · 32 бита','armeabi-v7a-release.apk'],['Android x86_64','androidApp-x86_64-release.apk']
    ],true);
    else if(role==='link'||role==='external'){
      const go=link(typeof a==='number'?'topic-'+a:a,'related',b);
      if(role==='external'){go.href=a;go.rel='noopener';go.target='_blank'}
      go.append(icon('arrow'));container.append(go);
    }else if(role==='Замечание')container.append(create('p','caution',a));
    else{
      const detail=create('details');
      detail.name='lesson-extras';
      detail.append(create('summary','',role),create('p','',a));
      if(b!==undefined){
        const show=()=>viewer?.detail(b);
        detail.ontoggle=()=>{
          if(detail.open&&detail.isConnected)show();
        };
        const jump=action('Показать на экране',()=>{
          show();
          panel.scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
          panel.focus({preventScroll:true});
        },'jump-demo','play');
        detail.append(jump);
      }
      container.append(detail);
    }
  }
}
function lesson(id,clip){
  const g=guides[id];
  const article=create('article','lesson'+(id>=14?' windows':''));
  article.id='topic-'+id;
  const heading=create('div','lesson-heading');
  heading.append(create('div','eyebrow',id>=14?'Windows 1.2':'Android 2.1.1'),
    create('h1','lesson-title',g.name),create('div','path',g.path));
  const steps=create('ol','instructions');
  const panel=create('div','visual'),more=create('div','notes');
  g.steps.forEach(([title,copy],i)=>{
    const li=create('li');
    const btn=action('',()=>viewer?.step(i),'step');
    btn.append(create('span','num',i+1),create('strong','',title));
    li.append(btn,create('p','',copy));steps.append(li);
  });
  const selected=i=>{
    Array.from(steps.children).forEach((li,n)=>{
      const step=li.querySelector('button');
      if(i===n)step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    });
  };
  panel.tabIndex=-1;
  notes(more,g,panel);
  article.append(heading,steps,panel,more);
  const pager=create('nav','pager');
  pager.setAttribute('aria-label','Соседние инструкции');
  if(id!==0&&id!==14)pager.append(link('topic-'+(id-1),'',guides[id-1].label,'back'));
  if(id!==13&&id!==24){
    const next=link('topic-'+(id+1),'forward',guides[id+1].label);
    next.append(icon('next'));pager.append(next);
  }
  chapters.replaceChildren(article,pager);
  viewer=displayGuide(panel,id,clip,selected);
  if(!document.documentElement.dataset.transition){
    uiMotion.cascade([heading,...steps.children,panel],33);
  }
}
const faqNav=$('.faq > nav'),answers=$('.answers');
let activeTopic=0;
function questionsInGroup(index,expanded){
  activeTopic=index;
  stopViewer();
  uiMotion.mark(faqNav,faqNav.children[index]);
  answers.replaceChildren();
  for(const id of faqTopics[index][1]){
    const q=questions[id],details=create('details'),summary=create('summary','',q.name);
    details.id='topic-'+id;
    details.setAttribute('name','mcrf-answer');
    const answer=create('div','answer');
    const text=create('div','answer-copy');
    text.innerHTML=q.content;
    const go=link('topic-'+q.guide,'related',guides[q.guide].label,'arrow');
    text.append(go);
    const panel=create('div','visual');
    answer.append(text,panel);
    details.append(summary,answer);
    details.ontoggle=()=>{
      if(!details.isConnected)return;
      if(details.open){
        stopViewer();
        const key={36:'invite',37:'agent',38:'agent',39:'agent',40:'large',41:'manual',42:'pattern',43:'manual',
          46:'streams',47:'per-server',51:'apps',52:'domain',53:'rest',54:'routing-demo',56:'ip',57:'variants',58:'background',59:'look',60:'variants'}[id];
        viewer=displayGuide(panel,q.guide,key,()=>{},id);
        if(location.hash!=='#topic-'+id)remember('topic-'+id,true);
        document.title=q.name+' · MCRF Wiki';
        requestAnimationFrame(()=>{
          if(!details.open||!details.isConnected)return;
          const r=summary.getBoundingClientRect();
          if(r.top<90||r.top>innerHeight*.43)details.scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
        });
      }else{
        if(!answers.querySelector('[open]')){
          stopViewer();
          remember('faq',true);
          document.title='Частые вопросы · MCRF Wiki';
        }
        panel.replaceChildren();
      }
    };
    answers.append(details);
    if(id===expanded)details.open=true;
  }
  uiMotion.cascade(answers.children,33);
}
faqTopics.forEach(([name,ids],i)=>{
  const b=action(name,()=>{remember('faq',true);questionsInGroup(i)});
  b.append(create('span','',ids.length));faqNav.append(b);
});


// Keep the two starting points short and give every link a stable target.
const primary=$('#platform'),intro=$('.welcome p'),homePoster=$('.poster');
let desktop=false,autoPreview=false;
function syncPreview(){
  if(!$('#home').hidden && autoPreview && uiMotion.enabled() && !document.hidden){
    preview.play().catch(()=>{ /* Native controls are always available. */ });
  }else preview.pause();
}
new IntersectionObserver(([entry])=>{autoPreview=entry.isIntersecting;syncPreview()},{threshold:.1}).observe(preview);
window.addEventListener('wiki-motion',syncPreview);
document.addEventListener('visibilitychange',syncPreview);
function homeOS(isWin,animate=true){
  desktop=isWin;
  const list=$('#quick-steps'),dl=$('#download');
  uiMotion.mark(primary,primary.children[isWin?1:0]);
  const actions=isWin?[
    ['Запустите mcrf.exe',14,'При первом запуске выберите режим настроек. При необходимости откройте мастер настройки.'],
    ['Добавьте сервер',17,'Откройте «Серверы» и импортируйте ссылку или файл.'],
    ['Подключите TUN',15,'На главной выберите сервер, включите TUN и нажмите «Подключить VPN».']
  ]:[
    ['Установите MCRF',0,'Для Android 10 и новее. На большинстве телефонов нужен файл для ARM64.'],
    ['Добавьте подписку',2,'Откройте «Подписки» и добавьте ссылку, файл или QR-код.'],
    ['Подключите VPN',1,'Выберите сервер и разрешите подключение в окне Android.']
  ];
  intro.textContent=isWin?'Начните со ссылки от провайдера или с файла конфигурации.':'Для подключения нужен свой сервер, подписка или приглашение.';
  list.replaceChildren(...actions.map(([title,index,copy],i)=>{
    const row=create('li');
    const go=link('topic-'+index,'quick-link',title);
    go.append(icon('next'));
    row.append(create('span','num','0'+(i+1)),go,create('p','',copy));return row;
  }));
  dl.href='https://github.com/vnenapravo7-source/mcrf/releases/tag/'+(isWin?'v1.2':'android-v2.1.1');
  dl.replaceChildren('Скачать MCRF для '+(isWin?'Windows':'Android'),icon('arrow'));
  homePoster.classList.toggle('desktop',isWin);
  const src=isWin?'windows/lesson-17.mp4':'import.mp4?v=guide3';
  if(preview.getAttribute('src')!==src)preview.src=src;
  preview.setAttribute('aria-label',isWin?'Добавление сервера в Windows':'Подписки в MCRF для Android');
  const shortcuts=$('#shortcuts');
  shortcuts.replaceChildren(...(isWin?[
    ['route','Схемы маршрутов','routes'],['layers','Пресеты VPN','topic-22'],['help','Частые вопросы','faq']
  ]:[
    ['paint','Попробовать темы','topic-9'],['route','Схемы маршрутов','routes'],['help','Частые вопросы','faq']
  ]).map(([glyph,title,address])=>{
    const a=link(address,'short-link',title,glyph);
    a.append(icon('arrow'));return a;
  }));
  if(animate){uiMotion.cascade(list.children,43);uiMotion.reveal(preview,0,9,0);uiMotion.cascade(shortcuts.children,40)}
  syncPreview();
}
for(const [i,b] of Array.from(primary.children).entries())b.onclick=()=>{if(desktop!==Boolean(i))homeOS(i===1)};
homeOS(false,false);
const oldPages={book:'topic-0',android:'topic-0',windows:'topic-14',look:'topic-9',film:'clip-look',
  'topic-62':'about',console:'topic-13',interface:'topic-9',start:'home',traffic:'routes',help:'faq'};
const screens=[...document.querySelectorAll('main>.view')];
function remember(slug,replace=false){
  if(location.hash==='#'+slug)return;
  try {history[replace?'replaceState':'pushState'](null,'','#'+slug)}
  catch { if(replace)location.replace('#'+slug);else location.hash=slug }
}
function navigate(fragment,fromLink=false){
  const slug=oldPages[fragment]||fragment;
  const film=films.find(([, ,key])=>'clip-'+key===slug);
  const number=slug.match(/^topic-(\d{1,2})$/);
  let id=film?.[1]??(number?Number(number[1]):-1);
  let key=film?.[2];
  const question=questions[id];
  const page=guides[id]?chapters:question||slug==='faq'?faq:
    slug==='routes'?$('#routes'):slug==='about'?$('#about'):$('#home');
  menu(false);preferences(false);
  // Input can receive focus while the last script is loading in the embed.
  if(!fromLink&&document.activeElement===search)listResults();
  else{
    hideSearch();
    search.value='';
    if(search.matches(':focus'))search.blur();
  }
  uiMotion.suggest('Поиск по вики');
  stopViewer();
  chapters.replaceChildren();
  answers.replaceChildren();
  if(page.id!=='routes')$('#route-how').open=false;
  for(const view of screens)view.hidden=view!==page;
  window.scrollTo({top:0,behavior:'instant'});
  if(page===chapters){
    if(film){videoPlatform(id>=14);videos(true)}
    else platforms[Number(id>=14)](true);
    lesson(id,key);
  }else if(page===faq){
    const group=question?faqTopics.findIndex(([,ids])=>ids.includes(id)):activeTopic;
    questionsInGroup(group,id);
  }
  selectMenu(page===chapters?slug:page.id);
  document.title=(question?.name||guides[id]?.name||page.querySelector('h1')?.textContent||'Справочник')+' · MCRF Wiki';
  syncPreview();
  if(fromLink){
    const h=page.querySelector('h1');
    h.tabIndex=-1;
    h.focus({preventScroll:true});
    if(page!==chapters)uiMotion.reveal(page,0,0,10);
    if(page===$('#home'))uiMotion.typeTitle(h);
    if(page===$('#routes'))requestAnimationFrame(uiMotion.trace);
  }
}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="#"]:not(.skip)');
  if(!a)return;
  e.preventDefault();
  const slug=a.getAttribute('href').slice(1);
  remember(slug);
  navigate(slug,true);
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1),true));
navigate(location.hash.slice(1));
