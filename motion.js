// Motion is optional. Every action updates its content immediately.
const uiMotion = (() => {
  const page = document.documentElement;
  const toggle = document.querySelector('#fx');
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  const ease = 'cubic-bezier(.23,1,.32,1)';
  const running = new WeakMap();
  const enabled = () => page.dataset.motion === 'on';
  const visible = el => {
    if (!el?.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width && rect.bottom > 0 && rect.top < innerHeight;
  };
  let choice, transition;
  try { choice = localStorage.getItem('wiki-motion') } catch { /* embedded storage */ }
  function setMotion(value) {
    page.dataset.motion = value ? 'on' : 'off';
    toggle.setAttribute('aria-pressed',String(value));
    toggle.title = value ? 'Выключить анимации' : 'Включить анимации';
    if (!value) {
      transition?.skipTransition();
      for (const fx of active) fx.cancel();
    }
    window.dispatchEvent(new CustomEvent('wiki-motion',{detail:value}));
  }
  setMotion(!system.matches && choice !== 'off');
  system.addEventListener('change', () => setMotion(!system.matches && choice !== 'off'));
  toggle.onclick = () => {
    choice = enabled() ? 'off' : 'on';
    try { localStorage.setItem('wiki-motion',choice) } catch { /* session only */ }
    setMotion(choice === 'on');
    if (enabled()) typeTitle();
  };

  function tween(el,frames,duration=240,delay=0,options={}) {
    if (!enabled() || !el?.animate || document.hidden) return;
    running.get(el)?.cancel();
    const fx = el.animate(frames,{duration,delay,easing:ease,fill:'backwards',...options});
    running.set(el,fx);
    active.add(fx);
    const release = () => active.delete(fx);
    fx.onfinish = fx.oncancel = release;
    return fx;
  }
  function reveal(el,delay=0,x=0,y=9) {
    if (!enabled() || page.dataset.transition==='visit' || !visible(el)) return;
    return tween(el,[
      {opacity:0,transform:'translate('+x+'px,'+y+'px)'},
      {opacity:1,transform:'translate(0,0)'}
    ],260,delay);
  }
  function cascade(elements,step=36) {
    if (!enabled()) return;
    let n=0;
    for (const el of elements) {
      if (visible(el)) reveal(el,Math.min(n++,6)*step);
    }
  }

  // Move just the selection surface. Labels and clickable areas stay in place.
  function mark(nav,button) {
    const old = nav.querySelector('[aria-pressed=true]');
    const slide = old && old !== button && enabled() && visible(button);
    const from = slide && old.getBoundingClientRect();
    for (const item of nav.children) item.setAttribute('aria-pressed',String(item===button));
    if (!slide || !from.width || !('pseudoElement' in KeyframeEffect.prototype)) return;
    const to = button.getBoundingClientRect();
    const box = nav.getBoundingClientRect();
    const vertical = nav.closest('.faq');
    const sameLine = vertical || Math.abs(from.top-to.top)<8;
    const place = rect => 'translate('+(rect.x-box.x)+'px,'+(rect.y-box.y)+'px) scale('+
      rect.width/to.width+','+rect.height/to.height+')';
    nav.style.setProperty('--tab-w',to.width+'px');
    nav.style.setProperty('--tab-h',to.height+'px');
    nav.setAttribute('data-slide','');
    const fx=tween(nav,[
      {transform:sameLine?place(from):place(to)+' scale(.91)',opacity:sameLine ? .8 : 0},
      {transform:place(to),opacity:1}
    ],235,0,{pseudoElement:'::before'});
    const finish = () => {
      if (!fx || running.get(nav)===fx) nav.removeAttribute('data-slide');
    };
    if(fx)fx.finished.then(finish,finish);
    else finish();
  }

  // Theme spreads from the control. Font changes crossfade without a reload.
  function change(control,update) {
    if (!enabled() || !document.startViewTransition) return update();
    transition?.skipTransition();
    if(control?.id==='theme'){
      const origin = control.getBoundingClientRect();
      const x = origin.x + origin.width / 2, y = origin.y + origin.height / 2;
      const radius = Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      page.style.setProperty('--origin',x+'px '+y+'px');
      page.style.setProperty('--radius-to-edge',Math.ceil(radius)+'px');
      page.dataset.transition = 'theme';
    }else page.dataset.transition = control ? 'font' : 'visit';
    const current = transition = document.startViewTransition(update);
    // skipTransition rejects ready even though the DOM update still succeeds.
    current.ready.catch(error => {
      if (error.name !== 'AbortError') console.warn('View transition unavailable',error);
    });
    current.finished.finally(() => {
      if (current === transition) {
        delete page.dataset.transition;
        transition = null;
      }
    });
  }
  const visit = fn => change(null,fn);

  // Keep the full title in the accessibility tree and reserve its final width.
  function typeTitle(title=document.querySelector('.lead h1')) {
    if (!enabled() || !visible(title)) return;
    const text = title.textContent;
    title.setAttribute('aria-label',text);
    title.classList.add('type-title');
    const letters = Array.from(text,(char,i) => {
      const glyph = document.createElement('span');
      glyph.textContent = char;
      glyph.setAttribute('aria-hidden','true');
      glyph.style.setProperty('--i',i);
      return glyph;
    });
    title.replaceChildren(...letters);
  }
  // Dot matrix mark, painted in two strokes.
  const markSvg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  markSvg.setAttribute('viewBox','0 0 34 30');
  markSvg.setAttribute('aria-hidden','true');
  markSvg.classList.add('dot-mark');
  const pixels = [[0,6],[0,5],[0,4],[0,3],[0,2],[0,1],[0,0],[1,1],[2,2],[3,3],[4,4],
                  [5,3],[6,2],[7,1],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,6]];
  pixels.forEach(([x,y],i) => {
    const dot = document.createElementNS(markSvg.namespaceURI,'circle');
    dot.setAttribute('cx',x*3.75+2);
    dot.setAttribute('cy',y*4+3);
    dot.setAttribute('r',1.64);
    dot.style.setProperty('--i',i);
    markSvg.append(dot);
  });
  document.querySelector('header b').prepend(markSvg);

  // Two orbital tracks sit behind the phone. Freeze both outside the viewport.
  const poster = document.querySelector('.poster');
  const sky = document.createElementNS(markSvg.namespaceURI,'svg');
  sky.setAttribute('viewBox','0 0 460 500');
  sky.setAttribute('preserveAspectRatio','none');
  sky.setAttribute('aria-hidden','true');
  sky.classList.add('orbit');
  const tracks = [
    'M39 356A218 114 -29 1 1 421 144A218 114 -29 1 1 39 356Z',
    'M421 356A218 99 29 1 1 39 144A218 99 29 1 1 421 356Z'
  ];
  tracks.forEach((path,i) => {
    const group = document.createElementNS(sky.namespaceURI,'g');
    const make = (name,attrs) => {
      const el = document.createElementNS(sky.namespaceURI,name);
      for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
      group.append(el);
      return el;
    };
    make('path',{d:path,fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-dasharray':'1 6','stroke-linecap':'round',opacity:.43});
    for(let k=4;k>=0;k--){
      const packet=make('circle',{r:k?2.7-k*.4:4,fill:'currentColor',opacity:k ? .65-k*.125 : 1});
      const orbit=make('animateMotion',{path,dur:(i?12:9)+'s',begin:(-.48+k*.072)+'s',repeatCount:'indefinite',calcMode:'paced'});
      packet.append(orbit);
    }
    sky.append(group);
  });
  poster.prepend(sky);
  let posterVisible=false;
  function syncSky(){
    if(posterVisible && enabled() && !document.hidden)sky.unpauseAnimations();
    else sky.pauseAnimations();
  }
  new IntersectionObserver(([entry])=>{posterVisible=entry.isIntersecting;syncSky()}).observe(poster);
  window.addEventListener('wiki-motion',syncSky);
  document.addEventListener('visibilitychange',syncSky);
  syncSky();

  // Examples are placeholders only. Stop on focus, typing, hiding or scrolling away.
  const input = document.querySelector('#find');
  const prompts = ['Где взять сервер?', 'Как вручную выбрать БС?', 'Как поменять фон?', 'Зачем отдельные движки?'];
  let timer, inView = false, hint = input.placeholder;
  function suggest(label=hint) {
    hint = label;
    clearTimeout(timer);
    input.placeholder = hint;
    if (!enabled() || !inView || document.hidden || input.value || input.matches(':focus')) return;
    let index=0, count=0;
    function write() {
      const text = prompts[index];
      input.placeholder = text.slice(0,++count) + (count<text.length ? '▏' : '');
      if (count < text.length) timer=setTimeout(write,47);
      else {
        count=0;
        index=(index+1)%prompts.length;
        timer=setTimeout(write,3850);
      }
    }
    timer=setTimeout(write,1700);
  }
  for(const name of ['focus','blur','input']) input.addEventListener(name,() => suggest());
  window.addEventListener('wiki-motion',() => suggest());
  document.addEventListener('visibilitychange',() => suggest());
  new IntersectionObserver(([entry]) => {inView=entry.isIntersecting;suggest()}).observe(input);

  // Only watch permanent landmarks and the current set of articles.
  const entrance = new IntersectionObserver(items => {
    for (const entry of items) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      entrance.unobserve(el);
      if (!enabled()) continue;
      if (el.id === 'studio') cascade(el.children,56);
      else if (el.id === 'console') cascade(el.querySelectorAll('label,output'));
      else if (el.id === 'route-map') trace();
      else if (el.matches('article')) reveal(el.querySelector('h3'),0,-10,0);
      else reveal(el);
    }
  });
  const reader = document.querySelector('#reader');
  function forgetArticles() {
    reader.querySelectorAll('article').forEach(el => entrance.unobserve(el));
  }
  function showArticles() {
    reader.querySelectorAll('article').forEach(el => entrance.observe(el));
    if (input.matches(':focus') && input.value) {
      // Only a quick fade when results follow typing.
      const list = document.querySelector('#index:not([hidden]),.answers');
      if (list) tween(list,[{opacity:.68},{opacity:1}],130);
    } else {
      cascade(document.querySelectorAll('#index a,.faq .answers details'),27);
    }
  }
  function trace() {
    const map = document.querySelector('#route-map');
    if (!enabled() || page.dataset.transition==='visit' || !visible(map)) return;
    const lanes = map.querySelectorAll('.route-lane');
    lanes.forEach((lane,i) => {
      reveal(lane.querySelector('.route-origin'),i*43,-12,0);
      reveal(lane.querySelector('.route-rule'),i*43+35,-9,0);
    });
    map.querySelectorAll('.route-exit').forEach((el,i) => reveal(el,115+i*42,-7,0));
    tween(document.querySelector('#route-lines'),
      [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],315,65);
  }
  function enter() {
    typeTitle();
    typeTitle(document.querySelector('#title'));
    cascade(document.querySelectorAll('#jump a'));
    reveal(document.querySelector('.poster'),0,0,15);
    document.querySelectorAll('.lead li').forEach((el,i) => reveal(el,150+68*i,-12,0));
    document.querySelectorAll('.lead button').forEach((el,i) => reveal(el,320+50*i));
    document.querySelectorAll('section h2,#studio,#console,#route-map,#film aside').forEach(el => entrance.observe(el));
  }
  window.addEventListener('DOMContentLoaded',enter,{once:true});
  // Bring the requested article into focus on long pages.
  window.addEventListener('hashchange',() => {
    if (!enabled()) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(location.hash.slice(1));
      if (!el) return;
      const heading = el.querySelector('h2,h3,summary') || el;
      reveal(heading,0,-13,0);
    });
  });
  return {enabled,tween,reveal,cascade,mark,suggest,change,visit,typeTitle,trace,forgetArticles,showArticles};
})();
