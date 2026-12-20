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
    const geometry=links.map(({source,sink,tone})=>{
      const a=source.getBoundingClientRect(),b=sink.getBoundingClientRect();
      const x=a.right-area.left,y=(a.top+a.bottom)/2-area.top;
      const end=b.left-area.left,final=(b.top+b.bottom)/2-area.top;
      const bend=Math.min((end-x)*.35,area.width*(area.width<600?.085:.125));
      return [tone,'M'+x+' '+y+' H'+(end-bend)+' C'+(end-bend*.38)+' '+y+' '+(end-bend*.75)+' '+final+' '+end+' '+final];
    });
    const key=JSON.stringify(geometry);
    if(key===previous)return;
    previous=key;lines.replaceChildren();
    for(const [i,[tone,d]] of geometry.entries()){
      const line=document.createElementNS(ns,'path');line.setAttribute('d',d);line.dataset.target=tone;
      const pulse=line.cloneNode();pulse.classList.add('pulse');
      pulse.style.animationDelay=(-i*.43)+'s';
      lines.append(line,pulse);
    }
  }
  function stages({r,req,hit,server,outcome,reason},direct){
    if(direct)return [];
    const hops=[];
    if(!hit)return [[r.from||r.to?2:r.net!=='Любая'?3:9,reason(r)||'Нет совпадения']];
    if(hit.src!=='MCRF')hops.push([11,hit.src]);
    if(hit.days||hit.from||hit.to){
      const d=hit.days?hit.days+' ':'';
      hops.push([2,d+(hit.from||'00:00')+'–'+(hit.to||'24:00')]);
    }
    if(hit.net!=='Любая')hops.push([3,hit.net]);
    if(outcome==='VPN'){
      if(server.bs)hops.push([4,'Авто-БС · '+server.group]);
      if(server.auto)hops.push([5,'Автовыбор · '+server.dest]);
      if(hit.kind==='Приложение'&&server.auto)hops.push([8,'По имени']);
      if(hit.entry)hops.push([6,hit.entry]);
      if(hit.anubis===req.app&&req.app)hops.push([7,'Anubis']);
      if(hit.exitNode)hops.push([10,hit.exitNode]);
      if(hit.rewrite)hops.push([11,'Подмена']);
    }
    if(!hops.length)hops.push([hit.kind==='Приложение'?8:9,hit.kind==='Приложение'?'По приложению':hit.kind==='Домен'?'По домену':'По IP']);
    return hops;
  }
  function render(rows,selected,direct,rest){
    const focus=document.activeElement,restore=root.contains(focus)?focus.dataset.rule:null;
    const grouped=new Map();
    for(const data of rows){
      const {r,outcome}=data;
      const hops=stages(data,direct);
      const bundle=r.kind==='Приложение'&&r.bundle||r.sample;
      const signature=JSON.stringify([bundle,hops,outcome,!!r.enabled]);
      if(!grouped.has(signature))grouped.set(signature,{hops,outcome,members:[]});
      grouped.get(signature).members.push(r);
    }
    const grid=el('div','mesh-grid');links=[];
    let index=1;
    function lane(outcome,groups,other=false){
      const start=index,tone=tones[outcome];
      const sink=el('div','mesh-sink');
      sink.dataset.target=tone;sink.append(glyph(tone==='vpn'?1:tone==='direct'?12:-1),el('span','',outcome));
      for(const {members,hops} of groups){
        const src=el('div','mesh-source');
        src.style.gridRow=index;src.dataset.target=tone;
        if(other)src.append(el('span','','Остальной трафик'));
        for(const r of members){
          const name=[r.onlyApp,r.key||'Весь трафик'].filter(Boolean).join(' · ');
          const b=el('button','',name);
          b.type='button';b.dataset.rule=r.sample;
          b.setAttribute('aria-pressed',String(r.sample===selected));
          b.setAttribute('aria-label',name+' → '+outcome);
          b.onclick=()=>choose(r.sample);
          src.append(b);
        }
        const mid=el('div','mesh-hops');
        mid.style.gridRow=index++;mid.dataset.target=tone;
        for(const [id,title] of hops){
          const hop=el('div','mesh-hop');
          hop.dataset.hop=id;hop.append(glyph(id),el('span','',title));
          mid.append(hop);
        }
        grid.append(src,mid);
        links.push({source:src,sink,tone});
      }
      sink.style.gridRow=start+' / '+index;grid.append(sink);
    }
    for(const outcome of ['Напрямую','VPN','Блок']){
      const groups=[...grouped.values()].filter(g=>g.outcome===outcome);
      if(groups.length)lane(outcome,groups);
    }
    lane(rest,[{members:[],hops:[]}],true);
    root.replaceChildren(lines,grid);
    if(restore)grid.querySelector('[data-rule="'+restore+'"]')?.focus({preventScroll:true});
    draw();
  }
  new ResizeObserver(draw).observe(root);
  return {render,draw};
}
