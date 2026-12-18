// Public fragment names from earlier editions now focus a stage of one flow.
const routingExamples=(()=>{
  const stages=[
    ['Телефон','Браузер запрашивает страницу.','home'],
    ['Режим работы','Туннель передаёт запрос на обработку MCRF.','topic-8'],
    ['Расписание','Проверьте день, часы и приоритет группы.','topic-7'],
    ['Сеть','Например, для доступа к принтеру применяйте рабочую группу только в офисной сети.','topic-7'],
    ['Автоопределение БС','Определяет, нужна ли группа БС в этой сети.','topic-3'],
    ['Автовыбор сервера','Выбирает доступное подключение в группе.','topic-3'],
    ['Сервер входа','Первое подключение цепочки.','topic-7'],
    ['Anubis','Проверьте, действует ли Anubis для этого приложения.','topic-7'],
    ['Приложение','Глобальное правило приложения имеет приоритет над сайтом.','topic-7'],
    ['IP или домен','Если приложение не задало выход, ищем первое совпадение.','topic-7'],
    ['Сервер выхода','Для запроса через VPN используется выбранный выход.','topic-7'],
    ['Подмена ответа','Проверьте условия подмены для выбранного запроса.','topic-7'],
    ['Трафик','Страница загружается по выбранному пути.','topic-8']
  ];
  const aliases={apps:8,office:3,lists:9,time:2,bs:4,proxy:1};
  const index=Object.entries(aliases).map(([key,i])=>({slug:'routes-'+key,title:stages[i][0],description:stages[i][1]}));
  const get=id=>document.getElementById(id);
  const choices=new Map();
  let direct=false,focus=-1;
  stages.slice(2,-1).forEach(([name],j)=>{
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.checked=true;
    input.onchange=()=>{focus=-1;render()};
    label.append(input,name);get('checks').append(label);choices.set(j+2,input);
  });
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
    ['Рабочая подписка','portal.example','Работа','VPN','Напрямую','В будни с 9 до 18 браузер открывает рабочий портал. В MCRF вы направили портал в VPN, а подписка прислала исключение для того же домена.'],
    ['Один сервер','video.example','Видео','Напрямую','VPN','Дома по Wi-Fi вы открываете видео. Для домена задан прямой выход, но импортированный профиль отправляет его на сервер.'],
    ['Приложение','mail.example','Почта','Напрямую','VPN','У почтового клиента есть глобальное исключение MCRF. У сервера есть правило для домена. При активном глобальном исключении приложение обходит правила сайтов.'],
    ['Нет совпадения','docs.example','Чтение',null,'Напрямую','В локальной группе есть только правило для видео. Домен документации указан в подписке. Остальной трафик в этом примере идёт через VPN.']
  ];
  let selected=0;
  const priority=get('priority');
  function example(){
    const [,site,group,local,remote,description]=cases[selected];
    const mode=priority.selectedIndex;
    const rows=[['MCRF',local?site:'video.example',local||'VPN'],[selected===1?'Сервер':'Подписка',site,remote]];
    if(selected===2)rows[0][1]='Почта · приложение';
    const order=[[0,1],[1,0],[0],[1]][mode];
    const bypass=selected===2&&mode!==3&&choices.get(8).checked;
    const found=direct?null:bypass?0:choices.get(9).checked?order.find(i=>i===1||local&&selected!==2):null;
    const outcome=direct?'Напрямую':found==null?'VPN':rows[found][2];
    get('caseName').textContent=site+' → '+outcome;
    get('network').classList.toggle('outside',outcome==='Напрямую');
    get('caseDesc').textContent=description;
    get('decision').textContent=direct?'Туннель выключен. Правила VPN не участвуют.':bypass?'Сработало исключение для приложения до проверки домена.':found==null?'Нет активного совпадения. Используется «Остальной трафик» → VPN.':'Сработало правило «'+rows[found][0]+'» для '+site+'. '+(order[0]!==found?'В первом списке совпадения нет.':order.length>1?'Второй список уже не нужен.':'Второй список исключён.');
    priority.disabled=direct;
    get('deviceSrc').textContent='Группа · '+group;
    get('ruleRows').replaceChildren();
    for(const i of [...order,null]){
      const row=document.createElement('div');
      row.className='rule-row';
      const [source,condition,target]=i==null?['Остальной трафик','Без совпадений','VPN']:rows[i];
      row.textContent=source+' · '+condition;
      const b=document.createElement('b');
      const hit=!direct&&(i==null?found==null:i===found);
      b.textContent=(hit?'✓ ':'')+target;
      row.append(b);row.classList.toggle('winner',hit);get('ruleRows').append(row);
    }
    map.classList.toggle('outside',outcome==='Напрямую');
    wire.classList.toggle('outside',outcome==='Напрямую');
    map.dataset.fork=bypass?'8':'9';
    get('cases').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',i===selected));
    return [site,outcome];
  }
  cases.forEach(([label],i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{selected=i;direct=false;focus=9;for(const c of choices.values())c.checked=true;render()};
    get('cases').append(b);
  });
  priority.onchange=()=>{example();show(map.dataset.fork==='8'?8:choices.get(9).checked?9:12);draw()};
  function show(i){

    for(const btn of map.children)btn.setAttribute('aria-pressed',+btn.dataset.stage===i);
    const [name,detail,target]=stages[i];
    get('stepTitle').textContent=name+' ↗';
    get('stepTitle').href='#'+target;
    const [site,result]=example();
    const hints=['Запрос к '+site+' выходит из приложения.',direct?'VPN отключён для всего примера.':'Туннель принимает трафик. Исключения могут отправить его напрямую.',
      'Вторник, 11:00. Интервал 09:00–18:00 подходит.','Проверьте тип сети. Правило «Только Wi-Fi» пропускается в мобильной сети.',
      'Проверочный адрес доступен. В примере остаёмся в группе VPN.','Из двух доступных серверов выбран узел с задержкой 38 мс вместо 94 мс.',
      'В цепочке первый узел принимает соединение. При прямом выходе цепочка не нужна.',
      'Anubis может включить VPN при запуске выбранного приложения. Здесь VPN уже работает.',
      selected===2?'Проверьте исключение для почты в блоке «Приложения».':'Для браузера исключений нет. Дальше проверяем адрес.',
      'Сравните адрес '+site+' с активными списками. Выход — '+result+'.',result==='VPN'?'Сайт видит адрес выходного сервера.':'Соединение обходит сервер выхода.',
      'Подмена не настроена. Приложение получает исходный ответ.',site+' → '+result];
    get('verdict').textContent=hints[i]||detail;
  }
  function draw(){
    const width=map.clientWidth;
    if(!width)return;
    const nodes=[...map.children];
    const fork=nodes.findIndex(node=>node.dataset.stage===map.dataset.fork);
    const branch=map.classList.contains('outside')&&fork>0&&fork<nodes.length-2;
    const visible=nodes.filter((node,j)=>{
      node.hidden=branch&&j>fork&&j<nodes.length-1;
      return !node.hidden;
    });
    const cols=width>=745?visible.length:Math.min(visible.length,Math.max(3,Math.floor(width/65)));
    const tracks=Math.ceil(visible.length/cols);
    const space=width/cols,scale=Math.min(48,space*.64);
    const pitch=width<745?118:146;
    const height=tracks*pitch+8;
    const pts=visible.map((node,j)=>{
      const row=Math.floor(j/cols),col=row%2?cols-1-j%cols:j%cols;
      const x=(col+.5)*space,y=4+pitch*(row+.5);
      node.classList.toggle('above',col%2===0);
      node.dataset.edge=col===0?'start':col===cols-1?'end':'';
      node.style.setProperty('--caption',Math.min(126,space*1.86)+'px');

      Object.assign(node.style,{width:scale+'px',height:scale+'px',left:x+'px',top:y+'px'});
      return {x,y};
    });
    map.style.height=height+'px';
    wire.setAttribute('viewBox','0 0 '+width+' '+height);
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
      if(a.y===b.y)d+=' H'+b.x;
      else{
        const bend=a.x<width/2?-space*.48:space*.48;
        d+=' C'+(a.x+bend)+' '+(a.y+24)+' '+(b.x+bend)+' '+(b.y-24)+' '+b.x+' '+b.y;
      }
    }
    line(d,map.classList.contains('outside')?'bypass':'vpn');
  }
  new ResizeObserver(draw).observe(get('network'));
  function animate(){requestAnimationFrame(draw)}
  function render(){
    map.replaceChildren();
    get('tunnel').setAttribute('aria-pressed',!direct);get('direct').setAttribute('aria-pressed',direct);
    get('route-how').hidden=direct;
    stages.forEach(([name,detail],i)=>{
      if(choices.has(i)&&(direct||!choices.get(i).checked))return;
      const btn=document.createElement('button');
      btn.dataset.stage=i;btn.title=name+' · '+detail;
      btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'"/></svg><span>'+labels[i]+'</span>';
      btn.onclick=()=>show(i);
      map.append(btn);
    });
    example();draw();
    show(focus>=0&&map.querySelector('[data-stage="'+focus+'"]:not([hidden])')?focus:direct?1:map.dataset.fork==='8'?8:choices.get(9).checked?9:12);
  }
  function motion(){
    get('pauseFlow').hidden=!uiMotion.enabled();
  }
  window.addEventListener('wiki-motion',motion);
  get('pauseFlow').onclick=()=>{
    paused=!paused;wire.classList.toggle('still',paused);
    get('pauseFlow').textContent=paused?'▷ Продолжить':'Ⅱ Пауза';
  };
  get('direct').onclick=()=>{direct=true;focus=-1;render()};
  get('tunnel').onclick=()=>{direct=false;focus=-1;render()};
  get('restore').onclick=()=>{priority.selectedIndex=0;direct=false;focus=-1;for(const c of choices.values())c.checked=true;render()};
  return {index,animate,open(key){
    focus=aliases[key]??-1;
    if(focus>=0){direct=false;const c=choices.get(focus);if(c)c.checked=true}
    motion();render();
    return 'Маршрутизация';
  }};
})();
