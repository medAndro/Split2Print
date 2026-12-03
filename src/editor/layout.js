export const edges = ['top', 'right', 'bottom', 'left'];
export const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
export const defaultPaper = { name: 'A4', width: 210, height: 297 };
export const paperPresets = [
  defaultPaper,
  { name: 'A3', width: 297, height: 420 },
  { name: 'A5', width: 148, height: 210 },
  { name: 'B4', label: 'B4 (ISO)', width: 250, height: 353 },
  { name: 'B5', label: 'B5 (ISO)', width: 176, height: 250 },
  { name: 'Letter', width: 215.9, height: 279.4 },
  { name: 'Legal', width: 215.9, height: 355.6 },
];

const resizeDirections = {
  n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1],
  s: [0, 1], sw: [-1, 1], w: [-1, 0], nw: [-1, -1],
};

export function resizeBox(box, handle, dx, dy) {
  const [horizontal, vertical] = resizeDirections[handle];
  let w = box.w;
  let h = box.h;
  if (horizontal && vertical) {
    // Project the drag onto the layer's diagonal to keep scaling continuous.
    const diagonalX = horizontal * box.w;
    const diagonalY = vertical * box.h;
    const requestedScale = 1 + (dx * diagonalX + dy * diagonalY) / (box.w ** 2 + box.h ** 2);
    const maxScale = 5000 / Math.max(box.w, box.h);
    const minScale = Math.min(maxScale, 5 / Math.min(box.w, box.h));
    const scale = clamp(requestedScale, minScale, maxScale);
    w = box.w * scale;
    h = box.h * scale;
  } else if (horizontal) {
    w = clamp(box.w + horizontal * dx, 5, 5000);
  } else {
    h = clamp(box.h + vertical * dy, 5, 5000);
  }
  // Keep the opposite edge fixed as the handle moves.
  const anchorX = (1 - horizontal) / 2;
  const anchorY = (1 - vertical) / 2;
  return {
    w,
    h,
    x: box.x + (box.w - w) * anchorX,
    y: box.y + (box.h - h) * anchorY,
  };
}

export function paperLayout({ paper = defaultPaper, orientation, rows, cols, margins, sheetMargins }) {
  const [w, h] = orientation === 'landscape' ? [paper.height, paper.width] : [paper.width, paper.height];
  const columnWidths = Array(cols).fill(w);
  const rowHeights = Array(rows).fill(h);
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = row + ':' + col;
      const margin = { ...margins, ...sheetMargins?.get(key) };
      columnWidths[col] = Math.min(columnWidths[col], w - margin.left - margin.right);
      rowHeights[row] = Math.min(rowHeights[row], h - margin.top - margin.bottom);
      tiles.push({ row, col, key, margin });
    }
  }
  const offsets = (sizes) => sizes.reduce((result, size) => [...result, result.at(-1) + size], [0]);
  const xs = offsets(columnWidths);
  const ys = offsets(rowHeights);
  for (const tile of tiles) {
    tile.x = xs[tile.col];
    tile.y = ys[tile.row];
    tile.width = columnWidths[tile.col];
    tile.height = rowHeights[tile.row];
  }
  return { w, h, width: xs.at(-1), height: ys.at(-1), columnWidths, rowHeights, tiles };
}

export function intersects(box, tile) {
  return box.x < tile.x + tile.width && box.x + box.w > tile.x
    && box.y < tile.y + tile.height && box.y + box.h > tile.y;
}
