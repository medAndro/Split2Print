import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { siteAssets } from './site-assets.mjs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
for (const [output, source] of siteAssets) {
  const destination = new URL(output, dist);
  await mkdir(new URL('./', destination), { recursive: true });
  await cp(new URL(source, root), destination, { recursive: true });
}

console.log('Static site ready in ' + fileURLToPath(dist));
