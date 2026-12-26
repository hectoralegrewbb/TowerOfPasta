// Peligros fijos de cada piso en los cuartos de pelea, lejos de las puertas y del centro de
// entrada: hielo (piso 3) y hielo fino que se rompe, rejillas, brasas y lanzallamas (piso 4),
// trampas para ratones (piso 6). Cada piso dice cuantos en data/floors.js.
import { tileSize } from '../config/constants.js';

// Celdas libres del medio del cuarto (sin la cruz de entrada del centro).
const safeCells = (room) => room.layout.openCells.filter(([x, y]) => x > 3 && x < 18 && y > 2 && y < 10 && !(x > 8 && x < 13 && y > 4 && y < 8));
const center = (room, [x, y]) => [room.originX + (x + 0.5) * tileSize, room.originY + (y + 0.5) * tileSize];

export function placeFloorHazards({ world, theme, rng, hazards, flameJets, thinIce }) {
  const fightRooms = world.rooms.filter((r) => r.type === 'enemy' || r.type === 'boss');
  const howMany = (spec, room) => (room.type === 'boss' ? spec.max : rng.int(spec.min, spec.max));
  fightRooms.forEach((room) => {
    let cells = rng.shuffle(safeCells(room));
    const take = (n) => {
      const out = cells.slice(0, n);
      cells = cells.slice(n);
      return out;
    };
    if (theme.icePatches) take(howMany(theme.icePatches, room)).forEach((c) => hazards.ice(...center(room, c), { permanent: true }));
    if (theme.heatVents) take(howMany(theme.heatVents, room)).forEach((c) => hazards.vent(...center(room, c)));
    if (theme.mouseTraps) take(howMany(theme.mouseTraps, room)).forEach((c) => hazards.trap(...center(room, c)));
    if (theme.fireZones && room.type === 'enemy') {
      // brasas: dos o tres baldosas seguidas que arden siempre (se rodean o se cruzan con dash)
      for (let i = howMany(theme.fireZones, room); i > 0 && cells.length; i -= 1) {
        const [x, y] = take(1)[0];
        const zone = [[x, y], [x + 1, y], [x + 2, y]].filter(([cx, cy], k) => k === 0 || cells.some(([ox, oy]) => ox === cx && oy === cy)).slice(0, rng.int(2, 3));
        cells = cells.filter(([ox, oy]) => !zone.some(([zx, zy]) => Math.abs(zx - ox) <= 1 && Math.abs(zy - oy) <= 1));
        zone.forEach((c) => {
          const [wx, wy] = center(room, c);
          hazards.embers(wx, wy);
          hazards.fire(wx, wy + 3, { permanent: true });
        });
      }
    }
    if (theme.thinIce && room.type === 'enemy') thinIce.placeIn(room, cells, howMany(theme.thinIce, room), rng);
    if (theme.flameJets) flameJets.placeIn(room, howMany(theme.flameJets, room), rng);
  });
}
