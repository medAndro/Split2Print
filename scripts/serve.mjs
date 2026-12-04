import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteAssets } from './site-assets.mjs';
import { renderPage, siteDiscovery, sitePages } from './site-pages.mjs';
import worker from '../src/worker.js';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.gif': 'image/gif', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.gz': 'application/gzip' };
const port = Number(process.env.PORT || 4173);

function findAsset(path) {
  if (path.includes('\\') || path.split('/').includes('..')) return;
  if (siteAssets.has(path)) return siteAssets.get(path);
  for (const [publicPath, sourcePath] of siteAssets) {
    if (path.startsWith(publicPath + '/')) return sourcePath + path.slice(publicPath.length);
  }
}

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1);
    const discovery = siteDiscovery.get(path);
    if (discovery) {
      response.writeHead(200, { 'Content-Type': discovery.type });
      response.end(discovery.body);
      return;
    }
    if (path === 'api/paper-default') {
      const result = await worker.fetch(new Request(`http://localhost/${path}`));
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
      return;
    }
    const page = sitePages.get(path) ?? sitePages.get(path + (path.endsWith('/') || !path ? 'index.html' : '/index.html'));
    if (page) {
      const html = await renderPage(page);
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
      response.end(html);
      return;
    }
    const asset = findAsset(path);
    if (!asset) {
      response.writeHead(404).end();
      return;
    }
    const file = resolve(root, asset);
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    const contentType = /(?:^|[/\\])LICENSE[^/\\]*$/.test(file) ? 'text/plain; charset=utf-8' : types[extname(file)];
    response.writeHead(200, { 'Content-Type': contentType ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Split2Print → http://127.0.0.1:${port}`));
