// Run from the public directory with Playwright and optional BRAVE_PATH.
// Probe enabled controls independently from the phone's initial screen state.
// browser.cjs covers real pointer, keyboard and multi-screen workflows.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BRAVE_PATH});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',err=>errors.push(err.stack.slice(0,240)));
 p.setDefaultTimeout(4600);
 const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..','index.html')).href+'#app';
 await p.goto(url);await p.waitForSelector('.play-frame .handset');
 const files=await p.locator('.play-pages button').evaluateAll(nodes=>nodes.map(b=>b.dataset.file));
 const issues=[]; let tested=0;
 for(const file of files){
   await p.goto('about:blank');await p.goto(url);await p.waitForSelector('.play-frame .handset');
   const data=await p.evaluate(file=>{
      const tab=document.querySelector('[data-file="'+file+'"]');
      function load(){
        if(!tab)throw Error('Missing tab '+file+' '+location.hash);tab.click();
        const top=document.querySelector('.play-frame .handset');
        if(!top)throw Error('Missing handset '+file);
        for(const d of top.querySelectorAll('details'))d.open=true;
        return [...top.querySelectorAll('button,select,input,textarea')].filter(b=>!b.closest('[inert],[hidden]')&&!b.disabled);
      }
      const fields=load(),problems=[];
      const phone=document.querySelector('.play-frame .handset');
      if(phone.scrollWidth>phone.clientWidth+1)problems.push('overflow '+(phone.scrollWidth-phone.clientWidth));
      const ids=fields.map(b=>b.getAttribute('aria-label')||b.title||b.textContent);
      let count=0;
      for(const [i,name] of ids.entries()){
        const next=load(),b=next[i];
        if(!b||name!==(b.getAttribute('aria-label')||b.title||b.textContent))continue;
        if(!b.getBoundingClientRect().width)problems.push('hidden '+name.slice(0,32));
        b.scrollIntoView({block:'center',behavior:'instant'});
        const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(!b.contains(hit)&&!hit?.contains(b))problems.push('blocked '+name.slice(0,26)+' by '+(hit?.className||hit?.tagName));
        if(b.tagName==='BUTTON'){
          if(!b.onclick&&!b.onpointerdown&&b.type!=='submit')problems.push('no event '+name);
          b.click();
        }else if(b.tagName==='SELECT'){
          if(!b.options.length)problems.push('no options '+name);
          if(b.options.length>1){b.selectedIndex=(b.selectedIndex+1)%b.options.length;b.dispatchEvent(new Event('change',{bubbles:true}))}
        }else if(['radio','checkbox'].includes(b.type))b.click();
        else b.dispatchEvent(new Event('input',{bubbles:true}));
        count++;
      }
      return {problems,count};
   },file);
   if(data.problems.length)issues.push([file,data.problems]);
   tested+=data.count;
 }
 console.log({screens:files.length, tested});
 assert(files.length>=72);
 assert.deepEqual([...new Set(errors)],[]);
 assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
