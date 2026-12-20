// Public fragment names from earlier editions now focus a stage of one flow.
const routingExamples=(()=>{
  const stages=[
    ['Телефон','Приложение на телефоне отправляет запрос.','home'],
    ['Режим работы','Туннель передаёт запрос на обработку MCRF.','topic-8'],
    ['Расписание','Проверьте день, часы и приоритет группы.','topic-7'],
    ['Сеть','Правило для конкретной сети пропускается при смене сети.','topic-7'],
    ['Автоопределение БС','Определяет, нужна ли группа БС в этой сети.','topic-3'],
    ['Автовыбор сервера','Выбирает доступное подключение в группе.','topic-3'],
    ['Сервер входа','Первое подключение цепочки.','topic-7'],
    ['Anubis','Anubis может запустить VPN при открытии выбранного приложения.','topic-7'],
    ['Приложение','Внутри одного источника правило приложения проверяется раньше адреса сайта.','topic-7'],
    ['IP или домен','Если приложение не задало выход, ищем первое совпадение.','topic-7'],
    ['Сервер выхода','Для запроса через VPN используется выбранный выход.','topic-7'],
    ['Подмена ответа','Подмена ответа применяется к приложениям из списка RU-app.','topic-7'],
    ['Трафик','Страница загружается по выбранному пути.','topic-8']
  ];
  const aliases={apps:8,lists:9,time:2,bs:4,proxy:1};
  const index=Object.entries(aliases).map(([key,i])=>({slug:'routes-'+key,title:stages[i][0],description:stages[i][1]}));
  const get=id=>document.getElementById(id);
  let direct=false,focus=-1;
  const extra={4:'bs',5:'autoNode',6:'entry',7:'anubis',10:'exitNode',11:'rewrite'};
  const used=new Set();
  const paths=[
    'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M10 18h4',
    'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6Z M8 12l3 3 5-6',
    'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9M12 6v6l4 2',
    'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 20h.1',
    'M3 9a9 9 0 0 1 18 0M6 13a6 6 0 0 1 12 0M12 10l-4 11m4-11 4 11M10 17h4',
    'M3 18h3q3 0 6-6t6-6h3m-3-3 3 3-3 3M3 6h3l3 3m6 6 3 3h3m-3-3 3 3-3 3',
    'M11 3h10v18H11M2 12h14m-5-5 5 5-5 5',
    'M3 3l9 6 9-6-2 13-7 6-7-6Z M8 12l2 1m6-1-2 1M12 17v4',
    'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    'M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14M15 15l6 6',
    'M12 3H3v18h9M8 12h14m-5-5 5 5-5 5',
    'M3 7h18l-4-4M21 17H3l4 4',
    'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2q-9 10 0 20 9-10 0-20'
  ];
  const labels=['Телефон','Режим работы','Расписание','Сеть','Авто-БС','Автовыбор','Вход','Anubis','Приложение','IP / домен','Выход','Подмена','Трафик'];
  const map=get('journey'),wire=get('wires');
  let paused=false;
  const cases=[
    ['YouTube','youtube.com','После работы','VPN','Напрямую','В Chrome открываете youtube.com. Вечером для него действует ваше правило VPN. Подписка «Дом» отправляет тот же домен напрямую.'],
    ['Яндекс','yandex.ru','Домашний Wi-Fi','Напрямую','VPN','В Chrome открываете Яндекс. Дома вы хотите идти напрямую. У отдельного сервера «Берлин» есть правило VPN для yandex.ru.'],
    ['Telegram','web.telegram.org','Приложения','Напрямую','VPN','Открываете Telegram Web в Firefox. Firefox добавлен в «Напрямую», а профиль сервера направляет web.telegram.org через VPN. Сравните с Chrome без исключения.'],
    ['GitHub','github.com','Разработка',null,'Напрямую','В Chrome открываете GitHub. Локально есть правило только для YouTube. В подписке «Работа» есть исключение для github.com. Остальной трафик идёт через VPN.']
  ];
  const exercises=[
    [['20:00','13:00'],'В «Маршрутах» создайте группу «После работы». В расписании задайте будни с 18:00 до 23:00.','В группе нажмите «+» → «Свой список». Укажите youtube.com и выход VPN.','В «Полученных правилах» проверьте, есть ли исключение для youtube.com. Сравните результат при двух приоритетах. Это пример одного домена, для воспроизведения видео используются и другие адреса.','clip-routing-demo','Посмотреть настройку расписания'],
    [['Wi-Fi «Дом»','Мобильная сеть'],'Создайте группу «Домашний Wi-Fi». В расписании включите «Только в выбранной сети» и укажите имя домашней сети.','Добавьте yandex.ru в «Свой список» и задайте «Напрямую». Вне дома проверьте выход «Остальной трафик».','Откройте настройки подключения «Берлин» и проверьте наличие правила сервера. Выберите «Только MCRF», если хотите исключить его из проверки.','topic-7','Создать правило домена'],
    [['Firefox','Chrome'],'В «Маршрутах» откройте «Приложения» → «Напрямую». Отметьте Firefox.','Не добавляйте Chrome в исключения. Убедитесь, что для web.telegram.org в полученном профиле задан VPN.','Сравните один адрес в обоих браузерах. Исключение охватывает все сайты Firefox. Для одного сайта вместо приложения задайте домен.','topic-51','Разделить приложения'],
    [['С правилами подписки','Без правил подписки'],'Выберите подписку «Работа». Раскройте «Маршруты» → «Полученные правила» и проверьте её список.','В «Общих настройках правил» проверьте группу подписки. В своей группе оставьте правило для youtube.com и выберите выход для остального трафика.','Сравните «Сначала MCRF» и «Только MCRF». В первом случае поиск продолжится в правилах подписки. Во втором сработает выход по умолчанию.','topic-88','Настроить подписку']
  ];
  let selected=0,variant=0;
  const priority=get('priority');
  let custom=null;
  const next=get('nextHop');
  const ip=s=>/^\d{1,3}(\.\d{1,3}){3}$/.test(s)&&s.split('.').every(n=>+n<256);
  const number=s=>s.split('.').reduce((n,x)=>n*256+Number(x),0);
  const lab=get('ruleEditor');
  let rules=[],editing=null,mixed=false,previewPending=false,selectedSample=0,expanded=false;
  let workingSet=null,nextSample=100;
  const destination=get('destination'),own=get('addressInput');
  const address=()=>destination.value==='other'?own.value.trim():destination.value;
  function setAddress(value){
    destination.value=[...destination.options].some(o=>o.value===value)?value:'other';
    own.value=destination.value==='other'?value:'';
    get('ownAddress').hidden=destination.value!=='other';
  }
  const valueMenu=get('ruleValue'),keyInput=lab.elements.key;
  const appMenus=[get('client'),lab.elements.onlyApp,lab.elements.anubis];
  function addApp(name){
    for(const menu of appMenus)if(![...menu.options].some(o=>o.value===name))menu.add(new Option(name,name));
  }
  for(const name of ['YouTube','Яндекс Браузер','WhatsApp','Discord','VK','GitHub','Карты','Банк','СберБанк','Т-Банк','ВТБ','Meta'])addApp(name);
  for(const name of ['entry','exitNode']){
    const menu=lab.elements[name];
    for(const v of demoRouting.names)
      if(![...menu.options].some(o=>o.value===v))menu.add(new Option(v,v));
  }
  function populateKeys(value=''){
    const kind=lab.elements.kind.value,app=kind==='Приложение',cidr=kind==='IPv4 / CIDR';
    const values=routeValues(kind);
    get('keyLabel').textContent=app?'Приложение':cidr?'IPv4 или подсеть':'Домен';
    valueMenu.replaceChildren(new Option(app?'Любое приложение':cidr?'Любой адрес':'Любой домен',''),
      ...values.map(v=>new Option(v,v)),new Option(app?'Другое приложение…':cidr?'Свой IP или CIDR…':'Свой домен…','*'));
    valueMenu.value=value&&!values.includes(value)?'*':value;
    keyInput.value=value;keyInput.placeholder=app?'Название приложения':cidr?'192.0.2.0/24':'example.org';
    get('customKey').hidden=valueMenu.value!=='*';
    keyInput.required=!get('customKey').hidden;
    keyInput.setCustomValidity('');
  }
  valueMenu.onchange=()=>{
    const own=valueMenu.value==='*';
    keyInput.setCustomValidity('');
    keyInput.value=own?'':valueMenu.value;
    get('customKey').hidden=!own;
    keyInput.required=own;
    if(own)keyInput.focus();
  };
  const timeFields=[get('atTime'),lab.elements.from,lab.elements.to].map(input=>{
    const menu=document.createElement('select');
    menu.id=(input.id||input.name)+'Choices';menu.setAttribute('aria-label',input.parentElement.textContent.trim());
    menu.add(new Option('Любое',''));
    for(let i=0;i<48;i++){
      const time=String(Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00');
      menu.add(new Option(time,time));
    }
    menu.add(new Option('Своё время…','*'));
    input.before(menu);
    menu.onchange=e=>{
      e.stopPropagation();
      input.hidden=menu.value!=='*';
      input.value=input.hidden?menu.value:'';
      if(!input.hidden)input.focus();
      else input.dispatchEvent(new Event('change',{bubbles:true}));
    };
    return ()=>{menu.value=[...menu.options].some(o=>o.value===input.value)?input.value:'*';input.hidden=menu.value!=='*'};
  });
  timeFields[0]();
  function seed(){
    mixed=false;
    const [,site,,local,remote]=cases[selected];
    const make=(src,key,target)=>({src,key,target,kind:'Домен',net:'Любая',from:'',to:'',enabled:true});
    const a=make('MCRF',local?site:'youtube.com',local||'VPN');
    if(selected===0)Object.assign(a,{from:'18:00',to:'23:00'});
    if(selected===1)a.net='Wi-Fi';
    if(selected===2)Object.assign(a,{kind:'Приложение',key:'Firefox'});
    rules=[a,make(selected===1||selected===2?'Сервер':'Подписка',site,remote)];
    lab.hidden=true; editing=null;
    get('atTime').value='20:00';get('viaNet').value='Wi-Fi';
  }
  function testRoute(){
    const site=address().toLowerCase();
    if(!get('trace').reportValidity())return;
    const app=get('client').value;
    if(mixed&&(custom?.site!==site||custom?.app!==app)){
      const sample=rules.find(r=>{const req=requestFor(r);return req.app===app&&req.site===site});
      selectedSample=sample?.sample??resolve({app,site}).hit?.sample??-1;
    }
    get('cases').value='';custom={site,app};
    focus=-1;render();
  }
  function edit(r){
    editing=r;lab.reset();lab.elements.exitNode.setCustomValidity('');lab.hidden=false;
    const init=r||{src:'MCRF',key:address(),kind:ip(address())?'IPv4 / CIDR':'Домен',target:'VPN',net:'Любая',from:'',to:''};
    for(const k of Object.keys(init))if(lab.elements.namedItem(k))lab.elements.namedItem(k).value=init[k];
    for(const [key,flag] of [['bs','manualBS'],['autoNode','manual']]){
      const menu=lab.elements[key];menu.querySelector('[value="inherit"]')?.remove();
      if(!mixed)continue;
      menu.add(new Option('Общая настройка','inherit'));
      menu.value=init[key]||((init[flag]??init.manual)?'':'inherit');
    }
    get('editTitle').textContent=r?'Изменить правило':'Новое правило';
    populateKeys(init.key);
    timeFields.slice(1).forEach(sync=>sync());
    updateFields();valueMenu.focus({preventScroll:true});
    if(mixed)lab.scrollIntoView({block:'start'});
  }
  function updateFields(){
    const app=lab.elements.kind.value==='Приложение',vpn=lab.elements.target.value==='VPN';
    lab.elements.onlyApp.disabled=app;
    lab.elements.onlyApp.parentElement.hidden=app;
    get('vpnHeading').hidden=!vpn;
    lab.querySelector('small').hidden=vpn;
    for(const k of Object.values(extra)){
      const menu=lab.elements[k];menu.disabled=!vpn;menu.parentElement.hidden=!vpn;
    }
    lab.elements.dns.disabled=!vpn||!mixed;lab.elements.dns.parentElement.hidden=!vpn||!mixed;
    get('fixedHint').hidden=true;syncFixed();
  }
  function syncFixed(){
    const fixed=!!lab.elements.exitNode.value;
    for(const k of ['bs','autoNode']){
      const el=lab.elements[k];
      el.parentElement.hidden=fixed||lab.elements.target.value!=='VPN';
    }
    get('fixedHint').hidden=!fixed||lab.elements.target.value!=='VPN';
    if(fixed){
      const e=demoRouting.endpoint(lab.elements.exitNode.value,primary,phoneServers);
      get('fixedHint').textContent='Выход · '+e.name+' · '+e.engine+'. Для автовыбора снимите назначение сервера выхода.';
    }
  }
  lab.elements.entry.onchange=()=>lab.elements.exitNode.setCustomValidity('');
  lab.elements.exitNode.onchange=()=>{lab.elements.exitNode.setCustomValidity('');syncFixed()};
  lab.elements.target.onchange=updateFields;
  get('newRule').onclick=()=>edit(null);
  get('dismissRule').onclick=()=>lab.hidden=true;
  lab.elements.kind.onchange=()=>{
    const app=lab.elements.kind.value==='Приложение',cidr=lab.elements.kind.value==='IPv4 / CIDR';
    populateKeys(app?get('client').value:cidr?(ip(address())?address():'192.0.2.0/24'):ip(address())?'':address());
    updateFields();
  };
  keyInput.oninput=()=>keyInput.setCustomValidity('');
  lab.onsubmit=e=>{
    e.preventDefault();
    const r={onlyApp:'',...Object.fromEntries(Object.values(extra).map(k=>[k,''])),...Object.fromEntries(new FormData(lab))};r.key=r.key.trim();
    if(mixed&&r.target==='VPN'){
      r.manualBS=r.bs==='';r.manual=r.autoNode==='';
      if(r.bs==='inherit')r.bs='';
      if(r.autoNode==='inherit')r.autoNode='';
    }
    if(mixed){r.dns||='';r.separate=!!r.dns}
    if(r.exitNode){r.bs='';r.autoNode=''}
    lab.elements.exitNode.setCustomValidity(r.exitNode&&r.entry===r.exitNode?'Укажите разные серверы входа и выхода.':'');
    if(!lab.reportValidity())return;
    const [addr,bits='32']=r.key.split('/');
    if((valueMenu.value==='*'&&!r.key)||r.key&&(r.kind==='IPv4 / CIDR'?(!ip(addr)||!/^[0-9]{1,2}$/.test(bits)||+bits>32||r.key.split('/').length>2):r.kind==='Домен'&&(!/^[a-zа-яё0-9.-]+$/i.test(r.key)||ip(r.key)))){
      lab.elements.key.setCustomValidity('Проверьте значение. Примеры — youtube.com, Firefox или 192.0.2.0/24.');lab.reportValidity();return
    }
    if(editing){
      if(editing.kind!==r.kind||editing.key!==r.key){delete editing.bundle;delete editing.preset;delete editing.reverse}
      Object.assign(editing,r);
    }else {
      const row={...r,enabled:true};rules.unshift(row);expanded=true;
      if(mixed)selectedSample=row.sample=nextSample++;
    }
    if(mixed){
      if(editing)selectedSample=editing.sample;
      const req=requestFor(editing||r);setAddress(req.site);addApp(req.app);get('client').value=req.app;
    }else if(r.key){
      if(r.kind==='Приложение'){
        addApp(r.key);
        get('client').value=r.key;
      }else setAddress(r.key.split('/')[0]);
    }
    if(r.onlyApp)get('client').value=r.onlyApp;
    else if(r.anubis&&!get('client').value)get('client').value=r.anubis;
    if(r.net!=='Любая'&&!get('viaNet').value)get('viaNet').value=r.net;
    if(r.days&&!get('atDay').value)get('atDay').value=daysOf(r.days)[0];
    if((r.from||r.to)&&!get('atTime').value)get('atTime').value=r.from||'00:00';
    lab.hidden=true;testRoute();
    if(mixed)sheet.close();
  };
  const week=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  function daysOf(value){
    if(value==='Будни')return week.slice(0,5);
    if(value==='Выходные')return week.slice(5);
    return week.includes(value)?[value]:week;
  }
  // Both the whole network and the single-request inspector use the same matcher.
  function resolve({app,site},used=new Set(),env={}){
    const day=get('atDay').value,time=env.time??get('atTime').value,net=env.net??get('viaNet').value;
    const order=[[0,1],[1,0],[0],[1]][env.priority??priority.selectedIndex];
    const rank=r=>order.indexOf(Number(r.src!=='MCRF'));
    const list=rules.slice().sort((a,b)=>Number(!!b.expires)-Number(!!a.expires)||(rank(a)<0?2:rank(a))-(rank(b)<0?2:rank(b))||Number(b.kind==='Приложение')-Number(a.kind==='Приложение'));
    let hit=null;
    function reason(r){
      if(direct)return 'Туннель выключен';
      if(!r.enabled)return 'Отключено';
      if(mixed&&workingSet.schedule===false&&(r.from||r.to||r.days))return 'Расписание отключено';
      if(r.expires&&r.expires<=Date.now())return 'Срок истёк';
      if(rank(r)<0)return 'Источник исключён';
      if(r.days||r.from||r.to)used.add(2);
      const begin=r.from||'00:00',end=r.to||'24:00';
      const overnight=time&&begin>end&&time<end;
      const startDay=overnight&&day?week[(week.indexOf(day)+6)%7]:day;
      if(day&&!daysOf(r.days).includes(startDay))return overnight?'Ночью действует день начала интервала':'Другой день недели';
      if(time&&begin!==end&&!(begin<end?time>=begin&&time<end:time>=begin||time<end))return 'Вне расписания';
      if(r.net!=='Любая')used.add(3);
      if(net&&r.net!=='Любая'&&net!==r.net&&!(r.net==='Wi-Fi'&&['Дом','Работа'].includes(net)))return 'Другая сеть';
      if(r.onlyApp){
        used.add(8);
        if(app!==r.onlyApp)return 'Приложение не совпало';
      }
      if(!r.key)return '';
      if(r.kind==='Приложение')used.add(8);
      const key=r.key.toLowerCase();
      if(r.kind==='Приложение')return app.toLowerCase()===key?'':'Приложение не совпало';
      used.add(9);
      if(r.kind==='Домен')return site&&((site===key||site.endsWith('.'+key))!==!!r.reverse)?'':'Другой домен';
      const [address,bits=32]=key.split('/'),size=2**(32-bits);
      return ip(site)&&((Math.floor(number(site)/size)===Math.floor(number(address)/size))!==!!r.reverse)?'':'Адрес вне диапазона';
    }
    const checks=[];
    let firstMiss='';
    for(const r of list){
      const why=hit?'Уже выбрано правило':reason(r);
      if(!why)hit=r;else if(!hit&&!firstMiss)firstMiss=(r.key||r.src)+' · '+why.toLowerCase();
      checks.push({r,why});
    }
    const outcome=direct?'Напрямую':hit?.target||get('restExit').value;
    return {hit,checks,firstMiss,outcome,reason,rank,day,time,net};
  }
  function ruleSubject(rule){
    const value=(rule.reverse?'Кроме ':'')+(rule.preset||rule.key||'');
    return [rule.onlyApp,value].filter(Boolean).join(' · ')||'Весь трафик';
  }
  function evaluate(){
    const {app,site}=custom;
    const {hit,checks,firstMiss,outcome,rank,day,time,net}=resolve(custom,used);
    const rows=get('ruleRows');rows.replaceChildren();
    for(const {r,why} of checks){
      const row=document.createElement('div');row.className='rule-row'+(!why?' winner':'');
      row.textContent=(r.expires?'Временное · ':'')+r.src+' · '+ruleSubject(r)+' → '+r.target+' · '+(why||'Совпало');
      rows.append(row);
    }
    if(mixed){
      // The diagram follows this request. Keep unrelated
      // rule checks in the trace below, out of the selected path.
      used.clear();
      const relevant=hit||rules.find(r=>r.sample===selectedSample&&r.enabled&&rank(r)>=0);
      if(!direct&&relevant){
        if(relevant.days||relevant.from||relevant.to)used.add(2);
        if(relevant.net!=='Любая')used.add(3);
        if(relevant.onlyApp||relevant.kind==='Приложение')used.add(8);
        if(relevant.key&&relevant.kind!=='Приложение')used.add(9);
      }
    }
    map.dataset.matched=String(!!hit);custom.hit=hit;map.dataset.fork=hit?.kind==='Приложение'?'8':'9';
    for(const el of [get('network'),map,wire])el.classList.toggle('outside',outcome!=='VPN');
    get('network').classList.toggle('denied',outcome==='Блок');
    get('caseName').textContent=([app,site].filter(Boolean).join(' · ')||'Весь трафик')+' → '+outcome;
    get('deviceSrc').textContent='Проверка правил';
    get('caseDesc').textContent=[net,day,time,app,site].filter(Boolean).join(' · ')||'Без ограничений';
    get('decision').textContent=direct?'Туннель отключён.':hit?hit.src+' · '+ruleSubject(hit)+' → '+outcome+'. Остальные правила пропущены.':'Совпадений нет. Остальной трафик → '+outcome+'.';
    const cause=direct?'Туннель выключен. Правила пропущены.':hit?
      ['Сработало правило «'+ruleSubject(hit)+'»',hit.src,hit.days,hit.from||hit.to?(hit.from||'00:00')+'–'+(hit.to||'24:00'):'',hit.net!=='Любая'?hit.net:''].filter(Boolean).join(' · '):
      'Используется «Остальной трафик». '+(firstMiss?'Первое несовпадение — '+firstMiss+'.':'Правил нет.');
    get('routeReason').textContent=cause;
    if(mixed&&!hit&&!direct){
      const why=checks.find(c=>c.r.sample===selectedSample)?.why||'Нет совпадения';
      get('routeReason').textContent=why+'. Подходящих правил нет. Остальной трафик → '+outcome+'.';
    }
    priority.disabled=direct;
    return [site,outcome];
  }
  function drawRules(){
    const box=get('ruleList');box.replaceChildren();
    for(const r of rules){
      const row=document.createElement('div');
      function btn(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;row.append(b);return b}
      btn((r.expires?(r.expires>Date.now()?'Временное · ':'Срок истёк · '):'')+r.src+' · '+ruleSubject(r)+' → '+r.target+(r.target==='VPN'?Object.entries(extra).filter(([,k])=>r[k]).map(([i,k])=>' · '+labels[i]+' — '+r[k]).join(''):'')+(r.days?' · '+r.days:'')+(r.net==='Любая'?'':' · '+r.net)+(r.from===r.to?'':' · '+(r.from||'00:00')+'–'+(r.to||'24:00')),()=>edit(r));
      btn(r.enabled?'Вкл':'Выкл',()=>{r.enabled=!r.enabled;testRoute()}).setAttribute('aria-pressed',r.enabled);
      const i=rules.indexOf(r);
      const before=rules.slice(0,i).findLastIndex(a=> (a.src==='MCRF')===(r.src==='MCRF')&&(a.kind==='Приложение')===(r.kind==='Приложение'));
      btn('↑',()=>{rules.splice(i,1);rules.splice(before,0,r);testRoute()}).disabled=before<0;
      btn('Удалить',()=>{rules.splice(i,1);lab.hidden=true;testRoute()});
      box.append(row);
    }
  }
  function resetExample(){
    seed();rules[0].from=rules[0].to='';
    get('atTime').value=get('viaNet').value=get('client').value='';
    setAddress('youtube.com');custom={site:address(),app:''};get('cases').value='';
  }
  resetExample();
  get('trace').onchange=()=>{
    get('ownAddress').hidden=destination.value!=='other';
    testRoute();
  };
  function advance(first){
    const steps=[...map.children].filter(b=>!b.hidden);
    const pos=first?0:(steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1)%steps.length;
    show(+steps[pos].dataset.stage);
  }
  next.onclick=()=>advance(false);
  get('trace').onsubmit=e=>{
    e.preventDefault();
    testRoute();advance(true);
    get('caseName').scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
  };
  function exercise(){
    next.hidden=!custom;
    get('conditions').hidden=!!custom;
    document.querySelector('.recipe').hidden=!!custom;
    if(custom){get('conditions').replaceChildren();return}
    const [options,...steps]=exercises[selected];
    const label=steps.pop(),target=steps.pop();
    get('lessonLink').href='#'+target;get('lessonLink').textContent=label+' ↗';
    get('recipe').replaceChildren(...steps.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
    get('conditions').replaceChildren(...options.map((text,i)=>{
      const b=document.createElement('button');b.textContent=text;
      b.setAttribute('aria-pressed',i===variant);
      b.disabled=direct;
      b.onclick=()=>{variant=i;
        if(selected===0)get('atTime').value=i?'13:00':'20:00';
        if(selected===1)get('viaNet').value=i?'Мобильная':'Wi-Fi';
        if(selected===2)get('client').value=i?'Chrome':'Firefox';
        if(selected===3)rules[1].enabled=!i;
        focus=[2,3,8,9][selected];render();get('conditions').children[i].focus({preventScroll:true})};
      return b;
    }));
  }
  function example(){
    if(custom)return evaluate();
    const [,site,group,local,remote,description]=cases[selected];
    const mode=priority.selectedIndex;
    const rows=[['MCRF',local?site:'youtube.com',local||'VPN'],[!custom&&[1,2].includes(selected)?'Сервер':'Подписка',site,remote]];
    if(!custom&&selected===2)rows[0][1]='Firefox · приложение';
    const order=[[0,1],[1,0],[0],[1]][mode];
    const inactive=!custom&&variant===1&&((selected===0)||(selected===1));
    const bypass=!custom&&selected===2&&!variant&&mode!==3;
    const noRemote=selected===3&&variant===1;
    const found=direct?null:bypass?0:order.find(i=>i===1?!noRemote:local&&!inactive&&selected!==2);
    map.dataset.matched=String(found!=null);
    const outcome=direct?'Напрямую':found==null?get('restExit').value:rows[found][2];
    get('caseName').textContent=site+' → '+outcome;
    get('network').classList.toggle('outside',outcome!=='VPN');
    get('caseDesc').textContent=description.replace('Остальной трафик идёт через VPN.', 'Остальной трафик → '+get('restExit').value+'.');
    get('decision').textContent=direct?'Туннель выключен. Правила VPN не участвуют.':bypass?'Сработало исключение для приложения до проверки домена.':found==null?'Нет активного совпадения. Используется «Остальной трафик» → '+outcome+'.':'Сработало правило «'+rows[found][0]+'» для '+site+'. '+(order[0]!==found?'В первом списке совпадения нет.':order.length>1?'Второй список уже не нужен.':'Второй список исключён.');
    priority.disabled=direct;
    if(!direct&&inactive&&mode!==3)get('decision').textContent=(selected===0?'13:00 вне интервала 18:00–23:00. ':'Телефон вне домашней сети. ')+(found===1?'Срабатывает правило '+(selected===0?'подписки.':'сервера.'):'Остальной трафик → '+outcome+'.');
    if(!custom&&!direct&&noRemote)get('decision').textContent='Правил подписки нет. Правило YouTube не подходит для GitHub. Срабатывает «Остальной трафик» → '+outcome+'.';
    get('deviceSrc').textContent='Группа · '+group;
    get('ruleRows').replaceChildren();
    for(const i of [...order,null]){
      const row=document.createElement('div');
      row.className='rule-row';
      const [source,condition,target]=i==null?['Остальной трафик','Без совпадений',get('restExit').value]:rows[i];
      row.textContent=source+' · '+condition;
      if(custom&&i===0&&local==="Нет правила")continue;
      if(i===1&&noRemote)continue;
      if(i===0&&inactive){row.classList.add('not-now');row.textContent+=' · неактивно'}
      const b=document.createElement('b');
      const hit=!direct&&(i==null?found==null:i===found);
      b.textContent=(hit?'✓ ':'')+target;
      row.append(b);row.classList.toggle('winner',hit);get('ruleRows').append(row);
    }
    map.classList.toggle('outside',outcome!=='VPN');
    wire.classList.toggle('outside',outcome!=='VPN');
    map.dataset.fork=bypass?'8':'9';
    return [site,outcome];
  }
  cases.forEach(([label],i)=>get('cases').append(new Option(label,String(i))));
  const recipes={
    office:['Рабочая почта через VPN, принтер напрямую','Почта','mail.office.example','VPN',[
      ['Домен','mail.office.example','VPN',{net:'Работа',onlyApp:'Почта'}],
      ['Домен','mail.office.example','Напрямую',{src:'Сервер'}],
      ['IPv4 / CIDR','192.168.10.25','Напрямую',{net:'Работа'}]
    ]],
    browser:['Только Chrome через VPN','Chrome','example.org','Напрямую',[['Приложение','Chrome','VPN']]],
    evening:['Видео вечером по Wi-Fi','Firefox','youtube.com','Напрямую',[['Домен','youtube.com','VPN',{from:'18:00',to:'23:00',net:'Wi-Fi',days:'Будни'}]]],
    range:['Подсеть напрямую, сайты через VPN','','192.0.2.10','VPN',[['IPv4 / CIDR','192.0.2.0/24','Напрямую']]],
    deny:['Исключение для браузера','Firefox','example.org','VPN',[['Приложение','Firefox','Напрямую'],['Домен','example.org','Блок']]],
    night:['Ночной маршрут в выходные','Chrome','github.com','Напрямую',[['Домен','github.com','VPN',{from:'22:00',to:'07:00',days:'Выходные',entry:'Рига',exitNode:'Берлин'}]]]
  };
  for(const [key,[title]] of Object.entries(recipes)){
    get('cases').add(new Option(title,key));
    index.push({slug:'routes-'+key,title,description:'Пример маршрутизации · '+title});
  }
  // Each member is an independent rule. The diagram merges equal paths only.
  const clients=(bundle,names,target)=>names.map(key=>({bundle,key,target,kind:'Приложение'}));
  const samples=[
    ...clients('Банки',['СберБанк','Т-Банк','ВТБ'],'Напрямую'),
    {key:'192.0.2.0/24',bundle:'Фильтр',src:'Сервер',kind:'IPv4 / CIDR',target:'Блок'},
    ...clients('Сервисы',['YouTube','Telegram','Meta'],'VPN').map(r=>({...r,anubis:r.key,separate:true,dns:'Google'})),
    {key:'github.com',onlyApp:'Chrome',src:'Подписка',target:'VPN',entry:'Рига',exitNode:'Берлин',manual:true,separate:true,dns:'Cloudflare'},
    {key:'discord.com',onlyApp:'Discord',target:'VPN',from:'18:00',to:'23:00',days:'Будни',net:'Wi-Fi',anubis:'Discord',manual:true,exitNode:'Берлин · WDTT'},
    {key:'ads.test',src:'Сервер',bundle:'Фильтр',target:'Блок'}
  ];
  const bsChoice=get('mixBS'),pickChoice=get('mixAuto');
  index.push({slug:'routes-mix',title:'Общая схема маршрутизации',description:'Банки напрямую, YouTube, Telegram и Meta через автоопределение БС и автовыбор сервера. Приложения, Anubis, IP, домены, расписание и подписки.'});
  const sampleRule=sample=>({src:'MCRF',kind:'Домен',net:'Любая',from:'',to:'',enabled:true,sample,...samples[sample]});
  const conditions=()=>['viaNet','atDay','atTime'].map(id=>get(id).value);
  function beginMix(){
    if(!workingSet)workingSet={rules:samples.map((_,i)=>sampleRule(i)),rest:'Напрямую',priority:0,env:['Wi-Fi','Пт','20:00']};
    return workingSet;
  }
  function requestFor(r){
    const appRule=r.kind==='Приложение';
    const key=(r.key||'').split('/')[0].toLowerCase();
    const outside=r.kind==='Домен'?(key==='example.org'?'demo.test':'example.org'):
      (key.startsWith('192.')?'203.0.113.8':'192.0.2.10');
    return {app:appRule?r.key:r.onlyApp||'Firefox',site:appRule?'':r.reverse?outside:key};
  }
  function canStart(app,rule){
    if(!app||app!==rule?.anubis)return false;
    const mode=rule.anubisNetwork,net=get('viaNet').value;
    if(!mode||mode==='Всегда')return true;
    if(mode==='Только Wi-Fi')return ['Wi-Fi','Дом','Работа'].includes(net);
    if(mode==='Только мобильная сеть')return net==='Мобильная';
    return rule.trustedWifi?.includes(net)===true;
  }
  function chooseSample(i){
    if(i<0)i=4;
    if(!mixed){
      beginMix();rules=workingSet.rules;
      get('restExit').value=workingSet.rest;priority.selectedIndex=workingSet.priority;
      ['viaNet','atDay','atTime'].forEach((id,j)=>get(id).value=workingSet.env[j]);
      direct=false;mixed=true;expanded=false;
    }
    selectedSample=i;
    const r=rules.find(rule=>rule.sample===i)||samples[i]||rules[0]||samples[4];
    const {app,site}=requestFor(r);
    lab.hidden=true;editing=null;focus=-1;get('cases').value='';
    setAddress(site);addApp(app);get('client').value=app;
    custom={app,site};render();
  }
  let primary='Sing-box',currentServer='Берлин',phoneServers=[];
  function serverFor(hit){
    return demoRouting.decide(hit,{bs:mixed?bsChoice.value:'',auto:mixed?pickChoice.value:'',primary,current:currentServer,servers:phoneServers});
  }
  const sheet=get('routeSheet'),tools=get('routeTools');
  function openTools(){
    sheet.showModal();
    sheet.scrollTop=0;
    animate();
  }

  get('closeRoute').onclick=()=>sheet.close();
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
  });
  sheet.addEventListener('click',e=>{
    if(e.target.closest('#mixPhone,a[href]'))sheet.close();
  },true);
  const mesh=routeMesh(get('routeMesh'),paths,(i,editNow)=>{
    if(i!=null)chooseSample(i);
    openTools();
    if(editNow)get('mixEdit').click();
  });
  // Compare one changed condition without altering the visitor's rules or selections.
  function compareRoute(req,r,res,id){
    if(direct)return;
    const cases=[];
    if((!id||id===3)&&r.net&&r.net!=='Любая'&&res.net){
      const net=res.net==='Мобильная'?'Wi-Fi':'Мобильная';
      cases.push([res.net,net,{net}]);
    }
    if((!id||id===2)&&r.from&&r.to&&r.from!==r.to&&res.time){
      const time=res.hit===r?r.to:r.from;
      if(time!==res.time)cases.push([res.time,time,{time}]);
    }
    if((!id||id===8||id===9)&&r.onlyApp){
      const app=req.app==='Firefox'?'Chrome':'Firefox';
      cases.push([req.app,app,{app}]);
    }
    if((!id||id===11)&&r.src!=='MCRF'){
      const priority=get('priority').selectedIndex===2?1:2;
      cases.push([get('priority').value,get('priority').options[priority].text,{priority}]);
    }
    if(!cases.length)return;
    const [before,after,env]=cases[0];
    const next=resolve({...req,...env},new Set(),env);
    return {before,after,outcome:next.outcome,exit:serverFor(next.hit).exit};
  }
  function updateMix(result){
    get('network').classList.toggle('combined',mixed);
    get('routeIntro').hidden=!mixed;
    const modes=get('routeModes'),policy=get('meshPolicy');
    const share=get('routes').querySelector('.share-link');
    if(mixed&&tools.parentNode!==sheet){
      sheet.append(modes,policy,tools);
      if(share)get('routeShare').append(share);
    }
    if(!mixed&&tools.parentNode===sheet){
      sheet.close();sheet.after(tools);
      get('network').prepend(modes);get('mix').prepend(policy);
      if(share)get('routes').querySelector('.route-heading').append(share);
    }
    get('mixStart').hidden=mixed;
    get('meshPolicy').hidden=get('mixOptions').hidden=get('routeMesh').hidden=get('mixRules').hidden=get('inspectPath').hidden=!mixed;
    get('network').classList.toggle('details-open',get('inspectPath').getAttribute('aria-expanded')==='true');
    get('ruleList').hidden=mixed&&!expanded;
    const info=get('mixInfo');info.hidden=!mixed;
    get('restExit').disabled=direct;
    if(!mixed)return;
    workingSet.rest=get('restExit').value;workingSet.priority=priority.selectedIndex;workingSet.env=conditions();
    nextSample=Math.max(nextSample,...rules.map(r=>(r.sample??0)+1));
    for(const r of rules)if(r.sample==null)r.sample=nextSample++;
    mesh.render(rules.map(r=>{
      const req=requestFor(r),res=resolve(req);
      return {r,req,...res,compare:id=>compareRoute(req,r,res,id),launch:canStart(req.app,res.hit),server:serverFor(res.hit)};
    }),selectedSample,direct,direct?'Напрямую':workingSet.rest,serverFor(null));
    const hit=custom.hit;
    const chosen=rules.find(r=>r.sample===selectedSample);
    const txt=get('mixEdit');
    txt.hidden=!chosen&&!samples[selectedSample];
    txt.textContent=chosen?'Изменить правило':'Вернуть правило';
    get('mixRules').textContent=(expanded?'Скрыть правила':'Все правила')+' · '+rules.length;
    get('mixRules').setAttribute('aria-expanded',expanded);
    info.replaceChildren();
    const say=text=>{const el=document.createElement('span');el.textContent=text;info.append(el)};
    if(direct){say('Туннель выключен. Все запросы идут напрямую, правила не проверяются.');return}
    if(result==='VPN'&&hit?.separate&&hit.dns)say('Отдельный DNS для этого правила · '+hit.dns);
    if(hit?.preset)say('Пресет «'+hit.preset+'». В демо проверяется пример адреса, полный список не загружается.');
    if(result==='VPN'&&hit?.anubis&&custom.app===hit.anubis)say(canStart(custom.app,hit)?
      'Anubis запускает VPN при открытии '+custom.app+'. Дальше действуют правила маршрутизации.':
      'Anubis не запускается в выбранной сети. Показан путь при уже включённом VPN.');
    if(result!=='VPN'){
      say(result==='Блок'?'Запрос остановлен до выхода в сеть.':'Для этого запроса сервер не используется.');
      return;
    }
    const {bs,auto,exit,detect,pick}=serverFor(hit);
    if(bs)used.add(4);
    if(auto)used.add(5);
    if(bs)say(detect);
    say(pick);
    say((hit?.entry&&hit.entry!==exit.id?'Вход · '+hit.entry+' → ':'')+'Выход · '+[exit.name,exit.protocol,exit.engine].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '));

  }
  get('inspectPath').onclick=()=>{
    const active=get('network').classList.toggle('details-open');
    get('inspectPath').setAttribute('aria-expanded',active);
    get('inspectPath').textContent=active?'Скрыть детали':'Путь по шагам';
    animate();
  };
  get('mixEdit').onclick=()=>{
    let rule=rules.find(r=>r.sample===selectedSample);
    if(!rule){
      rule=sampleRule(selectedSample);
      rules.push(rule);render();
    }
    edit(rule);
  };
  get('mixStart').onclick=()=>chooseSample(selectedSample<0?4:selectedSample);
  get('mixRules').onclick=()=>{expanded=!expanded;render()};
  bsChoice.onchange=pickChoice.onchange=()=>render();
  function loadRecipe(key){
    mixed=false;
    const [,app,site,rest,rows]=recipes[key];
    lab.hidden=true;editing=null;direct=false;focus=-1;priority.selectedIndex=0;
    rules=rows.map(([kind,key,target,props])=>({src:'MCRF',kind,key,target,enabled:true,net:'Любая',from:'',to:'',...props}));
    const first=rules[0];
    setAddress(site);get('client').value=app;get('restExit').value=rest;
    get('viaNet').value=first.net==='Любая'?'':first.net;
    get('atDay').value=first.days?daysOf(first.days)[0]:'';
    get('atTime').value=first.from||'';
    custom={app,site};render();
  }
  get('cases').onchange=()=>{
    if(Object.hasOwn(recipes,get('cases').value)){loadRecipe(get('cases').value);return}
    get('atDay').value='';
    if(!get('cases').value){get('restore').click();return}
    const i=+get('cases').value;
    custom=null;selected=i;get('restExit').selectedIndex=0;
    get('client').value=i===2?'Firefox':'Chrome';setAddress(cases[i][1]);
    seed();variant=0;direct=false;focus=9;render()
  };
  get('restExit').onchange=()=>render();priority.onchange=()=>{if(custom){testRoute();return}render()};
  function show(i){

    for(const btn of map.children)btn.setAttribute('aria-pressed',+btn.dataset.stage===i);
    const [name,detail,target]=stages[i];
    get('stepTitle').textContent=name+' ↗';
    get('stepTitle').href='#'+target;
    const [site,result]=example();
    const hints=['Запрос к '+site+' выходит из приложения.',direct?'VPN отключён для всего примера.':'Туннель принимает трафик. Исключения могут отправить его напрямую.',
      selected===0?(variant?'Вторник, 13:00. Вечерняя группа ещё не действует.':'Вторник, 20:00. Вечерняя группа действует до 23:00.'):'Для этого примера нет ограничения по времени.',selected===1?(variant?'Мобильная сеть. Группа «Домашний Wi-Fi» пропущена.':'Имя Wi-Fi совпало с сетью «Дом».'):'Ограничения по типу сети нет.',
      'Проверочный адрес доступен. В примере остаёмся в группе VPN.','Способ выбора узла задаётся в настройках автовыбора.',
      'В цепочке первый узел принимает соединение. При прямом выходе цепочка не нужна.',
      'Anubis может включить VPN при запуске выбранного приложения. Здесь VPN уже работает.',
      selected===2?(variant?'У Chrome нет исключения. Проверяем домен.':'В группе MCRF Firefox добавлен в «Напрямую».'):'Для браузера исключений нет. Дальше проверяем адрес.',
      'Сравните адрес '+site+' с активными списками. Выход — '+result+'.',result==='VPN'?'Сайт видит адрес выходного сервера.':'Соединение обходит сервер выхода.',
      'Подмена не настроена. Приложение получает исходный ответ.',site+' → '+result];
    if(custom){
      hints[0]=(custom.app||'Телефон')+' отправляет запрос'+(site?' к '+site:'')+'.';
      hints[2]=[get('atDay').value||'Любой день',get('atTime').value||'Любое время',get('routeReason').textContent].join(' · ');
      hints[3]=!get('viaNet').value?'Сеть не выбрана. Тип сети не проверяется.':'Текущая сеть · '+get('viaNet').value+'.';
      hints[8]=custom.hit?.kind==='Приложение'?get('decision').textContent:!custom.app?'Приложение не выбрано. Проверяем общие правила.':'Для '+custom.app+' нет активного исключения.';
      hints[12]=(site||custom.app||'Трафик')+' → '+result;
      const r=custom.hit;
      if(r?.onlyApp)hints[8]='Запрос от '+r.onlyApp+' соответствует условию правила.';
      if(!r){
        for(const n of [2,3,8,9])hints[n]=get('routeReason').textContent;
      }
      if(r){


        hints[6]='Первый сервер цепочки — '+r.entry+'.';
        hints[7]='Anubis настроен на запуск VPN для '+r.anubis+'. '+(custom.app===r.anubis?'Приложение совпало.':'В этом запросе автозапуск не срабатывает.');
        hints[10]='Трафик покидает туннель через сервер «'+r.exitNode+'».';
        hints[11]='Подмена включена для группы RU-app. Для остальных приложений ответ остаётся исходным.';
      }
      if(r)hints[9]=get('decision').textContent;
      const active=[...map.children].filter(b=>!b.hidden);
      const n=active.findIndex(b=>+b.dataset.stage===i)+1;
      next.textContent=n===active.length?'Сначала ↺':n+' / '+active.length+' →';
    }
    if(custom&&result==='VPN'){
      const {detect,pick,exit}=serverFor(custom.hit);
      hints[4]=detect;hints[5]=pick+' Задержки заданы для примера.';
      hints[10]='Сервер выхода — '+exit.name+' · '+exit.engine+'.';
      const dns=custom.hit?.separate&&custom.hit.dns?' · DNS '+custom.hit.dns:'';
      hints[12]=(site||custom.app||'Трафик')+' → VPN · '+exit.name+' · '+exit.engine+dns;
    }
    if(result==='Блок')hints[12]='Запрос остановлен. Данные не отправляются.';
    get('verdict').textContent=hints[i]||detail;
  }
  function draw(){
    if(mixed)mesh.draw();
    const width=map.clientWidth;
    if(!width)return;
    const nodes=[...map.children];
    const fork=nodes.findIndex(node=>node.dataset.stage===map.dataset.fork);
    const branch=map.classList.contains('outside')&&fork>0&&fork<nodes.length-2;
    const visible=nodes.filter((node,j)=>{
      node.hidden=branch&&j>fork&&j<nodes.length-1;
      return !node.hidden;
    });
    const vertical=width<745;
    map.classList.toggle('vertical',vertical);
    const cols=width>=745?visible.length:Math.min(visible.length,Math.max(3,Math.floor(width/65)));
    const tracks=Math.ceil(visible.length/cols);
    const space=width/cols,scale=Math.min(48,space*.64);
    const pitch=vertical?54:146;
    const height=(vertical?visible.length:tracks)*pitch+8;
    const pts=visible.map((node,j)=>{
      if(vertical){
        const x=28,y=4+pitch*(j+.5);
        node.classList.remove('above');node.dataset.edge='';
        node.style.setProperty('--caption',(width-77)+'px');
        Object.assign(node.style,{width:'39px',height:'39px',left:x+'px',top:y+'px'});
        return {x,y};
      }
      const row=Math.floor(j/cols),col=row%2?cols-1-j%cols:j%cols;
      const x=(col+.5)*space,y=4+pitch*(row+.5);
      node.classList.toggle('above',col%2===0);
      node.dataset.edge=col===0?'start':col===cols-1?'end':'';
      node.style.setProperty('--caption',Math.min(126,space*1.86)+'px');

      Object.assign(node.style,{width:scale+'px',height:scale+'px',left:x+'px',top:y+'px'});
      return {x,y};
    });
    map.style.height=height+'px';
    const lane=get('fallbackLane'),end=get('restEnd');
    const rest=direct?'Напрямую':get('restExit').value;
    get('restExit').disabled=direct;
    lane.dataset.exit=rest;
    get('restReason').textContent=direct?'Туннель выключен':map.dataset.matched==='true'?'Без совпадений':'Этот запрос тоже';
    end.lastElementChild.textContent=rest;
    end.querySelector('path').setAttribute('d',rest==='VPN'?'M12 2L3 6v5q0 7 9 11 9-4 9-11V6Z M8 11l3 3 5-6':rest==='Блок'?'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M5 5l14 14':paths[12]);
    const mid=height+lane.offsetHeight/2;
    wire.setAttribute('viewBox','0 0 '+width+' '+(height+lane.offsetHeight));
    wire.replaceChildren();
    function line(d,kind){
      const ns='http://www.w3.org/2000/svg';
      const base=document.createElementNS(ns,'path');
      base.setAttribute('d',d);base.setAttribute('class',kind);wire.append(base);
      const len=base.getTotalLength(),step=Math.max(140,len/Math.max(1,Math.round(len/350)));
      const glow=base.cloneNode();
      glow.classList.add('beam');glow.style.strokeDasharray='20 '+(step-20);
      glow.style.setProperty('--shift',-step+'px');
      glow.style.animationDuration=step/125+'s';
      wire.append(glow);
    }
    let d='M'+pts[0].x+' '+pts[0].y;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      if(vertical)d+=' V'+b.y;
      else if(a.y===b.y)d+=' H'+b.x;
      else{
        const bend=a.x<width/2?-space*.48:space*.48;
        d+=' C'+(a.x+bend)+' '+(a.y+24)+' '+(b.x+bend)+' '+(b.y-24)+' '+b.x+' '+b.y;
      }
    }
    const x0=lane.firstElementChild.offsetWidth+8,x1=end.offsetLeft-8;
    const kind='rest '+(rest==='VPN'?'vpn':rest==='Блок'?'stop':'bypass');
    const startY=height+lane.firstElementChild.offsetTop+lane.firstElementChild.offsetHeight+6;
    const endY=height+end.offsetTop-7;
    line(vertical?'M28 '+startY+' V'+endY:'M'+x0+' '+mid+' H'+x1,kind);
    const arrow=wire.firstChild.cloneNode();
    arrow.setAttribute('d',vertical?'M23 '+(endY-5)+'l5 5 5 -5':'M'+(x1-5)+' '+(mid-5)+'l5 5 -5 5');
    wire.append(arrow);
    line(d,map.classList.contains('outside')?'bypass':'vpn');
  }
  new ResizeObserver(draw).observe(get('network'));
  function animate(){requestAnimationFrame(draw)}
  let expireTimer;
  function render(){
    clearTimeout(expireTimer);
    const now=Date.now(),until=Math.min(...rules.filter(r=>r.expires>now).map(r=>r.expires));
    if(Number.isFinite(until))expireTimer=setTimeout(render,until-now+10);
    timeFields[0]();map.replaceChildren();exercise();drawRules();
    get('tunnel').setAttribute('aria-pressed',!direct);get('direct').setAttribute('aria-pressed',direct);
    used.clear();
    get('routeReason').hidden=!custom;
    const [,result]=example();
    updateMix(result);
    if(!direct&&!custom){
      if(priority.selectedIndex!==3&&!(priority.selectedIndex===1&&selected!==2)){
        if(selected===0)used.add(2);
        if(selected===1)used.add(3);
        if(selected===2)used.add(8);
      }
      if(map.dataset.fork!=='8'&&!(priority.selectedIndex===2&&(selected===2||variant===1&&selected<2)))used.add(9);
    }
    if(!direct&&result==='VPN'&&custom?.hit)
      for(const [id,key] of Object.entries(extra)){
        if(!custom.hit[key])continue;
        if(['bs','autoNode'].includes(key)&&(mixed||custom.hit.exitNode))continue;
        if(key==='anubis'&&!canStart(custom.app,custom.hit))continue;
        if(key==='entry'&&custom.hit.entry===serverFor(custom.hit).exit.id)continue;
        used.add(+id);
      }
    stages.forEach(([name,detail],i)=>{
      if(i>1&&i<12&&(direct||!used.has(i)))return;
      const btn=document.createElement('button');
      btn.dataset.stage=i;btn.title=name+' · '+detail;
      btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'"/></svg><span>'+labels[i]+'</span>';
      btn.onclick=()=>show(i);
      map.append(btn);
    });
    get('network').classList.toggle('denied',result==='Блок');draw();
    if(result==='Блок')map.lastElementChild.querySelector('span').textContent='Блок';
    show(focus>=0&&map.querySelector('[data-stage="'+focus+'"]:not([hidden])')?focus:direct?1:used.has(9)?9:used.has(8)?8:12);
  }
  function motion(){
    get('pauseFlow').hidden=!uiMotion.enabled();
  }
  window.addEventListener('wiki-motion',motion);
  get('pauseFlow').onclick=()=>{
    paused=!paused;wire.classList.toggle('still',paused);get('routeMesh').classList.toggle('still',paused);
    get('pauseFlow').textContent=paused?'▷ Продолжить':'Ⅱ Пауза';
  };
  get('direct').onclick=()=>{direct=true;focus=-1;render()};
  get('tunnel').onclick=()=>{direct=false;focus=-1;render()};
  get('restore').onclick=()=>{if(mixed){workingSet=null;bsChoice.value='БС обнаружены';pickChoice.selectedIndex=0;mixed=false;chooseSample(4);return}custom=null;get('trace').reset();selected=0;resetExample();get('restExit').selectedIndex=0;priority.selectedIndex=0;variant=0;direct=false;focus=-1;render()};
  return {index,animate,mixForPhone(){
    const snapshot=beginMix();
    return {rules:snapshot.rules.map(r=>({...r,name:r.key,kind:r.kind==='IPv4 / CIDR'?'IP / CIDR':r.kind})),
      settings:{'Применять автоматически':snapshot.schedule!==false,previewEnv:snapshot.env.slice(),previewSample:selectedSample,mixGroup:true,...Object.fromEntries(snapshot.rules.filter(r=>r.anubis).map(r=>['Anubis '+r.anubis,true])),'Остальной трафик':snapshot.rest,'Автовыбор':!!pickChoice.value,'Тип выбора':pickChoice.value==='По порядку'?'Последовательно выбранные':'Самый быстрый',
        'Автоопределение БС':!!bsChoice.value,'Результат проверки БС':bsChoice.value,'Anubis Telegram':!!snapshot.rules.find(r=>r.anubis==='Telegram'),
        'Приоритет источников':snapshot.priority}};
  },device({primaryEngine,current,servers=[]}){
    phoneServers=servers;
    primary=primaryEngine||'Sing-box';currentServer=current||'Берлин';
  },setFallback(exit){
    get('restExit').value=exit;render();
  },preview(items,settings){
    previewPending=true;
    if(settings.mixGroup){
      const imported=items.map(r=>({...r,key:r.name,kind:r.kind==='IP / CIDR'?'IPv4 / CIDR':r.kind,src:r.src||'MCRF',net:r.net||'Любая',from:r.from||'',to:r.to||'',enabled:r.enabled!==false}));
      for(const r of imported){
        if(r.sample==null)r.sample=nextSample++;
        const app=r.kind==='Приложение'?r.key:r.onlyApp;
        if(app)r.anubis=settings['Anubis '+app]?app:'';
        r.anubisNetwork=settings.anubisNetwork;
        r.trustedWifi=['Дом','Работа'].filter(n=>settings['Anubis Wi-Fi '+n]);
        if(r.target!=='VPN')continue;
        for(const [key,field] of [['entry','Сервер входа'],['exitNode','Сервер выхода']]){
          const v=settings[field];
          if(!v||v==='Не выбран'||r[key]||v===r[key==='entry'?'exitNode':'entry'])continue;
          const select=lab.elements[key];
          if(![...select.options].some(o=>o.value===v))select.add(new Option(v,v));
          r[key]=v;
        }
      }
      workingSet={rules:imported,schedule:settings['Применять автоматически'],env:settings.previewEnv?.slice()||['Wi-Fi','Пт','20:00'],rest:settings['Остальной трафик']||'Напрямую',priority:settings['Приоритет источников']||0};
      pickChoice.value=settings['Автовыбор']?(settings['Тип выбора']==='Последовательно выбранные'?'По порядку':'По задержке'):'';
      bsChoice.value=settings['Автоопределение БС']?(settings['Результат проверки БС']||'Обычная сеть'):'';
      mixed=false;chooseSample(imported.some(r=>r.sample===settings.previewSample)?settings.previewSample:imported[0]?.sample??4);return;
    }
    mixed=false;get('restore').click();
    get('atDay').value='';get('viaNet').value='';get('atTime').value='';get('client').value='';
    rules=items.map(r=>({...r,src:r.src||'MCRF',kind:r.kind==='IP / CIDR'?'IPv4 / CIDR':r.kind||'Домен',key:r.name,enabled:r.enabled!==false,net:r.net||'Любая',from:r.from||'',to:r.to||''}));
    for(const app of routeValues('Приложение')){
      if(['VPN','Напрямую','Блок'].includes(settings[app]))rules.unshift({src:'MCRF',kind:'Приложение',key:app,target:settings[app],enabled:true,net:'Любая',from:'',to:''});
    }
    const [from,to]=(settings['Время']||'').split('–');
    const net=settings['Только в выбранной сети']?(settings['Сеть']==='Мобильная сеть'?'Мобильная':settings['Сеть']||'Wi-Fi'):'Любая';
    for(const r of rules){
      if(settings['Применять автоматически']!==false&&settings['Дни']&&settings['Дни']!=='Каждый день'){r.days=settings['Дни'];get('atDay').value=daysOf(r.days)[0]}
      if(to&&settings['Применять автоматически']!==false){r.from=from;r.to=to;get('atTime').value=from}
      if(r.net==='Любая')r.net=net;
      const eligible=r.kind==='Приложение'?r.key:r.onlyApp;
      r.anubis=eligible?(settings['Anubis '+eligible]?eligible:''):routeValues('Приложение').find(a=>settings['Anubis '+a])||'';
      if(r.anubis){
        r.anubisNetwork=settings.anubisNetwork||r.anubisNetwork;
        r.trustedWifi=['Дом','Работа'].filter(n=>settings['Anubis Wi-Fi '+n]);
      }
      if(r.target!=='VPN')continue;
      if(settings['Подмена ответов для ru-app'])r.rewrite='Для RU-app';
      if(settings['Автоопределение БС']&&!r.manualBS)r.bs=settings['Результат проверки БС']||'Обычная сеть';
      if(settings['Автовыбор']&&!r.manual)r.autoNode=settings['Тип выбора']==='Последовательно выбранные'?'Последовательно выбранные':'По задержке';
      for(const [k,name] of [['entry','Сервер входа'],['exitNode','Сервер выхода']]){
        const v=r[k]||settings[name];
        if(v&&v!=='Не выбран'&&v!==r[k==='entry'?'exitNode':'entry']){
          const select=lab.elements[k];
          if(![...select.options].some(o=>o.value===v))select.add(new Option(v,v));
          r[k]=v;
        }
      }
    }
    const first=rules.find(r=>r.enabled)||rules[0];
    if(first){
      if(first.net!=='Любая')get('viaNet').value=first.net;
      if(first.from)get('atTime').value=first.from;
      if(first.days)get('atDay').value=daysOf(first.days)[0];
      const client=first.onlyApp||first.anubis;
      if(client){addApp(client);get('client').value=client}
    }
    if(!first||first.kind==='Приложение')setAddress('');
    if(first?.kind==='Приложение'){addApp(first.key);get('client').value=first.key}
    else if(first)setAddress(requestFor(first).site);
    get('restExit').value=settings['Остальной трафик']||'VPN';
    testRoute();
  },open(key){
    const fromDemo=previewPending;
    previewPending=false;
    sheet.close();
    if(key==='mix'||!fromDemo&&!key){chooseSample(workingSet?selectedSample:4);motion();return 'Маршрутизация'}
    if(Object.hasOwn(recipes,key)){get('cases').value=key;loadRecipe(key);motion();return 'Маршрутизация · '+recipes[key][0]}
    focus=aliases[key]??-1;
    if(focus>=0){direct=false;if(mixed){get('inspectPath').setAttribute('aria-expanded',true);get('inspectPath').textContent='Скрыть детали'}}
    motion();render();
    if(focus>=0&&mixed)openTools();
    return 'Маршрутизация';
  },hideNote:mesh.dismiss};
})();
