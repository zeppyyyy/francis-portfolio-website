// Reads every entry through the admin's field definitions. Fails loudly if any file does not fit them.
import { createReader } from '@keystatic/core/reader';
import config from '../keystatic.config';

const reader = createReader(process.cwd(), config);
let bad = 0;
for (const name of Object.keys(config.collections ?? {})) {
  const col = (reader.collections as any)[name];
  const slugs: string[] = await col.list();
  for (const slug of slugs) {
    try { await col.read(slug, { resolveLinkedFiles: false }); }
    catch (e: any) { bad++; console.log(`FAIL ${name}/${slug}: ${e.message}`); }
  }
  console.log(`${name.padEnd(16)} ${slugs.length} entries`);
}
try { await (reader.singletons as any).site.read(); console.log('site             ok'); } catch (e: any) { bad++; console.log('FAIL site:', e.message); }
console.log(bad ? `\n${bad} problem(s)` : '\nAll content fits the admin.');
process.exit(bad ? 1 : 0);
