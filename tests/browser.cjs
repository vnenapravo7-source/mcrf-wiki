// Manual smoke test. Use an isolated browser context and serve only the public assets.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  html: 'text/html; charset=utf-8', js: 'application/javascript', css: 'text/css',
  mp4: 'video/mp4', webp: 'image/webp', gif: 'image/gif', ttf: 'font/ttf',
  png: 'image/png', svg: 'image/svg+xml', vtt: 'text/vtt'
};

function asset(req, res) {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  const file = path.join(root, name);
  const type = mime[path.extname(name).slice(1)];
  if (!type || !/^(?:[\w-]+\/)?[\w-]+(?:\.ru)?\.\w+$/.test(name) ||
      !fs.statSync(file, {throwIfNoEntry:false})?.isFile() || !fs.realpathSync(file).startsWith(fs.realpathSync(root) + path.sep)) {
    return res.writeHead(404).end();
  }
  const {size} = fs.statSync(file);
  let start=0, end=size-1;
  res.setHeader('content-type', type);
  res.setHeader('accept-ranges', 'bytes');
  if (req.headers.range) {
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if (!range) return res.writeHead(416).end();
    start = +range[1];
    if (range[2]) end = Math.min(end, +range[2]);
    if (end < start) return res.writeHead(416).end();
    res.statusCode = 206;
    res.setHeader('content-range', 'bytes ' + start + '-' + end + '/' + size);
  }
  res.setHeader('content-length', end-start+1);
  const stream=fs.createReadStream(file, {start,end});
  stream.on('error', error=>res.destroy(error));
  stream.pipe(res);
  res.on('close', ()=>stream.destroy());
}

async function check(p, base) {
  const errors = [], media = [];
  p.setDefaultTimeout(7500);
  p.on('pageerror', e=>errors.push(e.message));
  p.on('response', r=>{if (r.status()>=400) errors.push(r.status() + ' ' + r.url())});
  p.on('request', r=>{if (/\.(mp4|gif|webp)\b/.test(r.url())) media.push(r.url())});
  await p.addInitScript(()=>{
    // No OS clipboard writes during a test.
    Object.defineProperty(navigator,'clipboard',{value:{
      async writeText(value){
        if (window.denyClipboard) throw new Error('test fallback');
        window.copied=value;
      }
    }});
  });
  await p.goto(base+'#routes-office');
  await p.waitForSelector('#journey button[aria-pressed=true]');
  assert.match(await p.title(), /Маршрутизация/);
  assert.deepEqual(media.map(url=>new URL(url).pathname), ['/steps/route-layout.webp']);
  assert.equal(await p.textContent('#caseName'),'Почта · mail.office.example → VPN');
  await p.selectOption('#client','Chrome');
  assert.equal(await p.textContent('#caseName'),'Chrome · mail.office.example → Напрямую');
  await p.selectOption('#client','');
  await p.selectOption('#destination','192.168.10.25');
  assert.equal(await p.textContent('#caseName'),'192.168.10.25 → Напрямую');
  await p.selectOption('#viaNet','Дом');
  assert.equal(await p.textContent('#caseName'),'192.168.10.25 → VPN');
  await p.click('#routes .share-link');
  assert.equal(await p.evaluate(()=>window.copied),base+'#routes');
  await p.click('#direct');
  assert.equal(await p.locator('#journey>button').count(),3);
  await p.click('#restore');
  assert.equal(await p.locator('#journey>button').count(),4);


  for(const exit of ['Напрямую','Блок','VPN']){
    await p.selectOption('#restExit',exit);
    assert.equal(await p.textContent('#restEnd span'),exit);
    assert.equal(await p.textContent('#caseName'),'youtube.com → VPN');
    assert(await p.locator('#wires .rest.beam').evaluate(path=>path.getTotalLength()>10));
  }
  await p.click('#direct');
  assert.equal(await p.textContent('#restEnd span'),'Напрямую');
  await p.click('#tunnel');
  assert.equal(await p.textContent('#restEnd span'),'VPN');
  const stages=()=>p.locator('#journey button:visible').evaluateAll(bs=>bs.map(b=>+b.dataset.stage));
  await p.click('#newRule');
  await p.selectOption('#ruleEditor [name=target]','VPN');
  for(const name of ['bs','autoNode','entry','anubis','exitNode','rewrite'])await p.selectOption('#ruleEditor [name='+name+']',{index:1});
  await p.click('#ruleEditor button:first-of-type');
  assert.deepEqual(await stages(),[0,1,6,7,9,10,11,12]); // A fixed exit bypasses automatic selection.
  await p.click('#journey [data-stage="7"]');
  assert.match(await p.textContent('#verdict'),/Chrome/);
  await p.click('#ruleList div:first-child button:first-child');
  await p.selectOption('[name=onlyApp]','Chrome');
  await p.selectOption('[name=net]','Wi-Fi');
  await p.selectOption('#fromChoices','22:00');
  await p.selectOption('#toChoices','05:00');
  await p.click('#ruleEditor button:first-of-type');
  assert.deepEqual(await stages(),[0,1,2,3,6,7,8,9,10,11,12]);
  await p.click('#ruleList div:first-child button:first-child');
  await p.selectOption('[name=exitNode]','');
  await p.selectOption('[name=bs]','БС обнаружены');
  await p.selectOption('[name=autoNode]','По задержке');
  await p.click('#ruleEditor button:first-of-type');
  assert.deepEqual(await stages(),[0,1,2,3,4,5,6,7,8,9,11,12]);
  await p.click('#journey [data-stage="5"]');
  assert.match(await p.textContent('#verdict'),/БС 2 52 мс/);
  await p.selectOption('#atTimeChoices','12:00');
  await p.locator('#atTime').dispatchEvent('change');
  assert.deepEqual(await stages(),[0,1,2,9,12]);
  await p.click('#ruleList div:first-child button:last-child');
  assert.deepEqual(await stages(),[0,1,9,12]);
  await p.click('#newRule');
  assert.equal(await p.inputValue('[name=target]'),'VPN');
  assert((await p.locator('#ruleValue option').count())>=12);
  await p.selectOption('[name=kind]','IPv4 / CIDR');
  await p.selectOption('#ruleValue','192.0.2.0/24');
  await p.selectOption('[name=kind]','Домен');
  await p.selectOption('#ruleValue','*');
  await p.fill('[name=key]','test.example.org');
  await p.selectOption('[name=target]','Напрямую');
  assert(await p.locator('[name=entry]').isHidden());
  await p.click('#ruleEditor button:first-of-type');
  assert.equal(await p.textContent('#caseName'),'Chrome · test.example.org → Напрямую');
  await p.click('#ruleList div:first-child button:first-child');
  assert.equal(await p.inputValue('[name=key]'),'test.example.org');
  await p.click('#restore');
  // Queue a disclosure event in the same turn as a new deep link.
  await p.goto(base+'#faq');
  await p.waitForSelector('.answers summary');
  await p.evaluate(()=>{
    document.querySelector('.answers details').open=true;
    location.hash='routes-proxy';
  });
  await p.waitForSelector('#routes:not([hidden])');
  assert.equal(new URL(p.url()).hash, '#routes-proxy');
  await p.goto(base+'#topic-63');
  await p.waitForSelector('#topic-63[open] .viewer');
  await p.evaluate(()=>{
    document.querySelector('#topic-63').open=false;
    location.hash='routes-bs';
  });
  await p.waitForSelector('#routes:not([hidden])');
  assert.equal(new URL(p.url()).hash, '#routes-bs');

  const counts = await p.evaluate(async()=>{
    const $ = sel=>document.querySelector(sel);
    const all = sel=>[...document.querySelectorAll(sel)];
    const check = (v,reason)=>{if(!v) throw new Error(location.hash+' '+reason)};
    const nextFrame = ()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const visible = el=>el?.getBoundingClientRect().width>0;
    async function until(fn,label){
      const limit=performance.now()+5200;
      while (!fn()){
        check(performance.now()<limit,'Timeout: '+label);
        await nextFrame();
      }
    }
    async function ready(){
      const image=$('.viewer img');
      if (image) await image.decode();
      const video=$('.viewer video');
      if (video) await until(()=>video.readyState>=1 && video.duration>0,'video');
      check(document.documentElement.scrollWidth<=innerWidth+1,'horizontal overflow');
      const marker=$('.viewer .spot');
      if (marker) {
        const rect=marker.getBoundingClientRect(), box=marker.parentElement.getBoundingClientRect();
        check(visible(marker) && rect.x>=box.x-2 && rect.y>=box.y-2 &&
          rect.bottom<=box.bottom+2 && rect.right<=box.right+2, 'target outside screenshot');
      }
    }
    async function visit(slug){
      if (location.hash!=='#'+slug) {
        const event=new Promise(resolve=>window.addEventListener('hashchange',resolve,{once:true}));
        location.hash=slug;
        await event;
      }
      await until(()=>visible($('.viewer')),'demo');
      check(all('.viewer').length===1 && all('main>.view:not([hidden])').length===1,'multiple articles');
      check(all('.drawer[data-open]').length<=1,'multiple open menus');
      await ready();
    }
    let actions=0;
    async function walk(){
      for(let clicks=0;clicks<18;clicks++){
        const target=$('.viewer .spot,.viewer .training-target');
        if(!target)break;
        check(visible(target),'hidden target');
        target.click();
        actions++;
        await ready();
      }
      check($('.finish,.appearance-lab,.viewer video,.viewer .media-frame img,.sim-app,.viewer .article-phone .handset .native-nav button'),'unfinished demonstration');
    }
    const routeTabs=all('#ruleEditor select');
    const chapters=Array.from({length:guides.length},(_,i)=>'topic-'+i);
    let notes=0;const filmSet=[];
    for(const slug of chapters) {
      await visit(slug);
      filmSet.push(...all('.resources a[href^="#clip-"]').map(a=>a.hash.slice(1)));
      for(const button of all('.instructions .step')) {
        button.click();
        await ready();
        check(button.getAttribute('aria-current')==='step','incorrect active step');
      }
      for(const detail of all('.notes details')) {
        detail.open=true;
        await new Promise(resolve=>detail.addEventListener('toggle',resolve,{once:true}));
        await ready();
        await walk();
        notes++;
      }
      const demo=$('.viewer [data-mode=demo]');
      if(demo){demo.click();await ready();await walk()}
    }
    const entries=Object.keys(questions);
    for(const id of entries) {
      await visit('topic-'+id);
      check(all('.answers details[open]').length===1 && $('.answers details[open]').id==='topic-'+id,'wrong FAQ');
      await walk();
    }
    const films=filmSet;
    let gifs=0;
    for(const slug of films){
      await visit(slug);
      check($('.viewer video') && location.hash==='#'+slug,'wrong video');
      const gif=$('.viewer button[data-mode="gif"]:not([hidden])');
      if(gif){gif.click();await ready();gifs++}
    }
    return {chapters:chapters.length, notes, answers:entries.length, films:films.length, gifs, routes:routeTabs.length, actions};
  });
  console.log(counts);
  assert(counts.chapters>=25 && counts.answers>=50 && counts.routes>=6 && counts.films>=32 && counts.gifs===0);
  for (const [phrase,expected] of [
    ['только браузер','topic-120'],['отдельный DNS','topic-116'],
    ['после закрытия приложения','topic-111'],['повторно подобрать выход','topic-117'],
    ['как настроить днс','topic-8'],['что такое бс','topic-3'],
    ['вк тимс','topic-5'],['не грузится яндекс','topic-27'],
    ['как подключить телефон','topic-1'],['почему нет подключения','topic-63'],
    ['реконнект по кругу','topic-64'],['медленный исход','topic-46'],
    ['куда вводить хеши','topic-5'],['как сменить шрифт','clip-fonts-demo'],
    ['как изменить фон','topic-58'],['как включить tun','topic-70']
  ]) {
    await p.fill('#find',phrase);
    const first = await p.locator('#results a').first().getAttribute('href');
    assert.equal(first,'#'+expected,phrase);
  }
  await p.keyboard.press('Escape');
  for (const width of [1440,1024,390,320]) {
    await p.setViewportSize({width,height:840});
    await p.focus('#find');
    await p.fill('#find','как поменять фон');
    await p.click('#results [href="#topic-58"]');
    await p.waitForSelector('#topic-58[open] .viewer img');
    await p.evaluate(()=>document.fonts.ready);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width);
    assert.equal(await p.locator('.answers .share-link').count(),0);
    assert.equal(new URL(p.url()).hash,'#topic-58');
    await p.fill('#find','принтер');
    await p.click('#results [href="#routes-office"]');
    await p.waitForSelector('#journey button[aria-pressed=true]');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'route at '+width);
    await p.goto(base+'#topic-54');
    await p.click('.answers [open] .example-link');
    assert.equal(new URL(p.url()).hash,'#routes-time');
  }
  await p.evaluate(()=>window.denyClipboard=true);
  await p.click('#routes .share-link');
  assert.equal(await p.inputValue('#link-address'),base+'#routes');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#link-dialog',{state:'hidden'});
  await p.goto(base+'#about');
  await p.waitForSelector('#home:not([hidden])');
  assert.equal(await p.locator('#about,#group-lessons,#shortcuts').count(),0);
  assert.equal(await p.locator('.rail-footer a').count(),2);
  await p.goto(base+'#home-windows');
  await p.waitForSelector('#home:not([hidden])');
  await p.locator('#preview').scrollIntoViewIfNeeded();
  await p.waitForSelector('#preview[poster="start-windows.webp"]');
  await p.goto(base+'#topic-70');
  await p.waitForSelector('#topic-70[open] .viewer');
  await p.goto(base+'#routes-time');
  await p.locator('#priority').selectOption({index:1});
  await p.waitForSelector('#caseName:has-text("Напрямую")');
  await p.locator('#priority').selectOption({index:2});
  await p.waitForSelector('#caseName:has-text("VPN")');
  await p.goto(base+'#topic-86');
  const sim=p.locator('.sim-app');
  await sim.getByText('Добавить',{exact:true}).click();
  assert.match(await sim.locator('.sim-error').innerText(),/формат/);
  await sim.getByText('Вставить пример',{exact:true}).click();
  await sim.getByText('Добавить',{exact:true}).click();
  await sim.getByText('Разрешить отдавать HWID').click();
  await sim.getByText('Сохранить').click();
  await sim.getByText('Дом · Подписка').click();
  assert.equal(await sim.getByText('Разрешить отдавать HWID').getAttribute('aria-pressed'),'true');
  await sim.getByText('Удалить подписку',{exact:true}).click();
  await sim.getByText('Удалить',{exact:true}).click();
  assert.equal(await sim.getByText('Дом · Подписка').count(),0);
  await p.goto(base+'#topic-80');
  await p.click('.manual-engine:not(.engine-fit) summary');
  await p.locator('.manual-engine:not(.engine-fit) select').first().selectOption('sing-box');
  await p.locator('.manual-engine:not(.engine-fit) select').last().selectOption('arm64-v8a');
  assert.match(await p.getAttribute('.manual-engine:not(.engine-fit) .download-apk','href'),/mcrf-engine-sing-box-arm64-v8a-release.apk$/);
  await p.goto(base+'#topic-85');
  await p.click('.spot');
  await p.click('.alternative[title="Не обновляется подписка"]');
  await p.waitForSelector('#topic-94[open]');
  await p.setViewportSize({width:1366,height:768});
  await p.goto(base+'#home');
  await p.waitForSelector('#group-os-0:not([inert])');
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[1920,1080],[1366,768],[1280,720],[1024,768]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(380);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight),0,'home overflow '+width);
  }
  await p.setViewportSize({width:1366,height:768});
  const android=p.locator('[aria-controls="group-os-0"]');
  await p.evaluate(()=>document.querySelector('#group-os-0>div').scrollTop=900);
  await android.click();await p.waitForTimeout(350);
  await android.click();await p.waitForTimeout(380);
  assert.equal(await p.evaluate(()=>document.querySelector('#group-os-0>div').scrollTop),0);
  async function routeSettings(){
    await p.click('#routeMesh .mesh-rest');
    await p.click('#meshNote #routeSettings');
  }
  await p.goto(base+'#routes');
  await p.waitForSelector('#routeMesh button');
  assert.equal(await p.locator('#routeTools').isVisible(),false);
  await routeSettings();
  for(const [index,domain,first,second] of [[0,'youtube.com','VPN','Напрямую'],[1,'yandex.ru','Напрямую','VPN'],[2,'web.telegram.org','Напрямую','VPN'],[3,'github.com','Напрямую','VPN']]){
    await p.selectOption('#cases',String(index));
    await p.selectOption('#priority',{index:0});
    assert.equal(await p.textContent('#caseName'),domain+' → '+first);
    await p.locator('#conditions button').nth(1).click();
    assert.equal(await p.textContent('#caseName'),domain+' → '+second);
    assert.equal(await p.locator('#recipe li').count(),3);
  }
  await p.selectOption('#restExit','Блок');
  assert.equal(await p.textContent('#caseName'),'github.com → Блок');
  assert.equal(await p.textContent('#restEnd span'),'Блок');
  assert.equal(await p.locator('#conditions button').count(),2);
  await p.click('#restore');
  assert.equal(await p.locator('#destination option').count(),20);
  for(const field of ['client','atTime','viaNet'])assert.equal(await p.inputValue('#'+field),'');
  await p.selectOption('#destination','');
  await p.click('#trace button');
  assert.equal(await p.textContent('#caseName'),'Весь трафик → VPN');
  await p.selectOption('#destination','other');
  await p.fill('#addressInput','demo.example');
  await p.click('#trace button');
  assert.equal(await p.textContent('#caseName'),'demo.example → VPN');
  await p.selectOption('#destination','example.org');
  await p.click('#trace button');
  assert.equal(await p.textContent('#caseName'),'example.org → VPN');
  for(const i of [0,1,9,12]){
    assert.equal(await p.getAttribute('#journey [aria-pressed=true]','data-stage'),String(i));
    await p.click('#nextHop');
  }
  await p.click('#newRule');
  await p.selectOption('#ruleEditor [name=target]','Напрямую');
  await p.click('#ruleEditor button:first-of-type');
  assert.equal(await p.textContent('#caseName'),'example.org → Напрямую');
  assert.equal(await p.locator('#journey button:visible').count(),4);
  await p.click('#newRule');
  await p.selectOption('#ruleEditor [name=kind]',{label:'Приложение'});
  await p.selectOption('#ruleValue','Chrome');
  await p.selectOption('#ruleEditor [name=target]',{label:'Блок'});
  await p.click('#ruleEditor button:first-of-type');
  assert.match(await p.textContent('#caseName'),/Блок$/);
  await p.locator('#ruleList button[aria-pressed]').first().click();
  assert.match(await p.textContent('#caseName'),/Напрямую$/);
  await p.click('#restore');
  for(let i=0;i<25;i++){
    await p.goto(base+'#topic-'+i);
    await p.click('[data-mode=practice]');
    if(i===11){
      const inArticle=p.locator('.viewer .article-phone');
      await inArticle.locator('.handset').waitFor();
      const steps=await p.locator('.instructions .step').all();
      assert.equal(steps.length,3);
      for(const [j,btn] of steps.entries()){
        await btn.click();
        await inArticle.locator('[aria-label="'+['Инвайт-код','Страна выхода','TGWS Proxy'][j]+'"]').waitFor();
        assert.equal(await btn.getAttribute('aria-current'),'step');
      }
      await inArticle.locator('.native-nav [aria-label="Маршруты"]').click();
      await inArticle.locator('.handset-routes').waitFor();
      continue;
    }
    await p.waitForSelector('.sim-app .sim-body button,.sim-app .sim-body select');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'practice overflow '+i);
    for(const btn of await p.locator('.instructions .step').all()){
      await btn.click();
      assert.equal(await btn.getAttribute('aria-current'),'step','practice step '+i);
      assert.equal(await p.locator('.sim-app').count(),1);
    }
    await p.locator('.sim-nav button').nth(2).click();
    await p.locator('.sim-body').getByText('＋ Добавить правило',{exact:true}).click();
    await p.selectOption('.sim-body .sim-condition','github.com');
    await p.locator('.sim-body').getByText('Сохранить',{exact:true}).click();
    await p.locator('.sim-body').getByText('github.com → Напрямую',{exact:true}).click();
    await p.locator('.sim-body').getByText('Удалить',{exact:true}).click();
    if(i===7){
      await p.locator('.sim-body').getByText('Проверить правила на схеме').click();
      await p.waitForSelector('#routes:not([hidden])');
      assert.match(await p.textContent('#caseName'),/youtube.com/);
    }
  }
  await p.goto(base+'#topic-120');
  await p.getByText('Пример · только Chrome через VPN',{exact:true}).click();
  await p.waitForSelector('#journey [data-stage="8"]');
  assert.match(await p.textContent('#caseName'),/Chrome.*VPN$/);
  assert.equal(await p.textContent('#restEnd span'),'Напрямую');
  await p.selectOption('#client','Firefox');
  assert.match(await p.textContent('#caseName'),/Firefox.*Напрямую$/);
  for(const [key,expected] of [['browser','VPN'],['evening','VPN'],['range','Напрямую'],['deny','Напрямую'],['night','VPN']]){
    await p.goto(base+'#routes-'+key);
    await p.waitForFunction(k=>document.querySelector('#cases').value===k,key);
    assert((await p.textContent('#caseName')).endsWith('→ '+expected),key);
    assert.match(await p.textContent('#routeReason'),/Сработало правило/);
  }
  await p.selectOption('#atTimeChoices','01:00');
  for(const [day,result] of [['Пн','VPN'],['Сб','Напрямую'],['Вс','VPN']]){
    await p.selectOption('#atDay',day);
    assert((await p.textContent('#caseName')).endsWith('→ '+result),'overnight '+day);
  }
  await p.goto(base+'#topic-121');
  await p.waitForSelector('.answers .engine-fit');
  await p.selectOption('.answers .engine-fit select:last-of-type','ARMv7');
  assert.equal(await p.locator('.answers .engine-fit a').count(),0);
  await p.selectOption('.answers .engine-fit select:first-of-type','VLESS / REALITY');
  assert.equal(await p.locator('.answers .engine-fit a').count(),1);
  await p.selectOption('.answers .engine-fit select:last-of-type','ARM64');
  assert.equal(await p.locator('.answers .engine-fit a').count(),3);
  assert(await p.evaluate(()=>[...document.querySelectorAll('.answers .engine-fit a')].every(a=>Object.values(downloads).some(files=>files.ARM64===a.href))));
  await p.goto(base+'#topic-122');
  await p.waitForSelector('.share-map');
  assert.match(await p.textContent('.share-map'),/127[.]0[.]0[.]1/);
  await p.locator('.answers .sim-body').getByText('Разрешить подключения других устройств').click();
  assert.match(await p.textContent('.share-map'),/192[.]0[.]2[.]1/);
  await p.locator('.answers .sim-body').getByText('Обновить адрес').click();
  assert.match(await p.textContent('.share-map'),/192[.]0[.]2[.]2/);
  await p.goto(base+'#downloads');
  await p.waitForSelector('#files a');
  assert.equal(await p.locator('#files a').count(),30);
  for(const width of [320,390,1366]){
    await p.setViewportSize({width,height:844});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'files overflow');
  }
  await p.goto(base+'#app');
  await p.waitForSelector('.play-pages button');
  const androidScreens=await p.locator('.play-pages button').count();
  assert(androidScreens>=77);
  await p.evaluate(async()=>{
    for(const b of document.querySelectorAll('.play-pages button')){
      b.click();
      const img=document.querySelector('.play-frame img');
      const live=document.querySelector('.play-frame .handset');
      if(!live||img)throw Error('Missing interactive screen '+b.dataset.file);
      if(!live.querySelector('.native-nav button')||!live.clientHeight)throw Error('Missing controls '+b.textContent);
      if(live.querySelector('.glass')&&!live.querySelector('.native-nav').inert)throw Error('Navigation behind dialog '+b.dataset.file);
      if(/<\/?(p|strong|br)>/i.test(live.innerText))throw Error('HTML in text '+b.dataset.file);
      const phone=live.closest('.phone-shot');
      phone.scrollIntoView({block:'center',behavior:'instant'});
      const topLayer=[...phone.querySelectorAll('.glass')].at(-1)||phone;
      for(const field of topLayer.querySelectorAll('select.screen-field,input.screen-field,.live-area,.real-toggle,.live-input:not([hidden])')){
        if(topLayer!==phone||field.closest('.device-page'))field.scrollIntoView({block:'center',behavior:'instant'});
        const box=field.getBoundingClientRect();
        const top=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
        if(!field.contains(top))throw Error('Blocked control '+b.dataset.file+' '+field.title+' by '+top?.title);
      }
    }
  });
  await p.click('[data-file="dns"]');
  const dnsProvider=p.locator('.handset [aria-label="DNS трафика VPN"]');
  const dnsProtocol=p.locator('.handset [aria-label="Протокол · DNS трафика VPN"]');
  await dnsProvider.selectOption('AdGuard');
  await dnsProtocol.selectOption('DoQ');
  await dnsProvider.selectOption('Google');
  assert.equal(await dnsProtocol.locator('option[value="DoQ"]').count(),0);
  assert.notEqual(await dnsProtocol.inputValue(),'DoQ');
  await p.click('[data-file="invite"]');
  await p.fill('.handset [aria-label="Инвайт-код"]','123456');
  await p.click('.handset [aria-label="Привязать"]');
  await p.click('.handset [aria-label="Отвязать"]');
  await p.locator('.handset [aria-label="Отвязать"]').last().click();
  await p.waitForSelector('.handset [aria-label="Инвайт-код"]');
  await p.click('[data-file="panelmenu"]');
  await p.click('.edge-tools [aria-label="Закрыть панель"]');
  assert.equal(await p.locator('.edge-tab').isVisible(),true);
  await p.click('.edge-tab');
  await p.click('.edge-tools [aria-label="Помощник"]');
  assert.match(await p.textContent('.play-frame .handset'),/Guard/);
  await p.click('.support-window [aria-label="Guard"]');
  assert.match(await p.textContent('.guard-window'),/DNS · Google/);
  await p.click('.guard-window [aria-label="Закрыть"]');
  assert.equal(await p.locator('.support-window').count(),1);
  await p.click('[data-file="sub-1"]');
  await p.click('.handset .power');
  assert.equal(await p.getAttribute('.handset .power','aria-pressed'),'true');
  await p.click('.handset .power');
  assert.equal(await p.getAttribute('.handset .power','aria-pressed'),'false');
  await p.click('[data-file="warp"]');
  await p.click('.handset [aria-label="Все страны"]');
  await p.selectOption('.handset [aria-label="Страна выхода"]','Польша');
  await p.selectOption('.handset [aria-label="Протокол"]','AmneziaWG');
  await p.click('.handset [aria-label="Создать WARP / найти выход"]');
  await p.click('.handset [aria-label="Принять и зарегистрировать"]');
  await p.click('.handset [aria-label="Перейти к серверам"]');
  assert.match(await p.textContent('.network-list'),/WARP · Польша/);
  await p.click('[data-file="rule"]');
  await p.click('.rule-sheet [aria-label="Пресеты"]');
  await p.fill('.rule-sheet [aria-label="Поиск сервиса"]','github');
  await p.click('.preset-choices [aria-label="GitHub"]');
  await p.click('.rule-sheet [aria-label="Сохранить"]');
  assert.match(await p.textContent('.native-rules'),/github.com/);
  await p.reload();
  await p.waitForSelector('.play-frame .handset');
  await p.click('[data-file="sub-1"]');
  await p.locator('.play-frame button[aria-label*="Подписк"]').first().click();
  assert.equal(await p.textContent('.play-live'),'Подписки');
  await p.click('[data-file="auto"]');
  const sw=p.locator('.auto-sheet [aria-label=Автовыбор]');
  const prior=await sw.getAttribute('aria-pressed');
  await sw.click();
  assert.notEqual(await sw.getAttribute('aria-pressed'),prior);
  await p.click('[data-file="settings"]');
  await p.click('[data-file="auto"]');
  assert.notEqual(await sw.getAttribute('aria-pressed'),prior);
  const phoneClick=name=>p.locator('.play-frame .live-area[aria-label="'+name+'"]').click({timeout:4000});
  await p.click('[data-file="routes"]');
  await phoneClick('Добавить группу');
  await p.fill('.route-group-dialog input','Работа');
  await p.click('.route-group-dialog button:last-child');
  assert.match(await p.textContent('.live-area[aria-label="Правила"]'),/0$/);
  await phoneClick('Изменить группу');
  await p.fill('.route-group-dialog input','Офис');
  await p.click('.route-group-dialog button:last-child');
  await phoneClick('Группа маршрутов');
  await p.click('.choice-sheet [aria-label=VPN]');
  assert.match(await p.textContent('.live-area[aria-label="Правила"]'),/1$/);
  await phoneClick('Группа маршрутов');
  await phoneClick('Офис');
  await phoneClick('Остальной трафик');
  await p.click('.choice-sheet [aria-label=Напрямую]');
  assert.match(await p.textContent('.live-area[aria-label="Остальной трафик"]'),/Напрямую/);
  await phoneClick('Новое правило');
  await phoneClick('Свой список');
  await p.fill('.play-frame textarea','example.org');
  await phoneClick('Выход маршрута');
  await p.click('.choice-sheet [aria-label=VPN]');
  await phoneClick('Сохранить');
  await phoneClick('Anubis');
  await p.locator('.auto-sheet').getByText('Chrome',{exact:true}).click();
  await p.selectOption('.auto-sheet [aria-label="Сеть Anubis"]','Выбранные сети Wi-Fi');
  await p.click('.auto-sheet [aria-label="Дом"]');
  await phoneClick('Готово');
  await p.getByRole('button',{name:'Проверить на схеме'}).click();
  await p.waitForSelector('#journey [data-stage="9"]');
  await p.selectOption('#viaNet','Работа');
  assert.equal(await p.locator('#journey [data-stage="7"]').count(),0);
  await p.selectOption('#viaNet','Дом');
  await p.waitForSelector('#journey [data-stage="7"]');
  assert.equal(await p.textContent('#restEnd span'),'Напрямую');
  assert.equal(await p.textContent('#caseName'),'Chrome · example.org → VPN');
  await p.selectOption('#client','Firefox');
  assert.equal(await p.locator('#journey [data-stage="7"]').count(),0);
  await p.goto(base+'#app');
  await p.click('[data-file="add-link"]');
  await phoneClick('Добавить');
  await p.waitForSelector('.play-frame .sim-app');
  assert.equal(await p.textContent('.play-live'),'Подписка');
  const screenSelect=(label,value)=>p.locator('.play-frame select[aria-label="'+label+'"]').selectOption(value);
  await p.click('[data-file="dns"]');
  await screenSelect('DNS прямого выхода','Google');
  await p.click('[data-file="dns-after"]');
  assert.equal(await p.inputValue('.play-frame select[aria-label="DNS прямого выхода"]'),'Google');
  await p.click('[data-file="vk"]');
  await p.check('.play-frame input[value="Аккаунт VK"]');
  await p.click('[data-file="times"]');
  await screenSelect('Ограничить сеть','Дом');
  await screenSelect('День недели','Будни');
  await screenSelect('Начало интервала','08:30');
  await screenSelect('Конец интервала','Вручную…');
  await p.fill('.play-frame input[aria-label="До"]','19:15');
  await phoneClick('Сохранить');
  await p.click('[data-file="times"]');
  for(const [key,value] of [['Начало интервала','08:30'],['Конец интервала','19:15'],['День недели','Будни'],['Ограничить сеть','Дом']]){
    assert.equal(await p.inputValue('.play-frame select[aria-label="'+key+'"]'),value);
  }
  await p.click('[data-file="routes"]');
  await screenSelect('Сервер входа','Берлин');
  await screenSelect('Сервер выхода','Стокгольм');
  await phoneClick('Новое правило');
  await phoneClick('Свой список');
  await screenSelect('Добавить адрес','github.com');
  assert.equal(await p.inputValue('.play-frame textarea'),'github.com');
  await phoneClick('Сохранить');
  await p.locator('#playground').getByText('Проверить на схеме',{exact:true}).click();
  await p.waitForSelector('#journey [data-stage="6"]');
  assert.match(await p.textContent('#caseName'),/github.com → VPN/);
  assert.equal(await p.inputValue('#atTimeChoices'),'08:30');
  await p.click('#ruleList div:first-child button:first-child');
  assert.equal(await p.inputValue('#ruleEditor [name=exitNode]'),'Стокгольм');
  await p.goto(base+'#app');
  await p.click('[data-file="sub-1"]');
  await p.click('.network-list [aria-label="Настройки подписки demo"]');
  await p.locator('.sheet-inside').getByLabel('Название',{exact:true}).fill('Филиал');
  await p.locator('.sheet-inside').getByText('Сохранить',{exact:true}).click();
  await p.click('[data-file="settings"]');
  await phoneClick('Создать резервную копию');
  await phoneClick('Сброс настроек');
  await p.locator('.sheet-inside').getByText('Сбросить демо').click();
  await phoneClick('Открыть резервную копию');
  await p.locator('.sheet-inside').getByText('Открыть',{exact:true}).click();
  await p.click('[data-file="sub-1"]');
  await p.waitForSelector('[aria-label="Настройки подписки Филиал"]');
  await p.click('[data-file="assistant"]');
  await phoneClick('Помощник');
  await p.locator('.sheet-inside input').fill('подсети');
  await p.waitForSelector('.sheet-inside [href="#topic-131"]');
  await p.click('[data-file="routes"]');
  await phoneClick('Временные правила');
  await p.locator('.sheet-inside').getByText('Добавить временное правило').click();
  await p.locator('.sheet-inside').getByText('Проверить на схеме').click();
  await p.waitForSelector('#ruleRows .winner');
  assert.match(await p.textContent('#ruleRows .winner'),/Временное.*youtube.com.*Напрямую/);
  await p.goto(base+'#app');
  await p.click('[data-file="extra-modules"]');
  await phoneClick('WDTT');
  await p.locator('.handset .phone-popup [aria-label="Установить"]').click();
  assert.match(await p.textContent('.module-line [aria-label="WDTT"]'),/Установлен/);
  await phoneClick('Steer');
  await p.locator('.handset .phone-popup [aria-label="Установить"]').click();
  await phoneClick('Steer');
  await p.locator('.handset .phone-popup [aria-label="Сделать основным"]').click();
  await p.click('[data-file="bs"]');
  const bsPanel=p.locator('.device-page');
  await bsPanel.locator('[aria-label="Проверочный сайт 1"]').fill('https://example.org/');
  await bsPanel.locator('[aria-label="Сохранить сайты"]').click();
  assert.match(await bsPanel.textContent(),/Укажите домен/);
  await bsPanel.locator('[aria-label="Проверочный сайт 1"]').fill('example.org');
  await bsPanel.locator('[aria-label="Сохранить сайты"]').click();
  assert.match(await bsPanel.textContent(),/Сохранено в демо/);
  await p.goto(base+'#routes-mix');
  await p.waitForSelector('#routeMesh button');
  const mesh=p.locator('#routeMesh');
  const member=name=>mesh.getByRole('button',{name:name+' →',exact:false});
  assert.equal(await mesh.locator('.mesh-source:has([data-rule])').count(),5);
  assert.equal(await mesh.locator('.mesh-source [data-rule]').count(),10);
  assert.equal(await mesh.locator('path.pulse').count(),6);
  assert.equal(await mesh.locator('.mesh-sink').last().textContent(),'Напрямую');
  assert.equal(await p.locator('#journey').isVisible(),false);
  for(const name of ['СберБанк','Т-Банк','ВТБ'])assert.match(await member(name).getAttribute('aria-label'),/Напрямую$/);
  for(const name of ['YouTube','Telegram','Meta','Chrome · github.com','Discord · discord.com'])assert.match(await member(name).getAttribute('aria-label'),/VPN$/);
  assert.deepEqual(await mesh.locator('[data-rule="4"]').evaluate(b=>[...b.parentElement.nextElementSibling.children].map(c=>+c.dataset.hop)),[4,5,7,8,9]);
  const hopsOf=async name=>member(name).evaluate(b=>[...b.parentElement.nextElementSibling.children].map(c=>+c.dataset.hop));
  assert.deepEqual(await hopsOf('Discord · discord.com'),[2,3,7,8,9,10]);
  assert.deepEqual(await hopsOf('github.com'),[11,6,8,9,10,9]);
  assert.equal(await mesh.locator('[data-server="Берлин · WDTT"]').getAttribute('data-engine'),'WDTT');
  assert.equal(await mesh.locator('[data-server="Берлин"]').getAttribute('data-engine'),'Steer');
  await routeSettings();
  for(const [bs,mode,hops] of [['','По задержке',[5,7,8,9]],['БС обнаружены','',[4,7,8,9]],['','',[7,8,9]],['БС обнаружены','По задержке',[4,5,7,8,9]]]){
    await p.selectOption('#mixBS',bs);await p.selectOption('#mixAuto',mode);
    assert.deepEqual(await hopsOf('Telegram'),hops);
    assert.deepEqual(await hopsOf('github.com'),[11,6,8,9,10,9]);
  }
  await p.selectOption('#restExit','VPN');
  assert.match(await mesh.locator('.mesh-sink').last().textContent(),/БС 2/);
  assert.deepEqual(await mesh.locator('.mesh-hops').last().evaluate(el=>[...el.children].map(c=>+c.dataset.hop)),[4,5]);
  await p.selectOption('#restExit','Напрямую');
  assert.equal(await mesh.locator('.mesh-hops').last().locator('button').count(),0);
  await p.click('#closeRoute');
  await mesh.locator('[data-hop="5"]').first().click();
  assert.match(await mesh.textContent('#meshNote'),/БС 2/);
  await p.keyboard.press('Escape');
  assert.equal(await mesh.locator('#meshNote').isVisible(),false);
  await member('Discord · discord.com').click();
  await p.click('#meshNote #routeSettings');
  await p.click('#inspectPath');
  assert.deepEqual(await stages(),[0,1,2,3,7,8,9,10,12]);
  await p.selectOption('#atTimeChoices','12:00');
  assert.match(await p.textContent('#routeReason'),/Вне расписания.*Напрямую/);
  assert.match(await member('Discord · discord.com').getAttribute('aria-label'),/Напрямую$/);
  await p.selectOption('#restExit','VPN');
  assert.equal(await mesh.locator('.mesh-sink').last().getAttribute('data-target'),'vpn');
  assert.match(await p.textContent('#routeReason'),/Вне расписания.*VPN/);
  await p.selectOption('#restExit','Напрямую');
  await p.selectOption('#atTimeChoices','20:00');
  await p.selectOption('#viaNet','Мобильная');
  assert.match(await p.textContent('#routeReason'),/Другая сеть/);
  await p.selectOption('#viaNet','Wi-Fi');
  await p.click('#inspectPath');
  await p.selectOption('#priority',{index:2});
  assert.match(await member('github.com').getAttribute('aria-label'),/Напрямую$/);
  await p.selectOption('#priority',{index:0});
  await p.click('#closeRoute');
  await member('Telegram').click();
  await p.click('#meshNote #routeSettings');
  await p.selectOption('#mixBS','БС обнаружены');
  assert.match(await p.textContent('#mixInfo'),/→ БС 2/);
  await p.selectOption('#mixAuto','По порядку');
  assert.match(await p.textContent('#mixInfo'),/→ БС 1/);
  await p.click('#direct');
  assert.equal(await mesh.locator('.mesh-source:has([data-rule])[data-target=direct]').count(),5);
  await p.click('#tunnel');
  await p.click('#closeRoute');
  const prevSize=p.viewportSize();
  for(const width of [320,390,768,1024,1280,1600]){
    await p.setViewportSize({width,height:840});
    await p.waitForTimeout(100);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.equal(await p.locator('#routeTools:visible,#meshPolicy:visible,#routeModes:visible,#routes .share-link:visible,.case-study:visible,#routes .fine:visible').count(),0);
    assert(await mesh.evaluate(el=>el.closest('#routes').getBoundingClientRect().bottom-el.getBoundingClientRect().bottom<45));
    await routeSettings();
    assert(await p.locator('#routeSheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'dialog overflow '+width);
    await p.click('#closeRoute');
    await mesh.evaluate(el=>{
      const vertical=el.clientWidth<=744;
      for(const src of el.querySelectorAll('.mesh-source')){
        const controls=[...src.children].map(c=>c.getBoundingClientRect());
        for(let i=1;i<controls.length;i++)if(controls[i].top-controls[i-1].bottom<8)throw Error('Sources too close');
        const mid=src.nextElementSibling;
        if(!vertical)continue;
        const boxes=[src,...mid.children,mid.nextElementSibling].map(n=>n.getBoundingClientRect());
        for(let i=1;i<boxes.length;i++)if(boxes[i].top<boxes[i-1].bottom-1)throw Error('Expected downward route');
      }
    });
    assert.deepEqual(await mesh.evaluate(el=>{
      const labels=[...el.querySelectorAll('.mesh-hop span,.mesh-source button,.mesh-sink')];
      const rects=labels.map(l=>l.getBoundingClientRect());
      return labels.filter((l,i)=>rects.some((r,j)=>i!==j&&r.left<rects[i].right&&r.right>rects[i].left&&r.top<rects[i].bottom&&r.bottom>rects[i].top)).map(l=>l.textContent);
    }),[],'Overlapping mesh labels at '+width);
  }
  await p.setViewportSize({width:390,height:840});
  await member('Telegram').click();
  await p.click('#meshNote .mesh-actions button:first-child');
  await p.waitForSelector('#ruleEditor:visible');
  await p.click('#ruleEditor button:not([type])');
  assert.equal(await p.locator('#routeSheet').isVisible(),false);
  assert.match(await member('Telegram').getAttribute('aria-label'),/VPN$/);
  await routeSettings();
  await p.click('#mixPhone');
  await p.waitForSelector('.native-rules');
  assert.equal(await p.locator('.native-rules select').count(),10);
  await p.selectOption('.handset-routes [aria-label="Автоопределение БС"]','Обычная сеть');
  assert.match(await p.textContent('.native-rules [aria-label="Изменить Telegram"]'),/Вена/);
  await p.selectOption('.handset-routes [aria-label="Автоопределение БС"]','БС обнаружены');
  assert.match(await p.textContent('.native-rules [aria-label="Изменить Telegram"]'),/БС 1/);
  await p.selectOption('.native-rules [aria-label="Выход · Telegram"]','Напрямую');
  await p.click('.handset [aria-label="Проверить правила на схеме"]');
  await p.waitForSelector('#routeMesh .mesh-rest:visible');
  assert.equal(await mesh.locator('.mesh-source:has([data-rule])').count(),6);
  assert.match(await p.textContent('#caseName'),/^Telegram .*Напрямую$/);
  await member('YouTube').click();
  await p.click('#meshNote #routeSettings');
  assert.match(await p.textContent('#mixInfo'),/→ БС 1/);
  await p.click('#mixPhone');
  await p.waitForSelector('.native-rules');
  assert.equal(await p.inputValue('.native-rules [aria-label="Выход · Telegram"]'),'Напрямую');
  await p.click('.native-rules [aria-label="Изменить Telegram"]');
  await phoneClick('Выход маршрута');
  await p.click('.choice-sheet [aria-label="VPN"]');
  await phoneClick('Сохранить');
  await p.click('.handset [aria-label="Показать выбранный маршрут"]');
  await p.waitForSelector('#routeMesh .mesh-rest:visible');
  assert.equal(await mesh.locator('.mesh-source:has([data-rule])').count(),5);
  await routeSettings();
  await p.click('#mixPhone');
  await p.waitForSelector('.native-rules');
  await phoneClick('Расписание');
  await p.click('[aria-label="Расписание · discord.com"]');
  await screenSelect('День недели','Выходные');
  await screenSelect('Начало интервала','22:00');
  await screenSelect('Конец интервала','07:00');
  await phoneClick('Сохранить');
  await p.click('.phone-week [aria-label="Вс"]');
  assert.equal(await p.locator('.phone-axis i').count(),2);
  await p.click('.handset [aria-label="Проверить правила на схеме"]');
  await p.waitForSelector('#routeMesh .mesh-rest:visible');
  await routeSettings();
  await p.selectOption('#atTimeChoices','01:00');
  assert.match(await member('Discord · discord.com').getAttribute('aria-label'),/VPN$/);
  await p.selectOption('#atDay','Сб');
  assert.match(await member('Discord · discord.com').getAttribute('aria-label'),/Напрямую$/);
  await p.click('#mixPhone');
  await p.waitForSelector('.native-rules');
  await p.setViewportSize(prevSize);
  await p.locator('#playground').getByText('Windows',{exact:true}).click();
  await p.waitForSelector('.desktop-frame video');
  for(const b of await p.locator('.play-pages button').all()){
    await b.click();
    await p.waitForFunction(()=>document.querySelector('.desktop-frame video').readyState>=2);
  }
  await p.click('.desktop-frame [aria-label="Главная"]');
  await p.click('.desktop-frame [aria-label="Мастер настройки"]');
  assert.equal(await p.textContent('.play-live'),'Мастер настройки');
  await p.locator('#playground').getByText('К экрану Windows',{exact:true}).click();
  await p.click('.desktop-frame [aria-label="Zapret и ByeTube"]');
  assert.equal(await p.textContent('.play-live'),'Zapret и ByeTube');
  await p.selectOption('[aria-label="Разделы Windows"]','21');
  assert.equal(await p.textContent('.play-live'),'Журнал');
  await p.selectOption('[aria-label="Разделы Windows"]','');
  await p.locator('#playground').getByText('Изменить настройки',{exact:true}).click();
  await p.waitForSelector('.play-device .sim-windows');
  await p.locator('#playground').getByText('К экрану Windows',{exact:true}).click();
  await p.locator('#playground').getByText('Видео',{exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('.play-video video').readyState>=1);
  for(const width of [320,390,1366]){
    await p.setViewportSize({width,height:844});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'demo overflow');
  }
  console.log({androidScreens,windowsScreens:await p.locator('.play-pages button').count()});
  assert.deepEqual(errors,[]);
}

async function main(){
  const server=http.createServer(asset);
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.BRAVE_PATH || undefined});
    const p=await browser.newPage({viewport:{width:1440,height:940},locale:'ru-RU',reducedMotion:'reduce'});
    await check(p,'http://127.0.0.1:'+server.address().port+'/');
    console.log('Navigation, steps, recordings, search, sharing, layout and reduced motion passed.');
  } finally {
    await browser?.close();
    server.close();
    server.closeAllConnections();
  }
}

main().catch(e=>{console.error(e);process.exitCode=1});
