// Comportamientos del piso 2 (La Cocina). Cada enemigo tiene un ataque que se reconoce de lejos.
import { angleTo, distTo, moveAngle, chaseAngle } from './steering.js';

// Aji Picante: corre en zigzag hacia vos, se pone amarillo (aviso) y explota en un anillo de fuego.
// Si lo matas antes de que explote, no hace nada: premia reaccionar rapido.
function kamikaze(enemy, ctx) {
  const { def } = enemy;
  let state = 'run';
  let fuseAt = 0;
  const born = enemy.scene.time.now;
  const zig = Math.random() * Math.PI * 2;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (state === 'run') {
        moveAngle(enemy, chaseAngle(enemy, player, time) + Math.sin(time / 140 + zig) * 0.7, def.speed);
        if (distTo(enemy, player) < 42 || time - born > 4200) {
          state = 'fuse';
          fuseAt = time + def.fuseMs;
          enemy.anims.stop();
          enemy.setFrame(2);
          ctx.sfx.play('fuse');
        }
      } else if (state === 'fuse') {
        enemy.body.setVelocity(0, 0);
        enemy.setTint(Math.floor(time / 70) % 2 ? 0xffffff : 0xffd23f);
        if (time > fuseAt) {
          state = 'boom';
          const offset = Math.random();
          for (let i = 0; i < def.blastCount; i += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, offset + (i / def.blastCount) * Math.PI * 2, def.shotSpeed, 'flame', {
              motion: { accel: -60, minSpeed: 45 },
              lifeMs: 1800,
            });
          }
          // el picante deja el piso prendido un rato donde exploto
          [[-7, 3], [7, 3]].forEach(([dx, dy]) => ctx.hazards.fire(enemy.x + dx, enemy.y + dy));
          ctx.effects.shake(0.006, 140);
          ctx.sfx.play('boom');
          enemy.selfDestruct();
        }
      }
    },
  };
}

// Noquis: llegan de a tres y giran en ronda alrededor tuyo; cada tanto tiran un copo de harina.
let orbitClock = 0;
function orbiter(enemy, ctx) {
  const { def } = enemy;
  orbitClock += 1;
  const slot = (orbitClock % def.groupSize) * ((Math.PI * 2) / def.groupSize);
  const dir = Math.floor(orbitClock / def.groupSize) % 2 ? 1 : -1;
  let nextShotAt = enemy.scene.time.now + 1200 + Math.random() * 1400;
  let holdUntil = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (time < holdUntil) {
        enemy.body.setVelocity(0, 0); // se frena un instante al tirar: ventana para pegarle
        return;
      }
      const a = slot + dir * (time / 1000) * def.orbitSpeed;
      const tx = player.centerX + Math.cos(a) * def.orbitRadius;
      const ty = player.centerY + Math.sin(a) * def.orbitRadius;
      const d = Phaser.Math.Distance.Between(enemy.centerX, enemy.centerY, tx, ty);
      const speed = Math.min(def.speed * 1.6, def.speed + d * 0.6);
      moveAngle(enemy, Phaser.Math.Angle.Between(enemy.centerX, enemy.centerY, tx, ty), d < 3 ? 0 : speed);
      if (time > nextShotAt && !player.isDead) {
        nextShotAt = time + def.shotEveryMs + Math.random() * 900;
        ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angleTo(enemy, player), def.shotSpeed, 'flour');
        ctx.sfx.play('puff');
        holdUntil = time + 450;
      }
    },
  };
}

// Huevo Frito: se arrastra lento y escupe yemas que al caer dejan un charco pegajoso (te frena).
function spitter(enemy, ctx) {
  const { def } = enemy;
  let nextShotAt = enemy.scene.time.now + 900 + Math.random() * 900;
  let windupUntil = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          const angle = angleTo(enemy, player);
          const dist = Math.min(150, distTo(enemy, player));
          [-0.25, 0.25].forEach((spread) => {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angle + spread, def.shotSpeed, 'yolk', {
              lifeMs: (dist / def.shotSpeed) * 1000,
              onEnd: (x, y) => ctx.hazards.puddle(x, y),
            });
          });
          ctx.sfx.play('splat');
          enemy.play(def.anim, true);
          nextShotAt = time + def.shotEveryMs;
        }
        return;
      }
      moveAngle(enemy, angleTo(enemy, player) + Math.PI / 2, def.speed);
      if (time > nextShotAt && !player.isDead) {
        windupUntil = time + 450;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

export const kitchenBehaviors = { kamikaze, orbiter, spitter };
