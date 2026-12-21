// Comportamientos del piso 5 (La Bodega): corcho que sale disparado dejando gotas de vino,
// racimo que larga uvas cada vez que le pegas y copa que tira olas de vino en zigzag.
import { angleTo, distTo, moveAngle, keepInside, chaseAngle } from './steering.js';
import { guideLine } from './bakeryBehaviors.js';

// Corcho: se hincha (aviso con linea de puntos), sale volando hacia vos dejando gotas de vino
// quietas en el camino (como minas que duran un rato), rebota una vez y queda mareado.
function cork(enemy, ctx) {
  const { def } = enemy;
  let state = 'hop';
  let until = enemy.scene.time.now + 900 + Math.random() * 900;
  let angle = 0;
  let nextDropAt = 0;
  let bounced = false;
  let lastSign = { x: 0, y: 0 };
  let guide = null;
  const dropGuide = () => {
    if (guide) guide.destroy();
    guide = null;
  };
  return {
    update(time) {
      const player = ctx.player;
      if (state === 'hop') {
        if (enemy.isKnocked()) return;
        moveAngle(enemy, chaseAngle(enemy, player, time) + Math.sin(time / 200) * 1.1, def.speed);
        if (time > until && !player.isDead) {
          state = 'swell';
          until = time + def.windupMs;
          enemy.anims.stop();
          enemy.setFrame(2);
          guide = guideLine(enemy.scene, 0xc95a86);
          ctx.sfx.play('fuse');
        }
      } else if (state === 'swell') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 15) * 0.4;
        if (until - time > def.windupMs * 0.3) angle = angleTo(enemy, player);
        guide.draw(enemy.centerX, enemy.centerY, angle, 120, time);
        if (time > until) {
          dropGuide();
          state = 'fly';
          until = time + 900;
          bounced = false;
          lastSign = { x: Math.sign(Math.cos(angle)), y: Math.sign(Math.sin(angle)) };
          enemy.body.setBounce(1, 1);
          moveAngle(enemy, angle, def.flySpeed);
          ctx.sfx.play('clack');
        }
      } else if (state === 'fly') {
        const v = enemy.body.velocity;
        const sign = { x: Math.sign(v.x), y: Math.sign(v.y) };
        if (!enemy.isKnocked() && ((lastSign.x && sign.x && sign.x !== lastSign.x) || (lastSign.y && sign.y && sign.y !== lastSign.y))) {
          if (bounced) until = 0;
          bounced = true;
          ctx.sfx.play('clack');
        }
        lastSign = sign;
        if (time > nextDropAt) {
          nextDropAt = time + 55;
          const drop = ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, 0, 0.01, 'wineDrop', { lifeMs: 1700 });
          if (drop) drop.body.setVelocity(0, 0);
        }
        if (time > until) {
          state = 'dizzy';
          until = time + 900;
          enemy.body.setBounce(0, 0);
          enemy.body.setVelocity(0, 0);
        }
      } else if (state === 'dizzy') {
        enemy.body.velocity.scale(0.8);
        if (time > until) {
          state = 'hop';
          until = time + 1600 + Math.random() * 900;
          enemy.play(def.anim, true);
        }
      }
    },
    onDeath: dropGuide,
  };
}

// Racimo de uvas: camina lento; cada vez que le pegas se le cae una uva que te persigue un poco.
// Cada tanto se sacude y tira tres; al morir, las que le quedan salen en ronda.
function grapes(enemy, ctx) {
  const { def } = enemy;
  let nextShakeAt = enemy.scene.time.now + 2000;
  let nextPopAt = 0;
  const popGrape = (angle, speed = 70) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, angle, speed, 'grape', {
    motion: { home: 1.4 },
    lifeMs: 2600,
  });
  enemy.anims.stop(); // el cuadro lo decide cuantas uvas le quedan
  const showGrapes = () => {
    const pct = enemy.hp / enemy.maxHp;
    enemy.setFrame(pct > 0.66 ? 0 : pct > 0.33 ? 1 : 2);
  };
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      showGrapes();
      moveAngle(enemy, keepInside(enemy, angleTo(enemy, player) + Math.sin(time / 600) * 0.5), distTo(enemy, player) > 50 ? def.speed : 0);
      if (time > nextShakeAt && !player.isDead) {
        nextShakeAt = time + def.shotEveryMs;
        const a = angleTo(enemy, player);
        [-0.5, 0, 0.5].forEach((s) => popGrape(a + s));
        ctx.sfx.play('seedBurst');
      }
    },
    onHit() {
      const time = enemy.scene.time.now;
      if (time < nextPopAt) return;
      nextPopAt = time + 260;
      popGrape(angleTo(enemy, ctx.player) + (Math.random() - 0.5) * 1.2, 60);
    },
    onDeath() {
      if (enemy.quiet) return;
      for (let i = 0; i < 8; i += 1) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, (i / 8) * Math.PI * 2, 60, 'grape', { lifeMs: 1600 });
    },
  };
}

// Copa de vino: se mantiene lejos y tira tres chorros que avanzan en zigzag cruzandose (ola).
function waveShooter(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 1000 + Math.random() * 900;
  let windupUntil = 0;
  let strafe = Math.random() < 0.5 ? 1 : -1;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          const a = angleTo(enemy, player);
          [0, 2.1, 4.2].forEach((phase) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, a, def.shotSpeed, 'wineDrop', {
            motion: { wave: { amp: 16, freq: 6, phase } },
            lifeMs: 3200,
          }));
          ctx.sfx.play('splat');
          enemy.play(def.anim, true);
          nextAt = time + def.shotEveryMs;
          strafe *= -1;
        }
        return;
      }
      const d = distTo(enemy, player);
      const a = angleTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, d < 90 ? a + Math.PI : d > 170 ? a : a + strafe * Math.PI / 2), def.speed);
      if (time > nextAt && !player.isDead) {
        windupUntil = time + 450;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

export const cellarBehaviors = { cork, grapes, waveShooter };
