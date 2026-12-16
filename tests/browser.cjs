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
  await p.waitForSelector('#route-nodes .route-lane');
  assert.match(await p.title(), /принтер/);
  assert.deepEqual(media, [], 'An unrelated video was fetched');
  await p.click('#routes .share-link');
  assert.equal(await p.evaluate(()=>window.copied),base+'#routes-office');
  await p.click('#route-examples button:nth-child(4)');
  assert.equal(new URL(p.url()).hash, '#routes-time');
  await p.goBack();
  await p.waitForFunction(()=>document.title.includes('принтер'));
  await p.goForward();
  await p.waitForFunction(()=>document.title.includes('09:00'));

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
      check($('.finish,.appearance-lab,.viewer video,.viewer .media-frame img'),'unfinished demonstration');
    }
    const routeTabs=all('#route-examples button');
    for (const tab of routeTabs) {
      tab.click();
      await until(()=>all('#route-lines>g').length===all('.route-lane').length,'paths');
      check(all('.route-lane').length>1,'missing requests');
      $('#route-how').open=true;
      await until(()=>visible($('.route-guide .viewer')),'route steps');
      await ready();
      await walk();
      $('#route-how').open=false;
      await until(()=>!$('.route-guide .viewer'),'close demonstration');
    }
    const chapters=all('#group-os-0 a,#group-os-1 a').map(item=>item.hash.slice(1));
    let notes=0;
    for(const slug of chapters) {
      await visit(slug);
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
    const films=all('#group-lessons a').map(a=>a.hash.slice(1));
    let gifs=0;
    for(const slug of films){
      await visit(slug);
      check($('.viewer video') && $('#group-lessons [aria-current=page]')?.hash==='#'+slug,'wrong video');
      const gif=$('.viewer button[data-mode="gif"]:not([hidden])');
      if(gif){gif.click();await ready();gifs++}
    }
    return {chapters:chapters.length, notes, answers:entries.length, films:films.length, gifs, routes:routeTabs.length, actions};
  });
  console.log(counts);
  assert(counts.chapters>=25 && counts.answers>=50 && counts.routes>=6 && counts.films>=32 && counts.gifs>=16);
  for (const [phrase,expected] of [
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
    await p.click('.answers [open] .share-link');
    assert.equal(await p.evaluate(()=>window.copied),base+'#topic-58');
    await p.fill('#find','принтер');
    await p.click('#results [href="#routes-office"]');
    await p.waitForSelector('#route-nodes .route-lane');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'route at '+width);
    await p.goto(base+'#topic-54');
    await p.click('.answers [open] .example-link');
    assert.equal(new URL(p.url()).hash,'#routes-time');
  }
  await p.evaluate(()=>window.denyClipboard=true);
  await p.click('#routes .share-link');
  assert.equal(await p.inputValue('#link-address'),base+'#routes-time');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#link-dialog',{state:'hidden'});
  await p.goto(base+'#about');
  await p.click('.walkthrough [data-time="9"]');
  await p.waitForFunction(()=>document.querySelector('#tour').currentTime>=9 && !document.querySelector('#tour').paused);
  await p.goto(base+'#home-windows');
  await p.waitForSelector('#home:not([hidden])');
  await p.locator('#preview').scrollIntoViewIfNeeded();
  await p.waitForSelector('#preview[poster="start-windows.webp"]');
  assert(await p.evaluate(()=>['#tour','#preview'].every(sel=>document.querySelector(sel).paused)));
  await p.click('#shortcuts [href="#faq-windows"]');
  await p.waitForSelector('#topic-70 summary');
  await p.click('#topic-70 summary');
  await p.waitForSelector('#topic-70 video');
  await p.click('#topic-70 summary');
  await p.waitForFunction(()=>location.hash==='#faq-windows');
  await p.reload();
  await p.waitForSelector('#topic-70 summary');
  assert.equal(await p.locator('.answers [open]').count(),0);
  await p.goto(base+'#home');
  await p.click('#shortcuts [href="#faq-start"]');
  await p.waitForSelector('#topic-25 summary');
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
