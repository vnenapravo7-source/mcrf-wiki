// Ready-made examples. Each route is a request, a match and an outcome.
// An outcome can collect multiple requests without repeating its label.
const routingExamples = (() => {
  const examples = [
    {
      key:'apps', tab: 'Приложения',
      title: 'Один сайт в двух браузерах',
      lead: 'В Chrome Яндекс открывается напрямую. В Firefox тот же сайт идёт через VPN, потому что для всего приложения включён «Только VPN».',
      routes: [
        ['direct', [['browser', 'Chrome', 'yandex.ru', 'Домен в исключениях']]],
        ['vpn', [
          ['browser', 'Firefox', 'yandex.ru', 'Только VPN'],
          ['browser', 'Chrome', 'docs.example', 'Остальной трафик']
        ]]
      ],
      steps: [
        'Включите системный VPN. В разделе «Маршруты» откройте «Приложения» и назначьте Firefox политику «Только VPN». Для Chrome оставьте обычные правила.',
        'Добавьте правило для домена yandex.ru с действием «Напрямую».',
        'Для остального трафика выберите «VPN / прокси». Политика Firefox сработает раньше доменного правила.'
      ]
    },
    {
      key:'office', tab: 'Офис',
      title: 'Почта через VPN, принтер по локальной сети',
      lead: 'К почтовому серверу допускается только почтовое приложение. Браузер не откроет тот же адрес. Печать останется в офисной сети.',
      routes: [
        ['office', [['mail', 'Почта', 'mail.office.example', 'Приложение и домен']]],
        ['block', [['browser', 'Браузер', 'mail.office.example', 'Запрет для домена']]],
        ['direct', [['print', 'Печать', '192.168.10.24', '192.168.10.0/24']]]
      ],
      steps: [
        'Первым создайте правило с двумя условиями одновременно — приложение почты и домен mail.office.example. Выберите выход через рабочий VPN.',
        'Ниже заблокируйте тот же домен для всех остальных запросов. Если поставить запрет выше, он затронет и почту.',
        'Для подсети принтера задайте «Напрямую». Подставьте адреса своей сети и подключитесь к её Wi-Fi.'
      ]
    },
    {
      key:'lists', tab: 'Списки и DNS',
      title: 'Рабочие документы, местные сервисы и трекеры',
      lead: 'Список трекеров проверяется первым. Для местных сервисов достаточно совпадения домена или IP. У портала документов свои DNS и маршрут.',
      routes: [
        ['block', [['stop', 'Аналитика', 'stats.example', 'Список трекеров']]],
        ['direct', [
          ['news', 'Новости', 'Домен из списка', 'GeoSite · RU'],
          ['radio', 'Интернет-радио', 'Поток по IP', 'GeoIP · RU']
        ]],
        ['vpn', [['file', 'Документы', 'docs.example', 'Правило для портала']]]
      ],
      steps: [
        'Разместите список запрещённых доменов выше остальных правил и назначьте «Блокировать».',
        'Для docs.example создайте отдельное доменное правило с выходом через VPN. В нём укажите DNS, который знает адрес портала. Не добавляйте условие по приложению к этому правилу.',
        'Ниже направьте списки GeoSite RU и GeoIP RU напрямую. GeoSite сверяет домен, GeoIP — адрес. Проверьте, что нужные списки загружены.',
        'Для остального трафика выберите VPN. DNS находит адрес, а выход задаёт правило маршрута.'
      ]
    },
    {
      key:'time', tab: 'Расписание',
      title: 'Рабочий профиль с 09:00 до 18:00',
      lead: 'Один и тот же сайт открывается через рабочий VPN только по будням в офисном Wi-Fi. В остальных случаях действуют обычные правила.',
      routes: [
        ['office', [['wifi', 'Среда, 10:00', 'Wi-Fi «Офис»', 'Сеть и время совпали']]],
        ['direct', [
          ['mobile', 'Среда, 10:00', 'Мобильная сеть', 'Другая сеть'],
          ['clock', 'Среда, 19:00', 'Wi-Fi «Офис»', 'После 18:00']
        ]]
      ],
      steps: [
        'В обычных маршрутах направьте нужный сайт напрямую. Затем в «Маршруты → Расписание» добавьте профиль с выходом для этого сайта через рабочий VPN.',
        'Выберите Wi-Fi по имени «Офис» и задайте интервал с понедельника по пятницу с 09:00 до 18:00. Включите автоприменение профилей.',
        'При совпадении нескольких профилей применяется один. Преимущество у большего числа в поле приоритета. Само расписание не запускает отключённый VPN.'
      ]
    },
    {
      key:'bs', tab: 'VPN и БС',
      title: 'Браузер меняет сервер, карты идут напрямую',
      lead: 'В этом примере проверка сети выбрала обычный VPN по Wi-Fi и БС в мобильной сети. Решение зависит от результата проверки, а не от типа сети.',
      routes: [
        ['vpn', [['wifi', 'Браузер', 'Wi-Fi', 'Обычный доступ']]],
        ['bs', [['mobile', 'Браузер', 'Мобильная сеть', 'Нужен сервер БС']]],
        ['direct', [['map', 'Карты', 'Обе сети', 'Исключение приложения']]]
      ],
      steps: [
        'В меню «Авто» проверьте, какие серверы отнесены к БС. Оставьте доступные подключения в обеих группах и включите автоопределение БС.',
        'В «Маршрутах» включите «Привязать к подключению». Выберите группу «Авто VPN + БС». Для браузера оставьте выход «VPN / прокси».',
        'Для карт в обеих группах укажите «Напрямую». Автовыбор сервера внутри группы настраивается отдельно от определения БС.'
      ]
    },
    {
      key:'proxy', tab: 'Прокси',
      title: 'Прокси только в браузере',
      lead: 'Браузер отправляет запросы в MCRF через SOCKS5. Почта использует обычное соединение телефона, поэтому правила MCRF её не касаются.',
      routes: [
        ['proxy', [['browser', 'Браузер', 'docs.example', 'Остальной трафик']]],
        ['block', [['browser', 'Браузер', 'stats.example', 'Запрет для домена']]],
        ['direct', [
          ['browser', 'Браузер', 'yandex.ru', 'Домен в исключениях'],
          ['mail', 'Почта', 'mail.example', 'Без прокси']
        ]]
      ],
      steps: [
        'В MCRF выберите «Только прокси». В браузере с поддержкой SOCKS5 укажите локальный адрес и порт из приложения. Передавайте доменные имена через прокси.',
        'Заблокируйте stats.example, направьте yandex.ru напрямую и выберите «VPN / прокси» для остальных запросов.',
        'Оставьте почту без прокси. Она не попадает в MCRF. Для выбора приложений на уровне Android нужен системный VPN.'
      ]
    }
  ];
  const outcomes = {
    direct: ['Напрямую', 'arrow'],
    vpn: ['VPN', 'shield'],
    office: ['Рабочий VPN', 'shield'],
    proxy: ['Через сервер', 'server'],
    bs: ['Сервер БС', 'server'],
    block: ['Блокировка', 'stop']
  };
  const icons = {
    browser: 'M3 5h18v14H3z M3 9h18 M6 7h.2 M9 7h.2',
    mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
    print: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11.5h1',
    news: 'M3 5h14v14H5a2 2 0 0 1-2-2z M17 9h4v8a2 2 0 0 1-2 2h-2 M6 9h8 M6 12h8 M6 15h4',
    radio: 'M4 13a8 8 0 1 1 16 0 M4 13h4v7H6a2 2 0 0 1-2-2z M20 13h-4v7h2a2 2 0 0 0 2-2z',
    file: 'M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6 M9 17h4',
    wifi: 'M2 8q10-9 20 0 M5.5 12q6.5-6 13 0 M9 16q3-3 6 0 M12 19h.1',
    mobile: 'M4 20v-3 M9 20v-8 M14 20V8 M19 20V3',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l4 2',
    map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15 M15 6v15',
    arrow: 'M5 19L19 5 M6 5h13v13',
    shield: 'M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z M8 12l3 3 5-6',
    stop: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M6 6l12 12',
    server: 'M3 4h18v6H3z M3 14h18v6H3z M7 7h.2 M7 17h.2'
  };
  const root = document.querySelector('#routes');
  const nav = root.querySelector('nav');
  const nodes = root.querySelector('#route-nodes');
  const lines = root.querySelector('#route-lines');
  const how = root.querySelector('#route-how');
  const motion = root.querySelector('#motion');
  let current,tutorial;
  const list=how.querySelector('ol');
  const panel=how.querySelector('.visual');
  how.ontoggle=()=>{
    tutorial?.dispose();
    tutorial=null;
    if(!how.open||root.hidden)return;
    const select=step=>Array.from(list.children).forEach((el,i)=>{
      if(i===step)el.firstChild.setAttribute('aria-current','step');
      else el.firstChild.removeAttribute('aria-current');
    });
    tutorial=displayGuide(panel,7,null,select,null,current.key);
    if(how.getBoundingClientRect().top>innerHeight*.45)
      how.scrollIntoView({block:'start',behavior:uiMotion.enabled()?'smooth':'instant'});
  };
  let stopped = !uiMotion.enabled();
  let visible = false;

  function svg(tag, attributes) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
    return el;
  }
  function icon(key) {
    const symbol = svg('svg',{viewBox:'0 0 24 24','aria-hidden':true});
    symbol.append(svg('path',{d:icons[key]}));
    return symbol;
  }
  function element(tag, className, value) {
    const el = document.createElement(tag);
    el.className = className;
    if(value)el.textContent = value;
    return el;
  }
  function show(example,button) {
    uiMotion.mark(nav,button);
    root.querySelector('#route-title').textContent = example.title;
    root.querySelector('#route-lead').textContent = example.lead;
    how.open = false;
    current=example;
    list.replaceChildren(...example.steps.map((step,i)=>{
      const li=element('li','');
      const btn=element('button','route-step');
      btn.append(element('span','num',i+1),element('span','',step));
      btn.onclick=()=>tutorial?.step(i);
      li.append(btn);return li;
    }));
    nodes.replaceChildren();
    let row = 1;
    for(const [target,requests] of example.routes){
      const [name,symbol] = outcomes[target];
      const exit = element('div','route-exit');
      exit.dataset.target = target;
      exit.style.gridRow = row+' / span '+requests.length;
      exit.setAttribute('aria-hidden',true);
      exit.append(icon(symbol),element('span','',name));
      for(const [key,source,detail,rule] of requests){
        const lane = element('div','route-lane');
        lane.style.gridRow = row++;
        lane.dataset.target = target;
        const origin = element('div','route-origin');
        origin.append(icon(key),element('span','',source),element('small','',detail));
        lane.append(origin,element('span','route-rule',rule),element('span','route-spoken',' → '+name));
        nodes.append(lane);
      }
      nodes.append(exit);
    }
    draw();
    uiMotion.cascade([root.querySelector('#route-title'),root.querySelector('#route-lead')]);
    uiMotion.trace();
  }

  // Measure only when layout changes. The browser moves packets along the paths.
  function draw(){
    const area = nodes.getBoundingClientRect();
    if(!area.width)return;
    const paths = [];
    for(const lane of nodes.querySelectorAll('.route-lane')){
      const end = nodes.querySelector('.route-exit[data-target="'+lane.dataset.target+'"]');
      const from = lane.getBoundingClientRect(),to = end.getBoundingClientRect();
      const x = from.right-area.left+8,y = from.top-area.top+from.height/2;
      const ex = to.left-area.left-8,ey = to.top-area.top+to.height/2;
      const curve = (ex-x)*.48;
      const d = 'M'+x+' '+y+' C'+(x+curve)+' '+y+' '+(ex-curve)+' '+ey+' '+ex+' '+ey;
      const group = svg('g',{'data-target':lane.dataset.target});
      const packet = svg('circle',{r:3.3,fill:'currentColor'});
      packet.append(svg('animateMotion',{path:d,dur:'2.4s',begin:-(paths.length*.68)+'s',repeatCount:'indefinite',calcMode:'linear'}));
      group.append(svg('path',{d,fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-opacity':.58}),
        svg('circle',{cx:x,cy:y,r:2.5,fill:'currentColor'}),
        svg('path',{d:'M'+(ex-5)+' '+(ey-4)+'l5 4-5 4',fill:'none',stroke:'currentColor','stroke-width':1.8}),packet);
      paths.push(group);
    }
    lines.replaceChildren(...paths);
    highlight(null);
    syncMotion();
  }
  // Read a path from either end. A shared exit lights all requests using it.
  function highlight(item){
    const active=item?.dataset.target;
    const lane=item?.classList.contains('route-lane');
    let i=0;
    for(const node of nodes.children){
      const source=node.classList.contains('route-lane');
      const lit=node.dataset.target===active && (!lane||!source||node===item);
      node.toggleAttribute('data-lit',lit);
      if(source)lines.children[i++]?.toggleAttribute('data-lit',lit);
    }
  }
  nodes.addEventListener('pointerover',event=>{
    if(event.pointerType==='touch')return;
    const node=event.target.closest('[data-target]');
    if(!node?.contains(event.relatedTarget))highlight(node);
  });
  nodes.addEventListener('pointerleave',()=>highlight(null));
  nodes.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch')highlight(event.target.closest('[data-target]'));
  });
  for(const name of ['pointerup','pointercancel'])nodes.addEventListener(name,event=>{
    if(event.pointerType==='touch')highlight(null);
  });
  function syncMotion(){
    if(stopped||!visible||document.hidden)lines.pauseAnimations();
    else lines.unpauseAnimations();
    motion.textContent=stopped?'Включить анимацию':'Пауза';
    motion.setAttribute('aria-label',stopped?'Включить анимацию маршрутов':'Пауза в анимации маршрутов');
  }
  motion.onclick=()=>{stopped=!stopped;syncMotion()};
  window.addEventListener('wiki-motion',({detail:on})=>{stopped=!on;syncMotion()});
  document.addEventListener('visibilitychange',syncMotion);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncMotion()}).observe(lines);
  new ResizeObserver(draw).observe(nodes);
  for(const example of examples){
    const button = element('button','',example.tab);
    button.onclick=()=>{
      if(current===example)return;
      show(example,button);
      root.dispatchEvent(new CustomEvent('wiki-route',{detail:example.key}));
    };
    nav.append(button);
  }
  return {
    index:examples.map(({key,tab,title,lead,routes,steps})=>({
      slug:'routes-'+key,title,description:[tab,lead,...routes.flatMap(([target,items])=>[outcomes[target][0],...items.flatMap(item=>item.slice(1))]),...steps].join(' ')
    })),
    open(key){
      const index=Math.max(0,examples.findIndex(example=>example.key===key));
      const example=examples[index];
      if(current!==example)show(example,nav.children[index]);
      else draw();
      return example.title;
    },
    get current(){return current?.key}
  };
})();
