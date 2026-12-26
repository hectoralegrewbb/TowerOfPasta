// Refuerzos: en algunos cuartos de pelea, cuando queda un solo enemigo, entra una segunda tanda
// chica. Antes de aparecer, una marca en el piso avisa donde (nunca encima tuyo). Asi el cuarto
// tiene mas comensales sin que haya mas al mismo tiempo. La chance y el tamaño suben con el piso.
import { roomTypes } from './floorGenerator.js';

const warnMs = 850;
const minFightMs = 2500; // no llegan si recien se trabo el cuarto

export const reinforcementOdds = (floor) => Math.min(0.45, 0.25 + floor * 0.03);
export const reinforcementPoints = (floor) => 1 + Math.floor(floor / 4);

export class Reinforcements {
  // director: chooseEnemies(points), spawnSpots(room, n), spawnEnemy(def, x, y, delay), aliveEnemies()
  constructor(director, { rng, telegraphs, effects, sfx, enemyDefs }) {
    this.director = director;
    this.rng = rng;
    this.telegraphs = telegraphs;
    this.effects = effects;
    this.sfx = sfx;
    this.defs = enemyDefs;
  }

  // Al trabarse un cuarto de enemigos se decide si va a tener refuerzos.
  plan(room, floor, time) {
    if (room.type !== roomTypes.enemy || !this.rng.chance(reinforcementOdds(floor))) {
      room.backup = null;
      return;
    }
    room.backup = { points: reinforcementPoints(floor), readyAt: time + minFightMs, state: 'waiting' };
  }

  // True mientras haya una tanda anunciada que todavia no aparecio (el cuarto no se limpia).
  pending(room) {
    return Boolean(room.backup && room.backup.state === 'incoming');
  }

  update(room, time) {
    const b = room.backup;
    if (!b || b.state !== 'waiting' || time < b.readyAt) return;
    if (this.director.aliveEnemies().length > 1) return;
    const picks = this.director.chooseEnemies(b.points);
    if (!picks.length) {
      b.state = 'done';
      return;
    }
    b.state = 'incoming';
    const spots = this.director.spawnSpots(room, picks.length);
    spots.forEach(([x, y]) => this.telegraphs.marker(x, y - 4, warnMs));
    this.effects.floatText(room.originX + 176, room.originY + 40, '¡LLEGAN MAS!', '#ff9f1c', 8);
    this.sfx.play('summon');
    this.director.scene.time.delayedCall(warnMs, () => {
      if (room !== this.director.current || room.cleared) return;
      picks.forEach((id, i) => {
        const def = this.defs[id];
        const [x, y] = spots[i] || spots[0];
        const count = def.groupSize || 1;
        for (let k = 0; k < count; k += 1) this.director.spawnEnemy(def, x + (k - (count - 1) / 2) * 12, y + (k % 2) * 6, 150);
      });
      b.state = 'done';
    });
  }
}
