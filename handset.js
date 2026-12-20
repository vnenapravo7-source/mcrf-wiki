'use strict';
// State and events live in the same trial as the article editors. None of the
// sample links, delays or connection actions use Android or network services.
function demoEngine(server,settings){
  return server?.engine||({QWDTT:'Пакет БС',CSQTT:'Пакет БС',WDTT:'WDTT',WireGuard:'WireGuard',AmneziaWG:'WireGuard',WARP:'WireGuard'})[server?.protocol]||settings?.primaryEngine||'Sing-box';
}
function handsetStyle(node,cfg){
  node.dataset.skin=cfg.skin??0;
  node.dataset.pattern=Math.max(0,['Без узора','Микросхемы','Сетевые узлы','Серверные стойки','Терминал','Печатные платы'].indexOf(cfg['Фоновый узор']||'Сетевые узлы'));
  node.style.setProperty('--active',cfg.accentColor||'');
  node.style.setProperty('--bg1',cfg.bgColor||'');
  node.classList.toggle('top-tabs',cfg['Расположение разделов']==='Сверху');
  node.classList.toggle('short-tabs',cfg['Оформление навигации']==='Иконки');
  node.classList.toggle('edge-left',cfg['Расположение панели']==='Слева');
  const fonts={'Моноширинный':'monospace','Узкий системный':'Arial Narrow',Textur:'Tektur','Matrix Sans Print':'Matrix','Montserrat Alternates':'MontserratAlternates'};
  const name=cfg['Шрифт интерфейса'];
  node.style.setProperty('--ui-face',fonts[name]||name||'Jura');
}
function handset({phone,file,state,go,showSettings,caption,variants,controls,loadMix,showRoutePreview,backPage}){
  const enginePages=['updates','modules','extra-modules'],networkPages=['bs','vpn-start','connection-checks'];
  const routePages=['times','schedule','routes','groups','fallback','rule','domain','rule-exits','route-layout'];
  const cfg=state.settings;
  const surface=create('div','handset');
  handsetStyle(surface,cfg);phone.append(surface);
  const event=text=>{state.events.unshift(text);state.events.splice(30)};
  const say=text=>{caption.textContent=text;event(text)};
  const open=id=>()=>go(id);
  const edit=(page,arg)=>()=>showSettings(page,arg);
  const local={
    info:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 11v5M12 7v1',
    trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    mark:'M3 11 12 2l4 4-4 4-1.6-1.6L7 12l5 5 5-5-1.5-1.5 3.2-3.2 4.3 4.3L12 23 1 12Z',
    log:'M3 5h18v14H3ZM7 9l3 3-3 3m6 0h4',
    dots:'M12 5h.1M12 12h.1M12 19h.1',
    sort:'M3 6h18M3 12h12M3 18h6',
    pen:'M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4',
    pulse:'M2 12h5l3-7 4 14 3-7h5',
    eye:'M2 12Q12-2 22 12Q12 26 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
    fix:'M6 4l3 3h6l3-3M5 8h14M6 8v7a6 6 0 0 0 12 0V8M12 9v10M3 12h3m12 0h3M3 18l3-3m12 0 3 3',
    search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
    cloud:'M6 18a4 4 0 0 1-1-8 7 7 0 0 1 13 0 4 4 0 0 1 0 8Z',
    paste:'M8 5H5v16h14V5h-3M9 3h6v4H9Z',
    plus:'M4 12h16M12 4v16'
  };
  function glyph(id){
    if(!local[id])return icon(id);
    const el=icon('done');el.firstChild.setAttribute('d',local[id]);
    if(id==='dots')el.style.strokeWidth=3.4;
    if(id==='mark')el.style.fill='currentColor';
    return el;
  }
  function btn(parent,name,label,fn,symbol,cls=''){
    const b=action(label,fn,cls);b.title=name;b.setAttribute('aria-label',name);
    if(symbol)b.prepend(glyph(symbol));parent.append(b);return b;
  }
  const visible=state.groups.filter(g=>!g.hidden);
  const subs=visible.filter(g=>g.source==='Подписка');
  const manual=visible.filter(g=>g.source!=='Подписка');
  const servers=visible.flatMap(g=>g.servers).filter(s=>!s.hidden);
  const modal=id=>{
    const fog=create('div','glass');
    const card=create('div','phone-popup '+id);card.setAttribute('role','dialog');
    fog.onclick=e=>{if(e.target===fog){if(card.matches('.support-window'))backPage();else if(card.matches('.embedded-editor'))go(file,false);else close()}};
    const under=[...surface.children].filter(child=>!child.inert);
    for(const child of under)child.inert=true;
    card.setAttribute('aria-modal','true');
    const close=()=>{fog.remove();for(const child of under)child.inert=false;
      if(!surface.querySelector('.glass'))for(const child of surface.children)child.inert=false;
      if(['sub-2','add-link'].includes(file)&&!surface.querySelector('.glass'))go('sub-1')};
    fog.append(card);surface.append(fog);return {card,close};
  };
  function popup(title,items){
    const {card,close}=modal('options-list');
    card.append(create('strong','',title));
    for(const [text,fn,key] of items)btn(card,text,text,()=>{close();fn()},key);
    btn(card,'Отмена','Отмена',close);
  }
  const back=()=>{
    if(surface.querySelector('.glass')){
      const top=[...surface.querySelectorAll('.glass')].at(-1);
      if(top.querySelector('.support-window'))backPage();else top.click();
      return true;
    }
    if(surface.querySelector('.edge-tools')){edge();return true}
    return false;
  };
  phone.closeOverlay=back;
  phone.showEditor=()=>{
    const {card}=modal('embedded-editor');
    const inside=create('div','sheet-inside');
    card.append(inside);
    return inside;
  };
  const render=()=>{
    const view=surface.querySelector('.handset-routes,.network-list,.device-page');
    const offset=view?.scrollTop||0;
    const frame=phone.parentElement;go(file,false);
    const replacement=frame?.querySelector('.handset-routes,.network-list,.device-page');
    if(replacement)replacement.scrollTop=offset;
  };
  const ping=group=>{
    group.servers.forEach((s,i)=>s.ms=[38,94,71,55][i%4]);
    render();say('Демо · задержка в мс');
  };
  const refresh=group=>{
    refreshSampleSubscription(group);
    if(group.pending){showSettings('Правила подписки',group);return}
    render();say('Обновлено · '+group.name);
  };
  function switchConnection(){
    if(state.connected){state.connected=false;render();say('Отключено');return}
    if(!servers.length){go('add-link');return}
    if(!servers.includes(state.server))state.server=servers[0];
    const engine=demoEngine(state.server,cfg);
    if(!state.modules.includes(engine)){
      const {card,close}=modal('engine-needed');
      card.append(create('strong','','Требуется движок'),create('span','',engine+' · '+state.server.protocol));
      const foot=create('div','popup-foot');card.append(foot);
      btn(foot,'Отмена','Отмена',close);
      btn(foot,'Установить в демо','Установить в демо',()=>{
        state.modules.push(engine);event('Установлен '+engine);switchConnection();
      });
      return;
    }
    state.connected=true;render();say('Демо · подключено · '+state.server.name);
  }
  function groupMenu(group){
    popup(group.name,[
      ['Настройки подписки',edit('Подписка',group),'tune'],
      ['Обновить подписку',()=>refresh(group),'replay'],
      ['Проверить пинг',()=>ping(group),'pulse'],
      ['Скрыть серверы',()=>{group.hidden=true;render()}],
      ['Удалить подписку',edit('Удалить подписку?',group)]
    ]);
  }
  function serverLine(parent,s,manage=false){
    const line=create('div','server-line');parent.append(line);
    const change=()=>profile(s.protocol,s);
    const select=()=>{
      if(manage){change();return}
      if(state.server!==s){state.connected=false;state.server=s;event('Выбран '+s.name)}
      else {switchConnection();return}
      render();
    };
    const b=btn(line,s.name+' · '+s.protocol,s.name,select);
    b.append(create('small','',s.protocol+(s.bs?' · БС':'')+(s.ms?' · '+s.ms+' мс':'')));
    b.setAttribute('aria-pressed',String(state.server===s));
    b.oncontextmenu=e=>{e.preventDefault();change()};
    if(manage)btn(line,(s.hidden?'Показать ':'Скрыть ')+s.name,'',()=>{s.hidden=!s.hidden;render()},'eye').setAttribute('aria-pressed',!s.hidden);
    btn(line,'Изменить '+s.name,'',change,'pen');
  }
  const navOrder=cfg.order||['VPN','Маршруты','Логи','Настройки'];
  const routes={'VPN':'sub-1','Логи':'logs','Настройки':'settings','Маршруты':'routes'};
  const nav=create('nav','native-nav');
  function navigation(){
    for(const name of navOrder){
      const on=routes[name]===file||name==='VPN'&&['manual','import-file','import-choices','add-link','sub-2'].includes(file)||name==='Настройки'&&!['sub-1','sub-2','logs','add-link','manual','import-file','import-choices'].includes(file)&&!routePages.includes(file)||name==='Маршруты'&&routePages.includes(file);
      const b=btn(nav,name,on?name:'',open(routes[name]),({VPN:'mark','Логи':'log','Настройки':'tune','Маршруты':'route'})[name]);
      b.setAttribute('aria-pressed',on);
    }
    surface.append(nav);
  }
  function main(){
    const variantsAllowed=controls.filter(([key])=>key!=='blueprint'||![2,3].includes(cfg.skin));
    const look=variantsAllowed.find(c=>c[1]===cfg['Окно подключения']);
    surface.dataset.power=look?.[0]||([2,3].includes(cfg.skin)?'side':'blueprint');
    surface.classList.toggle('big-power',cfg['Сжать окно подключения']===false);
    const power=btn(surface,'Соединение','',switchConnection,'mark','power');
    const status=create('div','power-text',state.connected?'Подключено':'Отключено');
    if(state.server)status.append(create('small','',state.server.name+' · '+state.server.protocol));
    if(cfg['Индикатор подключения']==='Диаграмма'){
      const bars=create('span','signal-bars');
      bars.setAttribute('aria-hidden','true');
      for(const size of [2,3,5,4,7,5,8]){const bar=create('i');bar.style.height=size+'cqw';bars.append(bar)}
      status.append(bars);
    }
    power.append(status);power.setAttribute('aria-pressed',state.connected);
    const list=create('section','network-list');surface.append(list);
    const head=create('div','group-title');
    head.append(create('span','','Подключения · '+servers.length));
    btn(head,'Сортировка','',()=>popup('Сортировка',['По умолчанию','По названию','По задержке'].map(key=>[key,()=>{cfg.sort=key;render()}])),'sort');
    btn(head,'Все серверы','',()=>popup('Подключения',[
      ['Добавить подключения',open('add-link'),'plus'],['Ввести вручную',manualPicker,'pen'],['Импортировать из файла',filePicker,'paste'],['QR-код',edit('QR-код')],['Подписки',open('sub-2'),'layers'],['Импорт',edit('Импорт'),'paste'],
      ['Скрытые подключения',edit('Скрытые подключения'),'eye'],['Автовыбор',open('auto'),'pulse'],['Режим VPN / прокси',edit('VPN'),'tune']
    ]),'dots');list.append(head);
    if(manual.length){
      btn(list,'Вручную','Вручную · '+manual.length,()=>{cfg.foldManual=!cfg.foldManual;render()},cfg.foldManual?'next':'down');
      if(!cfg.foldManual)for(const g of manual)for(const s of g.servers)if(!s.hidden)serverLine(list,s);
    }
    for(const g of subs){
      const h=create('div','group-heading');list.append(h);
      const disclosure=btn(h,g.name,g.name,()=>{g.collapsed=!g.collapsed;render()},g.collapsed?'next':'down');
      disclosure.setAttribute('aria-expanded',!g.collapsed);
      disclosure.append(create('small','','Серверов: '+g.servers.length));
      btn(h,'Проверить пинг '+g.name,'',()=>ping(g),'pulse');
      btn(h,'Настройки подписки '+g.name,'',edit('Подписка',g),'dots').oncontextmenu=e=>{e.preventDefault();groupMenu(g)};
      const sorted=g.servers.slice();
      if(cfg.sort==='По названию')sorted.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
      if(cfg.sort==='По задержке')sorted.sort((a,b)=>(a.ms??Infinity)-(b.ms??Infinity));
      if(!g.collapsed)for(const s of sorted)if(!s.hidden)serverLine(list,s);
    }
    if(!servers.length)importButton(list,'Добавить подключения');
    if(state.groups.some(g=>g.hidden))btn(list,'Скрытые подключения','Скрытые подключения',edit('Скрытые подключения'));
    btn(list,'Подписки','Подписки · '+subs.length,open('sub-2'),null,'all-subs');
    if(surface.dataset.power==='side')surface.classList.add('orbit-home');
  }
  function subscriptions(){
    const {card}=modal('manage-list');
    card.append(create('strong','','Подписки'));
    for(const group of subs){
      const line=create('div','sub-line');card.append(line);
      const b=btn(line,group.name,group.name,edit('Подписка',group));
      b.append(create('small','','Серверов: '+group.servers.length+' · '+subscriptionPeriod(group)));
      btn(line,'Обновить '+group.name,'',()=>refresh(group),'replay');
      btn(line,'Действия с подпиской '+group.name,'',()=>groupMenu(group),'dots');
    }
    if(manual.length){
      card.append(create('strong','','Ручные серверы · '+manual.length),create('small','','Без источника обновления. Параметры можно менять карандашом.'));
      for(const group of manual)for(const s of group.servers)serverLine(card,s,true);
    }
    if(state.groups.some(g=>g.hidden))btn(card,'Скрытые подключения','Скрытые подключения',edit('Скрытые подключения'),'eye');
    const foot=create('div','popup-foot');card.append(foot);
    btn(foot,'Закрыть','Закрыть',open('sub-1'));
    btn(foot,'Добавить','Добавить',open('add-link'));
  }
  function profile(protocol,server){
    connectionEditor({state,server,protocol,modal,btn,toggle,choice,go,say});
  }
  function manualPicker(){
    popup('Протокол подключения',manualProtocols.map(name=>[name,()=>profile(name)]));
  }
  function filePicker(){
    const {card,close}=modal('options-list');
    card.append(create('strong','','Импортировать из файла'),create('small','','Файлы примера. Доступ к устройству не требуется.'));
    const status=create('small');status.setAttribute('role','status');
    for(const [name,type] of [['profile.json','VLESS'],['tunnel.conf','WireGuard'],['servers.txt','Trojan'],['empty.txt',null]]){
      btn(card,name,name,()=>{
        if(!type){status.textContent='Подключения не найдены. Выберите другой файл.';return}
        close();profile(type);
      });
    }
    card.append(status);btn(card,'Отмена','Отмена',close);
  }
  function moreImports(){
    popup('Добавить подключение',[
      ['Сканировать QR-код',edit('QR-код')],
      ['Ввести вручную',manualPicker],
      ['Импортировать из файла',filePicker]
    ]);
  }
  function importButton(host,label){
    const button=btn(host,'Добавить подключения',label,open('add-link'),label?'plus':'paste');
    button.setAttribute('aria-description','Удерживайте, чтобы выбрать другой способ добавления.');
    button.oncontextmenu=e=>{e.preventDefault();if(!button.closest('[inert]'))moreImports()};
    let timer;
    function stop(){clearTimeout(timer)}
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      stop();
      timer=setTimeout(()=>{if(button.isConnected&&!button.closest('[inert]'))moreImports()},520);
    };
    button.onpointerup=button.onpointercancel=button.onpointerleave=stop;
  }
  function add(){
    const {card}=modal('add-dialog');
    card.append(create('strong','','Добавить подключения'));
    const field=create('textarea');field.setAttribute('aria-label','Адрес примера');
    field.value='https://example.invalid/demo';field.autocomplete='off';field.spellcheck=false;field.maxLength=160;
    const type=create('select');type.setAttribute('aria-label','Данные примера');
    for(const name of ['Подписка','VLESS','Trojan','QWDTT','CSQTT','WDTT','WireGuard','Ошибка формата'])type.add(new Option(name,name));
    const message=create('small','','Только примеры. Не вставляйте личные данные.');
    type.onchange=()=>{
      field.value=type.value==='Ошибка формата'?'example.invalid':(type.value==='Подписка'?'https':type.value.toLowerCase())+'://example.invalid/demo';
      message.textContent='Данные остаются в этой вкладке.';
    };
    const foot=create('div','popup-foot');card.append(field,type,message);
    btn(card,'Другие способы добавления подключения','Другие способы добавления',moreImports,'next','native-link');
    card.append(foot);
    btn(foot,'Отмена','Отмена',open('sub-2'));
    btn(foot,'Добавить','Добавить',()=>{
      const match=/^(https|vless|trojan|qwdtt|csqtt|wdtt|wireguard):\/\/example\.invalid\/([a-z0-9-]+)$/i.exec(field.value.trim());
      if(!match){message.textContent='Некорректный формат. Выберите пример из списка.';field.setAttribute('aria-invalid','true');return}
      const protocol=match[1].toLowerCase();
      if(protocol!=='https'){
        const s={name:match[2],protocol:protocol==='wireguard'?'WireGuard':protocol==='trojan'?'Trojan':protocol.toUpperCase()};
        state.groups.push({name:s.name,source:'Сервер',servers:[s]});state.server=s;state.connected=false;
        go('sub-1');say('Добавлен сервер · '+s.name);return;
      }
      const group=state.groups.find(g=>g.url===field.value.trim())||{name:match[2],source:'Подписка',url:field.value.trim(),agent:'MCRF',interval:'Вручную',servers:[{name:'Вена',protocol:'VLESS'},{name:'Осло',protocol:'Trojan'}]};
      if(!state.groups.includes(group))state.groups.unshift(group);
      group.hidden=false;event('Подписка · '+group.name);
      go('sub-1',false);showSettings('Подписка',group);
    },null,'live-area');
  }
  function settings(){
    const heading=create('div','native-heading');surface.append(heading);
    heading.append(create('strong','','Настройки'));
    btn(heading,'Восстановление','',open('recover'),'fix');
    btn(heading,'Инвайт','',open('invite'),'mail');
    const search=create('input');search.type='search';search.placeholder='Поиск по настройкам';search.setAttribute('aria-label',search.placeholder);
    const list=create('div','preferences');
    const screens=[
      ['Оформление','Цветовая схема и темы','../themes/'+variants[cfg.skin||0][0]],
      ['Автодеплой','Установка и управление сервером · SSH','deploy'],
      ['Подключение и работа в фоне','Переподключение, уведомления и поведение','behavior'],
      ['VPN и прокси','Настройки VPN и прокси на телефоне','vpn-start'],
      ['Обновления и движки','Версия 2.1.1 • приложения и модули','updates'],
      ['Расширенные настройки','TUN, TLS, Multiplex, QUIC, DNS и прокси','expert-top']
    ];
    const extra=[['Настройки DNS','','dns'],['Telegram WS','','tgws'],['Автовыбор','','auto'],['Белые списки','','bs'],['Боковая панель','','panel'],['Шрифт интерфейса','','font-display'],['Журнал','','logs'],['Маршруты','','routes'],['Геобазы','','dns-geo'],['Guard','','guard-report'],['Помощник','','assistant'],['WARP','','warp'],['VK TURN','','vk'],['Проверки подключения','','connection-checks'],['Уведомления','','notification'],['Бэкап и восстановление','','backup-screen']];
    function paint(){
      list.replaceChildren();
      const query=search.value.trim().toLowerCase();
      for(const [name,detail,id] of (query?[...screens,...extra]:screens)){
        if(!(name+' '+detail).toLowerCase().includes(query))continue;
        if(cfg['hidden '+name]||(!query&&cfg['Режим интерфейса']==='Простой'&&id==='expert-top'))continue;
        const b=btn(list,name,name,open(id),null,'pref-item');
        if(detail)b.append(create('small','',detail));b.append(glyph('next'));
      }
      if(query){
        if(!list.children.length)btn(list,'Поиск в помощнике','Искать в помощнике',edit('Помощник',query),'search');
        return;
      }
      const backup=create('div','pref-item');
      backup.append(create('span','','Бэкап и восстановление'));
      const actions=create('div','popup-foot');backup.append(actions);list.append(backup);
      btn(actions,'Создать резервную копию','Создать',()=>{
        const {groups,rules,settings,server,groupNames,groupData,modules}=state;
        state.backup=structuredClone({groups,rules,settings,server,groupNames,groupData,modules});
        say('Копия сохранена в этой вкладке');
      },null,'live-area');
      btn(actions,'Открыть резервную копию','Открыть',edit('Бэкап'),null,'live-area');
      btn(actions,'Share','Share',()=>say(state.backup?'Демо · файл не передаётся':'Сначала создайте копию'),null,'live-area');
      btn(actions,'Сброс настроек','Сброс',edit('Сброс настроек'),null,'live-area');
    }
    search.oninput=paint;paint();
    surface.append(search,list);
  }
  function choice(parent,key,items,value,change){
    const select=create('select');select.setAttribute('aria-label',key);
    for(const v of new Set(items))select.add(new Option(v,v));
    if(items.includes(value))select.value=value;
    select.onchange=()=>change(select.value);
    parent.append(select);return select;
  }
  function toggle(parent,key,value,change){
    const b=btn(parent,key,key,()=>{
      value=!value;b.setAttribute('aria-pressed',value);change(value);
    },null,'mobile-switch');
    b.setAttribute('aria-pressed',value);return b;
  }
  function routeMenu(mode){
    const {card,close}=modal('choice-sheet');
    const groups=mode==='groups',key=groups?'Группа маршрутов':'Остальной трафик';
    const current=cfg[key]||'VPN';
    card.append(create('small','',key));
    for(const name of groups?state.groupNames:['VPN','Напрямую','Блок']){
      const b=btn(card,name,name==='VPN'&&!groups?'VPN / прокси':name,()=>{
        if(groups)switchRouteGroup(state,name);else cfg[key]=name;
        close();go('routes',false);
      },null,'live-area');b.setAttribute('aria-pressed',name===current);
    }
    btn(card,'Отмена','Отмена',close);
  }
  function devicePage(title){
    const header=create('div','native-heading device-heading');
    btn(header,'Назад','',backPage,'back');
    header.append(create('strong','',title));
    const page=create('section','device-page');
    surface.append(header,page);return page;
  }
  function engines(){
    const body=devicePage('Обновления и движки');
    const coreNames=['Sing-box','Steer','Xray'];
    const extraNames=['Пакет БС','WDTT','TLScore','PROTOCOLS','OLCRTC','DNSTT','VayDNS','SlipStream','SSTP','MasterDnsVPN','WarpScout','OpenFlux','Telegram WS','WireGuard'];
    const installed=k=>state.modules.includes(k);
    const busy=k=>state.connected&&demoEngine(state.server,cfg)===k;
    function refreshView(){
      const pos=body.scrollTop;
      body.replaceChildren();
      body.append(create('strong','','MCRF'),create('small','','Версия 2.1.1'));
      const status=create('small','','Готово к проверке');body.append(status);
      btn(body,'Проверить обновления','Проверить обновления',()=>status.textContent='Демо · установлена версия 2.1.1',null,'sheet-button primary');
      toggle(body,'Бета-версии приложения и движков',!!cfg.beta,v=>cfg.beta=v);
      body.append(create('strong','','Основной движок'),create('small','','Основной трафик обслуживает выбранный движок.'));
      btn(body,'Сравнить транспорты','Сравнить транспорты',()=>{
        const {card,close}=modal('auto-sheet');
        card.append(create('strong','','Транспорты'));
        for(const [name,text] of [['Sing-box','VLESS, Hysteria 2, TUIC, AnyTLS, SSH'],['Steer','VLESS, Trojan, Shadowsocks, Hysteria 2'],['Xray','Профили Xray, XHTTP, VLESS с REALITY'],['Пакет БС','WDTT, QWDTT и CSQTT']]){
          card.append(create('span','',name),create('small','',text));
        }
        btn(card,'Готово','Готово',close,null,'sheet-button');
      },null,'sheet-button');
      const cores=create('div','core-list');body.append(cores);
      const primary=cfg.primaryEngine||'Sing-box';
      for(const [i,name] of coreNames.entries()){
        const on=name===primary&&installed(name);
        const box=create('section','core-item');cores.append(box);
        box.setAttribute('data-selected',on);
        box.append(create('span','',name),create('small','',on?'Основной':installed(name)?'Установлен':'Не установлен'),
          create('small','',['Больше профилей','Компактный модуль','REALITY и XHTTP'][i]));
        btn(box,name,on?'Основной':installed(name)?'Выбрать':'Скачать',()=>details(name),null,'sheet-button live-area');
      }
      const reserves=coreNames.filter(n=>n!==primary&&installed(n));
      if(!reserves.includes(cfg.reserve))cfg.reserve=reserves[0]||'';
      const fallback=create('section','device-card');
      body.append(fallback);
      toggle(fallback,'Переключать движок при сбое',!!cfg.failover,v=>cfg.failover=v);
      fallback.append(create('small','','Основной · '+primary+'\nРезерв · '+(cfg.reserve||'нет')));
      btn(fallback,'Настроить порядок','Настроить порядок',()=>{
        const {card,close}=modal('auto-sheet');
        card.append(create('strong','','Резервный движок'),create('small','','Для совместимых профилей. Для WG и AWG переключение не применяется.'));
        if(!reserves.length){
          card.append(create('small','','Установите ещё один основной движок.'));
          btn(card,'Готово','Готово',close);return;
        }
        const select=choice(card,'Резервный движок',reserves,cfg.reserve,()=>{});
        btn(card,'Сохранить','Сохранить',()=>{cfg.reserve=select.value;close();refreshView()},null,'sheet-button');
      },null,'sheet-button');
      const modules=create('section','device-card');body.append(modules);
      modules.append(create('strong','','Дополнительные движки'));
      for(const name of extraNames){
        const row=create('div','module-line'),has=installed(name);
        const label=btn(row,name,name==='Пакет БС'?'WL, CSQTT, QWDTT':name,()=>details(name),null,'live-area');
        label.append(create('small','',has?'Установлен':'Не установлен'));
        btn(row,'Информация · '+name,'',()=>details(name),'info');
        btn(row,(has?'Проверить · ':'Скачать · ')+name,'',()=>details(name),has?'replay':'download');
        if(has)btn(row,'Удалить · '+name,'',()=>details(name),'trash');
        modules.append(row);
      }
      body.scrollTop=pos;
      return {fallback,modules};
    }
    function details(name){
      const {card,close}=modal('auto-sheet');
      const has=installed(name),core=coreNames.includes(name);
      const finish=message=>{close();refreshView();say(message)};
      card.append(create('strong','',name),create('small','',has?'Установлен':'Не установлен'));
      if(!has){
        btn(card,'Установить','Установить',()=>{
          state.modules.push(name);finish('Установлен · '+name);
        },null,'sheet-button');
        btn(card,'Ошибка установки','Ошибка установки',()=>{close();showSettings('Установка не завершена',name)});
      }else{
        if(core&&cfg.primaryEngine!==name){
          btn(card,'Сделать основным','Сделать основным',()=>{
            if(state.connected){say('Сначала отключите соединение');return}
            const old=cfg.primaryEngine||'Sing-box';
            cfg.primaryEngine=name;if(!cfg.reserve||cfg.reserve===name)cfg.reserve=old;
            finish('Основной движок · '+name);
          },null,'sheet-button');
        }
        if(core&&name===cfg.primaryEngine&&coreNames.filter(installed).length===1)card.append(create('small','','Сначала установите другой основной движок.'));
        else if(busy(name))card.append(create('small','','Движок занят. Сначала отключите соединение.'));
        else btn(card,'Удалить','Удалить',()=>{
          state.modules=state.modules.filter(n=>n!==name);
          if(cfg.primaryEngine===name)cfg.primaryEngine=coreNames.find(installed)||'Sing-box';
          finish('Удалён · '+name);
        });
      }
      btn(card,'Закрыть','Закрыть',close);
    }
    const {fallback,modules}=refreshView();
    if(file!=='updates')requestAnimationFrame(()=>{
      if(body.isConnected)body.scrollTop=(file==='modules'?fallback:modules).getBoundingClientRect().top-body.getBoundingClientRect().top;
    });
  }
  function detectionPage(){
    const body=devicePage('VPN и прокси');
    const box=title=>{
      const section=create('section','device-card');body.append(section);
      if(title)section.append(create('strong','',title));return section;
    };
    function option(card,label,list,defaultValue){
      const row=create('label','native-option',label);card.append(row);
      return choice(row,label,list,cfg[label]||defaultValue,v=>cfg[label]=v);
    }
    const bs=box();
    toggle(bs,'Автоопределение БС',!!cfg['Автоопределение БС'],v=>cfg['Автоопределение БС']=v);
    option(bs,'Интервал проверки сети',['1 мин','5 мин','10 мин']);
    bs.append(create('span','','Метод определения БС'));
    for(const name of ['По протоколам','Избранные серверы','Символы в названии']){
      toggle(bs,name,cfg[name]??(name==='По протоколам'),v=>cfg[name]=v);
      if(name==='По протоколам')bs.append(create('small','','WDTT · QWDTT · CSQTT · OpenFlux'));
      if(name==='Избранные серверы'){
        const pick=btn(bs,'Выбрать серверы','Выбрать серверы · '+(cfg.bsFavorites?.length||0),()=>{
          const {card,close}=modal('auto-sheet');
          const set=new Set(cfg.bsFavorites||[]);
          for(const server of new Set([...servers.map(s=>s.name),'БС 1','БС 2']))toggle(card,server,set.has(server),on=>on?set.add(server):set.delete(server));
          btn(card,'Готово','Готово',()=>{cfg.bsFavorites=[...set];pick.textContent='Выбрать серверы · '+set.size;close()},null,'sheet-button');
        },null,'sheet-button');
      }
    }
    btn(bs,'Задать символы',cfg.pattern||'Задать символы…',open('pattern'),null,'sheet-button');
    bs.append(create('small','','Достаточно одного совпадения. Ручное назначение VPN или БС имеет приоритет.'));
    option(bs,'Результат проверки БС',['Обычная сеть','БС обнаружены']);
    const auto=box();
    toggle(auto,'Автовыбор',cfg['Автовыбор']??true,v=>cfg['Автовыбор']=v);
    option(auto,'Интервал автовыбора',['1 мин','5 мин','10 мин']);
    option(auto,'Тип выбора',['Самый быстрый','Последовательно выбранные']);
    option(auto,'Отклонение',['10 мс','20 мс','50 мс','100 мс','200 мс'],'50 мс');
    const tests=box('Сайты автоопределения БС'),sites=[];
    for(const [i,defaultValue] of ['google.com','gitlab.com','youtube.com'].entries()){
      const key='Проверочный сайт '+(i+1);
      tests.append(create('small','',(i===2?'Через VPN':'Напрямую')+' · сайт '+(i+1)));
      const input=create('input');input.setAttribute('aria-label',key);input.value=cfg[key]||defaultValue;
      sites.push([key,input]);tests.append(input);
    }
    const out=create('small');tests.append(out);
    btn(tests,'Сохранить сайты','Сохранить сайты',()=>{
      if(sites.some(([,input])=>!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(input.value.trim()))){out.textContent='Укажите домен без https:// и пути.';return}
      for(const [key,input] of sites)cfg[key]=input.value.trim();
      out.textContent='Сохранено в демо. Запросы к сайтам не отправляются.';
    },null,'sheet-button');
    btn(body,'Продолжить к настройкам VPN','Параметры VPN',open('vpn-controls'),null,'sheet-button');
    if(cfg.mixGroup)btn(body,'Проверить правила на схеме','Общая схема',()=>showRoutePreview(state),'route','sheet-button');
    if(file==='connection-checks')requestAnimationFrame(()=>{if(body.isConnected)body.scrollTop=auto.getBoundingClientRect().top-body.getBoundingClientRect().top});
  }
  function autoPanel(){
    const {card}=modal('auto-sheet');
    card.append(create('strong','','Авто'));
    const flag=(key,initial)=>toggle(card,key,cfg[key]??initial,v=>cfg[key]=v);
    function options(key,values,defaultValue){
      const row=create('label','native-option',key);
      choice(row,key,values,cfg[key]||defaultValue,v=>cfg[key]=v);
      card.append(row);
    }
    flag('Автовыбор',true);
    options('Интервал автовыбора',['1 мин','5 мин','10 мин']);
    options('Тип выбора',['Самый быстрый','Последовательно выбранные']);
    options('Отклонение',['0 мс','25 мс','50 мс','100 мс','200 мс'],'50 мс');
    flag('Автоопределение БС',false);
    options('Интервал проверки сети',['1 мин','5 мин','10 мин']);
    card.append(create('span','','Метод определения БС'));
    flag('По протоколам',true);flag('Избранные серверы',false);flag('Символы в названии',false);
    btn(card,'Все настройки БС','Все настройки БС',open('bs'),null,'sheet-button live-area');
    btn(card,'Готово','Готово',()=>go('sub-1',false),null,'finish sheet-button live-area');
  }
  function anubisPanel(){
    const {card,close}=modal('auto-sheet');
    card.append(create('strong','','Anubis'),create('small','','Включать VPN при открытии приложения'));
    const networks=['Всегда','Только Wi-Fi','Только мобильная сеть','Выбранные сети Wi-Fi'];
    card.append(create('span','','Сеть для запуска VPN'));
    const network=choice(card,'Сеть Anubis',networks,cfg.anubisNetwork,v=>{cfg.anubisNetwork=v;wifi.hidden=v!==networks[3]});
    const wifi=create('div');card.append(wifi);wifi.hidden=network.value!==networks[3];
    for(const n of ['Дом','Работа'])toggle(wifi,n,!!cfg['Anubis Wi-Fi '+n],v=>cfg['Anubis Wi-Fi '+n]=v);
    const key='Оставлять VPN после выхода из приложения';
    toggle(card,key,cfg[key]||false,v=>cfg[key]=v);
    for(const app of routeValues('Приложение'))toggle(card,app,!!cfg['Anubis '+app],v=>{
      cfg['Anubis '+app]=v;
      for(const r of state.rules.filter(r=>r.kind==='Приложение'?r.name===app:r.onlyApp===app)){
        r.anubis=v?app:'';if(r.sample!=null)cfg.previewSample=r.sample;
      }
    });
    btn(card,'Готово','Готово',()=>{close();render()},null,'finish sheet-button live-area');
  }
  function ruleDialog(rule){
    const {card,close}=modal('rule-sheet');
    const model={target:'VPN',enabled:true,src:'MCRF',net:'Любая',...rule};
    const field=(parent,key,value,type='text')=>{
      const el=create('input');el.type=type;el.value=value||'';el.setAttribute('aria-label',key);parent.append(el);return el;
    };
    card.append(create('strong','',rule?'Изменить маршрут':'Новый маршрут'),create('small','','Название маршрута'));
    const title=field(card,'Название маршрута',model.title||rule?.name||'Новый маршрут');
    const modes=create('div','phone-modes'),panel=create('div','phone-condition');
    card.append(modes,panel);
    const presets=new Set(rule?.preset?[rule.preset]:[]);
    let kind=presets.size?'Пресеты':rule?.kind==='Приложение'?'Приложения':'Свой список';
    const selected=new Set(rule&&kind==='Приложения'?[rule.name]:[]);
    let value=rule&&kind!=='Приложения'?rule.name:'';
    function condition(next){
      kind=next;
      for(const b of modes.children)b.setAttribute('aria-pressed',b.textContent===kind);
      panel.replaceChildren();
      if(kind==='Пресеты'){
        const q=create('input'),options=create('div','phone-app-list preset-choices');
        q.type='search';q.placeholder='Поиск сервиса';q.setAttribute('aria-label',q.placeholder);
        const summary=create('small');panel.append(q,options,summary);
        const update=()=>summary.textContent='Выбрано · '+presets.size+'. На схеме используется пример адреса для каждого сервиса.';
        q.oninput=()=>{
          options.replaceChildren();
          for(const name of demoPresetGroups.filter(s=>s.toLowerCase().includes(q.value.toLowerCase().trim()))){
            const b=btn(options,name,name,()=>{
              if(presets.has(name))presets.delete(name);else presets.add(name);
              b.setAttribute('aria-pressed',presets.has(name));update();
            });
            b.setAttribute('aria-pressed',presets.has(name));
            const kinds=[...new Set(demoPresetLists.filter(r=>r[0]===name).map(r=>r[1]))];
            b.append(create('small','',kinds.join(' · ')));
          }
          if(!options.childElementCount)options.append(create('small','','Списки не найдены'));
        };
        q.oninput();update();
      }else if(kind==='Приложения'){
        const apps=create('div','phone-app-list');panel.append(apps);
        for(const a of new Set([...selected,...routeValues('Приложение')])){
          const b=btn(apps,a,a,()=>{
            if(selected.has(a))selected.delete(a);else selected.add(a);
            b.setAttribute('aria-pressed',selected.has(a));
          });
          b.setAttribute('aria-pressed',selected.has(a));
        }
      }else{
        const list=create('textarea');
        list.placeholder='example.org\n192.0.2.0/24';list.value=value;list.setAttribute('aria-label','Домены и IP');
        list.oninput=()=>value=list.value;
        const pick=choice(panel,'Добавить адрес',['＋ Домен или IP',...routeValues('Домен'),...routeValues('IP / CIDR')],'',v=>{
          if(pick.selectedIndex===0)return;
          value=list.value=[...new Set([...value.split(/[\s,]+/),v].filter(Boolean))].join('\n');pick.selectedIndex=0;
        });
        panel.append(list);
      }
    }
    for(const [name,id] of [['Пресеты','route'],['Приложения','layers'],['Свой список','pen']])btn(modes,name,name,()=>condition(name),id,'live-area');
    condition(kind);
    toggle(card,'Отдельный DNS маршрута',!!model.separate,v=>{model.separate=v;dns.hidden=!v});
    const dns=choice(card,'DNS маршрута',['По умолчанию','Cloudflare','Google'],model.dns,v=>model.dns=v==='По умолчанию'?'':v);
    dns.hidden=!model.separate;
    card.append(create('span','','Выход маршрута'));
    const outputs=create('div','popup-foot');card.append(outputs);
    const target=btn(outputs,'Выход маршрута',model.target==='VPN'?'VPN / прокси':model.target,exitMenu,null,'live-area sheet-button');
    const nodes=['Текущий сервер',...servers.map(s=>s.name),...demoRouting.names];
    const node=choice(outputs,'Текущий сервер',nodes,model.exitNode,v=>{model.exitNode=v===nodes[0]?'':v;syncOptions()});
    node.disabled=model.target!=='VPN';
    function exitMenu(){
      const menu=modal('choice-sheet');
      for(const v of ['VPN','Напрямую','Блок']){
        const b=btn(menu.card,v,v==='VPN'?'VPN / прокси':v,()=>{
          model.target=v;target.textContent=b.textContent;node.disabled=v!=='VPN';syncOptions();menu.close();
        },null,'live-area');b.setAttribute('aria-pressed',model.target===v);
      }
    }
    const extra=create('details','phone-advanced');extra.append(create('summary','','Условия и расписание'));card.append(extra);
    extra.hidden=cfg['Расширенные настройки маршрутизации']===false;
    const select=(label,key,opts,blank)=>{
      const row=create('label','',label);extra.append(row);
      choice(row,label,opts,model[key]||blank,v=>model[key]=v===blank?'':v);
      return row;
    };
    toggle(extra,'Правило включено',model.enabled,v=>model.enabled=v);
    select('Источник','src',['MCRF','Подписка','Сервер']);
    select('Сеть','net',['Любая','Wi-Fi','Дом','Работа','Мобильная']);
    select('Ограничить приложением','onlyApp',['Любое',...routeValues('Приложение')],'Любое');
    select('Дни','days',['Каждый день','Будни','Выходные','Пн','Вт','Ср','Чт','Пт','Сб','Вс'],'Каждый день');
    for(const [k,name] of [['from','С'],['to','До']]){
      const row=create('label','',name);extra.append(row);
      const time=field(row,name,model[k],'time');time.oninput=()=>model[k]=time.value;
    }
    const entrance=select('Сервер входа','entry',['Не выбран',...nodes.slice(1)],'Не выбран');
    model.manualBS??=!!model.manual;
    const autoOpts=create('div');extra.append(autoOpts);
    toggle(autoOpts,'Автоопределение БС',!model.manualBS,v=>{model.manualBS=!v;model.bs=''});
    toggle(autoOpts,'Автовыбор сервера',!model.manual,v=>{model.manual=!v;model.autoNode=''});
    const fixedInfo=create('small');outputs.after(fixedInfo);
    const rewrite=toggle(extra,'Подмена ответа для RU-app',!!model.rewrite,v=>model.rewrite=v?'Для RU-app':'');
    function syncOptions(){
      entrance.hidden=rewrite.hidden=model.target!=='VPN';
      autoOpts.hidden=model.target!=='VPN'||!!model.exitNode;
      fixedInfo.hidden=model.target!=='VPN'||!model.exitNode;
      if(!fixedInfo.hidden){
        const e=demoRouting.endpoint(model.exitNode,cfg.primaryEngine,servers);
        fixedInfo.textContent=[e.name,e.protocol,e.engine].filter(Boolean).join(' · ');
      }
    }
    syncOptions();
    toggle(extra,'Инверсия адресов',!!model.reverse,v=>model.reverse=v);
    const warning=create('small','invalid-list');
    const foot=create('div','popup-foot');card.append(warning,foot);
    if(rule)btn(foot,'Удалить','Удалить',()=>{state.rules=state.rules.filter(r=>r!==rule);go('routes',false)});
    btn(foot,'Отмена','Отмена',close,null,'live-area sheet-button');
    btn(foot,'Сохранить','Сохранить',()=>{
      const apps=kind==='Приложения';
      const preset=kind==='Пресеты';
      const keys=preset?[...presets].map(presetExample):apps?[...selected]:[...new Set(value.trim().toLowerCase().split(/[\s,]+/).filter(Boolean))];
      const ip=k=>/^\d{1,3}(?:\.\d{1,3}){3}(?:\/(?:[0-9]|[12]\d|3[0-2]))?$/.test(k)&&k.split('/')[0].split('.').every(n=>+n<256);
      if(model.target==='VPN'&&model.exitNode&&model.exitNode===model.entry){warning.textContent='Выберите разные серверы входа и выхода';return}
      if(!keys.length){warning.textContent=preset?'Выберите пресет':apps?'Выберите приложение':'Добавьте домен или IP';return}
      if(!apps&&keys.some(k=>!ip(k)&&(!/^[a-zа-яё0-9-]+(?:\.[a-zа-яё0-9-]+)*$/i.test(k)||/^[\d.]+$/.test(k)))){
        warning.textContent='Укажите домен без https:// или сеть IPv4.';return;
      }
      const items=keys.map((name,i)=>{
        const r={...model,name,title:title.value.trim(),kind:apps?'Приложение':ip(name)?'IP / CIDR':'Домен'};
        if(preset){
          r.preset=[...presets][i];
          if(r.preset==='РФ напрямую')r.target='Напрямую';
        }else delete r.preset;
        if(!r.separate)r.dns='';
        if(apps){r.onlyApp='';r.reverse=false}
        if(rule&&name!==rule.name)delete r.bundle;
        if(i)delete r.sample;
        if(r.target!=='VPN')for(const k of ['entry','exitNode','rewrite','autoNode','bs','separate','dns'])delete r[k];
        return r;
      });
      if(cfg.mixGroup){
        let max=Math.max(100,...state.rules.map(r=>r.sample??0));
        for(const r of items)if(r.sample==null)r.sample=++max;
        cfg.previewSample=items[0].sample;
      }
      state.rules.splice(rule?state.rules.indexOf(rule):0,rule?1:0,...items);
      close();go('routes',false);
      say((title.value.trim()||keys[0])+' · '+keys.length+' → '+model.target);
    },null,'live-area sheet-button');
    if(!rule&&file==='rule-exits')exitMenu();
  }
  function schedulePage(){
    const body=create('section','handset-routes');surface.append(body);
    const tabs=create('div','route-row');body.append(tabs);
    btn(tabs,'Маршруты','Маршруты',open('routes'));
    btn(tabs,'Расписание','Расписание',()=>body.scrollTo({top:0})).setAttribute('aria-pressed',true);
    const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
    const week=create('div','phone-week'),agenda=create('div','phone-agenda');
    body.append(week,agenda);
    const activeDay=cfg.previewEnv?.[1]||cfg.dayView||'Ср';
    const contains=(filter,d)=>filter==='Будни'?d<5:filter==='Выходные'?d>=5:!days.includes(filter)||days[d]===filter;
    const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
    const profiles=state.rules.filter(r=>r.days||r.from||r.to);
    function dayView(d){
      cfg.dayView=days[d];if(cfg.previewEnv)cfg.previewEnv[1]=days[d];
      for(const [i,b] of [...week.children].entries())b.setAttribute('aria-pressed',i===d);
      agenda.replaceChildren();
      const periods=cfg['Применять автоматически']===false?[]:[...profiles];
      if(cfg['Время']&&!cfg.mixGroup&&cfg['Применять автоматически']!==false){
        const [from,to]=(cfg['Время']==='Весь день'?'00:00–00:00':cfg['Время']).split('–');
        periods.unshift({name:cfg['Название профиля']||cfg['Группа маршрутов']||'VPN',from,to,days:cfg['Дни'],profile:true});
      }
      for(const row of periods){
        const a=minutes(row.from||'00:00'),b=minutes(row.to||'24:00'),spans=[];
        if(contains(row.days,d))spans.push(a===b?[0,1440]:[a,a>b?1440:b]);
        if(a>b&&b&&contains(row.days,(d+6)%7))spans.push([0,b]);
        if(!spans.length)continue;
        const openRow=()=>editTime(row.profile?null:row);
        const item=btn(agenda,'Расписание · '+row.name,row.name+' · '+(row.from||'00:00')+'–'+(row.to||'24:00'),openRow);
        const axis=create('span','phone-axis');item.append(axis);
        for(const [from,to] of spans){
          const bar=create('i');bar.style.left=from/14.4+'%';bar.style.width=(to-from)/14.4+'%';axis.append(bar);
        }
        if(row.enabled===false)item.append(create('small','','Отключено'));
      }
      const empty=!agenda.children.length;
      const scale=create('small','phone-scale');agenda.append(scale);
      for(const t of ['00:00','06:00','12:00','18:00','24:00'])scale.append(create('span','',t));
      if(empty)agenda.append(create('small','','На этот день расписаний нет'));
    }
    days.forEach((name,d)=>btn(week,name,name,()=>dayView(d)));
    dayView(Math.max(0,days.indexOf(activeDay)));
    btn(body,'Добавить профиль','Добавить профиль',()=>editTime(null,true),'plus','sheet-button');
    const card=create('div','route-box');body.append(card);
    card.append(create('strong','','Автоприменение профилей'));
    toggle(card,'Применять автоматически',cfg['Применять автоматически']??true,v=>{cfg['Применять автоматически']=v;dayView(days.indexOf(cfg.dayView))});
    if(cfg.previewEnv){
      card.append(create('small','','Сеть для проверки в демо'));
      choice(card,'Сеть для проверки',['Wi-Fi','Мобильная'],cfg.previewEnv[0],value=>cfg.previewEnv[0]=value);
    }
    btn(body,'Проверить правила на схеме','Показать путь',()=>showRoutePreview(state),'route','sheet-button');
    function editTime(row,fresh=false){
      const {card,close}=modal('auto-sheet');
      const mixed=cfg.mixGroup;
      const available=state.rules.filter(r=>!r.expires);
      let subject=row|| (mixed?available.find(r=>r.sample===cfg.previewSample)||available[0]:null);
      card.append(create('strong','',fresh?'Новый профиль':'Расписание'));
      const name=create('input');name.placeholder='Название профиля';name.setAttribute('aria-label',name.placeholder);
      name.value=fresh?'':subject?.title||cfg['Название профиля']||'';
      card.append(name);
      const fields=create('div','profile-fields');
      if(mixed&&available.length){
        const rules=create('select');rules.setAttribute('aria-label','Правило расписания');
        available.forEach((r,i)=>rules.add(new Option(r.name,String(i))));
        rules.selectedIndex=available.indexOf(subject);
        rules.onchange=()=>{subject=available[rules.selectedIndex];name.value=subject.title||'';fill()};
        card.append(rules);
      }
      card.append(fields);
      let day,net,from,to;
      function fill(){
        fields.replaceChildren();
        const interval=(cfg['Время']==='Весь день'?'00:00–00:00':cfg['Время']||'09:00–18:00').split('–');
        day=subject?.days||(!subject&&cfg['Дни'])||cfg.dayView||'Ср';
        net=subject?(subject.net==='Мобильная'?'Мобильная сеть':subject.net&&subject.net!=='Любая'?subject.net:'Любая сеть'):cfg['Только в выбранной сети']?cfg['Сеть']:'Любая сеть';
        from=subject?.from||interval[0];to=subject?.to||interval[1];
        fields.append(create('small','','Ограничить сеть'));
        choice(fields,'Ограничить сеть',['Любая сеть','Wi-Fi','Дом','Работа','Мобильная сеть'],net,v=>net=v);
        fields.append(create('small','','День недели'));
        choice(fields,'День недели',[...days,'Будни','Выходные','Каждый день'],day,v=>day=v);
        const pair=create('div','popup-foot');fields.append(pair);
        for(const start of [true,false]){
          const label=start?'С':'До',entry=create('label','',label);pair.append(entry);
          const values=Array.from({length:48},(_,i)=>String(i>>1).padStart(2,'0')+(i%2?':30':':00'));
          const value=start?from:to;
          if(!values.includes(value))values.push(value);
          const change=v=>{if(start)from=v;else to=v};
          const pick=choice(entry,start?'Начало интервала':'Конец интервала',[...values,'Вручную…'],value,v=>{
            if(v!=='Вручную…'){change(v);return}
            const input=create('input');input.type='time';input.value=start?from:to;
            input.setAttribute('aria-label',label);input.oninput=()=>change(input.value);
            pick.replaceWith(input);input.focus();
          });
        }
      }
      fill();
      const foot=create('div','popup-foot');card.append(foot);
      if(subject||cfg['Время'])btn(foot,'Убрать расписание','Убрать',()=>{
        if(subject)Object.assign(subject,{from:'',to:'',days:'',net:'Любая'});
        else for(const k of ['Название профиля','Время','Дни','Сеть','Только в выбранной сети'])delete cfg[k];
        go('schedule',false);
      });
      btn(foot,'Отмена','Отмена',close);
      btn(foot,'Сохранить','Сохранить',()=>{
        if(!from||!to){card.append(create('small','','Заполните время начала и окончания'));return}
        if(subject){
          Object.assign(subject,{from,to,days:day==='Каждый день'?'':day,net:net==='Любая сеть'?'Любая':net==='Мобильная сеть'?'Мобильная':net,title:name.value.trim()});
          cfg.previewSample=subject.sample;
        }else Object.assign(cfg,{'Время':from+'–'+to,'Дни':day,'Название профиля':name.value.trim(),'Сеть':net,'Только в выбранной сети':net!=='Любая сеть'});
        cfg.dayView=day==='Будни'?'Пн':day==='Выходные'?'Сб':days.includes(day)?day:'Ср';
        if(cfg.previewEnv)cfg.previewEnv[1]=cfg.dayView;
        go('schedule',false);say((name.value.trim()||day)+' · '+from+'–'+to);
      },null,'live-area sheet-button');
    }
    if(file==='times')editTime();
  }
  function routePage(){
    const body=create('section','handset-routes');surface.append(body);
    const group=cfg['Группа маршрутов']||'VPN';
    const list=state.rules.filter(r=>!r.expires);
    function box(title){
      const section=create('div','route-box');
      if(title)section.append(create('strong','',title));
      body.append(section);return section;
    }
    function line(parent){
      const div=create('div','route-row');parent.append(div);return div;
    }
    function pick(parent,label,opts,value,fn){
      const el=create('select');el.setAttribute('aria-label',label);
      for(const opt of new Set(opts))el.add(new Option(opt,opt));
      el.value=opts.includes(value)?value:opts[0];el.onchange=()=>fn(el.value);parent.append(el);
    }
    const row=line(body);
    btn(row,'Маршруты','Маршруты',()=>body.scrollTo({top:0}));
    btn(row,'Расписание','Расписание',open('schedule'),null,'live-area');
    const groups=box('Группа маршрутов'),bar=line(groups);
    btn(bar,'Группа маршрутов',group,()=>routeMenu('groups'),'down','live-area');
    for(const add of [true,false]){
      btn(bar,add?'Добавить группу':'Изменить группу','',()=>routeGroupDialog(phone,state,go,add),add?'plus':'pen','live-area');
    }
    const bound=btn(groups,'Привязать к подключению','Привязать к подключению',()=>{
      cfg.bound=!cfg.bound;render();
    },cfg.bound?'done':'layers','live-area');
    bound.setAttribute('aria-pressed',!!cfg.bound);
    const apps=box('Приложения');
    apps.append(create('small','','Глобальный приоритет над правилами сайтов'));
    const destinations=line(apps);
    for(const label of ['Напрямую','VPN','RU-app']){
      const appRules=list.filter(r=>r.kind==='Приложение'&&r.enabled!==false&&r.target===label).map(r=>r.name);
      const assigned=routeValues('Приложение').filter(name=>cfg[name]===label);
      const count=new Set([...appRules,...assigned]).size;
      const b=btn(destinations,label,label,()=>assignApps(label),null,'live-area');
      b.append(create('small','',String(count)));
    }
    const pair=line(apps);
    btn(pair,'Подмена ответов для ru-app','Подмена ответов для ru-app',edit('Подмена ответов'),null,'live-area');
    btn(pair,'Anubis','Anubis',anubisPanel,null,'live-area');
    const rest=line(apps);
    rest.append(create('span','','Остальной трафик'));
    const outlet=cfg['Остальной трафик']||'VPN';
    btn(rest,'Остальной трафик',outlet==='VPN'?'VPN / прокси':outlet,()=>routeMenu('fallback'),'down','live-area');
    const nodes=line(apps);
    for(const role of ['Сервер выхода','Сервер входа']){
      pick(nodes,role,[role,...servers.map(s=>s.name)],cfg[role],v=>cfg[role]=v===role?'Не выбран':v);
    }
    const main=box(),tools=line(main);
    const jump=btn(tools,'Правила','Правила · '+list.length,edit('Маршруты'),null,'live-area');
    jump.classList.add('flex-start');
    btn(tools,'Проверить правила на схеме','',()=>showRoutePreview(state),'route');
    btn(tools,'Новое правило','',()=>{
      ruleDialog();
    },'plus','live-area');
    btn(tools,'Временные правила','',edit('Временные правила'),'replay','live-area');
    if(!cfg.mixGroup)btn(main,'Готовые примеры','Общая схема маршрутов',loadMix,'layers','open-demo');
    if(cfg.mixGroup){
      const choice=line(main);
      pick(choice,'Автоопределение БС',['БС выкл','Обычная сеть','БС обнаружены'],cfg['Автоопределение БС']?cfg['Результат проверки БС']:'БС выкл',v=>{
        cfg['Автоопределение БС']=v!=='БС выкл';if(cfg['Автоопределение БС'])cfg['Результат проверки БС']=v;render();
      });
      pick(choice,'Автовыбор',['Вручную','По задержке','По порядку'],!cfg['Автовыбор']?'Вручную':cfg['Тип выбора']==='Последовательно выбранные'?'По порядку':'По задержке',v=>{
        cfg['Автовыбор']=v!=='Вручную';cfg['Тип выбора']=v==='По порядку'?'Последовательно выбранные':'Самый быстрый';render();
      });
    }
    const rows=create('div','native-rules');main.append(rows);
    for(const r of list){
      const item=line(rows);
      if(r.sample!=null&&r.sample===cfg.previewSample)item.setAttribute('aria-current','true');
      const selectRule=()=>{if(r.sample!=null)cfg.previewSample=r.sample};
      const b=btn(item,'Изменить '+r.name,r.name,()=>{selectRule();ruleDialog(r)});
      b.append(create('small','',[r.enabled===false?'Выкл':'',r.preset,cfg['Anubis '+(r.onlyApp||r.name)]?'Anubis':'',r.src==='Подписка'?r.src:'',r.onlyApp,r.net==='Любая'?'':r.net,r.days,r.from||r.to?(r.from||'00:00')+'–'+(r.to||'24:00'):''].filter(Boolean).join(' · ')));
      if(cfg.mixGroup&&r.target==='VPN'){
        const {exit}=demoRouting.decide(r,{servers,primary:cfg.primaryEngine,bs:cfg['Автоопределение БС']?cfg['Результат проверки БС']||'Обычная сеть':'',auto:cfg['Автовыбор']?(cfg['Тип выбора']==='Последовательно выбранные'?'По порядку':'По задержке'):'',current:state.server?.name});
        b.append(create('small','',exit.name+' · '+exit.engine));
      }
      pick(item,'Выход · '+r.name,['VPN','Напрямую','Блок'],r.target,v=>{selectRule();r.target=v;event(r.name+' → '+v);render()});
    }
    if(cfg.mixGroup)btn(main,'Показать выбранный маршрут','Общая схема',()=>showRoutePreview(state),'route','open-demo');
    btn(main,'Полученные правила','Полученные правила',edit('Полученные правила'),'down');
    function assignApps(label){
      const {card,close}=modal('assign-apps');
      card.append(create('strong','',label));
      for(const name of routeValues('Приложение')){
        let assigned=list.find(r=>r.kind==='Приложение'&&r.name===name);
        const b=btn(card,name,name,()=>{
          const on=b.getAttribute('aria-pressed')!=='true';
          if(cfg.mixGroup&&label!=='RU-app'&&on&&!assigned){
            assigned={kind:'Приложение',name,src:'MCRF'};state.rules.unshift(assigned);
          }
          if(assigned&&label!=='RU-app'){assigned.enabled=on;assigned.target=label;if(assigned.sample!=null)cfg.previewSample=assigned.sample}
          else cfg[name]=on?label:'По правилам';
          b.setAttribute('aria-pressed',on);
        });
        b.setAttribute('aria-pressed',assigned?assigned.enabled!==false&&assigned.target===label:cfg[name]===label);
      }
      btn(card,'Готово','Готово',()=>{close();render()});
    }
  }
  function logs(){
    const heading=create('div','native-heading');heading.append(create('strong','','Логи'));
    const search=create('input');search.type='search';search.placeholder='Поиск по журналу';search.setAttribute('aria-label',search.placeholder);
    const feed=create('div','log-view');
    function update(){
      feed.replaceChildren();
      for(const text of state.events.filter(text=>text.toLowerCase().includes(search.value.toLowerCase())))feed.append(create('p','',text));
      if(!feed.children.length)feed.append(create('small','',search.value?'Нет совпадений':'Нет событий'));
    }
    btn(heading,'Очистить журнал','Очистить',()=>{state.events.length=0;update()});
    search.oninput=update;update();surface.append(heading,search,feed);
  }
  function edge(){
    const old=surface.querySelector('.edge-tools');
    const tab=surface.querySelector('.edge-tab');
    if(old){old.remove();tab.hidden=false;return}
    tab.hidden=true;
    const tools=create('div','edge-tools');
    tools.classList.toggle('control-bar',!!cfg['Заменить боковую панель блоком управления']);
    btn(tools,'Закрыть панель','×',edge);
    if(cfg['VPN Proxy'])btn(tools,'Прокси','PX',open('vpn-tun'));
    if(cfg.OpenFlux)btn(tools,'OpenFlux','OF',open('extra-modules'));
    tools.style.setProperty('--edge-zoom',parseInt(cfg['Масштаб боковой панели']||100)/100);
    if(cfg.VPN!==false&&cfg['Показывать VPN']!==false)btn(tools,'VPN',state.connected?'●':'○',switchConnection);
    importButton(tools,'');
    btn(tools,'Проверить пинг','',()=>{if(servers.length)ping({servers});else say('Сначала добавьте сервер')},'pulse');
    btn(tools,'Обновить подписки','',()=>{
      if(!subs.length){say('Нет подписок для обновления');return}
      for(const g of subs)refreshSampleSubscription(g);
      const pending=subs.find(g=>g.pending);
      if(pending)showSettings('Правила подписки',pending);
      else{render();say('Обновлено подписок · '+subs.length)}
    },'replay');
    if(cfg['TURN-потоки']!==false&&cfg['Показывать БС']!==false)btn(tools,'VK TURN','VK',open('vk'));
    if(cfg.WARP!==false&&!cfg['hidden WARP'])btn(tools,'WARP','',open('warp'),'cloud');
    if(cfg['TGWS Proxy'])btn(tools,'Telegram WS','TG',open('tgws'));
    if(cfg['Показывать помощника']!==false)btn(tools,'Помощник','',open('assistant'),'eye');
    if(cfg['Показывать Авто']!==false)btn(tools,'Авто','Авто',open('auto'));
    if(cfg['Показывать группу маршрутов']!==false)btn(tools,'Группа маршрутов','',open('groups'),'route');
    btn(tools,'Настроить панель','',open('panel'),'tune');
    surface.append(tools);
  }
  if(['settings','panelmenu','auto'].includes(file))settings();
  else if(enginePages.includes(file))engines();
  else if(networkPages.includes(file))detectionPage();
  else if(file==='logs')logs();
  else if(['schedule','times'].includes(file))schedulePage();
  else if(routePages.includes(file))routePage();
  else if(['sub-1','sub-2','add-link','manual','import-file','import-choices'].includes(file))main();
  else settingsPages({cfg,state,file,surface,go,btn,modal,choice,toggle,devicePage,settings,edge,open,edit,event,say,refresh,variants,controls,backPage});
  navigation();
  btn(surface,'Боковая панель','',edge,'back','edge-tab');
  if(file==='panelmenu'||file==='eye'||file==='side'||(file!=='side-off'&&cfg['Закрепить боковую панель']))edge();
  // Some pages open a dialog while the navigation is still being built.
  if(surface.querySelector('.glass'))for(const child of surface.children)if(!child.matches('.glass'))child.inert=true;
  if(cfg['Включить свайпы разделов']){
    let point;
    surface.addEventListener('touchstart',e=>{
      point=e.touches.length===1&&!e.target.closest('input,textarea,select,.glass,.edge-tools')?e.touches[0]:null;
    },{passive:true});
    surface.addEventListener('touchend',e=>{
      if(!point)return;
      const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
      point=null;
      if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.6)return;
      const index=[...nav.children].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      nav.children[index+(dx>0?-1:1)]?.click();
    },{passive:true});
  }
  if(file==='auto')autoPanel();
  if(['groups','fallback'].includes(file))routeMenu(file);
  if(['rule','domain','rule-exits'].includes(file))ruleDialog();
  if(file==='sub-2')subscriptions();
  if(file==='add-link')add();
  if(file==='manual')manualPicker();
  if(file==='import-file')filePicker();
  if(file==='import-choices')moreImports();
  return true;
}
