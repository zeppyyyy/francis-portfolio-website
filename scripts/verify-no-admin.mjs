// Run after `astro build`: fails if anything from the local admin ended up in the deployed output.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const hits = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (/keystatic/i.test(name)) hits.push(p); walk(p); continue; }
    if (/keystatic/i.test(name)) hits.push(p);
    if (/\.(html|js|mjs|json|css)$/.test(name) && /keystatic/i.test(readFileSync(p, 'utf8'))) hits.push(p);
  }
})(dist);

if (hits.length) { console.error('Admin code found in the build output:\n' + hits.join('\n')); process.exit(1); }
console.log('Verified: the build contains no admin code.');
