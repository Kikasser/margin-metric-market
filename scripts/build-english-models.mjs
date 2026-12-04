// Build browser-compatible copies of the existing deterministic TypeScript models.
// Run with Node 24+ after changing the shared finance models.
import { stripTypeScriptTypes } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const output = (file, source) => writeFileSync(new URL('../public/en/'+file, import.meta.url), stripTypeScriptTypes(source, {mode:'strip'}));
for (const name of ['calculators','decision-model','workspace-model']) output(name+'.js',read('src/lib/'+name+'.ts'));
const route = read('src/routes/calculadoras.$slug.tsx');
const validation = route.slice(route.indexOf('  const isInvalid ='), route.indexOf('  const invalid ='));
output('validation.js', 'import {getCalculator} from "./calculators.js";\nexport function calculate(slug: string, values: Record<string, number>) {\nconst c=getCalculator(slug)!;\n'+validation+'\nreturn getResults(values);\n}\n');
