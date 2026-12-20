// Run from the repository root with node --test tests/content.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const library = read('library.js');
const {guides, questions, faqTopics, clips, windowsFilms} = vm.runInNewContext(
  library + '\n;({guides, questions, faqTopics, clips, windowsFilms})', {}, {timeout: 1500}
);
const routeSource=read('route.js');
const routeKeys=['mix', ...Object.keys(vm.runInNewContext('('+routeSource.match(/const aliases=(.*);/)[1]+')')),
  ...Object.keys(vm.runInNewContext('('+routeSource.match(/const recipes=(\{[\s\S]*?\n  \});/)[1]+')'))];
assert.equal(new Set(routeKeys).size,routeKeys.length,'Duplicate routing fragment');

function fileExists(file) {
  const resolved = path.resolve(root, file);
  assert(resolved.startsWith(root + path.sep), 'Invalid local path');
  assert(fs.statSync(resolved).size > 0, 'Empty file ' + file);
  assert(fs.readdirSync(path.dirname(resolved)).includes(path.basename(file)), 'Wrong case ' + file);
}
function hasText(text) {
  assert(typeof text === 'string' && text.trim().length > 0, 'Missing label or explanation');
}

test('Page assets exist and scripts parse in their published order', () => {
  const scripts = [];
  for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https:\/\/|#)/.test(url)) continue;
    const file = url.split('?')[0];
    fileExists(file);
    if (file.endsWith('.js')) {
      new vm.Script(read(file), {filename: file});
      scripts.push(file);
    }
  }
  assert.deepEqual(scripts,['downloads.js','library.js','motion.js','phone-controls.js','phone-journal.js','handset.js','demo.js','route-mesh.js','route.js','wiki.js']);
  for (const [,url] of html.matchAll(/url\((fonts\/[^)]+)\)/g)) fileExists(url);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML ID');
  for (const [,id] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
    assert(ids.includes(id), 'Missing target #' + id);
  }
  for (const file of ['guide-preview.png','start-android.webp','start-windows.webp','wiki-tour.mp4','wiki-tour.ru.vtt']) fileExists(file);
  assert(read('wiki-tour.ru.vtt').startsWith('WEBVTT'));
});

test('Chapters, tables and related links are complete', () => {
  assert(guides.length >= 25);
  for (const [id,g] of guides.entries()) {
    for (const text of [g.name,g.label,g.path]) hasText(text);
    assert.equal(g.steps.length, 3, 'Steps for topic-' + id);
    for (const [title,copy,button] of g.steps) [title,copy,button].forEach(hasText);
    for (const [kind,a,b,...rows] of g.extra) {
      if (kind === 'table') {
        [a,b].forEach(hasText);
        assert(rows.length);
        for (const row of rows) {
          assert.equal(row.length, 2);
          row.forEach(hasText);
        }
      } else if (kind === 'link') {
        assert(guides[a] || a === 'routes' || routeKeys.some(key=>a === 'routes-' + key), 'Missing target ' + a);
        hasText(b);
      } else if (kind === 'external') {
        assert.equal(new URL(a).protocol, 'https:');
      } else if (kind !== 'apk') {
        [kind,a].forEach(hasText);
        if (kind !== 'Замечание') assert(b !== undefined, 'No demonstration for ' + kind);
      }
    }
  }
});

test('Every answer belongs to one category and links to a guide', () => {
  const keys=faqTopics.map(([,,key])=>key);
  assert.equal(new Set(keys).size,keys.length);
  assert(keys.every(key=>/^[a-z-]+$/.test(key)));
  const ids = Array.from(faqTopics.flatMap(([,group])=>group), String);
  assert.deepEqual(ids.sort(), Object.keys(questions).sort());
  assert(ids.length >= 50);
  for (const id of ids) {
    const q = questions[id];
    assert(!guides[id] && guides[q.guide], 'Invalid FAQ target topic-' + id);
    hasText(q.name);
    hasText(q.content.replace(/<\/?p>/g, ''));
    assert(!/<(?!\/?p>)/i.test(q.content), 'Use plain paragraphs in answer ' + id);
    if (q.example) assert(routeKeys.includes(q.example), 'Missing example for ' + id);
    if (q.clip) assert(clips[q.clip], 'Missing video for ' + id);
  }
});

test('Media catalogues resolve to real assets', () => {
  assert(Object.keys(clips).length >= 24);
  for (const [key,clip] of Object.entries(clips)) {
    [clip.label,clip.help].forEach(hasText);
    fileExists(key + '.mp4');
  }
  for (const id of windowsFilms) {
    assert(id>=14 && guides[id]);
    fileExists('windows/lesson-' + id + '.mp4');
  }
  assert(!read('demo.js').includes("tab('GIF'"));
  const crypto=require('node:crypto');
  for(const name of ['variants','controls']){
    const files=read('demo.js').split('const '+name+'=[')[1].split('];')[0];
    const hashes=Array.from(files.matchAll(/\['([\w-]+)',/g),m=>{
      const dir=name==='controls'?'switches':'themes';
      return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,dir,m[1]+'.webp'))).digest('hex');
    });
    assert(hashes.length>=6);
    assert.equal(new Set(hashes).size,hashes.length);
  }
});

test('README links to the unified route and all legacy targets still resolve', () => {
  const links = Array.from(read('README.md').matchAll(/\/mcrf-wiki\/#([\w-]+)/g), m => m[1]);
  const slugs = new Set(['home','home-windows','faq','about','routes',
    ...faqTopics.map(([,,key])=>'faq-'+key),
    ...guides.map((_,i)=>'topic-'+i), ...Object.keys(questions).map(i=>'topic-'+i),
    ...Object.keys(clips).map(k=>'clip-'+k), ...windowsFilms.map(i=>'clip-win-'+i),
    ...routeKeys.map(key=>'routes-'+key)]);
  assert(routeKeys.length >= 6);
  assert(links.includes('routes'));
  for(const key of links) assert(slugs.has(key), 'Unknown link #' + key);
});
