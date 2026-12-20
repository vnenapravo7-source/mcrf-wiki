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
    return {bs,auto,group,ordered,exit,detect,pick};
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
  note.id='meshNote';note.hidden=true;note.setAttribute('role','status');
  let anchor=null;
  function dismiss(){
    anchor?.setAttribute('aria-expanded','false');
    anchor=null;note.hidden=true;
  }
  function explain(button,title,description){
    if(anchor===button){dismiss();return}
    dismiss();anchor=button;
    button.setAttribute('aria-expanded','true');
    note.replaceChildren(el('strong','',title),el('span','',description));
    note.hidden=false;
    const rect=button.getBoundingClientRect(),box=root.getBoundingClientRect();
    const x=(rect.right+rect.left)/2-box.left-note.offsetWidth/2;
    note.style.left=Math.max(0,Math.min(x,box.width-note.offsetWidth))+'px';
    const above=rect.top-note.offsetHeight-12;
    const top=above>=Math.max(72,box.top)?above:rect.bottom+12;
    note.style.top=Math.max(0,top-box.top)+'px';
  }
  document.addEventListener('pointerdown',e=>{if(anchor&&!anchor.contains(e.target))dismiss()});
  root.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
  root.addEventListener('focusout',e=>{if(anchor===e.target)dismiss()});
  function annotation(id,title,row,members){
    const {hit,server,r}=row;
    if(!hit){
      const reason={
        'Источник исключён':'Выбранный приоритет отключает правила из источника «'+r.src+'».',
        'Другая сеть':'Правило действует в сети «'+r.net+'».',
        'Вне расписания':'Время запроса вне интервала '+(r.from||'00:00')+'–'+(r.to||'24:00')+'.',
        'Другой день недели':'Дни действия правила · '+r.days+'.',
        'Отключено':'Правило выключено в списке маршрутов.'
      }[title];
      return [title,(reason?reason+' ':'')+'Других совпадений нет. Действует настройка «Остальной трафик».'];
    }
    const names=members.includes(hit)?members.map(r=>r.key).join(', '):hit.key;
    switch(id){
      case 2:return [title,'Вне интервала MCRF пропустит правило и продолжит поиск совпадений.'];
      case 3:return ['Сеть · '+title,'При смене типа сети это правило перестанет подходить.'];
      case 4:return ['Автоопределение БС',server.detect+' Выбор конкретного сервера настраивается отдельно.'];
      case 5:return ['Автовыбор сервера',server.pick+' Задержки в примере условные.'];
      case 6:return [title,'Первый сервер принимает соединение. Сайт видит адрес следующего сервера — '+server.exit.name+'.'];
      case 7:return ['Anubis','Открытие приложения запускает VPN. Куда пойдёт запрос, определяют правила маршрутизации.'];
      case 8:return hit.onlyApp&&hit.key?['Приложение · '+hit.onlyApp,'Должны совпасть и приложение, и адрес. Запрос из другого приложения не подходит.']:hit.onlyApp?['Приложение · '+hit.onlyApp,'Правило действует для всех адресов этого приложения.']:['По приложению',names+'. Правило приложения имеет приоритет над правилами сайтов в этой группе.'];
      case 9:return hit.preset&&title==='Пресет'?['Пресет · '+hit.preset,'На схеме проверяется пример адреса '+names+'. Полный список доступен в приложении.']:title.startsWith('DNS')?[title,'Для совпавших запросов назначен отдельный DNS. Он отвечает за поиск адреса сайта.']:['Проверка адреса',names+'. '+(hit.reverse?'Совпадения исключаются.':'Достаточно одного совпадения.')];
      case 10:return ['Выход · '+server.exit.name,'Профиль закреплён в правиле. Движок — '+server.exit.engine+'. Автовыбор его не меняет.'];
      case 11:return hit.src===title?['Источник · '+title,'В режиме «Только MCRF» это правило пропускается.']:['Подмена ответа','Настройка действует для приложений RU-app.'];
    }
    return [title,''];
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
      const sink=el('div','mesh-sink');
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
        if(other)src.append(el('span','','Остальной трафик'));
        for(const r of members){
          const name=[r.onlyApp,(r.reverse?'Кроме ':'')+(r.preset||r.key||'')].filter(Boolean).join(' · ')||'Весь трафик';
          const b=el('button','',name);
          if(r.onlyApp&&r.key){
            b.replaceChildren(el('small','',r.onlyApp),el('span','',(r.reverse?'Кроме ':'')+(r.preset||r.key)));
          }
          b.type='button';b.dataset.rule=r.sample;
          b.setAttribute('aria-pressed',String(r.sample===selected));
          b.setAttribute('aria-label',name+' → '+outcome);
          b.onclick=()=>choose(r.sample);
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
          hop.setAttribute('aria-label',name);hop.setAttribute('aria-controls',note.id);
          hop.setAttribute('aria-expanded','false');
          hop.onclick=()=>explain(hop,name,description);
          mid.append(hop);
        }
        const mobileSink=index===start+1?sink:sink.cloneNode(true);
        if(mobileSink!==sink)mobileSink.classList.add('mobile-only');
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
  new ResizeObserver(()=>{dismiss();draw()}).observe(root);
  return {render,draw};
}
