import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const sources = new Set(['/index.html', '/style.css', '/app.js', '/layout.js']);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm' };
const port = Number(process.env.PORT || 4173);

createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/') path = '/index.html';
    let directory = root;
    let asset = '.' + path;
    if (path.startsWith('/vendor/pdfjs-dist/')) {
      directory = resolve(root, 'node_modules', 'pdfjs-dist');
      asset = './' + path.slice('/vendor/pdfjs-dist/'.length);
    } else if (path === '/vendor/pdf-lib/pdf-lib.min.js') {
      directory = resolve(root, 'node_modules', 'pdf-lib', 'dist');
      asset = './pdf-lib.min.js';
    } else if (!sources.has(path)) {
      response.writeHead(404).end();
      return;
    }
    const file = resolve(directory, asset);
    if (!file.startsWith(directory + sep) || !(await stat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`SplitPrint → http://127.0.0.1:${port}`));
