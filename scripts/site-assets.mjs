const pdfjsResources = ['build/pdf.mjs', 'build/pdf.worker.mjs', 'cmaps', 'iccs', 'standard_fonts', 'wasm', 'LICENSE'];
const pretendardRoot = 'node_modules/pretendard/dist/';

// Public paths and their sources are shared by the build and local preview.
export const siteAssets = new Map([
  ['app.js', 'src/editor/app.js'],
  ['layout.js', 'src/editor/layout.js'],
  ['i18n/messages.js', 'src/i18n/messages.js'],
  ['style.css', 'src/styles/style.css'],
  ['logo.svg', 'src/assets/logo.svg'],
  ['share/home-ko.png', 'src/assets/share/home-ko.png'],
  ['share/home-en.png', 'src/assets/share/home-en.png'],
  ['vendor/pretendard/pretendardvariable-dynamic-subset.css', pretendardRoot + 'web/variable/pretendardvariable-dynamic-subset.css'],
  ['vendor/pretendard/woff2-dynamic-subset', pretendardRoot + 'web/variable/woff2-dynamic-subset'],
  ['vendor/pretendard/LICENSE.txt', pretendardRoot + 'LICENSE.txt'],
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
