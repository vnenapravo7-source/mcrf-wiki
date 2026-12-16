(()=>{
const el=id=>document.getElementById(id),val=id=>el(id).value,idx=id=>el(id).selectedIndex,apps=Array.from(el('app').options,o=>o.text);
const policies=apps.map(()=>0),proxies=[0,1,1,1],types=['Домен и поддомены','IPv4 или подсеть','Приложение'],actions=['Через сервер','Напрямую','Заблокировать'];
let rules=[],paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ip(s){let oct=s.split('.');return oct.length===4&&oct.every(x=>/^\d{1,3}$/.test(x)&&+x<=255)?oct.reduce((n,x)=>n*256+Number(x),0):null}
function domain(s){return s.trim().toLowerCase().replace(/\.$/,'')}
function valid(s){return s.length<=253&&s.split('.').every(p=>/^[a-zа-яё0-9](?:[a-zа-яё0-9-]{0,61}[a-zа-яё0-9])?$/i.test(p))}
function match(r){
 const x=r.text.trim();
 if(r.kind===2)return val('app')===x;
 if(r.kind===0){let d=domain(x),name=domain(val('domain'));return !valid(d)?null:name===d||name.endsWith('.'+d)}
 const [addr,len='32',...extra]=x.split('/'),v=ip(addr),test=ip(val('address').trim());
 if(extra.length||v===null||!/^\d{1,2}$/.test(len)||+len>32)return null;
 return test!==null&&(!+len||(v>>>(32-len))===(test>>>(32-len)))
}
function render(){
 el('rules').replaceChildren();rules.forEach((r,i)=>{
 let row=document.createElement('div');row.className='rule';
 function control(name,items,value,fn){let field=document.createElement(items?'select':'input');field.setAttribute('aria-label',name+' · '+(i+1));if(items)items.forEach(item=>field.add(new Option(item,item)));else field.maxLength=90;field.value=value;field.oninput=()=>{fn(field);draw()};row.append(field)}
 let num=document.createElement('b');num.textContent=i+1;row.append(num);
 control('Условие',types,types[r.kind],f=>{r.kind=f.selectedIndex;r.text=[val('domain')||'example.org',val('address')||'192.0.2.0/24',val('app')][r.kind];render()});
 control('Значение',r.kind===2?apps:null,r.text,f=>r.text=f.value);
 control('Действие',actions,actions[r.action],f=>r.action=f.selectedIndex);
 let ops=document.createElement('div');['↑','↓','×'].forEach((symbol,k)=>{let b=document.createElement('button');b.textContent=symbol;b.title=['Выше','Ниже','Удалить'][k];b.setAttribute('aria-label',b.title+' · '+(i+1));b.disabled=k===0&&i===0||k===1&&i===rules.length-1;b.onclick=()=>{rules.splice(i,1);if(k!==2)rules.splice(i+(k?1:-1),0,r);render()};ops.append(b)});row.append(ops);el('rules').append(row)
 });draw()
}
const icons=['M4 4h16v16H4z M4 9h16 M8 6.5h1','M4 6h16M4 12h16M4 18h16 M9 3v6 M15 9v6 M8 15v6','M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6','M4 18L18 4M6 4h12v12','M4 4l16 16M20 4L4 20'];
function draw(){
 const local=idx('mode')===1,auto=idx('pool')===2;
 el('proxybox').hidden=!local;el('splitbox').hidden=local;el('bsbox').hidden=!auto;
 let t=val('clock'),a=val('from'),b=val('to'),timed=el('useTime').checked,active=!timed||(idx('net')===idx('wifi')&&(a<b?t>=a&&t<b:t>=a||t<b));
 const group=(idx('pool')===1||auto&&idx('bs'))?'БС':'VPN',checks=rules.map(match),first=checks.indexOf(true);
 let action=idx('rest'),label='Остальной трафик',why='Ни одно правило не подошло. Используется действие для остального трафика.',winner=-1;
 let bad=checks.indexOf(null),error=bad>=0?'Исправьте значение в правиле №'+(bad+1):val('address').trim()&&ip(val('address').trim())===null?'Проверьте IPv4 сайта':val('domain').trim()&&!valid(domain(val('domain')))?'Введите домен без https:// и пути':!val('domain').trim()&&!val('address').trim()?'Укажите адрес или домен':timed&&(!a||!b||!t||a===b)?'Укажите время и разные границы расписания':'';
 if(local&&idx('proxy')){action=1;label='Без прокси';why='Приложение не использует локальный прокси. Его запрос не попадает в MCRF.'}
 else if(!local&&idx('split')){action=idx('split')===1?1:0;label=val('split');why='Глобальная настройка для приложения «'+val('app')+'» имеет приоритет над правилами сайтов.'}
 else if(!active){label='Обычный профиль';why=idx('wifi')!==idx('net')?'Сеть не совпадает с условием профиля.':'Сейчас '+t+', вне интервала '+a+'–'+b+'.';why+=' Список правил профиля не применяется.'}
 else if(first>=0){winner=first;let r=rules[first];action=r.action;label='Правило №'+(first+1);why=['Домен совпал с «','Адрес попал в диапазон «','Запрос отправило приложение «'][r.kind]+r.text+'». '+(checks.lastIndexOf(true)>first?'Другие совпадения ниже в списке уже не меняют результат.':'Это первое совпадение в списке.')}
 if(action===0&&auto)why+=' '+(idx('bs')?'По результату проверки выбран сервер БС.':'По результату проверки выбран обычный VPN.');
 Array.from(el('rules').children).forEach((row,i)=>{row.classList.toggle('winner',!error&&winner===i);row.classList.toggle('bad',checks[i]===null)});
 el('result').textContent=error||why;
 let path=el('path');path.replaceChildren();if(error)return;
 path.dataset.out=action;path.classList.toggle('still',paused);
 let names=[[val('app'),val('domain').trim()||val('address')],[label,local?'Локальный прокси':val('net')+' · '+t],[[group+'-сервер','Напрямую','Заблокировано'][action],['Через MCRF','Без туннеля','Запрос остановлен'][action]]];
 names.forEach(([head,sub],i)=>{if(i){let link=document.createElement('div');link.className='wire';path.append(link)}
 let node=document.createElement('div');node.className='point';node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i===2?2+action:i]+'"/></svg><b></b><small></small>';node.children[1].textContent=head;node.children[2].textContent=sub;path.append(node)})
}
function setup(){
 let ex=idx('example');policies.fill(0);proxies.fill(1);proxies[0]=0;
 for(let id of ['app','mode','net','split','pool','rest','proxy','bs'])el(id).selectedIndex=0;
 el('domain').value='yandex.ru';el('address').value='';el('clock').value='10:00';el('from').value='09:00';el('to').value='18:00';el('wifi').selectedIndex=0;
 el('timed').open=el('useTime').checked=ex===1;
 rules=[{kind:0,text:'yandex.ru',action:1},{kind:2,text:'Браузер',action:0}];
 if(ex===1){el('rest').selectedIndex=1;rules=[{kind:2,text:'Браузер',action:0}]}
 if(ex===2){el('pool').selectedIndex=2;el('bs').selectedIndex=1;el('net').selectedIndex=1;rules=[]}
 if(ex===3){el('domain').value='';el('address').value='192.0.2.8';rules=[{kind:1,text:'192.0.2.0/24',action:2}]}
 if(ex===4){el('mode').selectedIndex=1;rules=[]}
 render()
}
el('example').onchange=setup;el('reset').onclick=()=>{el('example').selectedIndex=0;setup()};
el('add').onclick=()=>{rules.push({kind:0,text:val('domain')||'example.org',action:1});render()};
el('routes').oninput=e=>{if(e.target.closest('#rules'))return;if(e.target.id==='app'){el('split').selectedIndex=policies[idx('app')];el('proxy').selectedIndex=proxies[idx('app')]}policies[idx('app')]=idx('split');proxies[idx('app')]=idx('proxy');draw()};
function motion(){el('motion').textContent=paused?'Запустить анимацию':'Пауза';draw()}
el('motion').onclick=()=>{paused=!paused;motion()};setup();motion()
})();
