import {allComponents} from './components.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const dir = new URL('../', import.meta.url);
const t = JSON.parse(await readFile(new URL('src/tokens.json',dir),'utf8'));
const vals=tokens=>Object.entries(tokens).map(([k,v])=>`  --at-${k}: ${v};`).join('\n');
const light={...t.color,...t.effect},dark={...t.darkColor,...t.effect,...t.darkEffect};
const block=(sel,theme,tokens)=>`${sel} {\n  color-scheme: ${theme};\n${vals(tokens)}\n}`;
const css=[
 `/* Atelier DS ${t.version} | Generated from src/tokens.json */`,
 block(':root','light',{...light,...t.size,...t.font}),
 `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-at-mode])','dark',dark)}\n}`,
 block('[data-at-mode="light"]','light',light),
 block('[data-at-mode="dark"]','dark',dark),
 `@media print {\n${block('.at-ops-doc,.at-doc','light',light)}\n}`,
].join('\n')+'\n';
await writeFile(new URL('styles/tokens.css',dir),css);

await writeFile(new URL('src/components.json',dir),JSON.stringify(allComponents,null,2)+'\n');
