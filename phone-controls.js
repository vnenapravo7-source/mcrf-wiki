// Shared state for the Android simulator and route editor.
const baseRouteGroups=['VPN','БС','Авто VPN + БС'];
const groupFields=['Применять автоматически','dayView','previewEnv','previewSample','mixGroup','Остальной трафик','Сервер входа','Сервер выхода','Подмена ответов для ru-app','bound',
  'Время','Дни','Сеть','Только в выбранной сети','Название профиля','Приоритет источников','Результат проверки БС','Автовыбор','Тип выбора','Автоопределение БС'];
function switchRouteGroup(state,next){
  const key='Группа маршрутов',current=state.settings[key]||'VPN';
  if(current===next)return;
  const names=[...new Set([...groupFields,...routeValues('Приложение').flatMap(app=>[app,'Anubis '+app])])];
  state.groupData.set(current,{rules:state.rules,values:Object.fromEntries(names.map(k=>[k,state.settings[k]]))});
  const group=state.groupData.get(next);
  state.rules=group?.rules||[];
  for(const name of names){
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

// Android simulator. State is shared with the subscription and route editors.
// No submitted value leaves this tab, including checks, proxy and SSH settings.
// Names and record types from android-v2.1.1/app/src/main/assets/presets/catalogue.json.
// Demonstrate a match without shipping the large binary rule sets.
const demoPresetLists=[["AdAway — реклама и трекеры", "Домены"],
  ["Чекеры IP", "Домены"],
  ["Akamai", "IP-сети"],
  ["Amazon AWS", "IP-сети"],
  ["AppStore", "Домены"],
  ["AppStore", "IP-сети"],
  ["Cloudflare", "IP-сети"],
  ["Cloudflare", "Домены"],
  ["CloudFront", "IP-сети"],
  ["CloudFront", "Домены"],
  ["DDoS-Guard", "IP-сети"],
  ["DigitalOcean", "IP-сети"],
  ["DigitalOcean", "Домены"],
  ["Discord", "Домены"],
  ["Discord", "IP-сети"],
  ["Facebook", "Домены"],
  ["Facebook", "IP-сети"],
  ["Fastly", "IP-сети"],
  ["GitHub", "Домены"],
  ["GitHub", "IP-сети"],
  ["Google", "Домены"],
  ["Google", "IP-сети"],
  ["Google AI (Gemini)", "Домены"],
  ["Google Meet", "Домены"],
  ["Google Meet", "IP-сети"],
  ["Google Play", "Домены"],
  ["HDRezka", "Домены"],
  ["Hetzner", "IP-сети"],
  ["Hetzner", "Домены"],
  ["Hetzner", "IP-сети"],
  ["HODCA — всё", "Домены"],
  ["HODCA — всё", "IP-сети"],
  ["Instagram", "Домены"],
  ["Instagram", "IP-сети"],
  ["Megamori — облегчённый", "Домены"],
  ["Megamori — полный", "Домены"],
  ["OISD — небольшой", "Домены"],
  ["OISD — полный", "Домены"],
  ["OVH", "IP-сети"],
  ["OVH", "Домены"],
  ["Roblox", "Домены"],
  ["Roblox", "IP-сети"],
  ["Rutor / RuTracker", "Домены"],
  ["Rutor / RuTracker", "IP-сети"],
  ["SCity", "Домены"],
  ["Spotify", "Домены"],
  ["Spotify", "IP-сети"],
  ["StevenBlack — реклама и трекеры", "Домены"],
  ["Telegram", "Домены"],
  ["Telegram", "IP-сети"],
  ["TikTok", "Домены"],
  ["WhatsApp", "Домены"],
  ["WhatsApp", "IP-сети"],
  ["X / Twitter", "Домены"],
  ["X / Twitter", "IP-сети"],
  ["YouTube", "Домены"],
  ["YouTube", "IP-сети"],
  ["Аниме", "Домены"],
  ["Аниме", "IP-сети"],
  ["РФ напрямую", "Исключение РФ"],
  ["Популярные сервисы 7", "Домены"],
  ["Популярные сервисы 7", "IP-сети"],
  ["Для взрослых", "Домены"],
  ["Для взрослых", "IP-сети"],
  ["Нейросети", "Домены"],
  ["Нейросети", "IP-сети"],
  ["Новости", "Домены"],
  ["Разное, 7", "Домены"],
  ["Разное, 7", "IP-сети"]];
const demoPresetGroups=[...new Set(demoPresetLists.map(([key])=>key))];
function presetExample(key){
  const known={YouTube:'youtube.com',GitHub:'github.com',Telegram:'web.telegram.org',Discord:'discord.com',Google:'google.com',WhatsApp:'whatsapp.com',Spotify:'spotify.com',Instagram:'instagram.com',Facebook:'facebook.com',TikTok:'tiktok.com','РФ напрямую':'yandex.ru','Чекеры IP':'ip.example.org'};
  return known[key]||'list-'+(demoPresetGroups.indexOf(key)+1)+'.example.org';
}
function settingsPages({cfg,state,file,surface,go,btn,modal,choice,toggle,devicePage,settings,edge,open,edit,event,say,refresh,variants,controls,backPage}){
  let body;
  const section=(host,title,fold=false)=>{
    const panel=create(fold?'details':'section','device-card');
    if(title)panel.append(create(fold?'summary':'strong','',title));
    host.append(panel);return panel;
  };
  const page=title=>body=devicePage(title);
  const card=(title,fold)=>section(body,title,fold);
  const txt=(host,text)=>{const label=create('small','',text);host.append(label);return label};
  const button=(host,title,fn,primary=false)=>btn(host,title,title,fn,null,'sheet-button'+(primary?' primary':''));
  const jump=(host,title,id)=>btn(host,title,title,open(id),'next','native-link');
  const flag=(host,key,initial=false,change,label=key)=>{
    const b=toggle(host,label,cfg[key]??initial,v=>{cfg[key]=v;change?.(v)});
    b.setAttribute('aria-label',key);return b;
  };
  const pick=(host,key,opts,initial,change,label=key)=>{
    const row=create('label','native-option',label);host.append(row);
    return choice(row,key,opts,cfg[key]??initial,v=>{cfg[key]=v;change?.(v)});
  };
  const field=(host,key,initial='',type='text',min,max)=>{
    const row=create('label','device-field',key);
    const input=create(type==='multi'?'textarea':'input');
    input.setAttribute('aria-label',key);input.autocomplete='off';input.spellcheck=false;
    if(type!=='multi')input.type=type;
    if(min!=null)input.min=min;if(max!=null)input.max=max;
    input.value=cfg[key]??initial;
    const hint=create('small','field-error');hint.hidden=true;
    input.oninput=()=>{
      const valid=input.validity.valid&&(type!=='number'||input.value!=='');
      input.setAttribute('aria-invalid',!valid);hint.hidden=valid;
      if(valid)cfg[key]=input.value;
      else hint.textContent='Допустимо от '+input.min+' до '+input.max;
    };
    row.append(input,hint);host.append(row);return input;
  };
  const range=(host,key,initial,min,max,unit='')=>{
    const row=create('label','device-field'),out=create('span'),slider=create('input');
    slider.type='range';slider.min=min;slider.max=max;slider.value=cfg[key]??initial;
    slider.setAttribute('aria-label',key);
    const refresh=()=>out.textContent=key+' · '+slider.value+unit;
    slider.oninput=()=>{cfg[key]=Number(slider.value);refresh()};refresh();
    row.append(out,slider);host.append(row);return slider;
  };
  const ask=(title,message,action,run)=>{
    const {card,close}=modal('auto-sheet');
    card.append(create('strong','',title));txt(card,message);
    const foot=create('div','popup-foot');card.append(foot);
    button(foot,'Отмена',close);button(foot,action,()=>{close();run()},true);
  };
  const focus=el=>requestAnimationFrame(()=>{
    if(body?.isConnected&&el)body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top;
  });
  const reset=host=>{
    const keys=[...host.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label'));
    button(host,'Сбросить настройки группы',()=>ask('Сбросить настройки?','Изменятся только параметры этой группы.','Сбросить',()=>{
      for(const key of keys)delete cfg[key];go(file,false);
    }));
  };
  const report=(title,message)=>{
    const {card,close}=modal('auto-sheet');
    card.append(create('strong','',title));txt(card,message);button(card,'Закрыть',close);
  };
  function dns(){
    page('Настройки DNS');
    const schemes={
      Cloudflare:['UDP','DoT','DoH','DoH3'],Google:['UDP','DoT','DoH'],
      Quad9:['UDP','DoT','DoH','DoH3','DoQ'],AdGuard:['UDP','DoT','DoH','DoQ'],
      'Яндекс':['UDP','DoT','DoH'],'Comss.one':['UDP','DoT','DoH','DoH3','DoQ'],
      'Свой':['UDP','DoT','DoH','DoH3','DoQ'],'Системный':['Системный','UDP']
    };
    function resolver(name,vpn){
      const host=card(name);
      const provider=pick(host,name,Object.keys(schemes),vpn?'Cloudflare':'Системный',update,'Провайдер DNS');
      const key='Протокол · '+name;
      const protocol=pick(host,key,[],null,null,'Протокол DNS');
      const address=field(host,'Адрес · '+name);
      address.placeholder='dns.example.org';
      function update(){
        const list=schemes[provider.value]||schemes['Системный'];
        protocol.replaceChildren(...list.map(s=>new Option(s,s)));
        protocol.value=list.includes(cfg[key])?cfg[key]:list.includes('DoH')?'DoH':list[0];
        address.parentElement.hidden=provider.value!=='Свой';
        cfg[key]=protocol.value;
      }
      update();
      if(vpn)flag(host,'Отправлять DNS через прокси');
      return host;
    }
    resolver('DNS трафика VPN',true);
    const direct=resolver('DNS прямого выхода');
    const local=resolver('DNS для подключения к серверам');
    txt(local,'Определяет адрес сервера до подключения VPN.');
    const defaults=card();
    pick(defaults,'DNS по умолчанию',['Через VPN','Напрямую']);
    const advanced=card();
    const groups=[];
    button(defaults,'Расширенные настройки',()=>focus(advanced));
    function group(name){
      const g=section(advanced,name,true);groups.push(g);return g;
    }
    const ipv6=group('Фильтрация IPv6-ответов DNS');
    flag(ipv6,'Не выдавать IPv6-адреса через DNS VPN');flag(ipv6,'Не выдавать IPv6-адреса через прямой DNS');
    const fake=group('Виртуальные адреса · FakeIP');
    flag(fake,'Выдавать виртуальные IP-адреса');flag(fake,'FakeIP без IPv6');
    const hosts=group('Собственные ответы DNS');
    flag(hosts,'Учитывать системный hosts-файл');
    field(hosts,'Предопределённые ответы','','multi').placeholder='192.0.2.1 example.org';
    const cache=group('Кэш DNS');
    flag(cache,'Кэш DNS',true);field(cache,'Ёмкость кэша',0,'number',0,65536);
    flag(cache,'Оптимистичный кэш');field(cache,'Срок устаревшего ответа','30s');
    field(group('Время ожидания DNS'),'Таймаут DNS','10s');
    pick(group('Порядок IP-адресов в ответах'),'Разрешение доменов',['По умолчанию','Сначала IPv4','Сначала IPv6','Только IPv4','Только IPv6']);
    groups.forEach(reset);txt(advanced,'Автосохранение · применяется при новом подключении');
    const geo=card('Базы GeoIP и GeoSite');
    pick(geo,'Источник баз GeoIP и GeoSite',['Loyalsoldier','v2fly'],null,null,'Источник');
    const custom=section(geo,'Свои адреса',true);
    for(const k of ['GeoIP','GeoSite']){
      field(custom,'Адрес '+k).placeholder='https://example.invalid/'+k;
      const label=txt(geo,'');
      const status=()=>label.textContent=k+' · '+(cfg[k]?'обновлено в демо':'ещё не загружено');
      button(geo,'Обновить '+k,()=>{cfg[k]=true;status();event(label.textContent)});status();
    }
    focus({'dns-geo':geo,'dns-after':direct,'dns-extra':advanced,'dns-where':local}[file]);
  }
  function vpn(){
    page('VPN и прокси');
    const settings=card();
    flag(settings,'Скрывать VPN от приложений');
    jump(settings,'Настройки DNS','dns');
    flag(settings,'Kill switch');
    txt(settings,'Блокирует трафик при разрыве туннеля. Для системной блокировки нужны настройки Android.');
    jump(settings,'Подключение и работа в фоне','behavior');
    const tun=card('Режим VPN');
    flag(tun,'Совместимость IPv4');flag(tun,'IPv6 в VPN',true,on=>{mtu.min=on?1280:576;mtu.oninput()});
    flag(tun,'Локальные сети напрямую');
    field(section(tun,'Список локальных сетей',true),'Подсети','10.0.0.0/8\n172.16.0.0/12\n192.168.0.0/16\n169.254.0.0/16\nfc00::/7\nfe80::/10','multi');
    flag(tun,'Прямые IP в обход VPN');
    const mtu=field(tun,'MTU',1400,'number',cfg['IPv6 в VPN']===false?576:1280,9000);
    field(tun,'Адрес IPv4','172.19.0.1/30');field(tun,'Адрес IPv6','fdfe:dcba:9876::1/126');
    reset(tun);
    const proxy=card('Локальный прокси');
    flag(proxy,'HTTP и SOCKS5',true);flag(proxy,'Случайный порт');
    field(proxy,'Порт прокси',10808,'number',1,65535);
    flag(proxy,'Системный HTTP-прокси');field(proxy,'Исключения HTTP-прокси','','multi');
    flag(proxy,'Раздача VPN другим устройствам');field(proxy,'Порт раздачи',10809,'number',1,65535);
    field(proxy,'Порт DNS',0,'number',0,65535);
    txt(proxy,'В демо порты не открываются.');reset(proxy);
    jump(body,'Автоопределение БС','bs');
    if(file==='vpn-tun')focus(tun);
  }
  function expert(){
    page('Расширенные настройки');
    const cert=card('Проверка защищённых соединений');
    pick(cert,'Набор доверенных сертификатов',['system','mozilla']);
    flag(cert,'Пропускать проверку TLS-сертификатов');
    txt(cert,'Отключение проверки снижает защиту соединения.');reset(cert);
    const mux=card('Объединение потоков · Multiplex');
    flag(mux,'Объединять потоки по умолчанию');
    pick(mux,'Протокол Multiplex',['smux','yamux','h2mux']);
    field(mux,'Количество потоков',8,'number',1,1024);flag(mux,'Дополнять объединённые потоки данными');reset(mux);
    const tls=card('Маскировка TLS');
    flag(tls,'Разбивать начало TLS-соединения на части');
    pick(tls,'Пауза перед отправкой пакетов',['100ms','250ms','500ms','1s'],'500ms');
    pick(tls,'Маскировка TLS под браузер · uTLS',['По умолчанию','chrome','firefox','safari','edge','android','ios','random']);reset(tls);
    const quic=card('QUIC');
    for(const k of ['Таймаут простоя','Keep Alive','Окно потока','Окно соединения'])field(quic,k);
    field(quic,'Максимум потоков',0,'number',0,65535);
    field(quic,'Начальный размер пакета',0,'number',0,65535);
    flag(quic,'Отключить определение MTU пути');reset(quic);
    const time=card('Синхронизация времени · NTP');
    flag(time,'Включить NTP');field(time,'Сервер NTP','time.cloudflare.com');
    field(time,'Порт NTP',123,'number',1,65535);field(time,'Интервал NTP','30m');reset(time);
    for(const [key,port] of [['Clash API',9090],['API',9091]]){
      const panel=card(key,true);flag(panel,'Включить '+key);
      field(panel,'Порт '+key,port,'number',1,65535);reset(panel);
    }
    jump(body,'Режим VPN','vpn-tun');jump(body,'Настройки DNS','dns');
    if(file==='expert-more')focus(tls);
  }
  function behavior(){
    page('Подключение и работа в фоне');
    flag(card(),'Предупреждение RuApp',true);
    const panel=card('Запуск и смена сети');
    for(const label of ['Восстанавливать подключение','Обновлять соединение при смене сети','Проверять туннель после пробуждения'])flag(panel,label,true);
    const mobile=card('Режим нестабильной сети',true);
    flag(mobile,'Режим нестабильной сети');
    field(mobile,'Число неудачных проверок',3,'number',1,10);
    field(mobile,'Интервал проверок, с',60,'number',1,300);
    flag(mobile,'Лимитная сеть');flag(mobile,'Скрывать в недавних приложениях');
    flag(mobile,'Автоматическое восстановление',true);reset(mobile);
    const battery=card('Батарея');
    flag(battery,'Экономить заряд',true);flag(battery,'Экономить мобильный трафик');flag(battery,'Экономить в роуминге',true);
    flag(battery,'Разрешить работу в фоне',false,v=>say(v?'Демо · фоновая работа разрешена':'Демо · фон ограничен'));
    txt(battery,'В приложении разрешение подтверждается в Android.');
    const notify=card('Уведомления');
    button(notify,'Уведомления MCRF',()=>report('Уведомления MCRF','На телефоне откроются настройки уведомлений Android.'));
    flag(notify,'Счётчики в уведомлении',true);
    pick(notify,'Приложение открыто',['1 с','3 с','5 с','10 с','30 с'],'3 с');
    pick(notify,'В фоне',['3 с','5 с','10 с','30 с','60 с'],'10 с');
    txt(notify,'Чем реже обновляются счётчики, тем меньше нагрузка в фоне.');
    if(file==='notification')focus(notify);
  }
  function turn(){
    page('VK TURN');
    const login=card();
    pick(login,'Капча',['Авто','Вручную']);
    const account=section(login,'Аккаунт VK');
    txt(account,cfg.noVK?'Нет активной сессии':'Сессия VK сохранена · демо');
    button(account,cfg.noVK?'Войти в VK':'Сменить аккаунт',()=>ask('Вход в VK','Использовать демонстрационную сессию VK?','Продолжить',()=>{cfg.noVK=false;go(file,false)}));
    if(!cfg.noVK)button(account,'Отвязать VK',()=>ask('Отвязать VK?','Сеанс в демо будет завершён.','Отвязать',()=>{cfg.noVK=true;go(file,false)}));
    const key='Как входить в VK звонки';
    login.append(create('span','',key));
    const group=create('div','phone-radios');login.append(group);
    const help=txt(login,'');
    for(const [name,note] of [['VK Teams','Использовать VK Teams.'],['Аккаунт VK','Использовать сохранённую сессию VK.'],['Правила сервера','Способ входа берётся из настроек сервера.']]){
      const row=create('label'),input=create('input');
      input.type='radio';input.name='call-mode';input.value=name;input.checked=(cfg[key]||'VK Teams')===name;
      input.onchange=()=>{cfg[key]=name;help.textContent=note};
      if(input.checked)help.textContent=note;
      row.append(input,name);group.append(row);
    }
    const calls=card('Звонки и ручные хэши');
    pick(calls,'Подсеть TURN',['Автоматически · все IP','IPv4','IPv6']);
    const hashes=section(calls,'Ручные хэши',true);
    field(hashes,'Хэши звонков','','multi').placeholder='demo-call-01';
    pick(calls,'Количество звонков',['1','2','4','6','8'],'6');
    const result=txt(calls,cfg.calls||'');
    button(calls,'Создать звонки VK',()=>{
      if(cfg.noVK&&cfg[key]==='Аккаунт VK'){result.textContent='Сначала войдите в VK';return}
      cfg.calls='Демо · звонков в списке: '+(cfg['Количество звонков']||'6');
      result.textContent=cfg.calls;event(cfg.calls);
    });
    flag(calls,'Дополнять для всех TURN-подключений');
    const streams=card('Потоки по умолчанию');
    txt(streams,'Значения применяются к подключениям без собственного ограничения потоков.');
    range(streams,'CSQTT',126,9,126);range(streams,'CSQTT 2.5 · swg-panel',100,10,100);
    const tail=range(streams,'QWDTT',18,9,162);range(streams,'WDTT',18,9,100);
    reset(streams);
    const wifi=card('БС и Wi-Fi');
    flag(wifi,'Автопауза БС на любом Wi-Fi');flag(wifi,'Автопауза в доверенных сетях');
    field(section(wifi,'Доверенные сети',true),'Названия сетей','','multi').placeholder='Дом\nРабота';
    focus({'vk-calls':calls,'vk-streams':tail.parentElement,'turn-speed':streams,'turn-more':tail.parentElement}[file]);
  }
  function warp(){
    page('WARP');
    const box=card(),protocols=['Автоматически','WireGuard','AmneziaWG'];
    if(cfg['Протокол']==='Авто')cfg['Протокол']=protocols[0];
    const proto=pick(box,'Протокол',protocols);
    txt(box,'Автоматически — сначала AmneziaWG, затем WireGuard.');
    const basic=['Любая за пределами РФ','РФ'];
    // ISO 3166-1 alpha-2, using the browser's Russian locale for region labels.
    const codes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
    const labels=new Intl.DisplayNames('ru',{type:'region'});
    const countries=[...basic,...codes.filter(c=>c!=='RU').map(c=>labels.of(c)).sort((a,b)=>a.localeCompare(b,'ru'))];
    const selected=cfg['Страна выхода']||basic[0];
    const country=pick(box,'Страна выхода',cfg['Все страны']||!basic.includes(selected)?countries:basic);
    flag(box,'Все страны',!basic.includes(selected),on=>{
      const previous=country.value;
      const list=on?countries:basic;
      country.replaceChildren(...list.map(s=>new Option(s,s)));
      cfg['Страна выхода']=country.value=list.includes(previous)?previous:basic[0];
    });
    flag(box,'Расширенный подбор сразу');
    txt(box,'Расширенный поиск проверяет больше адресов и портов и занимает больше времени.');
    const profiles=state.groups.filter(g=>g.warp);
    function run(old){
      if(state.warpJob)return;
      const region=country.selectedIndex===0?'Германия':country.value;
      const mode=proto.selectedIndex===0?'AmneziaWG':proto.value;
      const job={region,mode,old,progress:'Проверяем доступные порты…'};
      state.warpJob=job;
      state.warpRetry=null;
      const interval=cfg['Расширенный подбор сразу']?1000:650;
      function update(){
        for(const screen of document.querySelectorAll('.play-frame .handset .warp-state')){
          if(screen.getClientRects().length)screen.dispatchEvent(new Event('warpchange'));
        }
      }
      setTimeout(()=>{
        if(state.warpJob!==job)return;
        job.progress='Проверяем туннель · '+mode;update();
      },interval);
      setTimeout(()=>{
        if(state.warpJob!==job)return;
        state.warpJob=null;
        if(old&&!state.groups.includes(old)){state.warpStatus='Профиль удалён.';update();return}
        let name='WARP · '+region;
        const names=new Set(state.groups.filter(g=>g!==old).map(g=>g.name));
        for(let i=2;names.has(name);i++)name='WARP · '+region+' ('+i+')';
        const server={name,protocol:mode,engine:'WireGuard'};
        if(old){
          const selected=old.servers.includes(state.server);
          old.name=name;old.servers=[server];old.hidden=false;
          if(selected){state.connected=false;state.server=server}
        }else{
          state.groups.push({name,source:'Сервер',warp:true,servers:[server]});
          state.connected=false;state.server=server;
        }
        state.warpStatus='Демо · '+name+' · '+mode;
        event(state.warpStatus);update();
      },interval*2);
      sync();
    }
    function register(){
      if(cfg.warpTerms){run();return}
      const {card:panel,close}=modal('auto-sheet');
      panel.append(create('strong','','Условия Cloudflare WARP'));
      txt(panel,'При регистрации приложение передаёт Cloudflare новый публичный ключ. В демо регистрация имитируется, данные не отправляются.');
      const link=create('a','','Условия');link.href='https://www.cloudflare.com/application/terms/';link.target='_blank';link.rel='noopener noreferrer';
      panel.append(link);
      button(panel,'Принять и зарегистрировать',()=>{cfg.warpTerms=true;close();run()},true);
      button(panel,'Отмена',close);
    }
    button(box,'Создать WARP / найти выход',register,true);
    if(!profiles.length)txt(box,'После проверки WARP появится в «Серверах».');
    for(const g of profiles){
      const label=txt(box,(g.servers.includes(state.server)?'Выбран · ':'')+g.name+' · '+g.servers[0].protocol);
      label.className='warp-state-label';
      button(box,'Подобрать / переподобрать выход',()=>run(g));
      button(box,'Удалить этот профиль WARP',()=>ask('Удалить '+g.name+'?','Исчезнет только локальный профиль. Регистрация Cloudflare сохранится.','Удалить',()=>{
        if(g.servers.includes(state.server)){state.connected=false;state.server=null}
        state.groups=state.groups.filter(item=>item!==g);
        state.warpStatus='Профиль удалён.';state.warpRetry=null;
        event('Удалён профиль WARP');go('warp',false);
      }));
    }
    const controls=[...box.querySelectorAll('button,select')];
    const status=txt(box,'');status.className='warp-state';status.setAttribute('role','status');
    const stop=button(box,'Отменить подбор',()=>{
      if(!state.warpJob)return;
      state.warpRetry={old:state.warpJob.old};
      state.warpStatus=state.warpJob.old?'Подбор отменён. Старый профиль сохранён.':'Подбор отменён.';
      state.warpJob=null;sync();
    });
    const retry=button(box,'Повторить поиск',()=>run(state.warpRetry?.old));
    const list=jump(box,'Перейти к серверам','sub-1');
    function sync(){
      const busy=!!state.warpJob;
      for(const field of controls)field.disabled=busy;
      stop.hidden=!busy;retry.hidden=busy||!state.warpRetry;list.hidden=busy||!profiles.length;
      status.textContent=state.warpJob?.progress||state.warpStatus||'Готов к подбору выхода.';
      if(busy)focus(status);
    }
    status.addEventListener('warpchange',()=>{if(state.warpJob)sync();else go('warp',false)});
    sync();
    if(file==='warp-list'&&!state.warpJob)popupList('Протокол',protocols,proto.value,v=>{cfg['Протокол']=v;go('warp',false)});
  }
  function popupList(name,list,value,change){
    const sheet=modal('choice-sheet');
    for(const v of list)btn(sheet.card,v,v,()=>{sheet.close();change(v)}).setAttribute('aria-pressed',v===value);
    button(sheet.card,'Отмена',sheet.close);
  }
  function telegram(){
    page('Telegram WS');
    const box=card('TGWS Proxy');
    flag(box,'TGWS Proxy',false,v=>{if(!v)cfg['TG WS']=false;go(file,false)});
    txt(box,'Локальный SOCKS для Telegram работает отдельно от VPN.');
    if(!cfg['TGWS Proxy'])return;
    const active=state.modules.includes('Telegram WS')&&cfg['TG WS'];
    const status=txt(box,active?'WebSocket · 19071':'Выключен');
    status.setAttribute('role','status');
    const start=()=>{cfg['TG WS']=true;event('TG WS · включён');go(file,false)};
    const row=create('div','tg-control');box.append(row);
    const on=btn(row,'TG WS','TG WS',()=>{
      if(active){cfg['TG WS']=false;event('TG WS · выключен');go(file,false);return}
      if(!state.modules.includes('Telegram WS')){
        ask('Telegram WS','Для запуска нужен дополнительный модуль Telegram WS. Установка в демо не затрагивает телефон.','Установить в демо',()=>{
          state.modules.push('Telegram WS');event('Установлен Telegram WS');start();
        });
      }else start();
    },null,'device-toggle');
    on.setAttribute('aria-pressed',String(!!active));
    btn(row,'Добавить в TG Proxy','',()=>{
      if(!active){status.textContent='Сначала включите TG WS.';return}
      const {card:panel,close}=modal('auto-sheet tg-confirm');
      panel.append(create('strong','','Добавить прокси?'));
      txt(panel,'SOCKS5 · 127.0.0.1 · порт 19071');
      txt(panel,'Это пример окна Telegram. Настройки на телефоне останутся прежними.');
      button(panel,'Подключить прокси',()=>{
        cfg.telegramProxy=true;close();status.textContent='TG WS · прокси добавлен в демо.';event('TG WS · прокси добавлен');
      },true);
      button(panel,'Отмена',close);
    },'telegramPlane');
    if(cfg.telegramProxy)txt(box,'Прокси добавлен в демо Telegram.');
    jump(box,'Соединения','live-connections');
  }
  function addInvite(){
    settings();
    const sheet=modal('auto-sheet'),host=sheet.card;
    host.append(create('strong','','Инвайт'));
    const group=state.groups.find(g=>g.source==='Инвайт');
    const stamp=()=>new Date().toLocaleString('ru-RU');
    if(group){
      txt(host,'Инвайт-код привязан');
      txt(host,group.onlyBS?'В примере доступна только группа БС. VPN-подписка не назначена.':'Доступны серверы VPN и БС.');
      const missing=group.servers.some(s=>!state.modules.includes(demoEngine(s,cfg)));
      if(missing)jump(host,'Обновления и движки','updates');
      const sync=txt(host,'Последняя успешная синхронизация · '+group.syncTime);
      const row=create('div','popup-foot');host.append(row);
      button(row,'Обновить',()=>{
        group.syncTime=stamp();sync.textContent='Обновлено · '+group.syncTime;event('Обновлена подписка по инвайту');
      },true);
      button(row,'Отвязать',()=>ask('Отвязать инвайт?','Серверы этого инвайта будут удалены из демо.','Отвязать',()=>{
        if(group.servers.includes(state.server)){state.server=null;state.connected=false}
        state.groups=state.groups.filter(g=>g!==group);event('Инвайт отвязан');go('invite',false);
      }));
      txt(host,'Обновляется по общему расписанию подписок.');
      jump(host,'Показать серверы','sub-1');
    }else{
      host.append(create('strong','','Привязать подписку'));
      txt(host,'Используйте тестовый код. 123456 добавит серверы VPN и БС, 654321 — только БС.');
      const input=create('input');
      input.type='password';input.placeholder='6 цифр';input.inputMode='numeric';input.autocomplete='off';input.maxLength=6;
      input.setAttribute('aria-label','Инвайт-код');host.append(input);
      const status=txt(host,'');status.setAttribute('role','status');
      function bind(){
        if(!/^[0-9]{6}$/.test(input.value)){status.textContent='Нужно ввести шесть цифр.';return}
        if(!['123456','654321'].includes(input.value)){status.textContent='В демо доступны только коды 123456 и 654321.';return}
        const onlyBS=input.value==='654321';input.value='';
        const servers=[{name:'Инвайт · БС',protocol:'QWDTT',bs:true}];
        if(!onlyBS)servers.unshift({name:'Инвайт · Прага',protocol:'VLESS'});
        state.groups.push({name:'Инвайт',source:'Инвайт',servers,onlyBS,syncTime:stamp()});
        event('Инвайт привязан');go('invite',false);
      }
      input.onkeydown=e=>{if(e.key==='Enter')bind()};
      button(host,'Привязать',bind,true);
    }
    button(host,'Закрыть',()=>{sheet.close();backPage()});
  }
  function deploy(){
    page('Автодеплой');
    const drafts=cfg.deployments??=[];
    function editor(type,draft){
      const sheet=modal('auto-sheet'),host=sheet.card;
      host.append(create('strong','',type));txt(host,'Только демонстрационные значения. SSH-соединение не создаётся.');
      const input=(key,value)=>{
        const title=create('label','device-field',key),el=create('input');el.value=value;
        el.autocomplete='off';el.setAttribute('aria-label',key);title.append(el);host.append(title);return el;
      };
      const address=input('Сервер',draft?.address||'demo.example.org'),port=input('Порт SSH',draft?.port||'22');
      cfg['Авторизация']=draft?.authorization||'Пароль сервера';cfg['Система']=draft?.system||'Debian';
      pick(host,'Авторизация',['Пароль сервера','SSH-ключ']);pick(host,'Система',['Debian','Ubuntu']);
      const methods=type==='3x-ui'?['VLESS · TCP','VLESS · gRPC']:type==='SWG Panel'?['WDTT','QWDTT','CSQTT']:['olcRTC','DICN'];
      const method=choice(host,'Подключение',methods,draft?.method,()=>{});
      const message=txt(host,'');
      function save(installed){
        if(!address.value.trim()||!/^\d+$/.test(port.value)||+port.value<1||+port.value>65535){message.textContent='Проверьте сервер и порт SSH.';return}
        const item={authorization:cfg['Авторизация']||'Пароль сервера',system:cfg['Система']||'Debian',address:address.value.trim(),port:port.value,method:method.value,type,installed};
        if(draft)Object.assign(draft,item);else drafts.push(item);
        if(installed)event('Демо · создана панель '+type);
        go('deploy',false);
      }
      button(host,'Сохранить черновик',()=>save(false));
      button(host,'Установить в демо',()=>save(true),true);
      if(draft)button(host,'Удалить',()=>ask('Удалить запись?','Изменится только список демо.','Удалить',()=>{drafts.splice(drafts.indexOf(draft),1);go('deploy',false)}));
      button(host,'Отмена',sheet.close);
    }
    if(file==='deploy-form'){
      body.previousElementSibling.querySelector('button').onclick=open('deploy');
      body.append(create('strong','','Новая установка'));
      for(const [title,subtitle] of [['3x-ui','VLESS · TCP и gRPC'],['SWG Panel','WDTT и CSQTT'],['olcRTC · DICN','Сервер или существующая панель']]){
        const b=button(body,title,()=>editor(title));txt(b,subtitle);b.classList.add('stacked');
      }
    }else{
      const list=card('Серверы и панели');
      txt(list,'Панелей · '+drafts.filter(d=>d.installed).length);
      jump(body,'Новая установка','deploy-form');
      const pending=card('Черновики');
      for(const d of drafts)button(d.installed?list:pending,d.type+' · '+d.address,()=>editor(d.type,d));
      if(!pending.children[1])txt(pending,'Нет черновиков');
    }
  }
  function appearancePage(){
    page('Оформление');
    const skin=cfg.skin??0;
    const setSkin=n=>{
      cfg.skin=n;cfg['Тема']=variants[n][1];
      go('../themes/'+variants[n][0],false);
    };
    const theme=card('Тема'),bar=create('div','popup-foot');theme.append(bar);
    const titles=variants.map(v=>v[1]+' · '+v[2]);
    choice(bar,'Тема',titles,titles[skin],v=>setSkin(titles.indexOf(v)));
    btn(bar,'Сменить вариант темы',skin>5?'›':skin%2?'☀':'☾',()=>setSkin(skin>5?6+(skin-5)%3:skin^1));
    pick(card(),'Режим интерфейса',['Простой','Экспертный'],'Экспертный');
    const window=card('Оформление подключения');
    flag(window,'Единый экран подключения',true);
    const available=controls.filter(([key])=>key!=='blueprint'||![2,3].includes(skin));
    pick(window,'Окно подключения',available.map(c=>c[1]),[2,3].includes(skin)?'Из боковой панели':'MCRF');
    flag(window,'Сжать окно подключения',true);
    pick(window,'Индикатор подключения',['Соединение','Диаграмма']);
    const nav=card('Навигация');
    pick(nav,'Расположение разделов',['Снизу','Сверху'],null,v=>surface.classList.toggle('top-tabs',v==='Сверху'));
    pick(nav,'Оформление навигации',['Expanding Label','Иконки'],null,v=>surface.classList.toggle('short-tabs',v==='Иконки'));
    flag(nav,'Включить свайпы разделов');jump(nav,'Порядок разделов','reorder');
    const fonts=['Моноширинный','Узкий системный','Tiny5','Jura','Textur','Bellota','Montserrat Alternates','Matrix Sans Print'];
    const type=card('Шрифт интерфейса');
    const useFont=v=>{cfg['Шрифт интерфейса']=v;handsetStyle(surface,cfg)};
    const dropdown=pick(type,'Шрифт интерфейса',fonts,'Jura',useFont,'Интерфейс');
    flag(type,'Glitch интерфейса');
    pick(type,'Шрифт виджетов',fonts,'Jura');
    flag(type,'Glitch виджетов');range(type,'Скорость Glitch',100,25,200,'%');
    const bg=card('Фоновый узор');
    const patterns=['Без узора','Микросхемы','Сетевые узлы','Серверные стойки','Терминал','Печатные платы'];
    const pattern=pick(bg,'Фоновый узор',patterns,'Сетевые узлы',v=>surface.dataset.pattern=patterns.indexOf(v),'Узор');
    for(const [label,key,base] of [['Акцент','accentColor','#ceb3f3'],['Фон','bgColor','#211d2b']]){
      const row=create('label','native-option',label),color=create('input');
      color.type='color';color.value=cfg[key]||base;color.setAttribute('aria-label',label);
      color.oninput=()=>{cfg[key]=color.value;handsetStyle(surface,cfg)};
      row.append(color);bg.append(row);
    }
    button(bg,'Стандартные цвета',()=>{delete cfg.accentColor;delete cfg.bgColor;handsetStyle(surface,cfg)});
    jump(body,'Конструктор интерфейса','panel');
    const random=card('Случайное оформление');
    flag(random,'Случайное оформление каждый раз');
    button(random,'Применить случайное оформление',()=>setSkin((skin+1+Math.floor(Math.random()*(variants.length-1)))%variants.length));
    flag(random,'Анимация запуска Swarm');
    if(file==='../classic2')popupList('Classic 2.0',variants.slice(6).map(v=>v[2]),variants[skin][2],v=>setSkin(variants.findIndex(t=>t[2]===v)));
    if(file==='font-chooser')popupList('Шрифт интерфейса',fonts,dropdown.value,v=>{useFont(v);go('font-display',false)});
    if(file==='patterns')popupList('Фоновый узор',patterns,pattern.value,v=>{cfg['Фоновый узор']=v;go('classic-pattern',false)});
    focus({'classic-pattern':bg,'font-display':type}[file]);
  }
  function panel(){
    page('Конструктор интерфейса');
    const visible=card('Отображение функционала');
    const rows=create('div','feature-grid');visible.append(rows);
    for(const key of ['VPN','VPN Proxy','WARP','TURN-потоки','OpenFlux','S3 Bypass','TGWS Proxy','Расширенные настройки маршрутизации']){
      const label=create('label'),input=create('input');input.type='checkbox';
      input.checked=cfg[key]??['VPN','WARP','TURN-потоки','Расширенные настройки маршрутизации'].includes(key);
      input.onchange=()=>{cfg[key]=input.checked;go(file,false)};
      label.append(input,key);rows.append(label);
    }
    if(cfg['TGWS Proxy'])jump(visible,'Telegram WS','tgws');
    if(cfg['VPN Proxy'])jump(visible,'Настройки прокси','vpn-tun');
    const tools=card('Настройки бокового меню');
    pick(tools,'Масштаб боковой панели',['80%','90%','100%','110%','120%'],'100%',v=>surface.querySelector('.edge-tools')?.style.setProperty('--edge-zoom',parseInt(v)/100));
    flag(tools,'Заменить боковую панель блоком управления',false,()=>go(file,false));
    flag(tools,'Закрепить боковую панель',false,()=>go(file,false));
    pick(tools,'Расположение панели',['Справа','Слева'],'Справа',v=>surface.classList.toggle('edge-left',v==='Слева'));
    for(const [name,key] of [['VPN','VPN'],['БС','БС'],['Группа маршрутов','группу маршрутов'],['Авто','Авто'],['Помощник','помощника']])flag(tools,'Показывать '+key,true,()=>go(file,false),name);
    jump(tools,'Порядок разделов','reorder');
  }
  function reorder(){
    page('Порядок разделов');
    const host=card();txt(host,'Перетащите раздел или используйте стрелки.');
    const order=cfg.order??=['VPN','Маршруты','Логи','Настройки'];
    let source;
    const move=(i,j)=>{
      if(!Number.isInteger(i)||i===j||j<0||j>=order.length)return;
      order.splice(j,0,...order.splice(i,1));go(file,false);
    };
    order.forEach((v,i)=>{
      const row=create('div','popup-foot');row.draggable=true;host.append(row);
      row.append(create('span','',v));row.ondragstart=()=>source=i;row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();move(source,i)};
      btn(row,'Поднять '+v,'↑',()=>move(i,i-1)).disabled=i===0;
      btn(row,'Опустить '+v,'↓',()=>move(i,i+1)).disabled=i===order.length-1;
    });
    button(host,'Готово',backPage,true);
  }
  function help(){
    settings();
    const sheet=modal('support-window');
    const header=create('div','popup-foot');sheet.card.append(header);
    header.append(create('strong','','Помощник'));
    btn(header,'Закрыть помощник','×',backPage);
    body=create('section','device-page');sheet.card.append(body);
    const guardLink=jump(body,'Guard','guard-report');
    guardLink.append(create('small','','Сеть, IP и настройки подключения'));
    const search=card(),q=create('input');
    q.type='search';q.placeholder='Что найти?';q.setAttribute('aria-label','Поиск в помощнике');search.append(q);
    const common=card('Частые проблемы',true);
    common.open=true;
    const feed=create('div','assistant-results');common.append(feed);
    const list=[['VPN не подключается',63,'vpn-controls'],['VPN подключён, но сайты не открываются',89,'dns'],['Профиль сохранён, но просит движок',87,'updates'],['Не обновляется подписка',94,'sub-2'],['VPN отключается при блокировке экрана',90,'behavior']];
    const detail=(name,id,page)=>{
      const {card,close}=modal('auto-sheet');
      card.append(create('strong','',name));
      const answer=questions[id];
      if(answer){
        const template=document.createElement('template');
        template.innerHTML=answer.content;
        for(const node of template.content.childNodes)if(node.textContent.trim())txt(card,node.textContent.trim());
      }
      if(page)jump(card,'Открыть раздел',page);
      button(card,'Назад',close);
    };
    q.oninput=()=>{
      const keys=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      common.open=true;
      common.querySelector('summary').textContent=keys.length?'Результаты':'Частые проблемы';
      feed.replaceChildren();
      if(!keys.length){for(const [name,id,page] of list)button(feed,name,()=>detail(name,id,page));return}
      for(const [id,a] of Object.entries(questions)){
        if(a.guide>=14||!keys.every(k=>(a.name+' '+a.content).toLowerCase().includes(k)))continue;
        button(feed,a.name,()=>detail(a.name,id,list.find(r=>r[1]===+id)?.[2]));
      }
      if(feed.childElementCount===1)txt(feed,'Совпадений нет');
    };
    q.oninput();
    const foot=create('div','support-tools');sheet.card.append(foot);
    for(const [name,id,icon] of [['Журнал','logs','log'],['Проверки подключения','connection-checks','pulse'],['Подписки','sub-2','layers'],['Настройки DNS','dns','cloud']]){
      btn(foot,name,'',open(id),icon);
    }
    btn(foot,'Помощник','',()=>edit('Помощник',q.value)(),'search','live-area');
    if(file==='web-hint'||file==='lock-hint')detail(...list[file==='web-hint'?1:4]);
  }
  function guard(){
    help();
    const dialog=modal('support-window guard-window');
    const head=create('strong','','Guard');dialog.card.append(head);
    body=create('section','device-page');dialog.card.append(body);
    const profile=state.server;
    const prompt=profile?'Проверка по спискам блокировок и доступности через два сервиса.':'Выберите сервер для проверки.';
    button(body,'Бан IP',()=>{
      if(!profile){ask('Бан IP',prompt,'Выбрать сервер',open('sub-1'));return}
      ask('Проверить бан IP?','На телефоне адрес будет передан внешним сервисам. В демо запросы не отправляются.','Показать пример',()=>{
        result.textContent='Пример · IP не найден в проверяемых списках. Доступность сети не проверялась.';
        event('Guard · пример проверки IP');
      });
    },true);
    const result=txt(body,prompt);
    const mask=card('Маскировка',true);
    txt(mask,profile?'Профиль · '+profile.protocol:'Профиль не выбран');
    if(profile){
      if(profile.transport)txt(mask,'Транспорт · '+profile.transport);
      if(profile.tls!=null)txt(mask,'TLS · '+(!profile.tls?'выключен':profile.reality?'REALITY':'включён'));
      if(profile.tls)txt(mask,'SNI · '+(profile.sni?'задан':'не задан'));
      if(profile.transport==='gRPC')txt(mask,'Имя сервиса · '+(profile.service?'задано':'не задано'));
      if(profile.transport==='WebSocket')txt(mask,'Путь · '+(profile.path?'задан':'не задан'));
    }
    const statuses={OUTER_ONLY:'Виден только внешний TLS',INNER_VISIBLE:'Виден внутренний ClientHello',INCONCLUSIVE:'Недостаточно данных'};
    const fresh=observation=>state.connected&&state.session===observation.session&&state.server===observation.profile&&performance.now()-observation.at<=900000;
    const summary=txt(mask,'');
    function report(){
      const value=state.observation;
      summary.textContent=!value?'Внешнего наблюдения пока нет.':fresh(value)?
        'Демо · '+statuses[value.finding]+' · потоков '+value.count:'Наблюдение устарело. Повторите проверку.';
    }
    report();
    button(mask,'Проверка TLS',()=>{
      const {card:panel,close}=modal('guard-observation');
      panel.append(create('strong','','Маскировка TLS'));
      if(!state.connected){
        txt(panel,'Сначала включите соединение в демо.');
        button(panel,'Закрыть',close);return;
      }
      const request={session:state.session,profile,at:performance.now()};
      const code=crypto.randomUUID();
      txt(panel,'Пример для текущего сеанса. Код действует 15 минут. Введите сводку без адресов и пакетов или выберите готовый результат.');
      const output=txt(panel,'');output.setAttribute('role','status');
      button(panel,'Скопировать код',async()=>{
        try{await navigator.clipboard.writeText(code);output.textContent='Код скопирован'}
        catch{output.textContent=code}
      });
      const summaryLabel=create('label','device-field','Сводка наблюдения');
      const input=create('textarea');input.maxLength=101;input.setAttribute('aria-label','Сводка наблюдения');
      const examples=choice(panel,'Пример сводки',Object.values(statuses),statuses.OUTER_ONLY,fill);
      function fill(){
        const finding=Object.keys(statuses)[examples.selectedIndex];
        input.value='MCRF-TLS1 '+code+' '+finding+' 3';output.textContent='';
      }
      fill();summaryLabel.append(input);panel.append(summaryLabel);
      const foot=create('div','popup-foot');panel.append(foot);
      button(foot,'Закрыть',close);
      button(foot,'Принять сводку',()=>{
        if(!fresh(request)){output.textContent='Сеанс изменился или код истёк. Откройте проверку заново.';return}
        const parts=/^MCRF-TLS1 ([a-f0-9-]{36}) (OUTER_ONLY|INNER_VISIBLE|INCONCLUSIVE) ([1-9][0-9]{0,2})$/.exec(input.value.trim());
        if(input.value.length>100||!parts||parts[1]!==code){output.textContent='Проверьте код, итог и число потоков от 1 до 999.';return}
        state.observation={...request,finding:parts[2],count:Number(parts[3])};
        event('Guard · сводка TLS · '+statuses[parts[2]]);close();report();
      },true);
    });
    jump(mask,'Настройки подключения','vpn-controls');
    const routes=card('Маршрутизация',true);routes.open=true;
    const active=state.rules.filter(r=>r.enabled!==false&&(!r.expires||r.expires>Date.now()));
    txt(routes,'Движок подключения · '+demoEngine(state.server,cfg));
    txt(routes,'Группа · '+(cfg['Группа маршрутов']||'VPN'));
    txt(routes,'Правила · '+active.length+' из '+state.rules.length+' включено');
    const apps=routeValues('Приложение');
    const appTarget=name=>active.find(r=>r.kind==='Приложение'&&r.name===name)?.target||cfg[name];
    const countApps=target=>apps.filter(name=>appTarget(name)===target).length;
    txt(routes,'Маршрут приложений · VPN '+countApps('VPN')+' · напрямую '+countApps('Напрямую'));
    txt(routes,'RU-app · выбрано '+countApps('RU-app'));
    const auto=apps.filter(name=>cfg['Anubis '+name]);
    txt(routes,'Правила запуска · Anubis · '+(auto.join(', ')||'приложения не выбраны'));
    for(const r of active)txt(routes,[r.onlyApp,r.preset||r.name].filter(Boolean).join(' · ')+' → '+r.target+(r.exitNode&&r.target==='VPN'?' · '+r.exitNode:''));
    txt(routes,'Остальной трафик · '+(cfg['Остальной трафик']||'VPN'));
    txt(routes,'Сервер выхода · '+(cfg['Сервер выхода']&&cfg['Сервер выхода']!=='Не выбран'?cfg['Сервер выхода']:state.server?.name||'Не выбран'));
    txt(routes,'Подмена ответов для RU-app · '+(cfg['Подмена ответов для ru-app']?'включена':'выключена'));
    txt(routes,'DNS · '+(cfg['DNS трафика VPN']||'Cloudflare'));
    jump(routes,'Открыть маршруты','routes');
    const foot=create('div','popup-foot');dialog.card.append(foot);
    button(foot,'Закрыть',()=>go('assistant',false));
    button(foot,'Обновить',()=>{event('Guard · обновлено');go(file,false);say('Guard · данные демо обновлены')});
  }
  if(file.startsWith('../')||['side','side-off','font-display','font-chooser','patterns','classic-pattern'].includes(file))appearancePage();
  else if(['vpn-controls','vpn-tun'].includes(file))vpn();
  else if(['behavior','notification'].includes(file))behavior();
  else if(['expert-top','expert-more'].includes(file))expert();
  else if(file==='dns-help'){
    settings();ask('Как выбрать DNS','Выберите провайдера и доступный протокол. Для проверки переподключите VPN в демо.','Открыть настройки',open('dns'));
  }
  else if(file.startsWith('dns'))dns();
  else if(file==='vk'||file.startsWith('vk-')||file.startsWith('turn-'))turn();
  else if(file==='warp'||file==='warp-list')warp();
  else if(file==='invite')addInvite();
  else if(file==='deploy'||file==='deploy-form')deploy();
  else if(file==='tgws')telegram();
  else if(file==='eye'||file==='panel')panel();
  else if(file==='reorder')reorder();
  else if(file==='assistant'||file==='web-hint'||file==='lock-hint')help();
  else if(file==='guard-report')guard();
  else if(file==='pattern'){
    page('Символы в названии');
    const box=card(),pattern=field(box,'Символы в названии',cfg.pattern||'');
    pattern.placeholder='БС, white';
    button(box,'Сохранить',()=>{cfg.pattern=pattern.value.trim();cfg['Символы в названии']=!!cfg.pattern;go('bs',false)},true);
    button(box,'Отмена',backPage);
  }else if(file==='recover'){
    settings();
    ask('Что-то зависло?','Остановить процессы MCRF? VPN, прокси и замеры отключатся.','Остановить процессы',()=>{
      state.connected=false;cfg['TG WS']=false;event('Процессы остановлены');go('settings',false);
    });
  }else if(file==='search'||file==='backup-screen'){
    settings();
    if(file==='search'){
      const input=surface.querySelector('input[type=search]');input.value='DNS';input.oninput();
    }else requestAnimationFrame(()=>{const list=surface.querySelector('.preferences');list.scrollTop=list.scrollHeight});
  }else throw Error('Нет экрана '+file);
}

// The playground only mutates in-memory sample profiles. No clipboard, files,
// camera or network. Protocols and conditional fields follow ManualConnection.kt.
const manualProtocols=['VLESS','VMess','Trojan','Shadowsocks','Hysteria2','TUIC','AnyTLS','SOCKS5','HTTP','WireGuard'];
function connectionEditor({state,server,protocol,modal,btn,toggle,choice,go,say}){
  const creating=!server;
  const draft={protocol,...server};
  const {card,close}=modal('connection-editor');
  card.setAttribute('aria-label','Редактор подключения');
  const head=create('div','popup-foot');card.append(head);
  head.append(create('strong','',(creating?'Добавить':'Изменить')+' · '+protocol));
  btn(head,'Закрыть редактор','×',close);
  card.append(create('small','','Используйте вымышленные данные. Профиль останется только в этой вкладке.'));
  const controls={};
  function block(title){
    const group=create('section','edit-section');
    group.append(create('strong','',title));card.append(group);return group;
  }
  function field(group,k,label,value,type='text'){
    const row=create('label','device-field',label);
    const input=create('input');input.autocomplete='off';input.spellcheck=false;input.type=type;
    input.setAttribute('aria-label',label);
    input.value=draft[k]??value;
    input.oninput=()=>{input.setCustomValidity('');error.textContent=''};
    row.append(input);group.append(row);controls[k]=input;
    return input;
  }
  function pick(group,k,label,values,selected=values[0]){
    const row=create('label','device-field',label);group.append(row);
    controls[k]=choice(row,label,values,draft[k]??selected,()=>{});
  }
  const main=block('Подключение');
  const wg=['WireGuard','AmneziaWG'].includes(protocol);
  const credentials=['VLESS','VMess','TUIC'].includes(protocol);
  const auth=['SOCKS5','HTTP'].includes(protocol);
  const requiredTls=['Trojan','Hysteria2','TUIC','AnyTLS'].includes(protocol);
  const optionalTls=['VLESS','VMess','HTTP'].includes(protocol);
  const qwdtt=['QWDTT','WDTT','CSQTT'].includes(protocol);
  field(main,'name','Название',protocol+' · Демо');
  field(main,'address',wg?'Адрес пира 1':'Адрес сервера','node.example.invalid');
  const port=field(main,'port',wg?'Порт пира 1':protocol==='QWDTT'?'Порт WG / DTLS':'Порт',wg?51820:protocol==='SOCKS5'?1080:443,'number');
  port.min=1;port.max=65535;
  const access=block(wg?'WireGuard':'Доступ');
  if(wg){
    field(access,'privateKey','Приватный ключ WireGuard','demo-private','password');
    field(access,'local','Адреса внутри туннеля','192.0.2.2/32');
    field(access,'peer','Публичный ключ пира 1','demo-public');
    field(access,'allowed','Разрешённые IP','0.0.0.0/0, ::/0');
  }
  if(credentials)field(access,'uuid','UUID','00000000-0000-4000-8000-000000000001');
  if(auth)field(access,'login','Логин','');
  if(requiredTls||auth||protocol==='Shadowsocks')field(access,'password','Пароль',auth?'':'demo','password');
  if(protocol==='Shadowsocks')pick(access,'method','Шифр Shadowsocks',['aes-128-gcm','aes-256-gcm','chacha20-ietf-poly1305']);
  if(protocol==='VMess')pick(access,'security','Шифрование',['auto','aes-128-gcm','chacha20-poly1305','none']);
  if(protocol==='VLESS')pick(access,'flow','Flow',['Без Flow','xtls-rprx-vision']);
  if(qwdtt){
    const count=field(access,'streams','Потоки · сервер','','number');count.min=1;
    if(protocol==='QWDTT')field(access,'rawPort','Порт RAW',443,'number');
  }
  if(requiredTls||optionalTls){
    const tls=block('TLS');
    draft.tls=requiredTls||draft.tls!==false;
    if(optionalTls)toggle(tls,'Использовать TLS',draft.tls,on=>{draft.tls=on;details.hidden=!on});
    const details=create('div','edit-fields');tls.append(details);details.hidden=!draft.tls;
    field(details,'sni','Домен TLS / SNI','node.example.invalid');
    if(protocol==='VLESS'){
      toggle(details,'REALITY',!!draft.reality,on=>{draft.reality=on;options.hidden=!on});
      const options=create('div','edit-fields');details.append(options);options.hidden=!draft.reality;
      field(options,'publicKey','Публичный ключ REALITY','demo-public');
      field(options,'shortId','Short ID','00112233');
    }
  }
  const extras=block('Параметры');
  if(['VLESS','VMess','Trojan'].includes(protocol)){
    pick(extras,'engine','Движок',['Sing-box','Xray','Steer'],state.settings.primaryEngine);
    pick(extras,'transport','Транспорт',['TCP','WebSocket','gRPC']);
    const path=field(extras,'path','Путь транспорта','/demo');
    const service=field(extras,'service','Имя gRPC','demo');
    const sync=()=>{
      path.parentElement.hidden=controls.transport.value!=='WebSocket';
      service.parentElement.hidden=controls.transport.value!=='gRPC';
    };
    controls.transport.onchange=sync;sync();
  }
  pick(extras,'policy','Источник правил',['Правила MCRF','Правила сервера']);
  toggle(extras,'Отнести к БС',!!draft.bs,v=>draft.bs=v);
  const error=create('small','invalid-list');error.setAttribute('role','status');card.append(error);
  function invalid(key,reason){
    error.textContent=reason;
    const input=controls[key];input.setCustomValidity(reason);input.focus();input.reportValidity();
  }
  const actions=create('div','popup-foot');card.append(actions);
  const owner=state.groups.find(g=>g.servers.includes(server));
  if(owner?.source==='Сервер')btn(actions,'Удалить сервер','Удалить',()=>{
    const ask=modal('confirm-server');
    ask.card.append(create('strong','','Удалить «'+server.name+'»?'));
    btn(ask.card,'Отмена','Отмена',ask.close);
    btn(ask.card,'Подтвердить удаление','Удалить',()=>{
      owner.servers=owner.servers.filter(s=>s!==server);
      if(!owner.servers.length)state.groups=state.groups.filter(g=>g!==owner);
      if(state.server===server){state.server=null;state.connected=false}
      go('sub-1',false);say('Сервер удалён');
    });
  });
  btn(actions,'Отмена','Отмена',close);
  btn(actions,'Сохранить сервер',creating?'Добавить':'Сохранить',()=>{
    for(const [key,input] of Object.entries(controls)){
      if(input.closest('[hidden]'))continue;
      draft[key]=input.type==='password'?input.value:input.value.trim();
    }
    if(!draft.name)return invalid('name','Укажите название.');
    if(!draft.address||/[\s/?#@\\]/.test(draft.address)||draft.address.includes(':')&&!/^\[?[\da-f]*:[\da-f:]*:[\da-f:]*\]?$/i.test(draft.address))return invalid('address','Введите домен или IP без схемы, пути и порта.');
    for(const key of ['port','rawPort'])if(controls[key]&&(!/^\d+$/.test(draft[key])||+draft[key]<1||+draft[key]>65535))return invalid(key,'Порт от 1 до 65535.');
    if(credentials&&!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(draft.uuid))return invalid('uuid','Укажите полный UUID подключения.');
    if(auth&&!draft.login&&draft.password)return invalid('login','Укажите логин для доступа с паролем.');
    if((requiredTls||protocol==='Shadowsocks')&&!draft.password)return invalid('password','Укажите пароль подключения.');
    if(wg)for(const key of ['privateKey','local','peer'])if(!draft[key])return invalid(key,'Заполните поле WireGuard.');
    if(qwdtt&&draft.streams&&(!Number.isInteger(+draft.streams)||+draft.streams<1))return invalid('streams','Укажите целое число больше нуля.');
    if(creating){
      state.groups.push({name:draft.name,source:'Сервер',servers:[draft]});
      state.server=draft;state.connected=false;
    }else{
      Object.assign(server,draft);
      if(owner?.source==='Сервер')owner.name=draft.name;
      if(state.server===server)state.connected=false;
    }
    go('sub-1',false);say((creating?'Добавлен сервер · ':'Изменён сервер · ')+draft.name);
  },null,'save-profile');
}

// Android 2.1.1 SubscriptionSchedule, SubscriptionClientProfiles and SubscriptionPolicyUi.
const refreshIntervals=['Вручную','Раз в час','Раз в 3 часа','Раз в 6 часов','Раз в 12 часов','Раз в день','Раз в 3 дня','Раз в неделю'];
const refreshMinutes=[0,60,180,360,720,1440,4320,10080];
const clientHeaders=new Map([
  ['MCRF · по умолчанию','MCRF/0.1-port'],['Happ','Happ'],['INCY','INCY/4.0.3/android'],
  ['Mihomo · Clash Meta','clash.meta'],['Clash','clash'],['v2rayNG · Android','v2rayNG'],
  ['v2rayN · Windows','v2rayN'],['Hiddify','Hiddify'],['NekoBox','NekoBox']
]);
const updateActions=['Спрашивать','Заменять','Сохранять мои правки','Создавать обновлённую копию'];
function subscriptionPeriod(g){
  if(g.minutes==null||g.minutes==='')return 'Общий интервал';
  const n=Number(g.minutes);
  return refreshIntervals[refreshMinutes.indexOf(n)]||('Раз в '+n+' мин');
}

function refreshSampleSubscription(group,action=group.updateAction||updateActions[0]){
  if(!group.servers.some(s=>s.name==='Лондон'))group.servers.push({name:'Лондон',protocol:'VLESS'});
  if(!group.provided)return;
  const incoming=[
    {name:'mail.office.example',target:'VPN',kind:'Домен',src:'Подписка',enabled:true},
    {name:'docs.office.example',target:'VPN',kind:'Домен',src:'Подписка',enabled:true}
  ];
  if(!group.edited||action===updateActions[1]){
    group.provided=incoming;group.edited=false;delete group.pending;
  }else if(action===updateActions[0])group.pending=true;
  else{
    if(action===updateActions[3])group.copy=incoming;
    delete group.pending;
  }
}
