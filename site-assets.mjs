const siteFiles = ['index.html', 'style.css', 'app.js', 'layout.js', 'licenses.html', 'logo.svg'];
const pdfjsResources = ['build/pdf.mjs', 'build/pdf.worker.mjs', 'cmaps', 'iccs', 'standard_fonts', 'wasm', 'LICENSE'];

// Public paths and their sources are shared by the build and local preview.
export const siteAssets = new Map([
  ...siteFiles.map((file) => [file, file]),
  ...pdfjsResources.map((file) => ['vendor/pdfjs-dist/' + file, 'node_modules/pdfjs-dist/' + file]),
  ['vendor/pdfjs-dist/standard_fonts/liberation-fonts-1.07.4.tar.gz', 'third-party/liberation-fonts-1.07.4.tar.gz'],
  ['vendor/pdf-lib/pdf-lib.min.js', 'node_modules/pdf-lib/dist/pdf-lib.min.js'],
  ['vendor/pdf-lib/LICENSE.md', 'node_modules/pdf-lib/LICENSE.md'],
  ['vendor/pdf-lib/standard-fonts-LICENSE.md', 'node_modules/@pdf-lib/standard-fonts/LICENSE.md'],
  ['vendor/pdf-lib/afm-LICENSE.txt', 'third-party/afm-LICENSE.txt'],
  ['vendor/pdf-lib/upng-LICENSE.txt', 'node_modules/@pdf-lib/upng/LICENSE'],
  ['vendor/pdf-lib/pako-LICENSE.txt', 'node_modules/pako/LICENSE'],
  ['vendor/pdf-lib/tslib-LICENSE.txt', 'node_modules/tslib/LICENSE.txt'],
]);
