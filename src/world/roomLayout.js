// Arma el contenido de un cuarto en tiles locales (22x13): piso, paredes, obstaculos y pozos.
// Los cuartos de enemigos combinan "rasgos" espejados por cuadrante, asi ninguno queda igual.
import { tiles, roomCols, roomRows, doorCols, doorRows } from '../config/constants.js';
import { roomTypes } from './floorGenerator.js';

const empty = -1;

const makeGrid = (fill) => Array.from({ length: roomRows }, () => new Array(roomCols).fill(fill));

function baseRoom(rng, room) {
  const floor = makeGrid(tiles.floorA);
  const solid = makeGrid(empty);
  const pit = makeGrid(false);
  const decorate = room.type === roomTypes.enemy || room.type === roomTypes.boss;
  for (let y = 0; y < roomRows; y += 1) {
    for (let x = 0; x < roomCols; x += 1) {
      floor[y][x] = (x + y) % 2 ? tiles.floorB : tiles.floorA;
      if (decorate && rng.chance(0.025)) floor[y][x] = tiles.floorStain;
      else if (decorate && rng.chance(0.03)) floor[y][x] = tiles.floorCrack;
      const isWall = x === 0 || y === 0 || x === roomCols - 1 || y === roomRows - 1;
      if (isWall) solid[y][x] = y === 0 ? tiles.wallFace : tiles.wallCap;
    }
  }
  const openings = {
    up: doorCols.map((x) => [x, 0]),
    down: doorCols.map((x) => [x, roomRows - 1]),
    left: doorRows.map((y) => [0, y]),
    right: doorRows.map((y) => [roomCols - 1, y]),
  };
  const doorCells = [];
  Object.entries(room.doors).forEach(([dir, has]) => {
    if (!has) return;
    openings[dir].forEach(([x, y]) => {
      solid[y][x] = empty;
      floor[y][x] = tiles.doorway;
      doorCells.push([x, y]);
    });
  });
  return { floor, solid, pit, doorCells };
}

// Cuadrante superior izquierdo; el resto se espeja. Deja libre la cruz de pasillos (x 8-13, y 4-8).
const quadrant = { x0: 2, x1: 7, y0: 2, y1: 3 };

function featureCells(rng, kind) {
  const cells = [];
  const at = (w, h) => ({
    x: rng.int(quadrant.x0, quadrant.x1 - w + 1),
    y: rng.int(quadrant.y0, quadrant.y1 - h + 1),
  });
  if (kind === 'island' || kind === 'pits') {
    const w = rng.int(2, 3);
    const h = rng.int(1, 2);
    const { x, y } = at(w, h);
    const tile = kind === 'island' ? tiles.counter : 'pit';
    for (let iy = 0; iy < h; iy += 1) for (let ix = 0; ix < w; ix += 1) cells.push([x + ix, y + iy, tile]);
  } else if (kind === 'crates' || kind === 'pots') {
    const count = rng.int(1, 3);
    for (let i = 0; i < count; i += 1) {
      const { x, y } = at(1, 1);
      cells.push([x, y, kind === 'crates' ? tiles.crate : tiles.pot]);
    }
  }
  return cells;
}

function applyCell(layout, x, y, tile) {
  if (tile === 'pit') layout.pit[y][x] = true;
  else layout.solid[y][x] = tile;
}

function addEnemyFeatures(rng, layout) {
  const kinds = ['island', 'pits', 'crates', 'pots', 'none'];
  const mirrorAll = rng.chance(0.55);
  const top = featureCells(rng, rng.pick(kinds));
  const bottom = mirrorAll ? top : featureCells(rng, rng.pick(kinds));
  top.forEach(([x, y, t]) => {
    applyCell(layout, x, y, t);
    applyCell(layout, roomCols - 1 - x, y, t);
  });
  bottom.forEach(([x, y, t]) => {
    applyCell(layout, x, roomRows - 1 - y, t);
    applyCell(layout, roomCols - 1 - x, roomRows - 1 - y, t);
  });
  const center = rng.pick(['none', 'none', 'table', 'centerPit', 'pillars']);
  if (center === 'table') [9, 10, 11, 12].forEach((x) => applyCell(layout, x, 6, tiles.counter));
  if (center === 'centerPit') {
    for (let y = 5; y <= 7; y += 1) for (let x = 9; x <= 12; x += 1) applyCell(layout, x, y, 'pit');
  }
  if (center === 'pillars') [[8, 4], [13, 4], [8, 8], [13, 8]].forEach(([x, y]) => applyCell(layout, x, y, tiles.pot));
}

function addFixedFeatures(layout, room) {
  const corners = [[1, 1], [roomCols - 2, 1], [1, roomRows - 2], [roomCols - 2, roomRows - 2]];
  if (room.type === roomTypes.start) {
    corners.forEach(([x, y]) => applyCell(layout, x, y, tiles.pot));
    for (let y = 5; y <= 7; y += 1) for (let x = 9; x <= 12; x += 1) layout.floor[y][x] = tiles.rug;
  }
  if (room.type === roomTypes.boss) corners.forEach(([x, y]) => applyCell(layout, x, y, tiles.pot));
  if (room.type === roomTypes.shop) {
    [[3, 2], [4, 2], [17, 2], [18, 2]].forEach(([x, y]) => applyCell(layout, x, y, tiles.counter));
    [[1, roomRows - 2], [roomCols - 2, roomRows - 2]].forEach(([x, y]) => applyCell(layout, x, y, tiles.crate));
  }
  if (room.type === roomTypes.secret) {
    corners.forEach(([x, y]) => applyCell(layout, x, y, tiles.crate));
    for (let y = 5; y <= 7; y += 1) for (let x = 9; x <= 12; x += 1) layout.floor[y][x] = tiles.rug;
  }
  if (room.type === roomTypes.closet) {
    [[1, 1], [2, 1], [roomCols - 3, 1], [roomCols - 2, 1]].forEach(([x, y]) => applyCell(layout, x, y, tiles.crate));
  }
}

const walkable = (layout, x, y) => layout.solid[y][x] === empty && !layout.pit[y][x];

function reachableCells(layout) {
  const [sx, sy] = layout.doorCells[0] || [10, 6];
  const seen = new Set([`${sx},${sy}`]);
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.shift();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      const k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= roomCols || ny >= roomRows || seen.has(k)) return;
      if (!walkable(layout, nx, ny)) return;
      seen.add(k);
      queue.push([nx, ny]);
    });
  }
  return seen;
}

function isConnected(layout) {
  const seen = reachableCells(layout);
  return layout.doorCells.every(([x, y]) => seen.has(`${x},${y}`));
}

export function buildRoomLayout(rng, room) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const layout = baseRoom(rng, room);
    addFixedFeatures(layout, room);
    if (room.type === roomTypes.enemy) addEnemyFeatures(rng, layout);
    if (isConnected(layout)) {
      const seen = reachableCells(layout);
      layout.openCells = [...seen]
        .map((k) => k.split(',').map(Number))
        .filter(([x, y]) => x > 1 && y > 1 && x < roomCols - 2 && y < roomRows - 2);
      return layout;
    }
  }
  const fallback = baseRoom(rng, room);
  fallback.openCells = [];
  for (let y = 2; y < roomRows - 2; y += 1) for (let x = 2; x < roomCols - 2; x += 1) fallback.openCells.push([x, y]);
  return fallback;
}
