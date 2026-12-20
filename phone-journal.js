'use strict';
// A page-local journal shared by the handset and the embedded article editors.
// No network requests or real device/traffic data are used.
const demoJournal=(()=>{
  const filters=['Все события','Проблемы','Подключение','Серверы и подписки','Система','Anubis','Движки'];
  const periods={ '5м':5,'15м':15,'30м':30,'60м':60,'3ч':180,'1д':1440 };
  const time=at=>new Date(at).toLocaleTimeString('ru-RU',{hour12:false});
  function prune(state){
    const limit=Date.now()-60000*(periods[state.logPeriod]||60);
    state.events=state.events.filter(row=>row.at>=limit).slice(0,200);
  }
  function record(state,text,engine=''){
    const kind=engine?'Ядро':/Anubis/i.test(text)?'Anubis':/подпис/i.test(text)?'Подписки':
      /DNS/i.test(text)?'DNS':/маршрут|правил/i.test(text)?'Маршруты':/TG WS/i.test(text)?'TG WS':
      /подключ|отключ|VPN|таймаут/i.test(text)?'Подключение':/сервер|выбран|задержка/i.test(text)?'Серверы':'Система';
    const level=/ошиб|не удалось|таймаут|недоступ|не установлен/i.test(text)?'Ошибка':
      /нужно|требуется|сначала/i.test(text)?'Внимание':/обновлен|обновлён|сохран|подключено|установлен/i.test(text)?'Успех':'Инфо';
    state.events.unshift({at:Date.now(),text,kind,level,engine});
    prune(state);
  }
  const rates=[[192,56],[280,32],[562,96],[740,120],[248,48],[169,24],[290,53],[430,108],[350,58],[175,34],[295,37],[640,95]];
  const volumes=rates.map(pair=>pair[0]+pair[1]);
  const sum=values=>values.reduce((a,b)=>a+b,0);
  function volumeAt(n){
    return Math.floor(n/rates.length)*sum(volumes)+sum(volumes.slice(0,n%rates.length));
  }
  function connect(state,on){
    if(state.isOnline===on)return;
    const now=Date.now();
    if(on){
      const engine=demoEngine(state.server,state.settings);
      state.session={start:now,engine,protocol:state.server?.protocol||'VPN'};
      record(state,'Сеанс запущен · '+state.session.protocol,engine);
    }else if(state.session){
      state.session.end=now;
      const day=new Date(now).toDateString();
      state.volumes[day]=(state.volumes[day]||0)+volumeAt(Math.max(0,Math.floor((now-state.session.start)/1000))+1);
      record(state,'Сеанс завершён',state.session.engine);
    }
    state.isOnline=on;
  }
  function mount({surface,state,btn,modal,go,file}){
    const tabs=create('div','journal-tabs');
    const page=create('section','journal-page');
    surface.append(tabs,page);
    const views=[['logs','Журнал'],['live-connections','Соединения'],['traffic-stats','Статистика']];
    for(const [id,title] of views){
      const button=btn(tabs,title,title,()=>go(id,false));
      button.setAttribute('aria-pressed',String(file===id));
    }
    const card=()=>{const el=create('div','log-view');page.append(el);return el};
    const heading=(box,title,value='')=>{
      const row=create('div','log-title'),badge=create('span','',value);
      row.append(create('b','',title),badge);box.append(row);return badge;
    };
    if(file==='live-connections'){
      const box=card(),active=state.connected;
      if(!active)box.append(create('small','','Нет активного сеанса MCRF'));
      else {
        const session=state.session;
        heading(box,'Открытых соединений: 2',session.engine);
        for(const [host,proto,sent,received] of [['media.example.org:443','TCP',18,725],['resolver.example.org:443','UDP',4,9]]){
          const row=create('div','log-entry');
          row.append(create('b','',host),create('small','',proto+' · отправлено '+sent+' КБ · получено '+received+' КБ'));
          box.append(row);
        }
        box.append(create('small','','Демонстрационные соединения'));
      }
      if(state.settings['TG WS']&&state.settings['TGWS Proxy']!==false)card().append(create('small','',state.settings.telegramProxy?'TG WS · TCP-соединения: 1 · демо':'TG WS · ожидает соединения'));
      return;
    }
    if(file==='traffic-stats'){statistics(state,page,card,heading);return}
    const controls=create('div','log-actions'),options=create('div','log-options');
    const count=create('small'),notice=create('small');
    notice.setAttribute('role','status');
    const logs=create('div','log-view log-table');
    const search=create('input');search.type='search';search.placeholder='Поиск по журналу';search.setAttribute('aria-label',search.placeholder);
    page.append(controls,options,search,count,notice,logs);
    function select(parent,label,values,current,changed){
      const el=create('select');el.setAttribute('aria-label',label);
      for(const value of values)el.add(new Option(value,value));
      el.value=values.includes(current)?current:values[0];
      el.onchange=()=>{changed(el.value);update()};
      parent.append(el);return el;
    }
    prune(state);
    const tags=[...new Set(state.events.map(row=>row.engine).filter(Boolean))];
    const filter=select(controls,'Фильтр логов',[...filters,...tags],state.filter,v=>state.filter=v);
    const format=row=>[time(row.at),row.engine||row.kind,row.level,row.text].join(' · ');
    let visible=[];
    async function copy(payload){
      try{await navigator.clipboard.writeText(payload);notice.textContent='Скопировано'}
      catch{
        const {card,close}=modal('journal-copy');
        const text=create('textarea');text.readOnly=true;text.value=payload;
        card.append(create('strong','','Скопируйте текст'),text);
        btn(card,'Закрыть','Закрыть',close);
        text.focus();text.select();
      }
    }
    function exportRows(file){
      if(!visible.length){notice.textContent='Нет событий для экспорта';return}
      const content='MCRF · Демо\n'+visible.map(format).join('\n');
      if(!file){copy(content);return}
      const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
      const link=document.createElement('a');link.download='MCRF-logs-demo.txt';link.href=url;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      notice.textContent='Файл журнала подготовлен';
    }
    btn(controls,'Копировать логи','',()=>exportRows(false),'paste');
    btn(controls,'Поделиться файлом логов','',()=>exportRows(true),'fileLog');
    select(options,'Срок хранения логов',Object.keys(periods),state.logPeriod,v=>state.logPeriod=v);
    const details=btn(options,'Подробно','Подробно',()=>{state.fullLogs=!state.fullLogs;update()});
    const clear=btn(options,'Очистить журнал','',()=>{
      const {card,close}=modal('log-clear');
      card.append(create('strong','','Очистить журнал?'));
      const foot=create('div','popup-foot');card.append(foot);
      btn(foot,'Отмена','Отмена',close);
      btn(foot,'Очистить','Очистить',()=>{state.events=[];close();update()});
    },'binLog');
    function inspect(items){
      const {card,close}=modal('log-details');
      card.append(create('strong','',items[0].kind+' · '+items[0].level));
      for(const row of items)card.append(create('div','log-entry',format(row)));
      const foot=create('div','popup-foot');card.append(foot);
      btn(foot,'Закрыть','Закрыть',close);
      btn(foot,'Копировать','Копировать',()=>{close();copy(items.map(format).join('\n'))});
    }
    function update(){
      prune(state);logs.replaceChildren();notice.textContent='';
      clear.disabled=!state.events.length;
      const group=filter.value,q=search.value.toLowerCase().trim();
      const raw=group==='Движки'||tags.includes(group);
      details.disabled=raw;details.setAttribute('aria-pressed',String(!raw&&!!state.fullLogs));
      visible=state.events.filter(row=>{
        if(q&&!format(row).toLowerCase().includes(q))return false;
        if(raw)return row.engine&&(group==='Движки'||group===row.engine);
        switch(group){
          case 'Все события':return true;
          case 'Система':return ['Система','Ядро'].includes(row.kind);
          case 'Проблемы':return ['Внимание','Ошибка'].includes(row.level);
          case 'Серверы и подписки':return ['Серверы','Подписки'].includes(row.kind);
          case 'Подключение':return ['Подключение','Маршруты','DNS','TG WS'].includes(row.kind);
          default:return row.kind===group;
        }
      });
      const groups=[];
      for(const row of visible){
        const prev=groups.at(-1);
        if(!raw&&!state.fullLogs&&prev?.[0].text===row.text)prev.push(row);
        else groups.push([row]);
      }
      count.textContent=(raw?'Строк вывода движков':state.fullLogs?'Событий':'Групп событий')+' · '+groups.length;
      if(!visible.length)logs.append(create('small','',q?'Нет совпадений':raw?'Сохранённых строк вывода движков пока нет':'Событий пока нет'));
      for(const items of groups){
        const row=items[0];
        const line=btn(logs,format(row),'',()=>inspect(items),null,'log-entry');
        const meta=create('small');
        const tag=create('b','',row.level);tag.dataset.level=row.level;
        meta.append(tag,create('span','',row.engine||row.kind),create('time','',time(row.at)));
        line.append(meta,create('span','',row.text+(items.length>1?' ×'+items.length:'')));
      }
    }
    search.oninput=update;update();
  }
  function statistics(state,page,card,heading){
    const session=state.session;
    const week=card(),weekSum=heading(week,'Неделя');
    const flow=card(),total=heading(flow,'Трафик');
    const loss=card(),percentage=heading(loss,'Потери запросов','—');
    loss.append(create('small','','Доля неудачных HTTPS-проверок за 15 минут'));
    if(!session){
      week.append(create('small','empty-chart','Данных за неделю пока нет'));
      flow.append(create('small','empty-chart','Подключитесь, чтобы увидеть график'));
      loss.append(create('small','empty-chart','Подключитесь, чтобы увидеть график'));
      return;
    }
    const bars=create('div','week-days');
    const weekdays=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
    const days=Array.from({length:7},(_,i)=>{
      const date=new Date();date.setDate(date.getDate()+i-6);
      const day=create('div'),bar=create('i');
      day.append(bar,create('small','',weekdays[date.getDay()]));
      bars.append(day);return {date,bar};
    });
    week.append(bars);
    const legend=create('small','log-title'),peak=create('small','log-title','Последние 15 мин');
    const ns='http://www.w3.org/2000/svg',chart=document.createElementNS(ns,'svg');
    chart.setAttribute('viewBox','0 0 300 106');chart.setAttribute('aria-label','Загрузка и отдача');
    const series=[0,1].map(()=>{
      const line=document.createElementNS(ns,'polyline');chart.append(line);return line;
    });
    const high=create('span');peak.append(high);
    flow.append(legend,chart,peak,create('small','',(session.end?'Последний сеанс с ':'Статистика с ')+time(session.start)));
    const checks=create('div','loss-checks');
    loss.append(checks);
    page.append(create('small','','Данные демо. Запросы в сеть не отправляются.'));
    const mb=k=>(k/1024).toLocaleString('ru-RU',{maximumFractionDigits:1})+' МБ';
    function draw(){
      if(!page.isConnected)return;
      if(!page.getClientRects().length||document.hidden){setTimeout(draw,1000);return}
      const elapsed=Math.max(0,Math.floor(((session.end||Date.now())-session.start)/1000));
      const n=elapsed+1;
      const volume=volumeAt(n);
      const counts=days.map(({date})=>state.volumes[date.toDateString()]||0);
      if(!session.end)counts[6]+=volume;
      const max=Math.max(1,...counts);
      days.forEach(({bar},i)=>bar.style.height=(counts[i]/max*85)+'%');
      weekSum.textContent='Всего '+mb(sum(counts));total.textContent='Всего '+mb(volume);
      const shown=Array.from({length:Math.min(32,n)},(_,i)=>rates[(elapsed-Math.min(elapsed,31)+i)%rates.length]);
      const [down,up]=session.end?[0,0]:shown.at(-1);
      legend.replaceChildren(create('span','','Загрузка '+down+' КБ/с'),create('span','','Отдача '+up+' КБ/с'));
      high.textContent='Пик '+Math.max(...shown.flat())+' КБ/с';
      series.forEach((line,i)=>line.setAttribute('points',shown.map((r,j)=>(300-(shown.length-1-j)*9.6)+','+(103-r[i]*.13)).join(' ')));
      const size=Math.min(30,Math.floor(elapsed/3)+1);
      if(checks.children.length!==size){
        const lost=size>=16?1:0;
        percentage.textContent=Math.round(100*lost/size)+'%';
        checks.replaceChildren(...Array.from({length:size},(_,i)=>create('i',i===15?'missed':'')));
      }
      if(!session.end)setTimeout(draw,1000);
    }
    requestAnimationFrame(draw);
  }
  return {mount,record,connect};
})();
