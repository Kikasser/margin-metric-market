import {calculators} from './calculators.js';
import {calculate} from './validation.js';
import {downloadCsv} from './decision-model.js';
import {labels,meta} from './metadata.js';
const t=s=>labels[s]||s;
const slug=document.body.dataset.calculator;
const c=calculators.find(x=>x.slug===slug), m=meta[slug];
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR'});
const number=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2});
const format=r=>r.format==='eur'?money.format(r.value):number.format(r.value)+(r.format==='pct'?'%':r.format==='x'?'×':'');
const form=document.querySelector('#inputs'), result=document.querySelector('#results'), sensitivity=document.querySelector('#sensitivity');
for(const f of c.fields){
 const label=document.createElement('label');label.textContent=t(f.label)+(f.suffix?' ('+f.suffix+')':'');
 const input=document.createElement('input');Object.assign(input,{type:'number',step:'any',name:f.key,value:f.default});label.append(input);form.append(label);
}
function values(){return Object.fromEntries([...form.querySelectorAll('input')].map(x=>[x.name,x.valueAsNumber]));}
function update(){
 const v=values(),r=calculate(slug,v);
 result.replaceChildren();
 document.querySelector('#export').disabled=!r.length;
 if(!r.length){result.textContent='Check the input values. The formula is not defined for this combination.';return sensitivity.replaceChildren();}
 for(const x of r){const el=document.createElement('div');el.className='metric';const name=document.createElement('small'),value=document.createElement('strong');name.textContent=t(x.label);value.textContent=format(x);el.append(name,value);result.append(el);}
 const field=m[4], table=document.createElement('table'), head=table.createTHead().insertRow();for(const s of ['Scenario',t(c.fields.find(f=>f.key===field).label),...r.map(x=>t(x.label))]){const th=document.createElement('th');th.textContent=s;head.append(th);}
 const tb=table.createTBody();
 for(const shift of [-10,0,10]){let value=v[field]*(1+shift/100);if(field==='clientes')value=Math.round(value);const rr=calculate(slug,{...v,[field]:value});const row=tb.insertRow();for(const x of [shift===0?'Current':shift+'%',number.format(value),...r.map(orig=>{const match=rr.find(x=>x.label===orig.label);return match?format(match):'Not applicable';})])row.insertCell().textContent=x;}
 sensitivity.replaceChildren(table);
}
form.addEventListener('input',update);
document.querySelector('#reset').onclick=()=>{for(const f of c.fields)form.elements[f.key].value=f.default;update();};
document.querySelector('#export').onclick=()=>downloadCsv(m[0]+'.csv',[['Input','Value'],...c.fields.map(f=>[t(f.label),values()[f.key]]),['Result','Value'],...calculate(slug,values()).map(r=>[t(r.label),format(r)])]);
update();
