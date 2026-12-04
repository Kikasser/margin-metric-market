// Builds the English public pages with the Spanish React components and shared CSS.
// URLs and static delivery stay unchanged; no change to the Spanish app/router.
import fs from 'node:fs';
import path from 'node:path';
import {build} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {execFileSync} from 'node:child_process';
const root=process.cwd(), temp=path.join(root,'scripts/.english-build');
fs.mkdirSync(temp,{recursive:true});
execFileSync(process.execPath,['scripts/generate-english-react.mjs'],{stdio:'inherit',env:{...process.env,ENGLISH_OUTPUT:temp}});
let home=fs.readFileSync(temp+'/home.tsx','utf8');
let calc=fs.readFileSync(temp+'/calculator.tsx','utf8');
const replaceLinks=s=>s.replace(/import \{ createFileRoute, Link(?:, notFound)? \} from "@tanstack\/react-router";/,'import { Link } from "./link";').replace(/import \{ Link \} from "@tanstack\/react-router";/,'import { Link } from "../../link";');
home=replaceLinks(home).replace(/export const Route = createFileRoute\([\s\S]*?\nfunction Index\(\)/,'export function Index()');
calc=replaceLinks(calc).replace(/export const Route = createFileRoute\([\s\S]*?\nfunction Calc\(/,'export function Calc(');
for(let p of ['home.tsx','calculator.tsx'])fs.writeFileSync(temp+'/'+p,p==='home.tsx'?home:calc);
const chrome=temp+'/english/components/site-chrome.tsx';
fs.writeFileSync(chrome,replaceLinks(fs.readFileSync(chrome,'utf8')));
fs.writeFileSync(temp+'/link.tsx',`import type {AnchorHTMLAttributes} from "react";
export function Link({to,params,...props}:AnchorHTMLAttributes<HTMLAnchorElement>&{to:string,params?:{slug:string}}){return <a {...props} href={to.replace("$slug",params?.slug||"")} />;}`);
fs.writeFileSync(temp+'/app.tsx',`import {Index} from './home';
import {Calc} from './calculator';
export function App({slug}:{slug?:string}){return slug ? <Calc slug={slug}/> : <Index/>;}`);
fs.writeFileSync(temp+'/client.tsx',`import {createRoot} from 'react-dom/client';
import {App} from './app';
import '../../src/styles.css';
const el=document.getElementById('english-root')!;
createRoot(el).render(<App slug={el.dataset.slug||undefined}/>);`);
fs.writeFileSync(temp+'/server.tsx',`import {renderToString} from 'react-dom/server';
import {App} from './app';
export function render(slug?:string){return renderToString(<App slug={slug}/>);}`);
const cfg={configFile:false,publicDir:false,root,plugins:[react(),tailwind()],resolve:{alias:{'@/english':temp+'/english','@':root+'/src'}},logLevel:'warn'};
await build({...cfg,build:{ssr:temp+'/server.tsx',outDir:temp+'/ssr',emptyOutDir:true,rollupOptions:{output:{entryFileNames:'server.mjs'}}}});
const {render}=await import(path.join(temp,'ssr/server.mjs'));
await build({...cfg,build:{outDir:root+'/public/en/premium',emptyOutDir:false,rollupOptions:{input:temp+'/client.tsx',output:{entryFileNames:'app.js',assetFileNames:asset=>asset.names.some(n=>n.endsWith('.css'))?'style.css':'[name][extname]'}}}});
const files=[['public/en/index.html',undefined],['public/en.html',undefined],...Object.entries({'profit-margin':'margen','break-even':'punto-de-equilibrio',ebitda:'ebitda',roi:'roi',cac:'cac',ltv:'ltv','selling-price':'precio-de-venta',profitability:'rentabilidad'}).map(([en,es])=>['public/en/calculators/'+en+'.html',es])];
for(const [file,slug] of files){
 let s=fs.readFileSync(file,'utf8');
 const format=render(slug);
 s=s.replace(/<link rel="stylesheet" href="\/en\/(?:style\.css|premium\/style\.css)">/,'<link rel="stylesheet" href="/en/premium/style.css">');
 s=s.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*">/g,'');
 s=s.replace('</head>','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap"></head>');
 s=s.replace(/<body\b[^>]*>[\s\S]*?<\/body>/,`<body><div id="english-root"${slug?' data-slug="'+slug+'"':''}>${format}</div><script type="module" src="/en/premium/app.js"></script></body>`);
 fs.writeFileSync(file,s);
}
