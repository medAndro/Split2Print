import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const dist = new URL('dist/', root);
const files = [
  ['index.html', 'index.html'],
  ['style.css', 'style.css'],
  ['app.js', 'app.js'],
  ['layout.js', 'layout.js'],
  ['node_modules/pdf-lib/dist/pdf-lib.min.js', 'vendor/pdf-lib/pdf-lib.min.js'],
  ['node_modules/pdf-lib/LICENSE.md', 'vendor/pdf-lib/LICENSE.md'],
];

for (const resource of ['build/pdf.mjs', 'build/pdf.worker.mjs', 'cmaps', 'iccs', 'standard_fonts', 'wasm', 'LICENSE']) {
  files.push(['node_modules/pdfjs-dist/' + resource, 'vendor/pdfjs-dist/' + resource]);
}

await Promise.all(files.map(async ([source, output]) => {
  const destination = new URL(output, dist);
  await mkdir(new URL('./', destination), { recursive: true });
  await cp(new URL(source, root), destination, { recursive: true });
}));

console.log('Static site ready in ' + fileURLToPath(dist));
