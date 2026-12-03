import { clamp, defaultPaper, edges, intersects, paperLayout, paperPresets, resizeBox } from './layout.js';
import { message } from '../i18n/messages.js';
import { readPreferences, savePreferences } from '../preferences.js';

const t = (key, values) => message(document.documentElement.lang, key, values);

const $ = (id) => document.getElementById(id);
const fileButtons = ['open', 'top-open', 'board-empty'].map($);
const printLabels = document.querySelectorAll('[data-print-label]');
const paperButton = $('paper-size');
const paperDialog = $('paper-dialog');
const layerList = $('layers');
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
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm6 9 6 6 6-6',
  check: 'm5 12 4 4L19 6',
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

const preferences = readPreferences();
const savedPaper = paperPresets.find(({ name }) => name === preferences.paper);
const isGridCount = (value) => Number.isInteger(value) && value >= 1 && value <= 10;
const state = {
  paper: savedPaper ?? defaultPaper,
  orientation: preferences.orientation === 'portrait' ? 'portrait' : 'landscape',
  rows: isGridCount(preferences.rows) ? preferences.rows : 2,
  cols: isGridCount(preferences.cols) ? preferences.cols : 2,
  zoom: Number.isFinite(preferences.zoom) ? clamp(preferences.zoom, 0.5, 3) : 1,
  scale: 1, showGrid: preferences.showGrid !== false, selected: false, layers: [], source: null,
  margins: Object.fromEntries(edges.map((edge) => {
    const value = preferences.margins?.[edge];
    return [edge, Number.isFinite(value) ? Math.max(0, value) : 5];
  })),
  get box() { return this.source?.box; },
  set box(value) { this.source.box = value; },
};
const point = 72 / 25.4;
const dimensions = () => paperLayout(state);
const numberFormat = new Intl.NumberFormat(document.documentElement.lang);
const millimetres = (value) => +value.toFixed(2);
const positionKeys = ['x', 'y', 'w', 'h'];
const sizeLabels = [
  { key: 'w', button: $('selection-width'), input: $('selection-width-input'), label: 'width' },
  { key: 'h', button: $('selection-height'), input: $('selection-height-input'), label: 'height' },
];

function renderPlacement(updateInputs = true) {
  for (const source of state.layers) positionElement(source.image, source.box);
  if (state.source) {
    positionElement(nodes.selection, state.box);
    for (const { key, button, label } of sizeLabels) {
      const size = millimetres(state.box[key]) + ' mm';
      button.textContent = size;
      button.setAttribute('aria-label', t('layerDimension', { label: t(label), size }));
    }
    nodes.selection.style.setProperty('--selection-height', state.box.h * state.scale + 'px');
  }
  nodes.selection.hidden = !state.selected || !state.source;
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
  const deskBounds = nodes.desk.getBoundingClientRect();
  const availableWidth = deskBounds.width - parseFloat(deskStyle.paddingLeft) - parseFloat(deskStyle.paddingRight);
  const availableHeight = deskBounds.height - parseFloat(deskStyle.paddingTop) - parseFloat(deskStyle.paddingBottom);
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
  for (const edge of edges) state.margins[edge] = Math.min(state.margins[edge], getMarginLimit(edge));
  const { width, height, tiles, rowHeights, columnWidths } = dimensions();
  const paper = state.paper.name;
  $('current-paper').textContent = paper;
  paperButton.setAttribute('aria-label', t('paperSizeButton', { paper }));
  const printLabel = t('print', { paper });
  for (const label of printLabels) label.textContent = printLabel;
  $('measure-width').textContent = millimetres(width) + ' mm';
  $('measure-height').textContent = millimetres(height) + ' mm';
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

function attachImage(source) {
  source.image.setAttribute('role', 'img');
  source.image.setAttribute('aria-label', source.name);
}

function addSource(source) {
  source.box = { x: 0, y: 0, w: 0, h: 0 };
  attachImage(source);
  state.layers.push(source);
  state.source = source;
  state.selected = true;
  fitSource(.9);
}

let layerDrag;
let draggedLayerButton;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function refreshLayers(focusLayer = false) {
  finishLayerDrag();
  nodes.artwork.replaceChildren(...state.layers.map((source) => source.image));
  layerList.replaceChildren(...[...state.layers].reverse().map((source) => {
    const row = document.createElement('li');
    const choose = document.createElement('button');
    choose.className = 'layer';
    const name = document.createElement('span');
    name.textContent = source.fileName ?? source.name;
    choose.append(makeIcon(source.page ? 'file' : 'image'), name);
    if (source.page) {
      const page = document.createElement('span');
      page.className = 'layer-page';
      page.textContent = t('page', { page: source.page });
      choose.append(page);
    }
    choose.setAttribute('aria-label', source.name);
    choose.addEventListener('click', (event) => {
      if (event.detail === 0 || draggedLayerButton !== choose) selectSource(source);
    });
    const remove = document.createElement('button');
    remove.className = 'icon-button layer-remove';
    remove.title = t('removeLayer');
    remove.setAttribute('aria-label', t('removeNamedLayer', { name: source.name }));
    remove.append(makeIcon('trash'));
    remove.addEventListener('click', () => removeSource(source));
    row.append(choose, remove);
    return row;
  }));
  refreshSelection();
  if (focusLayer) (layerList.querySelector('[aria-pressed="true"]') ?? $('top-open')).focus({ preventScroll: true });
}

function refreshSelection() {
  const source = state.source;
  const sortable = !busy && state.layers.length > 1;
  layerList.classList.toggle('is-sortable', sortable);
  if (!sortable) finishLayerDrag();
  $('placement').disabled = !source;
  $('board-empty').hidden = state.layers.length > 0;
  [...layerList.children].forEach((row, i) => {
    const layer = state.layers[state.layers.length - i - 1];
    const [choose, remove] = row.children;
    choose.title = sortable ? layer.name + '\n' + t('layerReorder') : layer.name;
    if (sortable) choose.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown');
    else choose.removeAttribute('aria-keyshortcuts');
    choose.setAttribute('aria-pressed', String(layer === source));
    remove.disabled = busy;
  });
  updateActions();
  renderPlacement();
}

function selectSource(source) {
  state.source = source;
  state.selected = true;
  refreshSelection();
}

function reorderLayer(row, targetIndex) {
  const rows = [...layerList.children];
  const fromIndex = rows.indexOf(row);
  const target = rows[targetIndex];
  if (busy || fromIndex < 0 || !target || row === target) return;
  const last = rows.length - 1;
  const source = state.layers[last - fromIndex];
  const neighbor = state.layers[last - targetIndex];
  state.layers.splice(last - fromIndex, 1);
  state.layers.splice(last - targetIndex, 0, source);
  if (targetIndex < fromIndex) {
    target.before(row);
    neighbor.image.after(source.image);
  } else {
    target.after(row);
    neighbor.image.before(source.image);
  }
}

function startLayerDrag(button, y) {
  if (!button || layerDrag || !layerList.classList.contains('is-sortable')) return;
  layerDrag = { button, row: button.parentElement, startY: y, y };
  return layerDrag;
}

function liftLayer() {
  const drag = layerDrag;
  drag.rows = [...layerList.children];
  drag.rows.forEach((row) => row.getAnimations().forEach((animation) => animation.cancel()));
  drag.index = drag.rows.indexOf(drag.row);
  drag.tops = drag.rows.map((row) => row.offsetTop);
  drag.centers = drag.rows.map((row, i) => drag.tops[i] + row.offsetHeight / 2);
  drag.grabOffset = drag.startY - drag.row.getBoundingClientRect().top;
  drag.targetIndex = drag.index;
  drag.row.classList.add('is-dragging');
  layerList.classList.add('is-reordering');
  updateLayerDrag();
}

function updateLayerDrag() {
  const drag = layerDrag;
  const { top, bottom } = layerList.getBoundingClientRect();
  if (drag.y < drag.startY && drag.y < top + 20) layerList.scrollTop -= 8;
  else if (drag.y > drag.startY && drag.y > bottom - 20) layerList.scrollTop += 8;
  positionLayerDrag(top);
  drag.frame = requestAnimationFrame(updateLayerDrag);
}

function positionLayerDrag(top) {
  const drag = layerDrag;
  const start = drag.tops[drag.index];
  const last = drag.rows.length - 1;
  const position = clamp(drag.y - top - drag.grabOffset + layerList.scrollTop, drag.tops[0], drag.tops[last]);
  const center = position + drag.row.offsetHeight / 2;
  let target = drag.index;
  while (target > 0 && center <= drag.centers[target - 1]) target--;
  while (target < last && center >= drag.centers[target + 1]) target++;
  if (drag.targetIndex !== target) {
    drag.rows.forEach((row, i) => {
      if (i === drag.index) return;
      const slot = target <= i && i < drag.index ? i + 1 : drag.index < i && i <= target ? i - 1 : i;
      row.style.transform = slot === i ? '' : `translateY(${drag.tops[slot] - drag.tops[i]}px)`;
    });
    drag.targetIndex = target;
  }
  drag.row.style.transform = `translateY(${position - start}px)`;
}

function finishLayerDrag(apply = false) {
  if (!layerDrag) return;
  if (apply && layerDrag.rows) positionLayerDrag(layerList.getBoundingClientRect().top);
  const { row, button, pointer, hold, frame, rows, targetIndex } = layerDrag;
  layerDrag = null;
  clearTimeout(hold);
  if (pointer !== undefined && button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
  if (!rows) return;
  draggedLayerButton = button;
  cancelAnimationFrame(frame);
  const focused = document.activeElement === button;
  const currentTops = reducedMotion.matches ? null : rows.map((item) => item.getBoundingClientRect().top);
  layerList.classList.remove('is-reordering');
  row.classList.remove('is-dragging');
  rows.forEach((item) => { item.style.transform = ''; });
  if (apply) reorderLayer(row, targetIndex);
  if (focused) button.focus({ preventScroll: true });
  currentTops?.forEach((top, i) => {
    const item = rows[i];
    const dy = top - item.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) item.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
      duration: 150, easing: 'cubic-bezier(.2, .7, .3, 1)',
    });
  });
}

layerList.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return;
  draggedLayerButton = null;
  const drag = startLayerDrag(event.target.closest('.layer'), event.clientY);
  if (!drag) return;
  drag.pointer = event.pointerId;
  drag.button.setPointerCapture(event.pointerId);
});

layerList.addEventListener('pointermove', (event) => {
  if (event.pointerId !== layerDrag?.pointer) return;
  layerDrag.y = event.clientY;
  if (!layerDrag.rows && Math.abs(layerDrag.y - layerDrag.startY) >= 5) liftLayer();
});

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  layerList.addEventListener(type, (event) => {
    if (event.pointerId !== layerDrag?.pointer) return;
    if (type === 'pointerup') layerDrag.y = event.clientY;
    finishLayerDrag(type === 'pointerup');
  });
}

layerList.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) {
    if (layerDrag?.touch !== undefined) finishLayerDrag();
    return;
  }
  draggedLayerButton = null;
  const touch = event.changedTouches[0];
  const drag = startLayerDrag(event.target.closest('.layer'), touch.clientY);
  if (!drag) return;
  drag.touch = touch.identifier;
  drag.startX = touch.clientX;
  drag.hold = setTimeout(liftLayer, 220);
}, { passive: true });

layerList.addEventListener('touchmove', (event) => {
  if (layerDrag?.touch === undefined) return;
  const touch = [...event.changedTouches].find((item) => item.identifier === layerDrag.touch);
  if (!touch) return;
  if (layerDrag.rows && event.cancelable) {
    event.preventDefault();
    layerDrag.y = touch.clientY;
  } else if (Math.hypot(touch.clientX - layerDrag.startX, touch.clientY - layerDrag.startY) > 7) {
    finishLayerDrag();
  }
}, { passive: false });

for (const type of ['touchend', 'touchcancel']) {
  layerList.addEventListener(type, (event) => {
    if (layerDrag?.touch === undefined) return;
    const touch = [...event.changedTouches].find((item) => item.identifier === layerDrag.touch);
    if (!touch) return;
    if (layerDrag.rows && event.cancelable) event.preventDefault();
    if (type === 'touchend') layerDrag.y = touch.clientY;
    finishLayerDrag(type === 'touchend');
  });
}

layerList.addEventListener('contextmenu', (event) => {
  if (layerDrag?.touch !== undefined) event.preventDefault();
});

layerList.addEventListener('keydown', (event) => {
  const button = event.target.closest('.layer');
  if (!button || !layerList.classList.contains('is-sortable') || layerDrag || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const row = button.parentElement;
  const index = [...layerList.children].indexOf(row);
  reorderLayer(row, index + (event.key === 'ArrowUp' ? -1 : 1));
  button.focus();
});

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

const pdfRoot = new URL('/vendor/pdfjs-dist/', location.origin).href;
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
  const hasOutput = state.layers.length > 0;
  for (const id of ['save', 'print', 'preview-save', 'preview-print']) $(id).disabled = busy || !hasOutput;
  for (const button of fileButtons) button.disabled = busy;
  for (const id of ['preview', 'margin-settings']) $(id).disabled = busy;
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
  const pageLabel = (page) => t('page', { page });
  function updateCount() {
    $('pdf-count').textContent = t('pagesSelected', { count: selected.size });
    $('pdf-add').disabled = selected.size === 0;
  }
  function renderGroup() {
    const last = Math.min(first + pagesPerGroup - 1, total);
    $('pdf-range').textContent = t('pageRange', { first, last, total });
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
  $('pdf-help').textContent = t('largePdf', { total });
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
      notice(t('importingPages', { current: index + 1, total: pages.length }), false, true);
      try {
        const image = await renderPdfPage(pdf, page);
        addSource({ name: t('pdfLayerName', { name: file.name, page }), fileName: file.name, page, image });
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
  const focusTarget = fileButtons.find((button) => button === document.activeElement) ?? $('open');
  setBusy(true);
  const failed = [];
  let added = 0;
  let skipped = 0;
  try {
    for (const [index, file] of files.entries()) {
      notice(t('importingFiles', { current: index + 1, total: files.length }), false, true);
      try {
        if (/\.pdf$/i.test(file.name)) {
          const result = await importPdf(file);
          added += result.count;
          if (result.skipped) skipped++;
          if (result.failed.length) failed.push(t('failedPages', { name: file.name, count: result.failed.length }));
        } else {
          addSource(await readImage(file));
          added++;
        }
      } catch (error) {
        failed.push(error.name === 'PasswordException' ? t('password', { name: file.name }) : file.name);
      }
    }
    refreshLayers();
    if (failed.length) {
      const names = failed.slice(0, 2).join(', ') + (failed.length > 2 ? t('moreFailures', { count: failed.length - 2 }) : '');
      notice(t('importFailures', { count: added, names }), true);
    } else if (added) {
      notice(t('importedLayers', { count: added }));
    } else if (skipped) {
      notice(t('skippedPdf'));
    }
  } finally {
    setBusy(false);
    if (document.activeElement === document.body) {
      (focusTarget.hidden ? $('top-open') : focusTarget).focus({ preventScroll: true });
    }
  }
}

function snapshot() {
  const layers = state.layers.map(({ image, box, name }) => ({
    image, box: { ...box }, name,
  }));
  return { ...dimensions(), paper: state.paper.name, layers };
}

let writer;
function getWriter() {
  writer ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/pdf-lib/pdf-lib.min.js';
    script.onload = () => resolve(window.PDFLib);
    script.onerror = () => { writer = null; reject(new Error('PDF writer unavailable')); };
    document.head.append(script);
  });
  return writer;
}

async function savePdf() {
  const { tiles, layers, paper, w, h } = snapshot();
  if (busy || !layers.length) return;
  setBusy(true);
  notice(t('workingPdf'), false, true);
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
    link.download = (layers.length === 1 ? layers[0].name.replace(/\.[^./]+$/, '') : t('siteName')) + ` - ${paper}.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    notice(t('savedPdf', { paper, count: tiles.length }));
  } catch {
    notice(t('failedSave'), true);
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
    const label = document.createElement('figcaption');
    label.textContent = t('page', { page: index + 1 });
    figure.append(tile, label);
    return figure;
  }));
  return images;
}

const percent = (size, whole) => size / whole * 100 + '%';
let previewUrls;
function renderPreview() {
  const output = snapshot();
  const pages = $('preview-pages');
  const scrollTop = pages.scrollTop;
  pages.style.setProperty('--preview-cols', Math.min(state.cols, 4));
  pages.style.setProperty('--mobile-preview-cols', Math.min(state.cols, 2));
  buildTiles(pages, output, previewUrls);
  pages.scrollTop = scrollTop;
}

async function showPreview(focusMargins = false) {
  if (busy || nodes.dialog.open) return;
  setBusy(true);
  try {
    previewUrls = await makeImageUrls(snapshot().layers);
    renderMarginSettings();
    renderPreview();
    nodes.dialog.showModal();
    if (focusMargins) marginSteps.find((button) => !button.disabled)?.focus();
  } catch {
    releaseImageUrls(previewUrls);
    previewUrls = null;
    notice(t('failedPreview'), true);
  } finally {
    setBusy(false);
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
    notice(t('failedPrint'), true);
  } finally {
    releaseImageUrls(urls);
    setBusy(false);
  }
}

let gesture;
nodes.board.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.target.closest('.selection-measure, #board-empty')) return;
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
    state.box = resizeBox(initial, handle, dx, dy);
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
  if (layerDrag) {
    if (event.key === 'Escape') finishLayerDrag();
    return;
  }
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
    savePreferences({ orientation: state.orientation, margins: state.margins });
  });
}
for (const id of ['rows', 'cols']) {
  $(id).value = state[id];
  $(id).addEventListener('input', () => {
    const value = $(id).valueAsNumber;
    if (isGridCount(value)) {
      state[id] = value;
      renderGrid();
      savePreferences({ [id]: value });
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
    savePreferences({ [id]: state[id] });
    if (button.disabled) $(id).focus();
  });
}
function setPositionValue(source, key, value) {
  if (source && Number.isFinite(value)) {
    source.box[key] = key === 'w' || key === 'h' ? clamp(value, 5, 5000) : value;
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
$('grid').checked = state.showGrid;
$('grid').addEventListener('change', () => {
  state.showGrid = $('grid').checked;
  nodes.guides.hidden = !state.showGrid;
  savePreferences({ showGrid: state.showGrid });
});
$('fit').addEventListener('click', () => fitSource(1, { width: state.box.w, height: state.box.h }));
$('fill').addEventListener('click', fillSource);
$('center').addEventListener('click', centerSource);
for (const [id, step] of [['zoom-in', 0.25], ['zoom-out', -0.25]]) {
  $(id).addEventListener('click', () => {
    state.zoom = clamp(state.zoom + step, 0.5, 3);
    renderStage();
    savePreferences({ zoom: state.zoom });
  });
}
for (const button of fileButtons) button.addEventListener('click', () => $('file').click());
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
const languagePicker = $('language-picker');
const languageToggle = languagePicker.querySelector('summary');
const languageMenu = languagePicker.querySelector('.language-options');
function alignLanguageMenu() {
  if (!languagePicker.open) return;
  const gutter = 12;
  const { left } = languageToggle.getBoundingClientRect();
  const availableRight = document.documentElement.clientWidth - gutter;
  const menuLeft = clamp(left, gutter, Math.max(gutter, availableRight - languageMenu.offsetWidth));
  languageMenu.style.setProperty('--language-menu-offset', `${menuLeft - left}px`);
}
languagePicker.addEventListener('toggle', alignLanguageMenu);
window.addEventListener('resize', alignLanguageMenu);
new ResizeObserver(alignLanguageMenu).observe(languagePicker.parentElement);
for (const link of languagePicker.querySelectorAll('a')) {
  link.addEventListener('click', (event) => {
    savePreferences({ locale: link.getAttribute('hreflang').toLowerCase() });
    if (link.hasAttribute('aria-current')) event.preventDefault();
    else link.target = state.layers.length ? '_blank' : '_self';
    languagePicker.open = false;
    languageToggle.focus({ preventScroll: true });
  });
}
document.addEventListener('click', (event) => {
  if (languagePicker.open && !languagePicker.contains(event.target)) languagePicker.open = false;
});
languagePicker.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !languagePicker.open) return;
  languagePicker.open = false;
  languageToggle.focus();
});
$('close-preview').addEventListener('click', () => nodes.dialog.close());
const aboutDialog = $('about-dialog');
$('open-about').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  aboutDialog.showModal();
});
$('close-about').addEventListener('click', () => aboutDialog.close());

const paperChoices = new Map(paperPresets.map((preset) => {
  const button = document.createElement('button');
  button.type = 'button';
  const name = document.createElement('span');
  name.textContent = preset.label ?? preset.name;
  const size = document.createElement('span');
  size.className = 'paper-dimensions';
  size.textContent = `${numberFormat.format(preset.width)} × ${numberFormat.format(preset.height)} mm`;
  button.append(name, size, makeIcon('check'));
  button.addEventListener('click', () => {
    paperWasChosen = true;
    state.paper = preset;
    renderGrid();
    savePreferences({ paper: preset.name, margins: state.margins });
    paperDialog.close();
  });
  return [preset.name, button];
}));
let paperWasChosen = Boolean(savedPaper);
let preferredPapers = [];
const paperOptions = $('paper-presets');
paperOptions.append(...paperChoices.values());
paperButton.addEventListener('click', () => {
  paperOptions.prepend(...preferredPapers.map((paper) => paperChoices.get(paper)));
  for (const [paper, button] of paperChoices) button.setAttribute('aria-pressed', String(paper === state.paper.name));
  paperDialog.showModal();
  paperChoices.get(state.paper.name).focus();
});
$('close-paper').addEventListener('click', () => paperDialog.close());
paperDialog.addEventListener('close', () => paperButton.focus({ preventScroll: true }));

async function applyInitialPaper() {
  try {
    const response = await fetch('/api/paper-default', { signal: AbortSignal.timeout(1500) });
    if (!response.ok) return;
    const { paper, preferredPapers: priorities } = await response.json();
    if (Array.isArray(priorities)) preferredPapers = priorities.filter((name) => paperChoices.has(name));
    const preset = paperPresets.find(({ name }) => name === paper);
    if (preset && preset !== state.paper && !paperWasChosen && !paperDialog.open && !state.layers.length && !busy) {
      state.paper = preset;
      renderGrid();
    }
  } catch {
    // Keep the initial paper when geolocation is unavailable.
  }
}

const marginInputs = document.querySelectorAll('[data-margin]');
const marginSteps = [...document.querySelectorAll('[data-margin-step]')];

function getMarginLimit(edge) {
  const horizontal = edge === 'left' || edge === 'right';
  const useWidth = horizontal === (state.orientation === 'portrait');
  const length = useWidth ? state.paper.width : state.paper.height;
  return Math.min(90, Math.floor((length - 1) * 5) / 10);
}

function renderMarginSettings(activeInput) {
  const margin = state.margins;
  for (const input of marginInputs) {
    input.max = getMarginLimit(input.dataset.margin);
    if (input !== activeInput) input.value = margin[input.dataset.margin];
  }
  for (const button of marginSteps) {
    const decrease = Number(button.dataset.marginStep) < 0;
    button.disabled = edges.every((edge) => margin[edge] === (decrease ? 0 : getMarginLimit(edge)));
  }
}

function refreshMargins(activeInput) {
  renderMarginSettings(activeInput);
  renderGrid();
  renderPreview();
  savePreferences({ margins: state.margins });
}

$('margin-settings').addEventListener('click', () => void showPreview(true));
for (const button of marginSteps) {
  button.addEventListener('click', () => {
    const delta = Number(button.dataset.marginStep);
    for (const edge of edges) {
      const value = Number((state.margins[edge] + delta).toPrecision(15));
      state.margins[edge] = clamp(value, 0, getMarginLimit(edge));
    }
    refreshMargins();
  });
}
for (const input of marginInputs) {
  input.addEventListener('input', () => {
    if (!Number.isFinite(input.valueAsNumber)) return;
    const edge = input.dataset.margin;
    const value = clamp(input.valueAsNumber, 0, getMarginLimit(edge));
    if (state.margins[edge] === value) return;
    state.margins[edge] = value;
    refreshMargins(input);
  });
  input.addEventListener('blur', () => renderMarginSettings());
}
for (const id of ['save', 'preview-save']) $(id).addEventListener('click', savePdf);
for (const id of ['print', 'preview-print']) $(id).addEventListener('click', printPages);
nodes.dialog.addEventListener('close', () => {
  $('preview-status').hidden = true;
  $('preview-pages').replaceChildren();
  releaseImageUrls(previewUrls);
  previewUrls = null;
});

refreshLayers();
renderGrid();
void applyInitialPaper();
new ResizeObserver(renderStage).observe(nodes.desk, { box: 'border-box' });
