// English is generated from the current Spanish React source. Copy only text,
// routes and locale, never independently design or reimplement the components.
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const dict=JSON.parse(fs.readFileSync('scripts/english-dictionary.json','utf8'));
const slugs={margen:'profit-margin','punto-de-equilibrio':'break-even',ebitda:'ebitda',roi:'roi',cac:'cac',ltv:'ltv','precio-de-venta':'selling-price',rentabilidad:'profitability'};
const paths={
 '/':'/en','/#plan-anual':'/en#annual-plan','/#simulador':'/en#monthly-plan','/#calculadoras':'/en#calculators','/#guia':'/en#guide',
 '#plan-anual':'#annual-plan','#simulador':'#monthly-plan','#calculadoras':'#calculators','#guia':'#guide',
 'plan-anual':'annual-plan','simulador':'monthly-plan','calculadoras':'calculators','guia':'guide',
 '/contacto':'/en/contact','/privacidad':'/en/privacy','/aviso-legal':'/en/legal','/methodology':'/en/methodology','/valoracion-inversion':'/en/investment','/margen-marketplace':'/en/marketplace-margin',
 '/calculadoras/$slug':'/en/calculators/$slug',
 ...Object.fromEntries(Object.entries(slugs).map(([k,v])=>['/calculadoras/'+k,'/en/calculators/'+v]))
};
const files=['src/routes/index.tsx','src/routes/calculadoras.$slug.tsx','src/components/site-chrome.tsx','src/components/premium-hero.tsx','src/components/business-plan.tsx','src/components/forecast-workspace.tsx','src/lib/calculators.ts','src/lib/decision-guides.ts','src/lib/decision-model.ts','src/lib/workspace-model.ts'];
const locales=new Set(files.filter(x=>!x.includes('/routes/')).map(x=>x.replace(/^src\//,'@/').replace(/\.[^.]+$/,'')));
const lookup='const englishSlugs: Record<string,string> = '+JSON.stringify(slugs)+';\n';
for(const p of files){
 let s=fs.readFileSync(p,'utf8'),sf=ts.createSourceFile(p,s,ts.ScriptTarget.Latest,true), edits=[];
 const norm=v=>v.replace(/\s+/g,' ').trim();
 const translated=v=>dict[norm(v)]===undefined?undefined:v.replace(/^\s*/,'')===v?dict[norm(v)]+(v.match(/\s*$/)?.[0]||''):(v.match(/^\s*/)?.[0]||'')+dict[norm(v)]+(v.match(/\s*$/)?.[0]||'');
 function rec(n){
  if(ts.isJsxText(n)){
   const e=translated(n.text); if(e!==undefined)edits.push([n.pos,n.end,e]);
  }else if(ts.isStringLiteral(n)){
   const v=n.text;let to=translated(v);
   if(locales.has(v)) to=v.replace('@/', '@/english/');
   if(paths[v]) to=paths[v];
   // Canonical metadata is reconstructed below. Keep computational identifiers unchanged.
   if(to!==undefined) edits.push([n.getStart(sf),n.end,JSON.stringify(to)]);
  }else if(ts.isTemplateHead(n)||ts.isTemplateMiddle(n)||ts.isTemplateTail(n)){
   const e=translated(n.text); if(e!==undefined){
    const start=n.getStart(sf);const raw=s.slice(start,n.end);
    const prefix=raw[0],suffix=ts.isTemplateTail(n)?'`':'${';
    edits.push([start,n.end,prefix+e+suffix]);
   }
  }else if(ts.isIdentifier(n)&&p.endsWith('workspace-model.ts')&&ts.isPropertyAssignment(n.parent)&&n.parent.name===n&&['Comercio','Servicios','Suscripción'].includes(n.text)){
   edits.push([n.getStart(sf),n.end,JSON.stringify(dict[n.text])]);
  }
  ts.forEachChild(n,rec);
 }
 rec(sf);
 for(const [a,b,v] of edits.sort((a,b)=>b[0]-a[0]))s=s.slice(0,a)+v+s.slice(b);
 if(p.endsWith('site-chrome.tsx')){
  s=s.replace('englishHref = "/en"','englishHref = "/"').replace('lang="en" hrefLang="en"','lang="es" hrefLang="es"');
 }
 if(p==='src/routes/index.tsx'){
  s=lookup+s;
  s=s.replace('params={{ slug: c.slug }}','params={{ slug: englishSlugs[c.slug] }}').replace('params={{ slug: slug! }}','params={{ slug: englishSlugs[slug!] }}');
  s=s.replace('content: "https://businesscalc-e1j.pages.dev/"','content: "https://businesscalc-e1j.pages.dev/en"');
  s=s.replace('rel: "canonical", href: "https://businesscalc-e1j.pages.dev/"','rel: "canonical", href: "https://businesscalc-e1j.pages.dev/en"');
 }
 if(p.includes('calculadoras.$slug')){
  s=s.replaceAll('getCalculator(params.slug)','getCalculator(Object.keys(englishSlugs).find(k => englishSlugs[k] === params.slug) ?? "")');
  s=s.replace('rel: "canonical", href: `https://businesscalc-e1j.pages.dev/calculadoras/${c.slug}`','rel: "canonical", href: `https://businesscalc-e1j.pages.dev/en/calculators/${englishSlugs[c.slug]}`');
  s=s.replace('englishHref={`/en/calculators/${englishSlugs[slug]}`}','englishHref={`/calculadoras/${slug}`}');
  s=s.replace('params={{ slug: o.slug }}','params={{ slug: englishSlugs[o.slug] }}');
 }
 const base=process.env.ENGLISH_OUTPUT || 'scripts/.english-build';
 const out=p==='src/routes/index.tsx'?base+'/home.tsx':p.includes('routes/calculadoras.')?base+'/calculator.tsx':p.replace(/^src\//,base+'/english/');
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,'// Generated from Spanish source by scripts/generate-english-react.mjs. Do not edit.\n'+s);
}
