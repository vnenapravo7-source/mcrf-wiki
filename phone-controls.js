// The selected group's rules stay editable through both the image and the text editor.
const baseRouteGroups=['VPN','БС','Авто VPN + БС'];
const groupFields=['Остальной трафик','Сервер входа','Сервер выхода','Подмена ответов для ru-app','bound',
  'Firefox','Chrome','Telegram','Почта','Время','Дни','Сеть','Только в выбранной сети','Название профиля'];
function switchRouteGroup(state,next){
  const key='Группа маршрутов',current=state.settings[key]||'VPN';
  if(current===next)return;
  state.groupData.set(current,{rules:state.rules,values:Object.fromEntries(groupFields.map(k=>[k,state.settings[k]]))});
  const group=state.groupData.get(next);
  state.rules=group?.rules||[];
  for(const name of groupFields){
    if(group?.values[name]===undefined)delete state.settings[name];
    else state.settings[name]=group.values[name];
  }
  state.settings[key]=next;
}
function routeGroupDialog(phone,state,go,add){
  const dialog=document.createElement('form');
  dialog.className='route-group-dialog';
  const heading=document.createElement('strong'),input=document.createElement('input'),save=document.createElement('button'),cancel=document.createElement('button');
  const current=state.settings['Группа маршрутов']||'VPN';
  heading.textContent=add?'Новая группа':'Группа маршрутов';
  input.placeholder='Название группы';input.setAttribute('aria-label',input.placeholder);
  input.value=add?'':current;input.required=true;input.maxLength=28;
  input.oninput=()=>input.setCustomValidity('');
  cancel.type='button';cancel.textContent='Отмена';cancel.onclick=()=>dialog.remove();
  save.textContent='Сохранить';
  dialog.onkeydown=e=>{if(e.key==='Escape')dialog.remove()};
  dialog.onsubmit=e=>{
    e.preventDefault();
    const name=input.value.trim();
    if(!name||((add||name!==current)&&state.groupNames.some(s=>s.toLowerCase()===name.toLowerCase()))){
      input.setCustomValidity(name?'Такое название уже есть':'Введите название');input.reportValidity();return;
    }
    if(add){
      state.groupNames.push(name);switchRouteGroup(state,name);
    }else{
      state.groupNames[state.groupNames.indexOf(current)]=name;
      state.groupData.delete(current);
      state.settings['Группа маршрутов']=name;
    }
    go('routes',false);
  };
  dialog.append(heading,input,cancel,save);phone.append(dialog);input.focus();
}

// Keep the same examples in phone, desktop and standalone route editors.
function routeValues(kind){
  const values=id=>Array.from(document.getElementById(id).options,o=>o.value).filter(v=>v&&v!=='other');
  if(kind==='Приложение')return values('client');
  const ip=v=>/^\d+\./.test(v),addresses=values('destination');
  return kind==='Домен'?addresses.filter(v=>!ip(v)):
    [...addresses.filter(ip),'192.0.2.0/24','198.51.100.0/24','203.0.113.0/24','10.0.0.0/8','192.168.0.0/16'];
}

// Coordinates refer to the 270 × 618 content area of each Samsung capture.
function phoneControls({phone,file,state,draft,go,showSettings,caption,menu}){
  const settings=state.settings;
  const intervals=['1 мин','5 мин','10 мин'],modes=['Самый быстрый','Последовательно выбранные'];
  const times=['10 мс','20 мс','50 мс','100 мс','200 мс'];
  function place(el,name,x,y,w,h){
    el.className='screen-field';
    el.setAttribute('aria-label',name);
    el.title=name;
    Object.assign(el.style,{left:x/270*100+'%',top:y/618*100+'%',width:w/270*100+'%',height:h/618*100+'%'});
    phone.append(el);
    return el;
  }
  function select(key,x,y,w,items,initial=items[0],onSelect,h=26){
    const el=place(document.createElement('select'),key,x,y,w,h);
    for(const text of items)el.add(new Option(text,text));
    const value=onSelect?initial:(settings[key]??initial);
    if(!items.includes(value))el.add(new Option(value,value));
    el.value=value;
    el.onchange=()=>{
      if(onSelect)onSelect(el.value);
      else settings[key]=el.value;
    };
    return el;
  }
  function check(name,x,y,initial=false){
    const el=place(document.createElement('input'),name,x,y,16,16);
    el.type='checkbox';el.checked=settings[name]??initial;
    el.onchange=()=>settings[name]=el.checked;
  }
  function page(title,x,y,w,h=32,arg){
    menu(title,x,y,w,h,()=>showSettings(title,arg));
  }
  function jump(key,name,x,y,w,h=32){
    menu(name,x,y,w,h,()=>go(key));
  }
  function slider(name,y,min,max,initial){
    const range=place(document.createElement('input'),name,38,y,199,26);
    range.type='range';range.min=min;range.max=max;
    range.value=settings[name]??initial;
    const value=place(document.createElement('output'),name+' · значение',199,y-18,39,20);
    value.textContent=range.value;
    range.oninput=()=>value.textContent=settings[name]=range.value;
  }
  if(file==='guard-report'){
    page('Guard',133,136,211,31);
    page('Маршруты',133,270,211,34);
    jump('assistant','Закрыть',140,514,61);
    page('Guard',211,514,62);
  }
  if(file==='web-hint'||file==='lock-hint'||file==='dns-help'){
    const dns=file==='dns-help',y=dns?360:376;
    jump(dns?'search':'assistant','Назад',69,y,80);
    jump(file==='web-hint'||dns?'dns':'behavior','Открыть настройки',176,y,118);
  }
  if(file==='search'){
    page('Помощник',125,78,208,38);
    jump('dns','Настройки DNS',132,134,221,42);
    jump('dns-help','Как выбрать DNS',132,192,221,42);
    page('DNS',132,300,221,102);
  }
  if(file==='recover'){
    jump('settings','Закрыть',146,368,60);
    page('Восстановление',211,368,79);
  }
  if(file==='invite'){
    menu('Обновить',79,334,101,32,()=>{caption.textContent='Демо · список подключений обновлён'});
    menu('Отвязать',190,334,104,32,()=>{showSettings('Инвайт')});
    jump('settings','Закрыть',215,435,58);
  }
  if(file==='pattern'){
    const field=place(document.createElement('input'),'Символы в названии',26,305,216,36);
    field.placeholder='БС, white';field.value=settings.pattern||'';field.maxLength=80;
    menu('Сохранить',199,369,75,35,()=>{settings.pattern=field.value;settings['Символы в названии']=!!field.value;go('bs')});
    jump('bs','Отмена',138,369,58);
  }
  if(file==='vk-streams'||file==='turn-more'||file==='turn-speed'||file==='vk-calls'){
    if(file==='turn-speed')slider('CSQTT',330,9,126,126);
    if(file==='vk-calls'){slider('CSQTT',455,9,126,126);check('Дополнять для всех TURN-подключений',34,84)}
    if(file==='vk-streams'||file==='turn-more'){
      const d=file==='turn-more'?76:0;
      slider('QWDTT',141+d,9,162,18);
      slider('WDTT',252+d,9,100,18);
      page('БС',135,533+d/2,194);
    }
  }
  if(file==='dns-where'){
    select('DNS для подключения к серверам',133,106,108,['Системный','Cloudflare','Google']);
    select('Протокол · DNS для подключения к серверам',133,147,108,['Системный','DoH','DoT']);
    select('DNS по умолчанию',133,274,108,['Через VPN','Напрямую']);
    jump('dns-extra','Расширенные настройки',135,360,219);
  }
  if(file==='dns-extra'){
    for(const [i,name] of ['Фильтрация IPv6-ответов DNS','Виртуальные адреса · FakeIP','Собственные ответы DNS','Кэш DNS','Время ожидания DNS','Порядок IP-адресов в ответах'].entries()){
      menu(name,135,81+i*76,224,55,()=>showSettings('Параметры DNS',name));
    }
    jump('dns-geo','Базы GeoIP и GeoSite',132,574,222);
  }
  if(file==='dns-geo'){
    select('Источник баз GeoIP и GeoSite',122,287,116,['Loyalsoldier','v2fly']);
    page('Геобазы',135,338,217,42);
    for(const [i,name] of ['GeoIP','GeoSite'].entries()){
      menu('Обновить '+name,135,446+i*60,201,40,()=>{
        state.events.unshift('Демо · обновление '+name);caption.textContent=name+' · обновлено в демо';
      });
    }
  }
  if(file==='expert-more'){
    select('Пауза перед отправкой пакетов',42,337,186,['100ms','250ms','500ms','1s'],'500ms',undefined,37);
    page('VPN',141,478,197,47);
  }
  if(file==='deploy-form'){
    ['3x-ui','SWG','oLcrtc'].forEach((value,i)=>menu(value,135,142+i*72,224,60,()=>{
      settings['Тип установки']=value;showSettings('Автодеплой');
    }));
  }
  if(file==='connection-checks'){
    select('Интервал автовыбора',156,77,85,intervals);
    select('Тип выбора',121,108,120,modes,undefined,null,38);
    select('Отклонение',159,154,81,times,'50 мс');
    const domains=['google.com','gstatic.com','youtube.com','example.org'];
    domains.slice(0,3).forEach((name,i)=>select('Проверочный сайт '+(i+1),37,245+i*61,184,domains,name));
    menu('Сохранить сайты',135,424,203,42,()=>go('vpn-start'));
  }
  if(file==='side'||file==='side-off'){
    jump('settings','Назад',28,30,30);
    jump('../themes/classic','Тема',118,114,175,40);
    select('Режим интерфейса',59,187,154,['Простой','Экспертный'],'Экспертный');
    select('Окно подключения',47,335,168,['Из боковой панели','MCRF']);
    check('Сжать окно подключения',34,385,true);
    select('Индикатор подключения',32,534,183,['Соединение','Диаграмма']);
  }
  if(file==='panel'){
    ['VPN','VPN Proxy','WARP','TURN-потоки','OpenFlux','БС Bypass','TGWS Proxy'].forEach((name,i)=>check(name,24+(i%3)*70,20+Math.floor(i/3)*40,[0,2,3].includes(i)));
    check('Расширенные настройки маршрутизации',24,156,true);
    select('Масштаб боковой панели',41,263,183,['80%','90%','100%','110%','120%'],'100%');
    jump('reorder','Порядок элементов',135,565,209);
  }
  const fonts=['Моноширинный','Узкий системный','Tiny5','Jura','Textur','Bellota','Montserrat Alternates','Matrix Sans Print'];
  if(file==='font-display'||file==='font-chooser'){
    if(file==='font-display'&&!settings['Шрифт интерфейса'])jump('font-chooser','Шрифт интерфейса',135,380,206,35);
    if(file==='font-chooser')fonts.slice(0,7).forEach((name,i)=>menu(name,129,99+i*40,185,37,()=>{
      settings['Шрифт интерфейса']=name;go('font-display');
    }));
    if(file==='font-display'&&settings['Шрифт интерфейса'])select('Шрифт интерфейса',32,362,202,fonts,'Jura',undefined,36);
    select('Шрифт дисплея',32,468,202,fonts,'Jura',undefined,36);
  }
  if(file==='patterns'||file==='classic-pattern'||file==='reorder'){
    const variants=['Без узора','Микросхемы','Сетевые узлы','Серверные стойки','Телеграм','Печатные платы'];
    if(file==='patterns')variants.forEach((v,i)=>menu(v,137,208+i*41,198,37,()=>{settings['Фоновый узор']=v;go('classic-pattern')}));
    else select('Фоновый узор',42,143+ (file==='reorder'?47:0),197,variants,'Сетевые узлы');
    jump('panel','Конструктор интерфейса',134,file==='reorder'?561:520,219,47);
    if(file==='reorder')jump('classic-pattern','Готово',234,22,35);
  }
  const servers=state.groups.flatMap(g=>g.servers).map(s=>s.name);
  if(file==='auto'){
    select('Интервал автовыбора',147,140,96,intervals);
    select('Тип выбора',102,176,141,modes);
    select('Отклонение',150,211,93,times,'50 мс');
    select('Интервал проверки сети',147,299,96,intervals);
    check('По протоколам',26,370,true);check('Избранные серверы',26,420);check('Символы в названии',26,456);
    menu('Все настройки БС',135,500,219,36,()=>go('bs'));
    menu('Готово',221,551,58,32,()=>go('sub-1'));
  }
  if(file==='bs'||file==='vpn-start'){
    select('Интервал проверки сети',157,114,80,intervals);
    check('По протоколам',34,184,true);check('Избранные серверы',34,236);check('Символы в названии',34,312);
    page('БС',135,278,207);menu('Шаблоны',135,355,204,34,()=>go('patterns'));
    select('Интервал автовыбора',156,479,85,intervals);
    select('Тип выбора',121,508,120,modes,undefined,null,38);
    select('Отклонение',159,550,81,times,'50 мс');
    menu('Продолжить к настройкам VPN',126,455,209,27,()=>go('vpn-controls'));
  }
  if(file==='notification'){
    select('Приложение открыто',159,404,81,['1 с','3 с','5 с','10 с','30 с'],'3 с');
    select('В фоне',159,441,81,['3 с','5 с','10 с','30 с','60 с'],'10 с');
    page('Уведомления',122,347,195);
  }
  if(file==='dns'||file==='dns-after'){
    const providers=['Системный','Cloudflare','Google'],protocols=['Системный','DoH','DoT'];
    function pair(key,y,vpn=false){
      select(key,134,y,107,providers,vpn?'Cloudflare':'Системный');
      select('Протокол · '+key,134,y+42,107,protocols,vpn?'DoH':'Системный');
    }
    if(file==='dns')pair('DNS трафика VPN',94,true);
    pair('DNS прямого выхода',file==='dns'?310:70);
    pair('DNS для подключения к серверам',file==='dns'?471:230);
    if(file==='dns-after'){
      select('DNS по умолчанию',127,404,112,['Через VPN','Напрямую']);
      menu('Расширенные настройки',135,486,212,31,()=>go('dns-extra'));
    }
  }
  if(file==='vk'){
    const group=document.createElement('div');
    group.className='screen-radio';group.setAttribute('role','radiogroup');group.setAttribute('aria-label','Как входить в VK звонки');
    for(const [i,name] of ['VK Teams','Аккаунт VK','Правила сервера'].entries()){
      const el=place(document.createElement('input'),name,34+i*70,314,16,16);
      el.type='radio';el.name='call-mode';el.value=name;
      el.checked=(settings['Как входить в VK звонки']||'VK Teams')===name;
      el.onchange=()=>settings['Как входить в VK звонки']=name;
      group.append(el);
    }
    phone.append(group);
    menu('Звонки и ручные хэши',135,420,210,35,()=>go('vk-calls'));
  }
  if(file==='warp'){
    select('Страна выхода',38,155,201,['Любая за пределами РФ','Германия','Польша','Все страны']);
    check('Все страны',166,125);
    const all=phone.lastChild,country=phone.querySelector('select');
    all.onchange=()=>{settings['Все страны']=all.checked;settings['Страна выхода']=country.value=all.checked?'Все страны':'Любая за пределами РФ'};
    country.onchange=()=>{settings['Страна выхода']=country.value;settings['Все страны']=all.checked=country.value==='Все страны'};
  }
  if(file==='groups'){
    state.groupNames.slice(0,3).forEach((name,i)=>{
      menu(name,91,177+i*41,161,39,()=>{switchRouteGroup(state,name);go('routes',false)});
      if(name!==baseRouteGroups[i]){
        const b=phone.lastChild;b.classList.add('live-value');b.textContent=name;
      }
    });
    if(state.groupNames.length>3)
      select('Мои группы',11,284,166,['Мои группы',...state.groupNames.slice(3)],'Мои группы',name=>{
        if(state.groupNames.includes(name)){switchRouteGroup(state,name);go('routes',false)}
      },36);
  }
  if(file==='routes'||file==='route-layout'){
    const full=file==='routes';
    for(const add of [true,false])
      menu(add?'Добавить группу':'Изменить группу',full?(add?180:222):(add?144:185),full?101:118,31,34,()=>routeGroupDialog(phone,state,go,add));
    if(!full){
      menu('Остальной трафик',168,389,78,32,()=>go('fallback'));
      page('Anubis',160,315,80);
      menu('Новое правило',157,501,31,27,()=>go('rule'));
      menu('Группа маршрутов',78,115,98,36,()=>go('groups'));
      menu('Расписание',119,50,110,30,()=>go('schedule'));
    }
    select('Сервер выхода',full?63:56,full?414:420,full?83:69,['Сервер выхода',...servers],servers.includes(settings['Сервер выхода'])?settings['Сервер выхода']:'Сервер выхода',v=>settings['Сервер выхода']=servers.includes(v)?v:'Не выбран');
    select('Сервер входа',full?149:131,full?414:420,full?87:74,['Сервер входа',...servers],servers.includes(settings['Сервер входа'])?settings['Сервер входа']:'Сервер входа',v=>settings['Сервер входа']=servers.includes(v)?v:'Не выбран');
  }
  if(file==='rule'||file==='domain'){
    const expanded=file==='domain';
    select('Текущий сервер',140,expanded?442:398,102,['Текущий сервер',...servers],draft.server||'Текущий сервер',v=>draft.server=v,37);
    if(expanded){
      const samples=[...routeValues('Домен'),...routeValues('IP / CIDR')];
      const el=select('Добавить адрес',32,254,208,['＋ Домен или IP',...samples],'＋ Домен или IP',v=>{
        draft.list=[...new Set([...(draft.list||'').split(/[\s,]+/),v].filter(Boolean))].join('\n');
        phone.querySelector('textarea').value=draft.list;el.selectedIndex=0;
      },23);
    }
  }
  if(file==='times'){
    for(const [key,x] of [['from',46],['to',139]]){
      const el=phone.querySelector('input[aria-label="'+(key==='from'?'С':'До')+'"]');
      el.hidden=true;
      const list=Array.from({length:48},(_,i)=>String(i>>1).padStart(2,'0')+(i%2?':30':':00'));
      const picker=select(key==='from'?'Начало интервала':'Конец интервала',x,404,85,[...list,'Вручную…'],draft[key],v=>{
        if(v==='Вручную…'){picker.remove();el.hidden=false;el.focus()}else{draft[key]=el.value=v}
      },34);
    }
    select('День недели',46,363,178,['Пн','Вт','Ср','Чт','Пт','Сб','Вс','Будни','Выходные','Каждый день'],draft.day||settings['Дни']||'Ср',v=>draft.day=v,33);
    select('Ограничить сеть',37,270,94,['Любая сеть','Дом','Работа','Мобильная сеть'],settings['Только в выбранной сети']?settings['Сеть']||'Дом':'Любая сеть',v=>{
      settings['Только в выбранной сети']=v!=='Любая сеть';
      if(v!=='Любая сеть')settings['Сеть']=v;
      go('times',false);
    },28);
    menu('Добавить интервал',134,472,194,35,()=>showSettings('Расписание'));
  }
  if(file==='modules'||file==='extra-modules'){
    const names=['WDTT','TLScore','PROTOCOLS','OLCRTC','DNSTT','VayDNS','SlipStream','SSTP','MasterDnsVPN','WarpScout'];
    if(file==='modules'){
      menu('Дополнительные движки',133,291,222,39,()=>go('extra-modules'));
      page('Движки',135,124,225);
      page('Модуль',135,344,222,45,'Пакет БС');
    }
    names.forEach((name,i)=>{
      const y=file==='modules'?400+i*53:58+i*52;
      if(y<575)menu(name,135,y,223,42,()=>showSettings('Модуль',name));
    });
  }
  if(file==='updates'){
    check('Бета-версии приложения и движков',21,176);
    for(const [i,name] of ['Sing-box','Steer','Xray'].entries())
      menu(name,55+i*80,343,75,111,()=>showSettings('Модуль',name));
  }
  if(file==='settings'||file==='backup-screen'){
    const y=file==='settings'?552:465;
    menu('Создать резервную копию',66,y,45,33,()=>{
      const {groups,rules,settings,server,groupNames,groupData}=state;
      state.backup=structuredClone({groups,rules,settings,server,groupNames,groupData});
      caption.textContent='Демо · копия сохранена в этой вкладке';
    });
    menu('Открыть резервную копию',118,y,48,33,()=>showSettings('Бэкап'));
    if(file!=='settings')jump('settings','К настройкам',43,29,60);
  }
}

// Bind live data to the same viewport as the captured Android screen.
function phoneWorkspace({phone,file,state,draft,go,showSettings,caption,menu,names,variants}){
  const cfg=state.settings;
  const jump=(id,x,y,w,h,title=names[id])=>menu(title,x,y,w,h,()=>go(id));
  const open=(name,x,y,w,h,arg)=>menu(name,x,y,w,h,()=>showSettings(name,arg));
  const mount=(name,cls)=>{
    const box=document.createElement('section');
    box.className='device-list '+cls;box.setAttribute('aria-label',name);
    phone.append(box);return box;
  };
  function row(parent,text,fn,cls=''){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;
    parent.append(b);return b;
  }
  if(['settings','sub-1','panelmenu','eye'].includes(file)){
    jump('sub-1',35,601,58,32,'Главная');
    jump('routes',100,601,59,32);
    open('Журнал',164,601,57,32);
    jump('settings',233,601,64,32);
  }
  if(file==='settings'){
    const theme=variants[cfg.skin||0][0];
    const skin='../themes/'+theme;
    jump(skin,133,141,230,51,'Оформление');
    for(const [key,y] of [['deploy',205],['behavior',268],['vpn-start',331],['updates',395],['expert-top',458]])jump(key,131,y,226,52);
    jump('search',133,78,228,38,'Поиск по настройкам');
    jump('panelmenu',260,285,18,40);
    jump('recover',198,28,32,33);jump('invite',234,28,32,33);
  }
  if(file==='settings'||file==='backup-screen'){
    const y=file==='settings'?552:465;
    menu('Share',165,y,42,30,()=>{caption.textContent=state.backup?'Копия доступна в демо. Файл не передаётся.':'Сначала создайте резервную копию'});
    open('Сброс настроек',215,y,45,30);
  }
  if(file==='sub-1'||file==='sub-2'){
    const home=file==='sub-1';
    const list=mount(home?'Мои подключения':'Управление подписками',home?'network-list':'manage-list');
    const groups=state.groups.filter(g=>!g.hidden),subs=groups.filter(g=>g.source==='Подписка');
    if(home){
      const status=mount('Соединение','device-status');
      row(status,(state.connected?'Подключено':'Отключено')+(state.server?' · '+state.server.name:''),()=>showSettings('VPN'));
      jump('panelmenu',259,287,20,45);
    }
    const header=document.createElement('header');
    header.textContent=home?'Подключения · '+groups.reduce((n,g)=>n+g.servers.length,0):'Подписки · '+subs.length;
    row(header,'＋',()=>go('add-link')).setAttribute('aria-label','Добавить подключение');
    row(header,'⋮',()=>showSettings('Серверы')).setAttribute('aria-label','Все серверы');
    list.append(header);
    if(!groups.length)row(list,'Добавить подключения',()=>showSettings('Импорт'));
    for(const group of [...subs,...groups.filter(g=>!subs.includes(g))]){
      const head=document.createElement('div');list.append(head);
      if(subs.includes(group)){
        row(head,(home?(group.collapsed?'›  ':'⌄  '):'')+group.name+' · '+group.servers.length,()=>{
          if(home){group.collapsed=!group.collapsed;go(file,false)}else showSettings('Подписка',group);
        });
        row(head,'⋮',()=>showSettings('Подписка',group)).setAttribute('aria-label','Настройки подписки '+group.name);
        if(!home||group.collapsed)continue;
      }
      for(const server of group.servers){
        const line=document.createElement('div');list.append(line);
        row(line,server.name+' · '+server.protocol,()=>{
          if(state.server!==server)state.connected=false;
          state.server=server;go('sub-1',false);
        }).setAttribute('aria-pressed',String(state.server===server));
        row(line,'✎',()=>showSettings('Редактор',server)).setAttribute('aria-label','Изменить '+server.name);
      }
    }
    if(state.groups.some(g=>g.hidden))row(list,'Скрытые подключения',()=>showSettings('Скрытые подключения'));
    const bar=document.createElement('footer');list.append(bar);
    if(home)row(bar,'Подписки · '+subs.length,()=>go('sub-2')).setAttribute('aria-label','Подписки');
    else{
      row(bar,'Закрыть',()=>go('sub-1'));row(bar,'Добавить',()=>go('add-link'));
    }
  }
  if(file==='eye'||file==='panelmenu'){
    const y=file==='eye'?188:186;
    open('VPN',251,y,30,37);
    jump('add-link',251,y+31,31,24);
    open('Проверка',251,y+57,31,25,state.groups[0]);
    menu('Обновить подписки',251,y+83,31,24,()=>{
      const subs=state.groups.filter(g=>g.source==='Подписка');
      for(const g of subs)if(!g.servers.some(s=>s.name==='Лондон'))g.servers.push({name:'Лондон',protocol:'VLESS'});
      caption.textContent='Демо · обновлено подписок — '+subs.length;state.events.unshift(caption.textContent);
    });
    jump('vk',251,y+110,31,26);jump('warp',251,y+137,31,25);
    jump('assistant',251,y+162,31,24,'Помощник');
    jump('auto',251,y+193,31,29);jump('groups',251,y+222,31,26);
    jump('settings',120,25,196,26);
    if(file==='panelmenu'){
      for(const [i,key] of ['../themes/classic','deploy','behavior','vpn-start','updates','expert-top'].entries())jump(key,115,141+i*63,188,47);
    }else{
      jump('panel',109,317,197,38);
      for(const [i,name] of ['VPN','Прокси','WARP','VK TURN','Движки','БС','Telegram WS'].entries())open(name,76+i%2*87,123+Math.floor(i/2)*42,83,32);
    }
  }
  if(file==='assistant'){
    jump('eye',235,70,30,32,'Закрыть');
    jump('guard-report',136,122,216,47);
    jump('web-hint',136,322,211,47);
    jump('lock-hint',136,502,211,46);
    open('Помощник',136,171,211,36);
    open('VPN',136,264,210,47);
    open('Движки',136,383,210,45);
    open('Серверы',136,442,210,45);
    for(const [i,page] of ['VPN','Журнал','Движки','Маршруты','DNS'].entries())open(page,54+40*i,549,33,30);
  }
  if(file==='rule'||file==='domain'){
    const active=file==='domain';
    menu('Домены',62,active?218:262,64,41,()=>go('domain'));
  }
  if(file==='reorder'){
    jump('classic-pattern',26,22,32,32,'Закрыть');
    const bar=mount('Порядок разделов','order-tabs');
    const names=cfg.order??=['VPN','Логи','Маршруты','Настройки'];
    let source=-1;
    names.forEach((name,i)=>{
      const set=()=>{
        if(source<0){source=i;bar.children[i].setAttribute('aria-pressed',true);caption.textContent='Выберите новое место для «'+name+'»';return}
        names.splice(i,0,...names.splice(source,1));go(file,false);
      };
      const b=row(bar,name,set);b.draggable=true;
      b.ondragstart=()=>source=i;b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();set()};
    });
  }
}
