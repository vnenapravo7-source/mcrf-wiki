'use strict';
// State and events live in the same trial as the article editors. None of the
// sample links, delays or connection actions use Android or network services.
function handsetStyle(node,cfg){
  node.dataset.skin=cfg.skin??0;
  const fonts={'Моноширинный':'monospace','Узкий системный':'Arial Narrow',Textur:'Tektur','Matrix Sans Print':'Matrix','Montserrat Alternates':'MontserratAlternates'};
  const name=cfg['Шрифт интерфейса'];
  node.style.setProperty('--ui-face',fonts[name]||name||'Inter');
}
function handset({phone,file,state,draft,go,showSettings,caption,variants,loadMix,showRoutePreview}){
  if(!['sub-1','sub-2','settings','panelmenu','add-link','logs','routes'].includes(file))return false;
  const cfg=state.settings;
  const surface=create('div','handset');
  handsetStyle(surface,cfg);phone.append(surface);
  const event=text=>{state.events.unshift(text);state.events.splice(30)};
  const say=text=>{caption.textContent=text;event(text)};
  const open=id=>()=>go(id);
  const edit=(page,arg)=>()=>showSettings(page,arg);
  const local={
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
    fog.onclick=e=>{if(e.target===fog)close()};
    const close=()=>{fog.remove();if(['sub-2','add-link'].includes(file)&&!surface.querySelector('.glass'))go('sub-1')};
    fog.append(card);surface.append(fog);return {card,close};
  };
  function popup(title,items){
    const {card,close}=modal('options-list');
    card.append(create('strong','',title));
    for(const [text,fn,key] of items)btn(card,text,text,()=>{close();fn()},key);
    btn(card,'Отмена','Отмена',close);
  }
  const back=()=>{
    if(surface.querySelector('.glass')){surface.querySelectorAll('.glass')[surface.querySelectorAll('.glass').length-1].click();return true}
    if(surface.querySelector('.edge-tools')){surface.querySelector('.edge-tools').remove();return true}
    return false;
  };
  phone.closeOverlay=back;
  const render=()=>{
    const view=surface.querySelector('.handset-routes,.network-list');
    const offset=view?.scrollTop||0;
    const frame=phone.parentElement;go(file,false);
    const replacement=frame?.querySelector('.handset-routes,.network-list');
    if(replacement)replacement.scrollTop=offset;
  };
  const ping=group=>{
    group.servers.forEach((s,i)=>s.ms=[38,94,71,55][i%4]);
    render();say('Демо · задержка в мс');
  };
  const refresh=group=>{
    if(!group.servers.some(s=>s.name==='Лондон'))group.servers.push({name:'Лондон',protocol:'VLESS'});
    render();say('Обновлено · '+group.name);
  };
  function switchConnection(){
    if(state.connected){state.connected=false;render();say('Отключено');return}
    if(!servers.length){go('add-link');return}
    if(!servers.includes(state.server))state.server=servers[0];
    const engine=demoEngine(state.server);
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
    const change=edit('Редактор',s);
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
      const on=routes[name]===file||name==='Настройки'&&file==='panelmenu';
      const b=btn(nav,name,on?name:'',open(routes[name]),({VPN:'mark','Логи':'log','Настройки':'tune','Маршруты':'route'})[name]);
      b.setAttribute('aria-pressed',on);
    }
    surface.append(nav);
  }
  function main(){
    const power=btn(surface,'Соединение','',switchConnection,'mark','power');
    const status=create('div','power-text',state.connected?'Подключено':'Отключено');
    if(state.server)status.append(create('small','',state.server.name+' · '+state.server.protocol));
    power.append(status);power.setAttribute('aria-pressed',state.connected);
    const list=create('section','network-list');surface.append(list);
    const head=create('div','group-title');
    head.append(create('span','','Подключения · '+servers.length));
    btn(head,'Сортировка','',()=>popup('Сортировка',['По умолчанию','По названию','По задержке'].map(key=>[key,()=>{cfg.sort=key;render()}])),'sort');
    btn(head,'Все серверы','',()=>popup('Подключения',[
      ['Добавить подключения',open('add-link'),'plus'],['QR-код',edit('QR-код')],['Подписки',open('sub-2'),'layers'],['Импорт',edit('Импорт'),'paste'],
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
    if(!servers.length)btn(list,'Добавить подключения','Добавить подключения',open('add-link'),'plus');
    if(state.groups.some(g=>g.hidden))btn(list,'Скрытые подключения','Скрытые подключения',edit('Скрытые подключения'));
    btn(list,'Подписки','Подписки · '+subs.length,open('sub-2'),null,'all-subs');
    if(cfg.skin===2||cfg.skin===3)surface.classList.add('orbit-home');
  }
  function subscriptions(){
    const {card}=modal('manage-list');
    card.append(create('strong','','Подписки'));
    for(const group of subs){
      const line=create('div','sub-line');card.append(line);
      const b=btn(line,group.name,group.name,edit('Подписка',group));
      b.append(create('small','','Серверов: '+group.servers.length));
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
    const foot=create('div','popup-foot');card.append(field,type,message,foot);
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
    const extra=[['Настройки DNS','','dns'],['Telegram WS','','panel'],['Автовыбор','','auto'],['Белые списки','','bs'],['Боковая панель','','panel'],['Шрифт интерфейса','','font-display'],['Журнал','','logs'],['Маршруты','','routes'],['Геобазы','','dns-geo'],['Guard','','guard-report'],['Помощник','','assistant'],['WARP','','warp'],['VK TURN','','vk'],['Проверки подключения','','connection-checks'],['Уведомления','','notification'],['Бэкап и восстановление','','backup-screen']];
    function paint(){
      list.replaceChildren();
      const query=search.value.trim().toLowerCase();
      for(const [name,detail,id] of (query?[...screens,...extra]:screens)){
        if(!(name+' '+detail).toLowerCase().includes(query))continue;
        if(cfg['hidden '+name])continue;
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
        const {groups,rules,settings,server,groupNames,groupData}=state;
        state.backup=structuredClone({groups,rules,settings,server,groupNames,groupData});
        say('Копия сохранена в этой вкладке');
      },null,'live-area');
      btn(actions,'Открыть резервную копию','Открыть',edit('Бэкап'),null,'live-area');
      btn(actions,'Share','Share',()=>say(state.backup?'Демо · файл не передаётся':'Сначала создайте копию'),null,'live-area');
      btn(actions,'Сброс настроек','Сброс',edit('Сброс настроек'),null,'live-area');
    }
    search.oninput=paint;paint();
    surface.append(search,list);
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
    btn(bar,'Группа маршрутов',group,open('groups'),'down','live-area');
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
    btn(pair,'Anubis','Anubis',edit('Anubis'),null,'live-area');
    const rest=line(apps);
    rest.append(create('span','','Остальной трафик'));
    const outlet=cfg['Остальной трафик']||'VPN';
    btn(rest,'Остальной трафик',outlet==='VPN'?'VPN / прокси':outlet,open('fallback'),'down','live-area');
    const nodes=line(apps);
    for(const role of ['Сервер выхода','Сервер входа']){
      pick(nodes,role,[role,...servers.map(s=>s.name)],cfg[role],v=>cfg[role]=v===role?'Не выбран':v);
    }
    const main=box(),tools=line(main);
    const jump=btn(tools,'Правила','Правила · '+list.length,edit('Маршруты'),null,'live-area');
    jump.classList.add('flex-start');
    btn(tools,'Проверить правила на схеме','',()=>showRoutePreview(state),'route');
    btn(tools,'Новое правило','',()=>{
      Object.assign(draft,{name:'Новый маршрут',target:'VPN',list:'',server:''});go('rule');
    },'plus','live-area');
    btn(tools,'Временные правила','',edit('Временные правила'),'replay','live-area');
    if(!cfg.mixGroup)btn(main,'Готовые примеры','8 примеров маршрутов',loadMix,'layers','open-demo');
    if(cfg.mixGroup){
      const choice=line(main);
      pick(choice,'Автоопределение БС',['БС выкл','Обычная сеть','БС обнаружены'],cfg['Автоопределение БС']?cfg['Результат проверки БС']:'БС выкл',v=>{
        cfg['Автоопределение БС']=v!=='БС выкл';if(cfg['Автоопределение БС'])cfg['Результат проверки БС']=v;
      });
      pick(choice,'Автовыбор',['Вручную','По задержке','По порядку'],!cfg['Автовыбор']?'Вручную':cfg['Тип выбора']==='Последовательно выбранные'?'По порядку':'По задержке',v=>{
        cfg['Автовыбор']=v!=='Вручную';cfg['Тип выбора']=v==='По порядку'?'Последовательно выбранные':'Самый быстрый';
      });
    }
    const rows=create('div','native-rules');main.append(rows);
    for(const r of list){
      const item=line(rows);
      if(r.sample!=null&&r.sample===cfg.previewSample)item.setAttribute('aria-current','true');
      const selectRule=()=>{if(r.sample!=null)cfg.previewSample=r.sample};
      const b=btn(item,'Изменить '+r.name,r.name,()=>{selectRule();showSettings('Правило',r)});
      b.append(create('small','',[r.enabled===false?'Выкл':'',cfg['Anubis '+r.name]?'Anubis':'',r.src==='Подписка'?r.src:'',r.onlyApp,r.net==='Любая'?'':r.net,r.days,r.from||r.to?(r.from||'00:00')+'–'+(r.to||'24:00'):''].filter(Boolean).join(' · ')));
      pick(item,'Выход · '+r.name,['VPN','Напрямую','Блок'],r.target,v=>{selectRule();r.target=v;event(r.name+' → '+v);render()});
    }
    if(cfg.mixGroup)btn(main,'Показать выбранный маршрут','Показать путь',()=>showRoutePreview(state),'route','open-demo');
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
    if(old){old.remove();return}
    const tools=create('div','edge-tools');
    tools.style.setProperty('--edge-zoom',parseInt(cfg['Масштаб боковой панели']||100)/100);
    if(cfg['Показывать VPN']!==false)btn(tools,'VPN',state.connected?'●':'○',switchConnection);
    btn(tools,'Добавить подключения','',open('add-link'),'paste');
    btn(tools,'Проверить пинг','',()=>{for(const g of visible)ping(g)},'pulse');
    btn(tools,'Обновить подписки','',()=>{for(const g of subs)refresh(g)},'replay');
    if(cfg['Показывать БС']!==false)btn(tools,'VK TURN','VK',open('vk'));
    if(cfg.WARP!==false&&!cfg['hidden WARP'])btn(tools,'WARP','',open('warp'),'cloud');
    if(cfg['TGWS Proxy'])btn(tools,'Telegram WS','TG',edit('Telegram WS'));
    if(cfg['Показывать помощника']!==false)btn(tools,'Помощник','',open('assistant'),'eye');
    if(cfg['Показывать Авто']!==false)btn(tools,'Авто','Авто',open('auto'));
    if(cfg['Показывать группу маршрутов']!==false)btn(tools,'Группа маршрутов','',open('groups'),'route');
    btn(tools,'Настроить панель','',open('panel'),'tune');
    surface.append(tools);
  }
  if(file==='settings'||file==='panelmenu')settings();
  else if(file==='logs')logs();
  else if(file==='routes')routePage();
  else main();
  navigation();
  btn(surface,'Боковая панель','',edge,'back','edge-tab');
  if(file==='panelmenu'||cfg['Закрепить боковую панель'])edge();
  if(file==='sub-2')subscriptions();
  if(file==='add-link')add();
  return true;
}
