// Sample endpoints are local to the demo. No network request or live measurement.
const demoRouting=(()=>{
  const profiles=[
    ['Берлин','VLESS'],['Берлин · WDTT','WDTT','WDTT'],['Стокгольм','Trojan'],
    ['Рига','VLESS'],['Варшава','VLESS'],['Осло','VLESS'],['Вена','VLESS'],
    ['БС 1','QWDTT','Пакет БС'],['БС 2','QWDTT','Пакет БС']
  ];
  const names=profiles.map(([key])=>key);
  function endpoint(id,primary,servers=[]){
    const custom=servers.find(server=>server.name===id);
    if(custom)return {id,name:id,protocol:custom.protocol,engine:demoEngine(custom,{primaryEngine:primary})};
    const row=profiles.find(([key])=>key===id);
    return {id,name:id==='Берлин · WDTT'?'Берлин':id,protocol:row?.[1]||'',engine:row?.[2]||primary||'Sing-box'};
  }
  function decide(rule,settings){
    const r=rule||{};
    const fixed=!!r.exitNode;
    const bs=fixed?'':r.bs||((r.manualBS??r.manual)?'':settings.bs);
    const auto=fixed?'':r.autoNode||(r.manual?'':settings.auto);
    const limited=bs==='БС обнаружены',group=limited?'БС':'VPN';
    const pool=limited?[['БС 1',83],['БС 2',52]]:[['Вена',64],['Осло',38]];
    const ordered=auto==='По порядку'||auto==='Последовательно выбранные';
    const preferred=ordered?pool[0]:pool.reduce((a,b)=>a[1]<=b[1]?a:b);
    const id=r.exitNode||(auto?preferred[0]:limited?'БС 1':settings.current||'Берлин');
    const exit=endpoint(id,settings.primary,settings.servers);
    const detect=bs?'Проверка сети выбрала группу «'+group+'».':'Проверка БС выключена для этого пути.';
    const pick=auto?(ordered?'По порядку → '+preferred[0]+'.':
      'По задержке. '+pool.map(([name,ms])=>name+' '+ms+' мс').join(' / ')+' → '+preferred[0]+'.'):
      (fixed?'Сервер задан в правиле.':'Используется текущий сервер группы.');
    return {bs,auto,group,ordered,exit,detect,pick,measurements:pool};
  }
  return {names,endpoint,decide};
})();

'use strict';
// A single SVG joins the responsive HTML controls. Measure actual endpoints
// after wrapping and font changes, so links keep their anchors at any zoom.
function routeMesh(root,paths,choose){
  const ns='http://www.w3.org/2000/svg';
  function el(tag,cls,text){
    const node=document.createElement(tag);node.className=cls;
    if(text)node.textContent=text;
    return node;
  }
  function glyph(id){
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',paths[id]||'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M5 5l14 14');svg.append(path);
    return svg;
  }
  const lines=document.createElementNS(ns,'svg');
  lines.classList.add('mesh-lines');lines.setAttribute('aria-hidden','true');
  const tones={'Блок':'block','Напрямую':'direct','VPN':'vpn'};
  let links=[],previous='';
  function draw(){
    const area=root.getBoundingClientRect();
    if(!area.width)return;
    if(!links.length)return;
    const vertical=getComputedStyle(root.querySelector('.mesh-grid')).getPropertyValue('--vertical').trim()==='1';
    const geometry=[];
    for(const {source,mid,sink,mobileSink,tone} of links){
      const a=source.getBoundingClientRect();
      const b=(vertical?mobileSink:sink).getBoundingClientRect();
      const ports=[...source.children].map(c=>c.getBoundingClientRect());
      const x=a.right-area.left,y=(a.top+a.bottom)/2-area.top;
      if(vertical){
        const stub=mid.getBoundingClientRect().left-area.left+16;
        const join=a.bottom-area.top+12;
        const end=(b.left+b.right)/2-area.left,final=b.top-area.top;
        const start=a.left-area.left+6;
        for(const port of ports){
          const sx=port.left-area.left,sy=port.top+port.height/2-area.top;
          geometry.push([tone,`M${sx} ${sy} Q${start} ${sy} ${start} ${sy+9} V${join-9} Q${start} ${join} ${stub} ${join}`,true]);
        }
        geometry.push([tone,`M${stub} ${join} V${final-22} C${stub} ${final-5} ${end} ${final-21} ${end} ${final}`]);
      }else{
        const end=b.left-area.left,final=(b.top+b.bottom)/2-area.top;
        const bend=Math.min((end-x)*.35,area.width*.115);
        const join=x+24;
        for(const port of ports){
          const sx=port.right-area.left,sy=port.top+port.height/2-area.top;
          geometry.push([tone,`M${sx} ${sy} C${join-9} ${sy} ${join-18} ${y} ${join} ${y}`,true]);
        }
        geometry.push([tone,`M${join} ${y} H${end-bend} C${end-bend*.38} ${y} ${end-bend*.75} ${final} ${end} ${final}`]);
      }
    }
    const key=JSON.stringify(geometry);
    if(key===previous)return;
    previous=key;lines.replaceChildren();
    for(const [i,[tone,d,branch]] of geometry.entries()){
      const line=document.createElementNS(ns,'path');line.setAttribute('d',d);line.dataset.target=tone;
      if(branch){lines.append(line);continue}
      const pulse=line.cloneNode();pulse.classList.add('pulse');
      pulse.style.animationDelay=(-i*.43)+'s';
      lines.append(line,pulse);
    }
  }
  function stages({r,req,hit,server,outcome,reason,launch},direct){
    if(direct)return [];
    const hops=[];
    if(!hit){
      const why=reason(r)||'Нет совпадения';
      const stage=why==='Другая сеть'?3:/расписани|день|Ночью|Срок/.test(why)?2:why==='Источник исключён'?11:r.kind==='Приложение'?8:9;
      return [[stage,why]];
    }
    if(hit.src!=='MCRF')hops.push([11,hit.src]);
    if(hit.days||hit.from||hit.to){
      const d=hit.days?hit.days+' ':'';
      hops.push([2,d+(hit.from||'00:00')+'–'+(hit.to||'24:00')]);
    }
    if(hit.net&&hit.net!=='Любая')hops.push([3,hit.net]);
    if(hit.expires)hops.push([2,'Временно']);
    if(outcome==='VPN'){
      if(server.bs)hops.push([4,server.group==='БС'?'Найдены БС':'Обычная сеть']);
      if(server.auto)hops.push([5,server.ordered?'По порядку':'По задержке']);
      if(hit.entry&&hit.entry!==server.exit.id)hops.push([6,'Вход · '+hit.entry]);
      if(launch)hops.push([7,'Anubis']);
    }
    const app=hit.kind==='Приложение';
    if(app||hit.onlyApp)hops.push([8,app?'По приложению':hit.onlyApp]);
    if(hit.preset)hops.push([9,'Пресет']);
    if(hit.key&&!app&&!hit.preset)hops.push([9,(hit.reverse?'Кроме · ':'')+(hit.bundle==='Фильтр'?'IP или домен':hit.kind==='Домен'?'По домену':'По IP')]);
    if(outcome==='VPN'&&hit.exitNode)hops.push([10,server.exit.protocol||'Выход']);
    if(outcome==='VPN'&&hit.separate&&hit.dns)hops.push([9,'DNS · '+hit.dns]);
    if(outcome==='VPN'&&hit.rewrite)hops.push([11,'Подмена']);
    return hops;
  }
  const note=el('div','mesh-note');
  note.id='meshNote';note.hidden=true;note.setAttribute('role','dialog');
  note.setAttribute('aria-labelledby','meshNoteTitle');
  note.setAttribute('popover','manual');
  let anchor=null;
  function dismiss(restore=false){
    if(!anchor)return;
    const target=anchor;
    anchor=null;
    target.setAttribute('aria-expanded','false');
    root.querySelectorAll('.explained').forEach(n=>n.classList.remove('explained'));
    if(note.hidePopover)note.hidePopover();
    note.hidden=true;
    if(restore)target.focus({preventScroll:true});
  }
  function position(){
    if(!anchor)return;
    const rect=anchor.getBoundingClientRect();
    const w=document.documentElement.clientWidth,h=innerHeight;
    if(rect.top>=h||rect.bottom<=0||!anchor.isConnected){dismiss();return}
    const left=Math.max(10,Math.min((rect.right+rect.left-note.offsetWidth)/2,w-note.offsetWidth-10));
    const gap=14,height=note.offsetHeight;
    const y=rect.bottom+gap+height<h?rect.bottom+gap:rect.top-gap-height;
    note.style.left=left+'px';
    note.style.top=Math.max(10,Math.min(y,h-height-10))+'px';
  }
  function bind(button,caption,description,summary,sample,allowEdit=false,compare){
    button.type='button';
    button.setAttribute('aria-controls',note.id);
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=()=>{
      if(anchor===button){dismiss(true);return}
      dismiss();anchor=button;
      button.setAttribute('aria-expanded','true');
      button.closest('.mesh-track')?.classList.add('explained');
      const heading=el('strong','',caption);heading.id='meshNoteTitle';
      const close=el('button','mesh-close','×');close.type='button';
      close.setAttribute('aria-label','Закрыть подсказку');close.onclick=()=>dismiss(true);
      const actions=el('div','mesh-actions');
      function action(label,edit){
        const b=el('button','',label);b.type='button';
        if(!edit)b.id='routeSettings';
        b.onclick=()=>{dismiss(true);choose(sample,edit)};
        actions.append(b);
      }
      if(allowEdit)action('Изменить правило',true);
      action('Настройки схемы',false);
      const result=el('div','mesh-result',summary);
      result.dataset.target=button.closest('[data-target]')?.dataset.target||'vpn';
      const alternative=compare?.();
      if(alternative){
        const {before,after,outcome,exit}=alternative;
        const line=(name,value,tone)=>{
          const item=el('div','mesh-comparison');
          item.dataset.target=tone;
          item.append(el('span','',name),el('span','','→'),el('span','',value));
          return item;
        };
        result.replaceChildren(line(before,summary,result.dataset.target),line(after,destination(outcome,exit),tones[outcome]));
      }
      note.replaceChildren(heading,close,el('p','',description),result,actions);
      note.hidden=false;
      if(note.showPopover)note.showPopover();
      position();close.focus({preventScroll:true});
    };
  }
  document.addEventListener('pointerdown',e=>{if(anchor&&!note.contains(e.target)&&!anchor.contains(e.target))dismiss()});
  document.addEventListener('focusin',e=>{if(anchor&&!note.contains(e.target)&&!anchor.contains(e.target))dismiss()});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&anchor){e.preventDefault();dismiss(true)}});
  window.addEventListener('scroll',position,{passive:true,capture:true});
  window.addEventListener('resize',position);
  function nameOf(r){
    return [r.onlyApp,(r.reverse?'Кроме ':'')+(r.preset||r.key||'')].filter(Boolean).join(' · ')||'Весь трафик';
  }
  function destination(outcome,exit){
    return outcome==='VPN'?'VPN через «'+exit.name+'» · '+exit.engine:outcome==='Блок'?'Запрос заблокирован':'Без VPN, через обычную сеть';
  }
  function reasonFor(row){
    const r=row.r;
    const schedule=[r.days,(r.from||'00:00')+'–'+(r.to||'24:00')].filter(Boolean).join(' ');
    const text={
      'Источник исключён':'Сейчас правила из источника «'+r.src+'» не участвуют в выборе.',
      'Другая сеть':'Для этого правила нужна сеть «'+r.net+'». В примере выбрана сеть «'+row.net+'».',
      'Вне расписания':'Выбрано время '+row.time+'. Правило действует в интервале '+schedule+'.',
      'Другой день недели':'Правило действует по расписанию «'+schedule+'». Выбран другой день.',
      'Ночью действует день начала интервала':'После полуночи учитывается день, когда начался интервал.',
      'Срок истёк':'Это временное правило уже закончилось.',
      'Расписание отключено':'Автоматическое применение расписания сейчас выключено.',
      'Отключено':'Это правило выключено.',
      'Туннель выключен':'В режиме «Напрямую» MCRF пропускает все правила.'
    };
    return text[row.reason(r)]||'Запрос не подходит под условия этого правила.';
  }
  function origin(row,direct){
    const {hit,r}=row;
    if(direct)return 'Сейчас выбран режим «Напрямую». Включите туннель в настройках схемы, чтобы применить правила.';
    if(!hit)return reasonFor(row)+' Других совпадений нет, поэтому запрос попал в «Остальной трафик».';
    if(hit!==r)return 'Раньше в списке сработало правило «'+nameOf(hit)+'». Оно и определило выход для этого запроса.';
    if(hit.kind==='Приложение')return hit.target==='Напрямую'?
      'Для приложения «'+hit.key+'» задано исключение. Оно использует обычную сеть даже при включённом VPN. Остальные приложения следуют своим правилам.':
      'Правило охватывает все адреса приложения «'+hit.key+'». Если открыть тот же сайт в браузере, MCRF проверит правила для браузера отдельно.';
    if(hit.onlyApp&&hit.key)return 'Правило действует в '+hit.onlyApp+' '+(hit.reverse?'для всех адресов, кроме «':'только для адреса «')+hit.key+'». Если открыть тот же сайт в другом приложении, MCRF проверит другие правила.'+
      (hit.days?' Время действия — '+hit.days.toLowerCase()+' с '+(hit.from||'00:00')+' до '+(hit.to||'24:00')+'.':'');
    if(hit.preset)return 'Это готовый набор адресов «'+hit.preset+'». На схеме для него используется пример '+hit.key+'.';
    if(!hit.key)return 'Адрес не указан. Правило подходит любому запросу, который проходит остальные условия.';
    if(hit.reverse)return 'Адрес «'+hit.key+'» исключён. Здесь показан запрос к '+row.req.site+', на который правило распространяется.';
    if(hit.kind!=='Домен')return hit.key==='192.0.2.0/24'?'Запись /24 охватывает адреса от 192.0.2.0 до 192.0.2.255. Например, запрос к 192.0.2.10 попадёт под это правило.':'MCRF сверяет IP назначения с адресом или диапазоном «'+hit.key+'». Адрес вне диапазона под это правило не попадает.';
    return 'Правило действует для '+hit.key+' и его поддоменов, например www.'+hit.key+'. Для других сайтов MCRF проверит следующие правила.';
  }
  function annotation(id,title,row,members){
    const {hit,server}=row;
    if(!hit)return [title,reasonFor(row)+' MCRF использует выход для остального трафика.'];
    const names=members.includes(hit)?members.map(r=>r.key).join(', '):hit.key;
    switch(id){
      case 2:return title==='Временно'?['Временное правило','Оно действует до '+new Date(hit.expires).toLocaleTimeString('ru-RU')+'. Затем MCRF снова проверит обычные правила.']:
        ['Когда действует правило','Расписание «'+title+'»'+(row.time?' подходит для выбранного времени.':' ограничивает время действия.')+' В другое время MCRF проверит следующие правила и, если совпадений нет, применит «Остальной трафик».'];
      case 3:return ['Сеть · '+title,'Для этого правила выбрана сеть «'+hit.net+'». При переходе на '+(hit.net==='Мобильная'?'Wi-Fi':'мобильную сеть')+' оно перестанет действовать. Другие правила останутся в силе.'];
      case 4:return ['Автоопределение белых списков',server.group==='БС'?'В примере сеть пускает только к части сайтов. MCRF переключается на группу БС. Сервер внутри неё выбирается отдельно.':'В примере сеть работает без ограничений белого списка. MCRF оставляет обычную группу VPN.'];
      case 5:return ['Автовыбор сервера',server.ordered?'MCRF пробует серверы в заданном порядке. Первым подошёл «'+server.exit.name+'». Сервер с меньшей задержкой может стоять дальше.':'Сравниваем задержку в одной группе. '+server.measurements.map(([key,ms])=>key+' — '+ms+' мс').join(', ')+'. Меньше время ответа у «'+server.exit.name+'». Задержки взяты для примера.'];
      case 6:return ['Вход через «'+hit.entry+'»','Телефон соединяется с первым сервером «'+hit.entry+'». Тот передаёт запрос серверу «'+server.exit.name+'», который уже обращается к сайту.'];
      case 7:return ['Anubis · автоматический запуск','При открытии '+(members.length>1?members.map(r=>r.key).join(', '):hit.anubis)+' приложение MCRF может включить VPN. Для банковского приложения при этом всё ещё можно оставить прямой выход.'];
      case 8:return hit.onlyApp?['Приложение · '+hit.onlyApp,origin(row,false)]:['Правило для приложения','Для '+names+' путь задан целиком. В этой группе MCRF сначала проверяет правило для приложения. Перечислять каждый сайт отдельно не нужно.'];
      case 9:return title.startsWith('DNS')?[title,'Для этой ветки адрес сайта по его имени ищет '+hit.dns+'. Сервер, через который телефон затем соединится с сайтом, задаётся отдельно.']:['Проверка адреса',members.length>1?'В эту ветку объединены отдельные правила для '+names+'. Достаточно совпадения с одним из них.':origin(row,false)];
      case 10:return ['Выход через «'+server.exit.name+'»','В правиле закреплён сервер. Автовыбор не заменит его. Подключение обслуживает '+server.exit.engine+(server.exit.protocol?' по протоколу '+server.exit.protocol:'')+'.'];
      case 11:return hit.src===title?['Откуда взялось правило',title==='Подписка'?'Правило пришло вместе с подпиской. Оно может измениться при обновлении. В режиме «Только MCRF» учитываются только ваши правила.':'Правило задано в профиле сервера. Выберите «Только MCRF», чтобы проверить путь без полученных правил.']:['Подмена ответа','Для выбранных приложений RU-app используется подмена ответа. Сам маршрут запроса определяется отдельно.'];
    }
    return [title,'Посмотрите, какой выход выбран для этого запроса.'];
  }
  function render(rows,selected,direct,rest,fallback){
    dismiss();
    const focus=document.activeElement,restore=root.contains(focus)?focus.dataset.rule:null;
    const grouped=new Map();
    for(const data of rows){
      const {r,outcome}=data;
      const hops=stages(data,direct);
      const bundle=r.bundle||r.sample;
      const exit=outcome==='VPN'?data.server.exit:null;
      const viaKey=JSON.stringify([outcome,exit?.id,exit?.engine]);
      const signature=JSON.stringify([bundle,hops,viaKey,!!r.enabled]);
      if(!grouped.has(signature))grouped.set(signature,{hops,outcome,viaKey,exit,row:data,members:[]});
      grouped.get(signature).members.push(r);
    }
    const grid=el('div','mesh-grid');links=[];
    let index=1;
    function lane(outcome,groups,other=false,exit=null){
      const start=index,tone=tones[outcome];
      const sink=el('button','mesh-sink');
      const final=destination(outcome,exit);
      const restExplanation=direct?'Сейчас туннель отключён. Все запросы идут через обычную сеть.':
        'Сюда попадает любой запрос, для которого не нашлось подходящего правила. Можно выбрать VPN, прямой выход или блокировку.';
      const endReason=outcome==='VPN'?'Сайт видит адрес сервера «'+exit.name+'». Соединение обслуживает '+exit.engine+'. Даже в одном городе могут работать разные серверы и движки.':
        outcome==='Блок'?'MCRF останавливает запрос. Соединения с этим адресом не будет. Остальные сайты продолжат открываться по своим правилам.':
        'Телефон обращается к сайту через своего интернет-провайдера. Сайт видит адрес вашей сети.';
      const bindEnd=(target,set)=>{
        const list=set.flatMap(g=>g.members.map(nameOf));
        const who=other?'Остальной трафик':list.length>3?list.slice(0,3).join(', ')+' и ещё '+(list.length-3):list.join(', ');
        bind(target,outcome==='VPN'?'VPN · '+exit.name:outcome,other?restExplanation+' '+endReason:endReason,who+' → '+final,set[0].members[0]?.sample);
      };
      bindEnd(sink,groups);
      sink.dataset.target=tone;
      if(exit){
        sink.dataset.server=exit.id;sink.dataset.engine=exit.engine;
        const badge=el('span','sink-label','VPN');badge.prepend(glyph(1));
        sink.append(badge,el('strong','',exit.name),el('small','',exit.engine));
        sink.title=[exit.name,exit.protocol,exit.engine].filter(Boolean).join(' · ');
      }else sink.append(glyph(tone==='direct'?12:-1),el('span','',outcome));
      for(const {members,hops,row} of groups){
        const track=el('div','mesh-track');
        track.dataset.target=tone;
        const src=el('div','mesh-source');
        src.style.gridRow=index;src.dataset.target=tone;
        if(other){
          const restButton=el('button','','Остальной трафик');
          restButton.className='mesh-rest';
          bind(restButton,'Если правило не нашлось',restExplanation,final);
          src.append(restButton);
        }
        for(const r of members){
          const name=nameOf(r);
          const b=el('button','',name);
          if(r.onlyApp&&r.key){
            b.replaceChildren(el('small','',r.onlyApp),el('span','',(r.reverse?'Кроме ':'')+(r.preset||r.key)));
          }
          b.type='button';b.dataset.rule=r.sample;
          b.setAttribute('aria-pressed',String(r.sample===selected));
          b.setAttribute('aria-label',name+' → '+outcome);
          const data=rows.find(item=>item.r===r);
          bind(b,name,origin(data,direct),final,r.sample,true,data.compare);
          src.append(b);
        }
        const mid=el('div','mesh-hops');
        mid.style.gridRow=index++;mid.dataset.target=tone;
        if(hops.length>3)mid.classList.add('many');
        if(hops.length===1)mid.classList.add('one');
        if(hops.length){
          const captions=hops.map(([,text])=>text);
          mid.title=captions.join(' → ');
        }
        for(const [id,title] of hops){
          const hop=el('button','mesh-hop');
          hop.type='button';hop.dataset.hop=id;hop.append(glyph(id),el('span','',id===8&&row.hit?.onlyApp?'Приложение':title));
          const [name,description]=annotation(id,title,row,members);
          hop.setAttribute('aria-label',name);
          bind(hop,name,description,final,members[0]?.sample,false,()=>row.compare?.(id));
          mid.append(hop);
        }
        const mobileSink=index===start+1?sink:sink.cloneNode(true);
        if(mobileSink!==sink){mobileSink.classList.add('mobile-only');bindEnd(mobileSink,[{members}])}
        track.append(src,mid,mobileSink);
        grid.append(track);
        links.push({source:src,mid,sink,mobileSink,tone});
      }
      sink.style.gridRow=start+' / '+index;
    }
    for(const outcome of ['Напрямую','VPN','Блок']){
      const groups=[...grouped.values()].filter(g=>g.outcome===outcome);
      const outputs=new Map();
      for(const row of groups){
        if(!outputs.has(row.viaKey))outputs.set(row.viaKey,[]);
        outputs.get(row.viaKey).push(row);
      }
      for(const bucket of outputs.values())lane(outcome,bucket,false,bucket[0].exit);
    }
    const tail=[];
    if(rest==='VPN'){
      if(fallback.bs)tail.push([4,fallback.group==='БС'?'Найдены БС':'Обычная сеть']);
      if(fallback.auto)tail.push([5,fallback.ordered?'По порядку':'По задержке']);
    }
    lane(rest,[{members:[],hops:tail,row:{hit:{},server:fallback}}],true,rest==='VPN'?fallback.exit:null);
    root.replaceChildren(lines,grid,note);
    if(restore)grid.querySelector('[data-rule="'+restore+'"]')?.focus({preventScroll:true});
    draw();
  }
  new ResizeObserver(()=>{position();draw()}).observe(root);
  return {render,draw,dismiss};
}
