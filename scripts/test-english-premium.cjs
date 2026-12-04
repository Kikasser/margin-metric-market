const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const assert=require('node:assert/strict');
const root='public/en',js=fs.readFileSync(root+'/premium/app.js','utf8');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function load(file){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));vc.on('error',e=>errors.push(String(e)));
 const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'outside-only',url:'https://businesscalc-e1j.pages.dev/en/',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;w.structuredClone=structuredClone;w.crypto.randomUUID=require("node:crypto").randomUUID;w.scrollTo=()=>{};w.eval(js);await delay(150);
 const click=async t=>{const b=[...w.document.querySelectorAll('button')].find(x=>x.textContent.trim()===t);assert(b,t);b.click();await delay(70);};
 return {dom,w,d:w.document,errors,click};
}
(async()=>{
 let {dom,w,d,errors,click}=await load('public/en.html');
 assert(d.querySelector('.bc-hero'));assert(d.querySelector('h1').textContent.includes('The art of deciding'));
 await click('From scratch');assert.equal(d.querySelector('#annual-plan input[maxlength="100"]').value,'New project');
 await click('Retail');assert.equal(d.querySelector('#annual-plan input[maxlength="100"]').value,'My shop');
 await click('Add');assert.equal(d.querySelectorAll('#annual-plan button[aria-label^="Remove product"]').length,3);
 await click('Save project');assert(w.localStorage.getItem('businesscalc-forecast-v1').includes('My shop'));
 assert.deepEqual(errors,[]);dom.window.close();console.log('Homepage: start from scratch, templates, add product and save project passed');
 for(let name of ['profit-margin','break-even','ebitda','roi','cac','ltv','selling-price','profitability']){
  const {dom,w,d,errors,click}=await load(root+'/calculators/'+name+'.html');assert(d.querySelector('.result-panel dl dd'));const field=d.querySelector('form input');const before=d.querySelector('.result-panel dl').textContent;Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(field,'12345');field.dispatchEvent(new w.Event('input',{bubbles:true}));await delay(100);assert.notEqual(d.querySelector('.result-panel dl').textContent,before,name+' input change');await click('Reset example');assert.equal(d.querySelector('.result-panel dl').textContent,before);assert.deepEqual(errors,[]);dom.window.close();console.log(name,'input update and reset passed');
 }
})().catch(e=>{console.error(e);process.exit(1)});
