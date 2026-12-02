export const edges = ['top', 'right', 'bottom', 'left'];

export function paperLayout({ orientation, rows, cols, margins, sheetMargins }) {
  const [w, h] = orientation === 'landscape' ? [297, 210] : [210, 297];
  const columnWidths = Array(cols).fill(w);
  const rowHeights = Array(rows).fill(h);
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = row + ':' + col;
      const margin = { ...margins, ...sheetMargins.get(key) };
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
