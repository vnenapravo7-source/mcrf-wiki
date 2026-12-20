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

  play:'M4 4h16v16H4zM10 8l6 4-6 4z',
  down:'m6 9 6 6 6-6',
  next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',
  paint:'M4 4h16v7a9 9 0 1 1-16 0zM4 9h16M8 6.5h.2M12 6.5h.2M12 13v4',
  layers:'M3 7l9-4 9 4-9 4-9-4M3 12l9 4 9-4M3 17l9 4 9-4',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  replay:'M3 5v6h6M4 10a8 8 0 1 1 1 6',
  chain:'m9 15 6-6m-5.8-2.7 2.4-2.4a6 6 0 0 1 8.5 8.5l-2.4 2.4m-3 3-2.3 2.3a6 6 0 0 1-8.5-8.5l2.4-2.4',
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
function cycle(key,id,items){
  const button=$(id);
  let i=0;
  try {i=Math.max(0,items.findIndex(([v])=>v===localStorage.getItem('wiki-'+key)))}catch{}
  function apply(){
    const [value,title,path]=items[i];
    if(path){
      document.documentElement.dataset.theme=value;
      button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="'+path+'"/></svg>';
    }else document.body.style.setProperty('--face',value);
    button.title=title+' → '+items[(i+1)%items.length][1];
    button.setAttribute('aria-label',(path?'Тема':'Шрифт')+' · '+button.title);
  }
  apply();
  button.onclick=()=>{
    i=(i+1)%items.length;
    try{localStorage.setItem('wiki-'+key,items[i][0])}catch{}
    uiMotion.change(button,apply);
  };
}
cycle('theme','#theme',[
 ['focus','Фокус','M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z'],
 ['answer','Быстрый ответ','M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v18m3-15v12m3-10v8'],
 ['catalog','Картотека','M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1']
]);
cycle('font','#face',[['Matrix','Matrix Sans Print'],['Bellota','Bellota']]);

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
  const control=action(title,()=>{
    const opening=!drawer.hasAttribute('data-open');
    expand(opening);
    railLinks.scrollTop=0;
    links.scrollTop=0;
  },'top-link',symbol);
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
const platforms=['Android','Windows'].map((name,i)=>{
  const items=[[i?'home-windows':'home','Первый запуск']];
  guides.forEach((g,id)=>{
    if(Number(id>=14)!==i)return;
    if(id===11)items.push(['topic-36','Приглашения'],['topic-65','WARP'],['topic-66','Telegram WS']);
    else items.push(['topic-'+id,g.label]);
    if(id===10)items.push(['topic-91','Бэкап и восстановление']);
    if(id===13)items.push(['topic-84','Помощник'],['topic-85','Guard']);
  });
  return railGroup('os-'+i,name,i?'desktop':'phone',items);
});
railLinks.append(create('div','rail-break'),link('app','top-link','Демо приложения','phone'),link('routes','top-link','Маршрутизация','route'),link('downloads','top-link','Скачать','arrow'));
function revealSelection(){
  const active=railLinks.querySelector('[aria-current="page"]');
  if(!active?.getClientRects().length||active.closest('[inert]'))return;
  const scroll=active.closest('.rail-items>div')||railLinks;
  const r=active.getBoundingClientRect(),box=scroll.getBoundingClientRect();
  if(r.top<box.top||r.bottom>box.bottom)scroll.scrollTop+=r.top-box.top-box.height*.35;
}
platforms[0](true);
function selectMenu(slug){
  const a=Array.from(railLinks.querySelectorAll('a')).find(el=>el.hash==='#'+slug);
  if(!a)return;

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
  хэш:'хеш',хэши:'хеш',хэшей:'хеш',хеши:'хеш',хешей:'хеш',хеша:'хеш',сплит:'split',туннелинг:'туннелирование',
  маршрутизация:'маршруты',маршрутов:'маршруты',иксрей:'xray',куар:'qr',хвид:'hwid',айпи:'ip',
  изменить:'сменить',поменять:'сменить',смена:'сменить',имени:'название',названию:'название',
  сайты:'сайт',сайтов:'сайт',сайта:'сайт',яндекс:'yandex',ру:'ru',российские:'ru',
  серверы:'сервер',серверов:'сервер',сервера:'сервер',подписку:'подписка',подписки:'подписка',
  логи:'журнал',лог:'журнал',скинуть:'отправить',шрифты:'шрифт',темы:'тема',тему:'тема',
  скачать:'установка',установить:'установка',настройка:'настроить',ошибка:'проблема'
}));
const filler=new Set('а в во на для по при к со с у из как где что зачем почему такое куда какой какая какие чем есть можно ли мне'.split(' '));
function normalize(text){
  return text.toLowerCase().replaceAll('ё','е')
    .replace(/wi[\s-]*fi|вай[\s-]*фай/g,'wifi')
    .replace(/не (?:работа|открыва|загружа|грузи)[а-я]*|(?:нет|без) интернета/g,'недоступно')
    .replace(/[^а-яa-z0-9]+/g,' ').trim().split(' ')
    .map(word=>synonyms.get(word)||word).join(' ');
}
const searchIndex=[];
const keywords={
  'topic-0':'установка android обновление приложения телефон apk',
  'topic-1':'подключить телефон включить vpn весь телефон режим туннель',
  'topic-2':'добавить сервер ссылка открыть qr сканировать qr импорт буфер обмена',
  'topic-3':'что такое бс включить бс режим бс определение белые списки',
  'topic-5':'вк звонки добавить хеш вводить хеш вручную',
  'topic-7':'добавить правило разделить трафик маршруты приложения',
  'topic-8':'настроить dns сменить dns ipv4 ipv6',
  'topic-9':'темы приложения варианты цвет поменять тему',
  'topic-11':'куда вставить код приглашение',
  'topic-13':'где логи настройки логов экспорт',
  'topic-14':'установка windows запуск компьютер пк',
  'topic-15':'настроить tun windows сбросить настройки резервная копия',
  'topic-27':'не грузит страницы нет интернета после подключения vpn проблема yandex ru сайт',
  'topic-28':'не обновляется подписка не работает ссылка импорт проблема',
  'topic-30':'режим без vpn прокси',
  'topic-39':'что такое hwid',
  'topic-42':'бс по имени название метка',
  'topic-46':'медленный исход скорость отдача upload пропускная способность мбит',
  'topic-48':'vk teams аккаунт вход хеш без хеша',
  'topic-51':'исключения split туннелирование приложения',
  'topic-54':'трафик по времени расписание wifi',
  'topic-58':'обои изображение фоновый узор сменить фон',
  'topic-59':'пропала вкладка скрыть вернуть показать разделы',
  'topic-61':'отправить логи журнал отчет',
  'topic-63':'нет подключения не могу подключить не соединяется ошибка подключения vpn',
  'topic-64':'реконнект обрыв отключается переподключение по кругу пропадает соединение',
  'topic-67':'убрать закрепление открепить боковая панель',
  'topic-69':'пропали разделы вернуть вкладки',
  'topic-70':'включить настроить туннель tun для пк всего компьютера',
  'topic-81':'dns hijack hijack-dns перехват днс по умолчанию',
  'topic-82':'создать профиль вручную с нуля без подписки конфигурация протокол',
  'topic-83':'экран выключен блокировка в кармане фоновый автовыбор смена сети wifi 4g',
  'topic-76':'удаление подписки классика убрать группу',
  'topic-77':'вставить qwdtt ссылку',
  'topic-78':'как добавить сервер',
  'topic-79':'автовыбор сервера',
  'topic-80':'скачать движок вручную прямая ссылка apk',
  'topic-84':'глазик помощник поиск голос ввод частые проблемы',
  'topic-85':'гард guard проверка бан ip tls маскировка',
  'topic-75':'где логи windows',
  'routes-time':'wifi расписание будни рабочее время',
  'clip-panel':'показать вернуть убрать скрыть закрепить открепить боковая панель',
  'clip-builder':'переставить передвинуть вкладки порядок разделов',
  'clip-fonts-demo':'поменять изменить выбрать шрифт приложения'
};
function indexEntry(slug,title,kind,body=''){
  const tags=normalize(keywords[slug]||'');
  searchIndex.push({slug,title,kind,tags,words:normalize(title),all:normalize([title,kind,body,tags].join(' '))});
}
guides.forEach((g,i)=>indexEntry('topic-'+i,g.name,i<14?'Android':'Windows',[g.path,g.label,g.steps,g.extra].flat(Infinity).join(' ')));
Object.entries(questions).forEach(([id,q])=>indexEntry('topic-'+id,q.name,'Вопрос',[
  q.guide>=14?'Windows':'Android',q.content.replace(/<[^>]*>/g,' ')
].join(' ')));
films.forEach(([name,id,clip])=>indexEntry('clip-'+clip,name,id>=14?'Видео · Windows':'Видео · Android',clips[clip]?.help||guides[id].name));
indexEntry('app','Демо приложения','MCRF','Android Windows интерактивный интерфейс');
indexEntry('downloads','Скачать MCRF и движки','Файлы','скачать apk загрузка прямая ссылка ARM64 ARMv7 x86_64 '+Object.keys(downloads).join(' '));
for(const [title,files] of Object.entries(downloads)){
  const row=create('div','file-row');row.append(create('strong','',title));
  for(const [arch,url] of Object.entries(files)){
    const a=create('a','',arch+' ↓');a.href=url;a.setAttribute('aria-label','Скачать '+title+' '+arch);
    row.append(a);
  }
  $('#files').append(row);
}
indexEntry('routes','Маршрутизация','Схемы','геоданные split сплит туннелирование приложения маршруты DNS расписание БС трафик блокировка');
for(const {slug,title,description} of routingExamples.index)indexEntry(slug,title,'Схема',description);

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
  let rows;
  if(query){
    const terms=[...new Set(query.split(' '))];
    const meaningful=terms.filter(t=>!filler.has(t));
    const words=meaningful.length?meaningful:terms;
    // Keep short terms like «БС» separate from the middle of an unrelated word.
    const has=(text,w)=>w.length>=3?text.includes(w):(' '+text+' ').includes(' '+w+' ');
    const score=item=>{
      if(item.words===query)return 100;
      if(item.words.startsWith(query))return 90;
      if(item.tags.includes(query))return 80;
      return words.reduce((n,w)=>n+(has(item.words,w)?6:has(item.tags,w)?4:1),0)/words.length;
    };
    rows=searchIndex.filter(item=>words.every(word=>has(item.all,word)));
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
  if(document.querySelector('dialog[open]'))return;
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
const linkDialog=$('#link-dialog'),linkStatus=$('#link-status');
function shareLink(getSlug,label){
  let linkTimer;
  const reset=()=>{
    clearTimeout(linkTimer);
    button.classList.remove('copied');
    button.replaceChildren(icon('chain'),'Ссылка');
    linkStatus.textContent='';
  };
  const button=action('Ссылка',async()=>{
    const url=new URL(location.href);
    url.search='';
    url.hash=getSlug();
    try{
      await navigator.clipboard.writeText(url.href);
    }catch{
      const field=linkDialog.querySelector('input');
      field.value=url.href;
      if(!linkDialog.open)linkDialog.showModal();
      field.focus();field.select();
      return;
    }
    if(!button.isConnected||url.hash!=='#'+getSlug())return;
    clearTimeout(linkTimer);
    linkStatus.textContent='Ссылка скопирована';
    button.classList.add('copied');
    button.replaceChildren(icon('done'),'Готово');
    uiMotion.reveal(button.firstChild,0,-5,0);
    linkTimer=setTimeout(reset,1650);
  },'share-link','chain');
  button.title='Скопировать ссылку на '+label;
  button.setAttribute('aria-label',button.title);
  button.addEventListener('reset-copy',reset);
  return button;
}
linkDialog.querySelector('button').onclick=()=>linkDialog.close();
linkDialog.querySelector('input').onclick=e=>e.target.select();
$('#routes .route-heading').append(shareLink(()=>'routes','схему'));
;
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
      detail.ontoggle=()=>{
        if(!detail.open||!detail.isConnected)return;
        uiMotion.reveal(detail.querySelector('p'));
        if(b!==undefined)viewer?.detail(b);
      };
      if(b!==undefined){
        const show=()=>viewer?.detail(b);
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
function compatibility(inline=false){
  const form=create(inline?'section':'details','manual-engine engine-fit');
  form.append(create(inline?'strong':'summary','','Подобрать APK по протоколу'));
  const kind=create('select'),cpu=create('select'),result=create('div');
  kind.setAttribute('aria-label','Протокол профиля');cpu.setAttribute('aria-label','Архитектура для подбора');
  const protocols={
    'XHTTP / полный профиль Xray':['Xray'],
    'VLESS / REALITY':['Sing-box','Xray','Steer'],
    'VMess / Trojan / Shadowsocks':['Sing-box','Xray','Steer'],
    'Hysteria 2':['Sing-box','Steer'],'TUIC / AnyTLS / SSH':['Sing-box'],
    'HTTP / SOCKS':['Xray','Steer'],'WireGuard / AmneziaWG':['WireGuard / AWG','Sing-box'],
    'CSQTT / QWDTT':['БС'],WDTT:['WDTT'],OpenFlux:['OpenFlux'],OLCRTC:['OLCRTC']
  };
  Object.keys(protocols).forEach(name=>kind.add(new Option(name,name)));
  for(const name of ['ARM64','ARMv7','x86_64'])cpu.add(new Option(name,name));
  result.setAttribute('aria-live','polite');
  function filter(){
    result.replaceChildren();
    for(const name of protocols[kind.value]){
      const url=downloads[name]?.[cpu.value];if(!url)continue;
      const a=create('a','download-apk','↓ '+name+' · '+cpu.value);
      a.href=url;result.append(a);
    }
    if(!result.children.length)result.append(create('p','','Для этого сочетания в каталоге нет APK. Проверьте архитектуру или запросите другой профиль.'));
  }
  kind.onchange=cpu.onchange=filter;filter();
  form.append(create('p','','Список учитывает базовый протокол. Если профиль требует конкретный модуль, выберите именно его.'),kind,cpu,result);
  return form;
}
function engineDownload(){
  const form=create('details','manual-engine');
  form.append(create('summary','','Скачать вручную'));
  const engines={'sing-box':'Sing-box','xray-primary':'Xray · основной',steer:'Steer',bs:'БС',wdtt:'WDTT',openflux:'OpenFlux',olcrtc:'OLCRTC','wg-awg':'WG / AWG','tls-core':'TLS Core'};
  const engine=create('select'),abi=create('select'),download=create('a','download-apk');
  engine.setAttribute('aria-label','Движок');
  abi.setAttribute('aria-label','Архитектура');
  engine.add(new Option('Выберите движок',''));
  for(const [key,label] of Object.entries(engines))engine.add(new Option(label,key));
  abi.add(new Option('Архитектура устройства',''));
  for(const value of ['arm64-v8a','armeabi-v7a','x86_64'])abi.add(new Option(value,value));
  function update(){
    const limited=['xray-primary','steer'].includes(engine.value);
    abi.options[2].disabled=limited;
    if(limited&&abi.selectedIndex===2)abi.selectedIndex=0;
    download.hidden=!engine.value||!abi.value;
    download.removeAttribute('href');
    if(!download.hidden){
      download.href='https://github.com/vnenapravo7-source/mcrf/releases/download/android-engines-v2.0.0/mcrf-engine-'+engine.value+'-'+abi.value+'-release.apk';
      download.textContent='↓ Скачать '+engines[engine.value]+' · '+abi.value;
    }
  }
  engine.onchange=abi.onchange=update;update();
  form.append(create('p','','Сверьте название модуля и архитектуру с установленной версией MCRF. Для основного Xray и Steer доступны только ARM64 и x86_64.'),engine,abi,download);
  return form;
}
function lesson(id,clip){
  const g=guides[id];
  const article=create('article','lesson'+(id>=14?' windows':''));
  article.id='topic-'+id;
  const heading=create('div','lesson-heading');
  heading.append(create('div','eyebrow',id>=14?'Windows 1.2':'Android 2.1.1'),
    create('h1','lesson-title',g.name),create('div','path',g.path));
  heading.firstChild.append(shareLink(()=>viewer?.linkTarget()||'topic-'+id,'инструкцию'));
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
  if(id===6)more.prepend(compatibility(),engineDownload());
  article.append(heading,steps,panel,more);
  const pager=create('nav','pager');
  pager.setAttribute('aria-label','Соседние инструкции');
  if(id!==0&&id!==14)pager.append(link('topic-'+(id-1),'',guides[id-1].label,'back'));
  if(id!==13&&id!==24){
    const next=link('topic-'+(id+1),'forward',guides[id+1].label);
    next.append(icon('next'));pager.append(next);
  }
  const resources=create('div','resources');
  for(const [title,entries] of [
    ['Видео',films.filter(f=>f[1]===id).map(([label,,key])=>['clip-'+key,label])],
    ['Вопросы по теме',Object.entries(questions).filter(([,q])=>q.guide===id).map(([n,q])=>['topic-'+n,q.name])]
  ]){
    if(!entries.length)continue;
    const block=create('details');block.append(create('summary','',title+' · '+entries.length));
    for(const [slug,label] of entries)block.append(link(slug,'resource',label,'next'));
    resources.append(block);
  }
  chapters.replaceChildren(article,resources,pager);
  viewer=displayGuide(panel,id,clip,selected);
  if(!document.documentElement.dataset.transition){
    uiMotion.cascade([heading,...steps.children,panel],33);
  }
}
const faqNav=$('.faq > nav'),answers=$('.answers');
let activeTopic=0;
function questionsInGroup(index,expanded){
  activeTopic=index;
  // A native <details> toggle is queued. A later hash change can already be
  // in the address bar while the previous group is still in the document.
  let groupHash=location.hash;
  stopViewer();
  uiMotion.mark(faqNav,faqNav.children[index]);
  answers.replaceChildren();
  const single=questions[expanded];
  faqNav.hidden=!!single;
  faq.querySelector('h1').textContent=single?(single.guide>=14?'Windows':'Android')+' · '+(({36:'Приглашения',65:'WARP',66:'Telegram WS',84:'Помощник',85:'Guard'})[expanded]||guides[single.guide].label):'Выберите тему';
  for(const id of single?[expanded]:faqTopics[index][1]){
    const q=questions[id],details=create('details'),summary=create('summary','',q.name);
    details.id='topic-'+id;
    details.setAttribute('name','mcrf-answer');
    const answer=create('div','answer');
    const text=create('div','answer-copy');
    text.innerHTML=q.content;
    if([80,87,126].includes(id))text.append(engineDownload());
    if(id===121)text.append(compatibility(true));
    const recipe=({120:'browser',124:'deny',99:'night',131:'range'})[id];
    if(recipe){
      const entry=routingExamples.index.find(item=>item.slug==='routes-'+recipe);
      text.append(link(entry.slug,'example-link','На схеме · '+entry.title,'route'));
    }
    if(id===132)for(const [slug,label] of [['topic-3','Автовыбор и БС'],['topic-8','Настройки DNS'],['topic-0','Выбор APK']])text.append(link(slug,'related',label,'arrow'));
    const g=guides[q.guide];
    const go=link('topic-'+q.guide,'related',g.label==='Главная'?g.name:g.label,'arrow');
    const links=create('div','answer-links');
    links.append(go);
    if([0,6,14].includes(q.guide)||[80,87,106].includes(id))links.append(link('downloads','related','Скачать файлы','arrow'));
    text.append(links);
    const panel=create('div','visual');
    const example=q.example&&routingExamples.index.find(item=>item.slug==='routes-'+q.example);
    if(example){
      text.append(link(example.slug,'example-link',example.title,'route'));
    }
    answer.append(text,panel);
    details.append(summary,answer);
    details.ontoggle=()=>{
      if(!details.isConnected||location.hash!==groupHash)return;
      if(details.open){
        stopViewer();
        viewer=displayGuide(panel,q.guide,q.clip,()=>{},id);
        uiMotion.reveal(answer);
        if(location.hash!=='#topic-'+id)remember('topic-'+id,true);
        groupHash=location.hash;
        document.title=q.name+' · MCRF Wiki';
        requestAnimationFrame(()=>{
          if(!details.open||!details.isConnected||location.hash!==groupHash)return;
          const r=summary.getBoundingClientRect();
          if(r.top<90||r.top>innerHeight*.43)details.scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
        });
      }else{
        if(!answers.querySelector('[open]')){
          stopViewer();
          if(single){navigate('topic-'+single.guide);remember('topic-'+single.guide,true);return}
          remember('faq-'+faqTopics[index][2],true);
          groupHash=location.hash;
          document.title=faqTopics[index][0]+' · Частые вопросы · MCRF Wiki';
        }
        panel.replaceChildren();
      }
    };
    answers.append(details);
    if(id===expanded)details.open=true;
  }
  uiMotion.cascade(answers.children,33);
}
faqTopics.forEach(([name,ids,slug],i)=>{
  const b=action(name,()=>{
    remember('faq-'+slug,true);
    questionsInGroup(i);
    document.title=name+' · Частые вопросы · MCRF Wiki';
  });
  b.append(create('span','',ids.length));faqNav.append(b);
});


// Keep the two starting points short and give every link a stable target.
const primary=$('#platform'),intro=$('.welcome p'),homePoster=$('.poster');
let desktop,autoPreview=false,previewPaused=false;
function syncPreview(){
  if($('#home').hidden||!autoPreview||document.hidden){
    if(!preview.paused)preview.pause();
    return;
  }
  const src=desktop?'windows/lesson-17.mp4':'import.mp4?v=guide3';
  if(preview.getAttribute('src')!==src){
    previewPaused=false;
    preview.poster=desktop?'start-windows.webp':'start-android.webp';
    preview.src=src;
  }
  preview.loop=uiMotion.enabled();
  if(preview.loop&&!previewPaused&&preview.paused){
    preview.play().catch(()=>{ /* Native controls are always available. */ });
  }
}
preview.onpause=()=>{
  if(autoPreview&&!document.hidden&&!$('#home').hidden&&uiMotion.enabled())previewPaused=true;
};
preview.onplay=()=>{previewPaused=false};
new IntersectionObserver(([entry])=>{autoPreview=entry.isIntersecting;syncPreview()},{threshold:.1}).observe(preview);
window.addEventListener('wiki-motion',()=>{
  if(!uiMotion.enabled())preview.pause();
  syncPreview();
});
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
  preview.setAttribute('aria-label',isWin?'Добавление сервера в Windows':'Подписки в MCRF для Android');
  if(animate){uiMotion.cascade(list.children,43);uiMotion.reveal(preview,0,9,0)}
  syncPreview();
}
for(const [i,b] of Array.from(primary.children).entries())b.onclick=()=>{
  if(desktop===Boolean(i))return;
  remember(i?'home-windows':'home');
  homeOS(i===1);platforms[i](true);selectMenu(i?'home-windows':'home');railLinks.scrollTop=0;
};
const oldPages={book:'topic-0',android:'topic-0',windows:'topic-14',look:'topic-9',film:'clip-look',
  about:'home','topic-62':'home',console:'topic-13',interface:'topic-9',start:'home',traffic:'routes',help:'faq'};
const screens=[...document.querySelectorAll('main>.view')];
function remember(slug,replace=false){
  if(location.hash==='#'+slug)return;
  try {history[replace?'replaceState':'pushState'](null,'','#'+slug)}
  catch { if(replace)location.replace('#'+slug);else location.hash=slug }
}
function navigate(fragment,fromLink=false){
  document.querySelectorAll('.share-link.copied').forEach(button=>button.dispatchEvent(new Event('reset-copy')));
  const slug=Object.hasOwn(oldPages,fragment)?oldPages[fragment]:fragment;
  const isRoute=slug==='routes'||routingExamples.index.some(item=>item.slug===slug);
  const film=films.find(([, ,key])=>'clip-'+key===slug);
  const number=slug.match(/^topic-(\d{1,3})$/);
  let id=film?.[1]??(number?Number(number[1]):-1);
  let key=film?.[2];
  const question=questions[id];
  const category=faqTopics.findIndex(([,ids,code])=>question?ids.includes(id):slug==='faq-'+code);
  const page=guides[id]?chapters:category>=0||slug==='faq'?faq:
    isRoute?$('#routes'):['app','downloads'].includes(slug)?$('#'+slug):$('#home');
  if(linkDialog.open)linkDialog.close();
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

  if(page.id!=='app'&&!$('#app').hidden)$('#playground').syncPhoneMix?.();
  for(const view of screens)view.hidden=view!==page;
  window.scrollTo({top:0,behavior:'instant'});
  if(page.id==='app')openPlayground($('#playground'));
  else $('#playground').replaceChildren();
  if(!isRoute){$('#routeSheet').close();routingExamples.hideNote()}
  const routeTitle=isRoute?routingExamples.open(slug.slice(7)):null;
  if(page.id==='home'&&desktop!==(slug==='home-windows'))homeOS(slug==='home-windows',false);
  if(page===chapters){
    platforms[Number(id>=14)](true);
    lesson(id,key);
  }else if(page===faq){
    questionsInGroup(category>=0?category:activeTopic,id);
  }
  const target=question?.guide??id;
  if(page===faq||page.id==='home')platforms[Number(page===faq?target>=14:desktop)](true);
  if(page.id==='home')railLinks.scrollTop=0;
  let menuKey=page.id;
  if(page===chapters||page===faq){
    menuKey='topic-'+target;
    if(target===11)menuKey=({warp:'topic-65',tgws:'topic-66'})[key]||(question?slug:'topic-36');
    if([84,85,91].includes(id))menuKey=slug;
  }else if(page.id==='home'&&desktop)menuKey='home-windows';
  selectMenu(menuKey);
  const categoryTitle=category>=0?faqTopics[category][0]+' · Частые вопросы':null;
  document.title=(routeTitle||question?.name||categoryTitle||film?.[0]||guides[id]?.name||page.querySelector('h1')?.textContent||'Справочник')+' · MCRF Wiki';
  syncPreview();
  if(fromLink){
    const h=page.querySelector('h1');
    h.tabIndex=-1;
    h.focus({preventScroll:true});
    if(page!==chapters)uiMotion.reveal(page,0,0,10);
    if(page===$('#home'))uiMotion.typeTitle(h);
    if(page===$('#routes'))routingExamples.animate();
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
