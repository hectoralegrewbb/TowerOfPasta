// Detalles de ambientacion que no molestan al jugar: cosas colgadas en la pared de arriba
// (segun el piso, algunas animadas) y una franja de sombra pegada a las paredes.
import { tileSize, roomWidth, roomHeight, roomCols, roomRows, doorCols, depths, tiles } from '../config/constants.js';
import { Random } from '../core/random.js';
import { roomTypes } from './floorGenerator.js';

const animated = new Set(['decoSconce', 'decoIcicles', 'decoThermo', 'decoCandle', 'decoLights', 'decoClock', 'decoFlag', 'decoBread', 'decoGarlic', 'decoPlanter']);

const props = new Set([tiles.counter, tiles.crate, tiles.pot]);

// El primer elemento de cada par es el mueble del piso y el segundo, la guarda
// más habitual. El tipo de cuarto también interviene en el diseño.
const trimByFloor = {
  tiles1: ['diningHutch', 0],
  tiles2: ['copperRack', 1],
  tiles3: ['chillerVent', 3],
  tiles4: ['loafShelf', 1],
  tiles5: ['wineRack', 2],
  tiles6: ['pastaShelf', 3],
  tiles7: ['balconyBox', 2],
  tiles8: ['ledgerCase', 2],
};

function dressRoom(scene, room, theme, rng, occupied) {
  const trim = trimByFloor[theme.tileset];
  if (!trim) return;
  const [cabinet, pattern] = trim;
  const formal = room.type === roomTypes.boss || room.type === roomTypes.start;
  const stock = room.type === roomTypes.shop || room.type === roomTypes.closet;
  const place = (key, col, row, frame, depth) => scene.add.image(
    room.originX + col * tileSize, room.originY + row * tileSize, key, frame,
  ).setDepth(depth);

  // Reservar las entradas y grietas incluso si todavía no se reveló el pasadizo.
  // El alféizar ocupa dos celdas. La luz puede llegar hasta otras dos hacia adentro.
  const windows = rng.shuffle([2, 4, 6, 14, 16, 18])
    .filter((x) => occupied.every((c) => c < x - 1 || c > x + 2));
  const panes = theme.tileset === 'tiles3' ? 1 : rng.pick([0, 0, 1, 2]);
  const lit = [];
  for (const x of windows) {
    if (lit.some((other) => Math.abs(other - x) < 4)) continue;
    if (room.type === roomTypes.start && x > 4 && x < 16) continue;
    const left = x < roomCols / 2;
    place('roomWindow', x + 1, 0.5, panes, depths.solid + 0.5);
    place('windowLight', x + (left ? 2 : 0), 3, panes, depths.floor + 0.25).setFlipX(!left);
    lit.push(x);
    if (!formal && !stock && !rng.chance(0.45)) break;
    if (lit.length === 2) break;
  }

  const left = rng.pick([3.5, 5.5, 7.5]);
  const cabinets = [left, roomCols - (formal ? left : rng.pick([3.5, 5.5, 7.5]))];
  if (!stock && !formal && rng.chance(0.5)) cabinets.splice(rng.int(0, 1), 1);
  const variant = rng.int(0, 1);
  cabinets.forEach((x, i) => place(cabinet, x, roomRows - 0.5, (variant + i) % 2, depths.solid + 0.5));

  const cloth = room.type === roomTypes.boss ? 0 : rng.int(0, 2);
  const row = rng.pick([4, 9, 10]);
  for (const x of [0.5, roomCols - 0.5]) {
    const y = x === 0.5 || formal || rng.chance(0.5) ? row : roomRows - row;
    place('wallPennant', x, y, cloth, depths.solid + 0.5);
    if (formal) place('wallPennant', x, roomRows - y, cloth, depths.solid + 0.5);
  }

  const motif = formal ? 0 : stock ? pattern : rng.pick([pattern, pattern, (pattern + 1) % 4, (pattern + 2) % 4]);
  const light = theme.tileset === 'tiles5' || theme.tileset === 'tiles8';
  const paired = formal || rng.chance(0.45);
  // La entrada tiene las instrucciones en el piso y el secreto tiene un título.
  const rows = room.type === roomTypes.start ? [5] : rng.shuffle(room.type === roomTypes.secret ? [4, 7, 9] : [2, 4, 7, 9]);
  const columns = rng.shuffle(stock ? [2, 4] : [2, 4, 6]);
  const count = motif === 0 ? 2 : rng.int(2, 4);
  const used = new Set();
  const clear = (x, y) => {
    for (let j = y; j < y + 2; j += 1) {
      for (let i = x; i < x + 3; i += 1) {
        if (room.layout.solid[j][i] >= 0 || room.layout.pit[j][i] || room.layout.floor[j][i] === tiles.rug) return false;
      }
    }
    return true;
  };
  // Marcas planas, debajo de charcos, balas, sombras y manchas de combate.
  for (const y of rows) {
    const mirrored = roomCols - 3;
    const choices = paired ? columns : rng.shuffle(columns);
    for (const x of choices) {
      const sides = paired ? [x, mirrored - x] : rng.shuffle([x, mirrored - x]);
      if (paired && !sides.every((i) => clear(i, y))) continue;
      for (const i of sides) {
        const slot = y + (i > roomCols / 2 ? roomRows : 0);
        if (used.has(slot) || !clear(i, y)) continue;
        place('floorInlay', i + 1.5, y + 1, motif + (light ? 4 : 0), depths.floor + 0.5)
          .setAlpha(motif === 0 ? 0.25 : 0.17);
        used.add(slot);
        if (used.size >= count && !paired) return;
      }
      if (used.size >= count) return;
      if (paired) break;
    }
  }
}

export function decorateRooms(scene, world, theme, rng, life) {
  const shade = scene.add.graphics().setDepth(depths.decals);
  world.rooms.forEach((room) => {
    // No consumir el generador de las oleadas ni cambiar el orden de los sorteos existentes.
    const seed = rng.seed ^ Math.imul(room.gx + 1, 73856093) ^ Math.imul(room.gy + 1, 19349663);
    paintShade(shade, room);
    paintPropShadows(shade, room);
    const occupied = theme.decor ? hangDecor(scene, room, theme.decor, rng, life) : [];
    dressRoom(scene, room, theme, new Random(seed), occupied);
  });
}

// Sombra plana de 3 px bajo cada mueble que da al piso: los objetos "apoyan" en vez de flotar.
function paintPropShadows(g, room) {
  const { solid, pit } = room.layout;
  g.fillStyle(0x2b1d2e, 0.22);
  for (let y = 1; y < roomRows - 2; y += 1) {
    for (let x = 1; x < roomCols - 1; x += 1) {
      if (!props.has(solid[y][x]) || solid[y + 1][x] >= 0 || pit[y + 1][x]) continue;
      g.fillRect(room.originX + x * tileSize, room.originY + (y + 1) * tileSize, tileSize, 3);
      if (solid[y][x + 1] < 0 && !pit[y][x + 1]) g.fillRect(room.originX + (x + 1) * tileSize, room.originY + y * tileSize + 3, 2, tileSize);
    }
  }
}

// Sombra plana (sin degradé) de 3 px bajo la pared de arriba y 2 px al costado de las laterales.
function paintShade(g, room) {
  const x = room.originX + tileSize;
  const y = room.originY + tileSize;
  const w = roomWidth - tileSize * 2;
  const h = roomHeight - tileSize * 2;
  g.fillStyle(0x2b1d2e, 0.22);
  g.fillRect(x, y, w, 3);
  g.fillRect(x, y + 3, 2, h - 3);
  g.fillRect(x + w - 2, y + 3, 2, h - 3);
}

function hangDecor(scene, room, kinds, rng, life) {
  const blocked = new Set();
  if (room.doors.up) doorCols.forEach((c) => blocked.add(c));
  if (room.secretDir === 'up') doorCols.forEach((c) => blocked.add(c)); // no tapar la rajadura
  const slots = [];
  for (let c = 2; c < roomCols - 2; c += 1) if (!blocked.has(c) && !blocked.has(c - 1) && !blocked.has(c + 1)) slots.push(c);
  const count = room.type === roomTypes.boss || room.type === roomTypes.start ? 4 : rng.int(1, 3);
  const picked = [];
  rng.shuffle(slots).forEach((c) => {
    if (picked.length < count && picked.every((p) => Math.abs(p - c) >= 4)) picked.push(c);
  });
  picked.forEach((c, i) => {
    const key = kinds[(i + room.gx + room.gy) % kinds.length];
    const sprite = scene.add.sprite(room.originX + (c + 0.5) * tileSize, room.originY + tileSize / 2, key).setDepth(depths.solid + 1);
    if (animated.has(key)) {
      sprite.play(`${key}Anim`);
      sprite.anims.setProgress(rng.next()); // que no titilen todas juntas
    }
    if (life) life.addShiny(room, sprite, key);
  });
  return picked;
}
