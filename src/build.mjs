import {readFile,writeFile} from 'node:fs/promises';
const dir = new URL('../', import.meta.url);
const t = JSON.parse(await readFile(new URL('src/tokens.json',dir),'utf8'));
const lines = Object.entries({...t.color,...t.size,...t.font,...t.effect}).map(([k,v])=>`  --at-${k}: ${v};`);
await writeFile(new URL('styles/tokens.css',dir),`/* Atelier DS ${t.version} | Generated from src/tokens.json */\n:root {\n${lines.join('\n')}\n}\n`);
