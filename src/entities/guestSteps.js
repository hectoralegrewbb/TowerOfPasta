// Piezas compartidas por los comensales nuevos: moverse a media distancia y el ciclo
// caminar -> avisar (cuadro 2) -> atacar.
import { angleTo, distTo, moveAngle, keepInside } from './steering.js';

const tau = Math.PI * 2;

// Se mantiene entre near y far, moviendose de costado.
export function keepRange(enemy, player, near, far, side = 1) {
  const d = distTo(enemy, player);
  const a = angleTo(enemy, player);
  const move = d < near ? a + Math.PI : d > far ? a : a + (side * Math.PI) / 2;
  moveAngle(enemy, keepInside(enemy, move), enemy.def.speed);
}

export function ring(ctx, x, y, count, speed, texture, opts = {}) {
  const offset = Math.random() * tau;
  for (let i = 0; i < count; i += 1) ctx.combat.fireEnemy(x, y, offset + (i / count) * tau, speed, texture, opts);
}

// walk(time) mueve; attack(time) se llama al terminar el aviso y puede devolver cuantos ms queda
// quieto; during(time) corre en cada cuadro de ese rato. canStart deja frenar el ataque.
export function attackCycle(enemy, ctx, { walk, attack, during, warn, canStart = () => true }) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 900 + Math.random() * 900;
  const backToWalk = (time) => {
    state = 'walk';
    until = time + def.shotEveryMs;
    enemy.play(def.anim, true);
  };
  return {
    update(time, delta = 16) {
      if (state === 'walk') {
        if (enemy.isKnocked()) return;
        walk(time, delta);
        if (time < until || ctx.player.isDead || !canStart(time)) return;
        state = 'warn';
        until = time + def.windupMs;
        enemy.anims.stop();
        enemy.setFrame(2);
        if (warn) warn(time);
      } else if (state === 'warn') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 18) * 0.3;
        if (time < until) return;
        const busyMs = attack(time) || 0;
        if (!busyMs) {
          backToWalk(time);
          return;
        }
        state = 'busy';
        until = time + busyMs;
      } else {
        if (during && during(time, delta) === false) until = 0;
        if (time > until) backToWalk(time);
      }
    },
  };
}
