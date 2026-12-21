// Detalles de ambientacion que no molestan al jugar: cosas colgadas en la pared de arriba
// (segun el piso, algunas animadas) y una franja de sombra pegada a las paredes.
import { tileSize, roomWidth, roomHeight, roomCols, doorCols, depths } from '../config/constants.js';
import { roomTypes } from './floorGenerator.js';

const animated = new Set(['decoSconce', 'decoIcicles', 'decoThermo', 'decoCandle', 'decoLights', 'decoClock']);

export function decorateRooms(scene, world, theme, rng) {
  const shade = scene.add.graphics().setDepth(depths.decals);
  world.rooms.forEach((room) => {
    paintShade(shade, room);
    if (theme.decor) hangDecor(scene, room, theme.decor, rng);
  });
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

function hangDecor(scene, room, kinds, rng) {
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
  });
}
