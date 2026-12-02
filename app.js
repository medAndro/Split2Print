import { clamp, edges, intersects, paperLayout, resizeBox } from './layout.js';

const $ = (id) => document.getElementById(id);
const nodes = {
  board: $('board'), stage: $('stage'), desk: $('desk'), guides: $('guides'),
  artwork: $('artwork'), selection: $('selection'), dialog: $('preview-dialog'),
};
const icons = {
  folder: 'M2 7V5h6l2 2h12v12H2z', download: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
  print: 'M6 8V3h12v5M6 16H3V8h18v8h-3M6 13h12v8H6zm11-2h1',
  file: 'M6 3h8l4 4v14H6zm8 0v5h4M9 13h6m-6 4h6',
  eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0z',
  grid: 'M3 3h18v18H3zm9 0v18M3 12h18',
  plus: 'M5 12h14m-7-7v14', minus: 'M5 12h14',
  fit: 'M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5',
  fill: 'M4 4h16v16H4zM8 8h8v8H8z',
  portrait: 'M6 3h12v18H6z', landscape: 'M3 6h18v12H3z',
  center: 'M12 3v4m0 10v4M3 12h4m10 0h4M8 8h8v8H8z',
  image: 'M3 4h18v16H3zm0 12 5-5 4 4 3-2 6 5M16 9h.01',
  lock: 'M6 10h12v11H6zm2 0V7a4 4 0 0 1 8 0v3m-4 4v3',
  close: 'm6 6 12 12M18 6 6 18',
  hide: 'M3 3l18 18M2 12s4-6 10-6c6 0 10 6 10 6s-4 6-10 6S2 12 2 12z',
  up: 'M12 19V5m-6 6 6-6 6 6',
  down: 'M12 5v14m-6-6 6 6 6-6',
  trash: 'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
};
function makeIcon(name) {
  const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  mark.setAttribute('class', 'icon');
  mark.setAttribute('viewBox', '0 0 24 24');
  mark.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(mark.namespaceURI, 'path');
  path.setAttribute('d', icons[name]);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.7');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  mark.append(path);
  return mark;
}
for (const element of document.querySelectorAll('[data-icon]')) element.prepend(makeIcon(element.dataset.icon));

const state = {
  orientation: 'landscape', rows: 3, cols: 2, zoom: 1, scale: 1,
  showGrid: true, selected: true, layers: [], source: null,
  margins: { top: 5, right: 5, bottom: 5, left: 5 }, sheetMargins: new Map(),
  get box() { return this.source?.box; },
  set box(value) { this.source.box = value; },
  get keepRatio() { return this.source?.keepRatio; },
};
const point = 72 / 25.4;
const dimensions = () => paperLayout(state);
const millimetres = (value) => +value.toFixed(2);
const orientationName = () => state.orientation === 'landscape' ? '가로' : '세로';
const positionKeys = ['x', 'y', 'w', 'h'];
const sizeLabels = [
  { key: 'w', button: $('selection-width'), input: $('selection-width-input'), label: '너비' },
  { key: 'h', button: $('selection-height'), input: $('selection-height-input'), label: '높이' },
];

function renderPlacement(updateInputs = true) {
  for (const source of state.layers) positionElement(source.image, source.box);
  if (state.source) {
    positionElement(nodes.selection, state.box);
    for (const { key, button, label } of sizeLabels) {
      const size = millimetres(state.box[key]) + ' mm';
      button.textContent = size;
      button.setAttribute('aria-label', `레이어 ${label} ${size} 직접 입력`);
    }
    nodes.selection.style.setProperty('--selection-height', state.box.h * state.scale + 'px');
    nodes.selection.classList.toggle('width-inside', state.box.y * state.scale < 28);
    nodes.selection.classList.toggle('height-inside', state.box.x * state.scale < 28);
  }
  nodes.selection.hidden = !state.selected || !state.source?.visible;
  if (updateInputs) {
    for (const key of positionKeys) $(key).value = state.source ? millimetres(state.box[key]) : '';
  }
}

function positionElement(element, { x, y, w, h }) {
  Object.assign(element.style, {
    left: x * state.scale + 'px', top: y * state.scale + 'px',
    width: w * state.scale + 'px', height: h * state.scale + 'px',
  });
}

function renderStage() {
  const { width, height } = dimensions();
  const deskStyle = getComputedStyle(nodes.desk);
  const availableWidth = nodes.desk.clientWidth - parseFloat(deskStyle.paddingLeft) - parseFloat(deskStyle.paddingRight);
  const availableHeight = nodes.desk.clientHeight - parseFloat(deskStyle.paddingTop) - parseFloat(deskStyle.paddingBottom);
  state.scale = Math.max(0.01, Math.min(availableWidth / width, availableHeight / height)) * state.zoom;
  nodes.stage.style.width = width * state.scale + 'px';
  nodes.stage.style.height = height * state.scale + 'px';
  nodes.stage.style.setProperty('--stage-height', nodes.stage.style.height);
  $('zoom-value').textContent = Math.round(state.zoom * 100) + '%';
  $('zoom-out').disabled = state.zoom <= 0.5;
  $('zoom-in').disabled = state.zoom >= 3;
  renderPlacement();
}

function renderGrid() {
  const { width, height, tiles, rowHeights, columnWidths } = dimensions();
  $('measure-width').textContent = millimetres(width) + ' mm';
  $('measure-height').textContent = millimetres(height) + ' mm';
  $('summary').textContent = `A4 ${orientationName()} · ${state.rows * state.cols}장`;
  $('total-size').textContent = `${millimetres(width)} × ${millimetres(height)} mm`;
  $('page-count').textContent = `${state.rows * state.cols}장`;
  for (const button of document.querySelectorAll('[data-orientation]')) {
    button.setAttribute('aria-pressed', String(button.dataset.orientation === state.orientation));
  }
  for (const button of document.querySelectorAll('[data-step]')) {
    const [axis, delta] = button.dataset.step.split(':');
    button.disabled = state[axis] + Number(delta) < 1 || state[axis] + Number(delta) > 10;
  }
  nodes.guides.hidden = !state.showGrid;
  const tracks = (sizes) => sizes.map((size) => `minmax(0, ${size}fr)`).join(' ');
  nodes.guides.style.gridTemplate = tracks(rowHeights) + ' / ' + tracks(columnWidths);
  const cells = tiles.map(({ row, col }, index) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.classList.toggle('last-row', row === state.rows - 1);
    cell.classList.toggle('last-col', col === state.cols - 1);
    const number = document.createElement('span');
    number.textContent = index + 1;
    cell.append(number);
    return cell;
  });
  nodes.guides.replaceChildren(...cells);
  renderStage();
}

function paintSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 1220;
  canvas.height = 1390;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = '#183c3c';
  ctx.fillRect(0, 0, 610, 695);
  ctx.save();
  ctx.beginPath();
  ctx.rect(25, 25, 560, 645);
  ctx.clip();
  for (let i = 0; i < 32; i++) {
    const radius = 38 + i * 10.4;
    ctx.beginPath();
    for (let j = 0; j <= 180; j++) {
      const angle = j * Math.PI / 90;
      const ripple = 1 + .14 * Math.sin(3 * angle + i * .075) + .09 * Math.cos(5 * angle - i * .08);
      const x = 335 + Math.cos(angle) * radius * ripple * 1.11;
      const y = 390 + Math.sin(angle) * radius * ripple;
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = i % 5 === 0 ? '#d4a876' : '#6d9a8a';
    ctx.lineWidth = i % 5 === 0 ? 1.25 : .58;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#183c3c';
  ctx.fillRect(36, 38, 540, 149);
  ctx.fillRect(36, 625, 538, 40);
  ctx.strokeStyle = '#a4b9a1';
  ctx.lineWidth = .8;
  ctx.strokeRect(25.5, 25.5, 559, 644);
  ctx.fillStyle = '#f4ebd5';
  ctx.font = '600 16px "Segoe UI", sans-serif';
  ctx.fillText('SPLIT2PRINT  /  SAMPLE POSTER', 45, 67);
  ctx.font = '650 82px "Segoe UI", sans-serif';
  ctx.fillText('CONTOURS', 42, 153, 525);
  ctx.fillStyle = '#d4a876';
  ctx.font = '500 15px "Segoe UI", sans-serif';
  ctx.fillText('TOPOGRAPHIC STUDY', 45, 650);
  ctx.textAlign = 'right';
  ctx.fillText('A4  /  PRINT STUDY', 565, 650);
  return canvas;
}

function attachImage(source) {
  source.image.setAttribute('role', 'img');
  source.image.setAttribute('aria-label', source.name);
  source.image.hidden = !source.visible;
}

function addSource(source) {
  source.box = { x: 0, y: 0, w: 0, h: 0 };
  source.visible = true;
  source.keepRatio = false;
  if (!source.sample && state.layers[0]?.sample) state.layers.shift();
  attachImage(source);
  state.layers.push(source);
  state.source = source;
  state.selected = true;
  fitSource(.9);
}

function refreshLayers(focusLayer = false) {
  nodes.artwork.replaceChildren(...state.layers.map((source) => source.image));
  $('layers').replaceChildren(...[...state.layers].reverse().map((source) => {
    const row = document.createElement('li');
    const choose = document.createElement('button');
    choose.className = 'layer';
    const name = document.createElement('span');
    name.textContent = source.fileName ?? source.name;
    choose.append(makeIcon(source.page ? 'file' : 'image'), name);
    if (source.page) {
      const page = document.createElement('span');
      page.className = 'layer-page';
      page.textContent = `${source.page}쪽`;
      choose.append(page);
    }
    choose.setAttribute('aria-label', source.name);
    choose.title = source.name;
    choose.addEventListener('click', () => selectSource(source));
    const toggle = document.createElement('button');
    toggle.className = 'icon-button layer-visibility';
    toggle.addEventListener('click', () => {
      source.visible = !source.visible;
      source.image.hidden = !source.visible;
      refreshSelection();
    });
    const remove = document.createElement('button');
    remove.className = 'icon-button layer-remove';
    remove.title = '레이어 삭제';
    remove.setAttribute('aria-label', source.name + ' 삭제');
    remove.append(makeIcon('trash'));
    remove.addEventListener('click', () => removeSource(source));
    row.append(choose, toggle, remove);
    return row;
  }));
  refreshSelection();
  if (focusLayer) ($('layers').querySelector('[aria-pressed="true"]') ?? $('open')).focus();
}

function refreshSelection() {
  const source = state.source;
  $('filename').textContent = source?.name ?? '파일을 추가해 주세요';
  $('filemeta').textContent = source?.sample ? '연습용 파일 · 내 파일을 추가해 보세요'
    : source?.page ? `PDF · ${source.page} / ${source.pageCount}쪽`
    : source ? `이미지 · 레이어 ${state.layers.length}개` : '이미지나 PDF를 작업판에 놓을 수 있어요.';
  $('placement').disabled = !source;
  $('ratio').checked = source?.keepRatio ?? false;
  $('layers-empty').hidden = state.layers.length > 0;
  const index = state.layers.indexOf(source);
  [...$('layers').children].forEach((row, i) => {
    const layer = state.layers[state.layers.length - i - 1];
    const [choose, toggle, remove] = row.children;
    choose.setAttribute('aria-pressed', String(layer === source));
    toggle.replaceChildren(makeIcon(layer.visible ? 'eye' : 'hide'));
    toggle.setAttribute('aria-label', layer.name + ' 표시');
    toggle.setAttribute('aria-pressed', String(layer.visible));
    toggle.title = layer.visible ? '레이어 숨기기' : '레이어 표시';
    toggle.disabled = busy;
    remove.disabled = busy;
  });
  $('layer-up').disabled = busy || index < 0 || index === state.layers.length - 1;
  $('layer-down').disabled = busy || index <= 0;
  updateActions();
  renderPlacement();
}

function selectSource(source) {
  state.source = source;
  state.selected = true;
  refreshSelection();
}

function moveSource(delta) {
  const index = state.layers.indexOf(state.source);
  if (index < 0 || !state.layers[index + delta]) return;
  [state.layers[index], state.layers[index + delta]] = [state.layers[index + delta], state.layers[index]];
  refreshLayers(true);
}

function removeSource(source) {
  const index = state.layers.indexOf(source);
  if (index < 0 || busy) return;
  state.layers.splice(index, 1);
  if (source === state.source) state.source = state.layers[Math.min(index, state.layers.length - 1)] ?? null;
  refreshLayers(true);
}

function centerSource() {
  const { width, height } = dimensions();
  state.box.x = (width - state.box.w) / 2;
  state.box.y = (height - state.box.h) / 2;
  state.selected = true;
  renderPlacement();
}

function fitSource(padding = 1, shape = null) {
  const { width, height } = dimensions();
  const { width: sourceWidth, height: sourceHeight } = shape ?? state.source.image;
  const scale = Math.min(width / sourceWidth, height / sourceHeight) * padding;
  state.box.w = sourceWidth * scale;
  state.box.h = sourceHeight * scale;
  centerSource();
}

function fillSource() {
  const { width, height } = dimensions();
  state.box = { x: 0, y: 0, w: width, h: height };
  state.selected = true;
  refreshSelection();
}

let messageTimer;
function notice(message, error = false, persistent = false) {
  clearTimeout(messageTimer);
  const el = nodes.dialog.open ? $('preview-status') : $('notice');
  $(nodes.dialog.open ? 'notice' : 'preview-status').hidden = true;
  el.textContent = message;
  el.hidden = false;
  el.classList.toggle('error', error);
  if (!persistent) messageTimer = setTimeout(() => { el.hidden = true; }, 4800);
}

const pdfRoot = './vendor/pdfjs-dist/';
let renderer;
function getRenderer() {
  renderer ??= import(pdfRoot + 'build/pdf.mjs').then((module) => {
    module.GlobalWorkerOptions.workerSrc = pdfRoot + 'build/pdf.worker.mjs';
    return module;
  });
  return renderer;
}

async function renderPdfPage(pdf, pageNumber) {
  const page = await pdf.getPage(pageNumber);
  const unit = page.getViewport({ scale: 1 });
  const view = page.getViewport({ scale: 3200 / Math.max(unit.width, unit.height) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(view.width);
  canvas.height = Math.ceil(view.height);
  await page.render({ canvas, viewport: view }).promise;
  return canvas;
}

let busy = false;
function setBusy(value) {
  busy = value;
  refreshSelection();
}

function updateActions() {
  const hasOutput = state.layers.some((source) => source.visible);
  for (const id of ['save', 'print', 'preview-save', 'preview-print']) $(id).disabled = busy || !hasOutput;
  for (const id of ['open', 'workspace-open', 'preview', 'margin-settings']) $(id).disabled = busy;
  $('margin-sheet').disabled = busy;
  $('reset-margin').disabled = busy;
  for (const input of document.querySelectorAll('[data-margin]')) input.disabled = busy;
}

async function imageInput(file) {
  if (!/\.dib$/i.test(file.name)) return file;
  const data = await file.arrayBuffer();
  const dib = new DataView(data);
  if (dib.byteLength >= 14 && dib.getUint16(0, true) === 0x4d42) return new Blob([data], { type: 'image/bmp' });
  const size = dib.getUint32(0, true);
  const core = size === 12;
  if ((!core && ![40, 52, 56, 108, 124].includes(size)) || dib.byteLength < size) throw new Error('Unsupported DIB');
  const bits = dib.getUint16(core ? 10 : 14, true);
  const compression = core ? 0 : dib.getUint32(16, true);
  if (![0, 3, 6].includes(compression)) throw new Error('Unsupported DIB compression');
  const colors = (core ? 0 : dib.getUint32(32, true)) || (bits <= 8 ? 2 ** bits : 0);
  const masks = size === 40 && compression === 3 ? 12 : size === 40 && compression === 6 ? 16 : 0;
  const pixelStart = size + masks + colors * (core ? 3 : 4);
  if (pixelStart >= dib.byteLength) throw new Error('Invalid DIB data');
  const header = new DataView(new ArrayBuffer(14));
  header.setUint16(0, 0x4d42, true);
  header.setUint32(2, data.byteLength + 14, true);
  header.setUint32(10, pixelStart + 14, true);
  return new Blob([header.buffer, data], { type: 'image/bmp' });
}

async function readImage(file) {
  if (!/\.(a?png|jpe?g|jfif|webp|bmp|dib|gif|avif)$/i.test(file.name)) throw new Error('Unsupported file');
  const image = await createImageBitmap(await imageInput(file));
  try {
    const scale = Math.min(1, 6000 / Math.max(image.width, image.height));
    const raster = document.createElement('canvas');
    raster.width = Math.max(1, Math.round(image.width * scale));
    raster.height = Math.max(1, Math.round(image.height * scale));
    raster.getContext('2d').drawImage(image, 0, 0, raster.width, raster.height);
    return { name: file.name, image: raster };
  } finally {
    image.close();
  }
}

const automaticPdfPages = 10;
const pagesPerGroup = 20;
function choosePdfPages(name, total) {
  const dialog = $('pdf-dialog');
  const selected = new Set();
  const events = new AbortController();
  const options = { signal: events.signal };
  let first = 1;
  let confirmed = false;
  const pageLabel = (page) => `${page}쪽`;
  function updateCount() {
    $('pdf-count').textContent = `${selected.size}쪽 선택`;
    $('pdf-add').disabled = selected.size === 0;
  }
  function renderGroup() {
    const last = Math.min(first + pagesPerGroup - 1, total);
    $('pdf-range').textContent = `${first}–${last}쪽 / 전체 ${total}쪽`;
    $('pdf-prev').disabled = first === 1;
    $('pdf-next').disabled = last === total;
    $('pdf-pages').replaceChildren(...Array.from({ length: last - first + 1 }, (_, index) => {
      const page = first + index;
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = selected.has(page);
      check.addEventListener('change', () => {
        if (check.checked) selected.add(page);
        else selected.delete(page);
        updateCount();
      });
      label.append(check, pageLabel(page));
      return label;
    }));
  }
  $('pdf-filename').textContent = name;
  $('pdf-help').textContent = `${total}쪽짜리 PDF입니다. 모두 불러오면 시간이 걸릴 수 있어요. 레이어로 추가할 페이지만 골라 주세요.`;
  $('notice').hidden = true;
  renderGroup();
  updateCount();
  for (const [id, step] of [['pdf-prev', -pagesPerGroup], ['pdf-next', pagesPerGroup]]) {
    $(id).addEventListener('click', () => {
      first += step;
      renderGroup();
      if ($(id).disabled) $('pdf-pages').querySelector('input').focus();
    }, options);
  }
  $('pdf-add').addEventListener('click', () => {
    confirmed = true;
    dialog.close();
  }, options);
  $('pdf-cancel').addEventListener('click', () => dialog.close(), options);
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      events.abort();
      $('pdf-pages').replaceChildren();
      resolve(confirmed ? [...selected].sort((a, b) => a - b) : []);
    }, { once: true });
    dialog.showModal();
    $('pdf-pages').querySelector('input').focus();
  });
}

async function importPdf(file) {
  const library = await getRenderer();
  const task = library.getDocument({
    data: await file.arrayBuffer(), cMapUrl: pdfRoot + 'cmaps/', cMapPacked: true,
    standardFontDataUrl: pdfRoot + 'standard_fonts/', wasmUrl: pdfRoot + 'wasm/',
    iccUrl: pdfRoot + 'iccs/',
  });
  try {
    const pdf = await task.promise;
    const pages = pdf.numPages > automaticPdfPages
      ? await choosePdfPages(file.name, pdf.numPages)
      : Array.from({ length: pdf.numPages }, (_, index) => index + 1);
    const failed = [];
    let count = 0;
    for (const [index, page] of pages.reverse().entries()) {
      notice(`PDF 페이지를 여는 중… ${index + 1} / ${pages.length}`, false, true);
      try {
        const image = await renderPdfPage(pdf, page);
        addSource({ name: `${file.name} · ${page}쪽`, fileName: file.name, page, pageCount: pdf.numPages, image });
        count++;
      } catch {
        failed.push(page);
      }
    }
    return { count, failed, skipped: pages.length === 0 };
  } finally {
    await task.destroy().catch(() => {});
  }
}

async function loadFiles(files) {
  if (!files.length || busy) return;
  const focusTarget = document.activeElement === $('workspace-open') ? $('workspace-open') : $('open');
  setBusy(true);
  const failed = [];
  let added = 0;
  let skipped = 0;
  try {
    for (const [index, file] of files.entries()) {
      notice(`파일을 여는 중… ${index + 1} / ${files.length}`, false, true);
      try {
        if (/\.pdf$/i.test(file.name)) {
          const result = await importPdf(file);
          added += result.count;
          if (result.skipped) skipped++;
          if (result.failed.length) failed.push(`${file.name} (${result.failed.length}쪽)`);
        } else {
          addSource(await readImage(file));
          added++;
        }
      } catch (error) {
        failed.push(error.name === 'PasswordException' ? file.name + ' (암호 필요)' : file.name);
      }
    }
    refreshLayers();
    if (failed.length) {
      const names = failed.slice(0, 2).join(', ') + (failed.length > 2 ? ` 외 ${failed.length - 2}개` : '');
      notice(`${added}개 추가 · 열 수 없는 파일 ${names}`, true);
    } else if (added) {
      notice(`레이어 ${added}개를 추가했습니다.`);
    } else if (skipped) {
      notice('PDF 가져오기를 건너뛰었습니다.');
    }
  } finally {
    setBusy(false);
    if (document.activeElement === document.body) focusTarget.focus({ preventScroll: true });
  }
}

function snapshot() {
  const layers = state.layers.filter((source) => source.visible).map(({ image, box, name }) => ({
    image, box: { ...box }, name,
  }));
  return { ...dimensions(), layers };
}

let writer;
function getWriter() {
  writer ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = './vendor/pdf-lib/pdf-lib.min.js';
    script.onload = () => resolve(window.PDFLib);
    script.onerror = () => { writer = null; reject(new Error('PDF writer unavailable')); };
    document.head.append(script);
  });
  return writer;
}

async function savePdf() {
  const { tiles, layers, w, h } = snapshot();
  if (busy || !layers.length) return;
  setBusy(true);
  notice('PDF를 만드는 중…', false, true);
  try {
    const library = await getWriter();
    const pdf = await library.PDFDocument.create();
    const content = [];
    for (const { image, box } of layers) {
      if (!tiles.some((tile) => intersects(box, tile))) continue;
      const blob = await imageBlob(image);
      content.push({ box, embedded: await pdf.embedPng(await blob.arrayBuffer()) });
    }
    for (const tile of tiles) {
      const page = pdf.addPage([w * point, h * point]);
      const { left, top } = tile.margin;
      page.pushOperators(
        library.pushGraphicsState(),
        library.rectangle(left * point, (h - top - tile.height) * point, tile.width * point, tile.height * point),
        library.clip(), library.endPath(),
      );
      for (const { box, embedded } of content) {
        if (!intersects(box, tile)) continue;
        page.drawImage(embedded, {
          x: (left + box.x - tile.x) * point, y: (h - top - box.y + tile.y - box.h) * point,
          width: box.w * point, height: box.h * point,
        });
      }
      page.pushOperators(library.popGraphicsState());
    }
    const url = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = (layers.length === 1 ? layers[0].name.replace(/\.[^./]+$/, '') : 'Split2Print') + ' - A4.pdf';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    notice(`A4 ${tiles.length}쪽 PDF를 저장했습니다.`);
  } catch {
    notice('PDF를 저장할 수 없습니다. 다시 시도해 주세요.', true);
  } finally {
    setBusy(false);
  }
}

function imageBlob(image) {
  return new Promise((resolve, reject) => image.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error('Cannot encode image'));
  }, 'image/png'));
}

async function makeImageUrls(layers) {
  const urls = new Map();
  try {
    for (const { image } of layers) urls.set(image, URL.createObjectURL(await imageBlob(image)));
    return urls;
  } catch (error) {
    releaseImageUrls(urls);
    throw error;
  }
}

function releaseImageUrls(urls) {
  if (urls) for (const url of urls.values()) URL.revokeObjectURL(url);
}

function buildTiles(target, output, urls, forPrint = false) {
  const { tiles, layers, w, h } = output;
  const images = [];
  target.replaceChildren(...tiles.map((position, index) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.style.aspectRatio = w + ' / ' + h;
    if (forPrint) {
      tile.style.width = w + 'mm';
      tile.style.height = h + 'mm';
    }
    const { width, height, margin } = position;
    const region = document.createElement('div');
    region.className = 'tile-region';
    Object.assign(region.style, {
      left: percent(margin.left, w), top: percent(margin.top, h),
      width: percent(width, w), height: percent(height, h),
    });
    for (const { image, box } of layers) {
      if (!intersects(box, position)) continue;
      const img = document.createElement('img');
      img.src = urls.get(image);
      img.alt = '';
      Object.assign(img.style, {
        width: percent(box.w, width), height: percent(box.h, height),
        left: percent(box.x - position.x, width), top: percent(box.y - position.y, height),
      });
      region.append(img);
      images.push(img);
    }
    if (!forPrint) {
      tile.classList.add('preview-tile');
      const printable = document.createElement('div');
      printable.className = 'printable-outline';
      for (const edge of edges) {
        const offset = percent(margin[edge], edge === 'left' || edge === 'right' ? w : h);
        printable.style[edge] = offset;
        tile.style.setProperty('--' + edge, offset);
      }
      tile.append(printable);
    }
    tile.append(region);
    if (forPrint) return tile;
    const figure = document.createElement('figure');
    figure.classList.toggle('sheet-selected', $('margin-sheet').value === position.key);
    const label = document.createElement('figcaption');
    label.textContent = `${index + 1}쪽` + (state.sheetMargins.has(position.key) ? ' · 개별 여백' : '');
    figure.append(tile, label);
    return figure;
  }));
  return images;
}

const percent = (size, whole) => size / whole * 100 + '%';
let previewUrls;
function renderPreview() {
  const output = snapshot();
  const key = $('margin-sheet').value;
  const margin = { ...state.margins, ...state.sheetMargins.get(key) };
  $('preview-info').textContent = `A4 ${orientationName()} · ${output.tiles.length}쪽 · 왼쪽 위부터 순서대로 출력`;
  for (const input of document.querySelectorAll('[data-margin]')) input.value = margin[input.dataset.margin];
  $('reset-margin').hidden = !state.sheetMargins.has(key);
  const pages = $('preview-pages');
  pages.style.setProperty('--preview-cols', Math.min(state.cols, 4));
  pages.style.setProperty('--mobile-preview-cols', Math.min(state.cols, 2));
  buildTiles(pages, output, previewUrls);
}

async function showPreview(focusMargins = false) {
  if (busy || nodes.dialog.open) return;
  setBusy(true);
  try {
    previewUrls = await makeImageUrls(snapshot().layers);
    const { tiles } = dimensions();
    $('margin-sheet').replaceChildren(new Option('모든 용지', ''), ...tiles.map(({ key }, i) => new Option(`${i + 1}쪽만`, key)));
    renderPreview();
    nodes.dialog.showModal();
  } catch {
    releaseImageUrls(previewUrls);
    previewUrls = null;
    notice('미리보기를 만들 수 없습니다. 파일 크기를 줄여 다시 시도해 주세요.', true);
  } finally {
    setBusy(false);
    if (focusMargins && nodes.dialog.open) $('margin-sheet').focus();
  }
}

async function printPages() {
  const output = snapshot();
  if (busy || !output.layers.length) return;
  setBusy(true);
  let urls;
  try {
    urls = await makeImageUrls(output.layers);
    if (nodes.dialog.open) nodes.dialog.close();
    const css = document.createElement('style');
    css.textContent = `@page { size: ${output.w}mm ${output.h}mm; margin: 0; }`;
    document.head.append(css);
    try {
      const images = buildTiles($('print-pages'), output, urls, true);
      await Promise.all(images.map((image) => image.decode()));
      window.print();
    } finally {
      $('print-pages').replaceChildren();
      css.remove();
    }
  } catch {
    notice('인쇄 화면을 열 수 없습니다. PDF로 저장한 뒤 인쇄해 주세요.', true);
  } finally {
    releaseImageUrls(urls);
    setBusy(false);
  }
}

let gesture;
nodes.board.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.target.closest('.selection-measure')) return;
  const current = event.target === nodes.selection || nodes.selection.contains(event.target)
    ? state.source : state.layers.find((source) => source.image === event.target);
  if (!current) {
    state.selected = false;
    renderPlacement();
    return;
  }
  if (current !== state.source || !state.selected) selectSource(current);
  gesture = {
    x: event.clientX, y: event.clientY, initial: { ...state.box }, source: current,
    handle: event.target.dataset.handle, pointer: event.pointerId,
  };
  nodes.selection.setPointerCapture(event.pointerId);
  nodes.selection.focus({ preventScroll: true });
  event.preventDefault();
});
nodes.selection.addEventListener('pointermove', (event) => {
  if (!gesture || gesture.pointer !== event.pointerId || gesture.source !== state.source) return;
  const dx = (event.clientX - gesture.x) / state.scale;
  const dy = (event.clientY - gesture.y) / state.scale;
  const { initial, handle } = gesture;
  if (!handle) {
    state.box.x = initial.x + dx;
    state.box.y = initial.y + dy;
  } else {
    state.box = resizeBox(initial, handle, dx, dy, state.keepRatio);
  }
  renderPlacement();
});
nodes.selection.addEventListener('lostpointercapture', () => { gesture = null; });
nodes.selection.addEventListener('keydown', (event) => {
  if (event.target !== nodes.selection) return;
  const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  const step = event.shiftKey ? 10 : 1;
  state.box.x += step * direction[0];
  state.box.y += step * direction[1];
  renderPlacement();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Delete' || event.defaultPrevented || event.isComposing || event.repeat
    || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || busy || !state.selected || !state.source
    || event.target.closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
  event.preventDefault();
  removeSource(state.source);
});
for (const button of document.querySelectorAll('[data-orientation]')) {
  button.addEventListener('click', () => {
    state.orientation = button.dataset.orientation;
    renderGrid();
  });
}
for (const id of ['rows', 'cols']) {
  $(id).addEventListener('input', () => {
    const value = $(id).valueAsNumber;
    if (Number.isInteger(value) && value >= 1 && value <= 10) {
      state[id] = value;
      renderGrid();
    }
  });
  $(id).addEventListener('change', () => { $(id).value = state[id]; });
}
for (const button of document.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => {
    const [id, delta] = button.dataset.step.split(':');
    state[id] = clamp(state[id] + Number(delta), 1, 10);
    $(id).value = state[id];
    renderGrid();
    if (button.disabled) $(id).focus();
  });
}
function setPositionValue(source, key, value) {
  if (source && Number.isFinite(value)) {
    const { box, keepRatio } = source;
    if (key === 'w' || key === 'h') {
      const other = key === 'w' ? 'h' : 'w';
      const ratio = box[other] / box[key];
      box[key] = keepRatio ? clamp(value, Math.max(5, 5 / ratio), Math.min(5000, 5000 / ratio)) : clamp(value, 5, 5000);
      if (keepRatio) box[other] = box[key] * ratio;
    } else {
      box[key] = value;
    }
  }
  renderPlacement();
}

for (const key of positionKeys) {
  $(key).addEventListener('change', () => {
    const value = $(key).valueAsNumber;
    if (Number.isFinite(value)) state.selected = true;
    setPositionValue(state.source, key, value);
  });
}

for (const { key, button, input } of sizeLabels) {
  const editor = input.parentElement;
  let source;
  let initialValue;
  function finish(apply, restoreFocus = false) {
    if (editor.hidden) return;
    const value = input.valueAsNumber;
    editor.hidden = true;
    button.hidden = false;
    if (apply && value !== initialValue) setPositionValue(source, key, value);
    source = null;
    if (restoreFocus) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => {
    source = state.source;
    initialValue = millimetres(source.box[key]);
    input.value = initialValue;
    editor.hidden = false;
    button.hidden = true;
    input.focus({ preventScroll: true });
    input.select();
  });
  input.addEventListener('blur', () => finish(true));
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    finish(event.key === 'Enter', true);
  });
}
$('grid').addEventListener('change', () => { state.showGrid = $('grid').checked; nodes.guides.hidden = !state.showGrid; });
$('ratio').addEventListener('change', () => { state.source.keepRatio = $('ratio').checked; });
$('fit').addEventListener('click', () => fitSource(1, { width: state.box.w, height: state.box.h }));
$('fill').addEventListener('click', fillSource);
$('center').addEventListener('click', centerSource);
$('layer-up').addEventListener('click', () => moveSource(1));
$('layer-down').addEventListener('click', () => moveSource(-1));
$('zoom-fit').addEventListener('click', () => { state.zoom = 1; renderStage(); });
for (const [id, multiplier] of [['zoom-in', 1.25], ['zoom-out', 0.8]]) {
  $(id).addEventListener('click', () => { state.zoom = clamp(state.zoom * multiplier, 0.5, 3); renderStage(); });
}
for (const id of ['open', 'workspace-open']) $(id).addEventListener('click', () => $('file').click());
$('file').addEventListener('change', () => {
  void loadFiles([...$('file').files]);
  $('file').value = '';
});
window.addEventListener('dragover', (event) => {
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
window.addEventListener('drop', (event) => {
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
nodes.desk.addEventListener('dragover', (event) => {
  if (event.dataTransfer.types.includes('Files')) nodes.desk.classList.add('dragover');
});
nodes.desk.addEventListener('dragleave', (event) => {
  if (!nodes.desk.contains(event.relatedTarget)) nodes.desk.classList.remove('dragover');
});
nodes.desk.addEventListener('drop', (event) => {
  nodes.desk.classList.remove('dragover');
  void loadFiles([...event.dataTransfer.files]);
});
$('preview').addEventListener('click', () => void showPreview());
$('margin-settings').addEventListener('click', () => void showPreview(true));
$('close-preview').addEventListener('click', () => nodes.dialog.close());
$('margin-sheet').addEventListener('change', renderPreview);
for (const input of document.querySelectorAll('[data-margin]')) {
  input.addEventListener('change', () => {
    const key = $('margin-sheet').value;
    if (Number.isFinite(input.valueAsNumber)) {
      const value = clamp(input.valueAsNumber, 0, 90);
      const edge = input.dataset.margin;
      if (key) {
        const overrides = { ...state.sheetMargins.get(key) };
        if (value === state.margins[edge]) delete overrides[edge];
        else overrides[edge] = value;
        if (Object.keys(overrides).length) state.sheetMargins.set(key, overrides);
        else state.sheetMargins.delete(key);
      } else {
        state.margins = { ...state.margins, [edge]: value };
      }
    }
    renderGrid();
    renderPreview();
  });
}
$('reset-margin').addEventListener('click', () => {
  state.sheetMargins.delete($('margin-sheet').value);
  renderGrid();
  renderPreview();
  $('margin-sheet').focus();
});
for (const id of ['save', 'preview-save']) $(id).addEventListener('click', savePdf);
for (const id of ['print', 'preview-print']) $(id).addEventListener('click', printPages);
nodes.dialog.addEventListener('close', () => {
  $('preview-status').hidden = true;
  $('preview-pages').replaceChildren();
  releaseImageUrls(previewUrls);
  previewUrls = null;
});

addSource({ name: 'Contours — 샘플 포스터', image: paintSample(), sample: true });
refreshLayers();
renderGrid();
new ResizeObserver(renderStage).observe(nodes.desk);
