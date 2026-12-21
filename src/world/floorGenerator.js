// Genera el plano de un piso: que cuartos hay, donde, de que tipo y con que puertas.
// Es logica pura (sin Phaser) para poder testearla sola.

export const roomTypes = {
  start: 'start',
  enemy: 'enemy',
  shop: 'shop',
  closet: 'closet',
  boss: 'boss',
  secret: 'secret',
};

const dirs = [
  { key: 'up', dx: 0, dy: -1, opposite: 'down' },
  { key: 'down', dx: 0, dy: 1, opposite: 'up' },
  { key: 'left', dx: -1, dy: 0, opposite: 'right' },
  { key: 'right', dx: 1, dy: 0, opposite: 'left' },
];

const gridSize = 9;
const cellKey = (x, y) => `${x},${y}`;

function neighborCount(cells, x, y) {
  return dirs.filter((d) => cells.has(cellKey(x + d.dx, y + d.dy))).length;
}

// Expansion estilo "random walk con cola": evita bloques compactos para que haya pasillos y puntas.
function growLayout(rng, targetCount) {
  const start = { x: 4, y: 4 };
  const cells = new Map([[cellKey(start.x, start.y), start]]);
  const queue = [start];
  while (queue.length && cells.size < targetCount) {
    const current = queue.shift();
    rng.shuffle(dirs).forEach((d) => {
      if (cells.size >= targetCount) return;
      const x = current.x + d.dx;
      const y = current.y + d.dy;
      if (x < 0 || y < 0 || x >= gridSize || y >= gridSize) return;
      if (cells.has(cellKey(x, y))) return;
      if (neighborCount(cells, x, y) > 1) return;
      if (rng.chance(0.45)) return;
      const cell = { x, y };
      cells.set(cellKey(x, y), cell);
      queue.push(cell);
    });
    if (!queue.length && cells.size < targetCount) queue.push(rng.pick([...cells.values()]));
  }
  return { cells, start };
}

function distancesFrom(cells, start) {
  const dist = new Map([[cellKey(start.x, start.y), 0]]);
  const queue = [start];
  while (queue.length) {
    const c = queue.shift();
    dirs.forEach((d) => {
      const k = cellKey(c.x + d.dx, c.y + d.dy);
      if (cells.has(k) && !dist.has(k)) {
        dist.set(k, dist.get(cellKey(c.x, c.y)) + 1);
        queue.push(cells.get(k));
      }
    });
  }
  return dist;
}

// Celda vacia pegada a algun cuarto que pueda esconder el secreto (de pelea o el inicio).
// Prefiere las que tocan mas cuartos (como en los juegos del genero: el secreto "entre" cuartos).
function pickSecretCell(rng, cells, canHost) {
  const options = [];
  cells.forEach((c) => {
    dirs.forEach((d) => {
      const x = c.x + d.dx;
      const y = c.y + d.dy;
      if (x < 0 || y < 0 || x >= gridSize || y >= gridSize || cells.has(cellKey(x, y))) return;
      const hosts = dirs
        .map((h) => ({ h, cell: cells.get(cellKey(x + h.dx, y + h.dy)) }))
        .filter(({ cell }) => cell && canHost(cell));
      if (hosts.length) options.push({ x, y, hosts, touch: neighborCount(cells, x, y) });
    });
  });
  if (!options.length) return null;
  const best = Math.max(...options.map((o) => o.touch));
  const pick = rng.pick(options.filter((o) => o.touch === best));
  const { h, cell } = rng.pick(pick.hosts);
  return { x: pick.x, y: pick.y, host: cell, dir: h.key };
}

function tryGenerate(rng, floorNumber) {
  const targetCount = rng.int(9, 11) + Math.min(floorNumber - 1, 4);
  const { cells, start } = growLayout(rng, targetCount);
  if (cells.size < targetCount) return null;

  const dist = distancesFrom(cells, start);
  const deadEnds = [...cells.values()].filter(
    (c) => !(c.x === start.x && c.y === start.y) && neighborCount(cells, c.x, c.y) === 1,
  );
  if (deadEnds.length < 3) return null;

  deadEnds.sort((a, b) => dist.get(cellKey(b.x, b.y)) - dist.get(cellKey(a.x, a.y)));
  const boss = deadEnds[0];
  if (dist.get(cellKey(boss.x, boss.y)) < 3) return null;
  const others = rng.shuffle(deadEnds.slice(1));
  const shop = others[0];
  const closet = others[1];

  const typeOf = (c) => {
    if (c === start) return roomTypes.start;
    if (c === boss) return roomTypes.boss;
    if (c === shop) return roomTypes.shop;
    if (c === closet) return roomTypes.closet;
    return roomTypes.enemy;
  };

  const secret = pickSecretCell(rng, cells, (c) => typeOf(c) === roomTypes.enemy || c === start);
  const all = secret ? [...cells.values(), secret] : [...cells.values()];
  const xs = all.map((c) => c.x);
  const ys = all.map((c) => c.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);

  const rooms = [...cells.values()].map((c) => ({
    gx: c.x - minX,
    gy: c.y - minY,
    type: typeOf(c),
    distance: dist.get(cellKey(c.x, c.y)),
    doors: Object.fromEntries(dirs.map((d) => [d.key, cells.has(cellKey(c.x + d.dx, c.y + d.dy))])),
    cleared: false,
    visited: false,
  }));

  if (secret) {
    // el cuarto secreto solo tiene abertura hacia su cuarto "anfitrion"; del otro lado hay una pared
    // rajada que se rompe de un sartenazo (ver world/secretRooms.js)
    const host = rooms.find((r) => r.gx === secret.host.x - minX && r.gy === secret.host.y - minY);
    rooms.push({
      gx: secret.x - minX,
      gy: secret.y - minY,
      type: roomTypes.secret,
      distance: host.distance + 1,
      doors: Object.fromEntries(dirs.map((d) => [d.key, d.key === secret.dir])),
      cleared: false,
      visited: false,
      hidden: true,
    });
    host.secretDir = dirs.find((d) => d.key === secret.dir).opposite;
  }

  return {
    floorNumber,
    cols: Math.max(...xs) - minX + 1,
    rows: Math.max(...ys) - minY + 1,
    rooms,
  };
}

export function generateFloor(rng, floorNumber = 1) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const floor = tryGenerate(rng, floorNumber);
    if (floor) return floor;
  }
  throw new Error('No se pudo generar el piso');
}

export const directions = dirs;
