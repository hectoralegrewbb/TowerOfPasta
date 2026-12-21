// Comportamientos del piso 8 (La Oficina de Don Martino): avion de papel que te persigue como un
// misil, ravioli guardia que sella el piso con una onda y taza de cafe que escupe cafe que acelera.
import { angleTo, distTo, moveAngle, keepInside, chaseAngle } from './steering.js';

// Avion de papel: planea en circulos y despues se tira hacia vos doblando de a poco (como un misil).
// Si choca contra algo queda aturdido.
function paperPlane(enemy, ctx) {
  const { def } = enemy;
  let state = 'glide';
  let until = enemy.scene.time.now + 1400 + Math.random() * 900;
  let heading = Math.random() * Math.PI * 2;
  return {
    update(time, delta = 16) {
      const player = ctx.player;
      const dt = Math.min(0.05, delta / 1000);
      if (enemy.isKnocked()) return;
      if (state === 'glide') {
        heading += dt * 1.6;
        moveAngle(enemy, keepInside(enemy, heading), def.speed);
        if (time > until && !player.isDead) {
          state = 'aim';
          until = time + 420;
          enemy.anims.stop();
          enemy.setFrame(2);
          ctx.sfx.play('fuse');
        }
      } else if (state === 'aim') {
        enemy.body.setVelocity(0, 0);
        heading = angleTo(enemy, player);
        if (time > until) {
          state = 'dive';
          until = time + def.diveMs;
          ctx.sfx.play('lunge');
        }
      } else if (state === 'dive') {
        heading = Phaser.Math.Angle.RotateTo(heading, angleTo(enemy, player), def.homing * dt);
        moveAngle(enemy, heading, def.diveSpeed);
        const b = enemy.body.blocked;
        if (time > until || b.left || b.right || b.up || b.down) {
          state = 'dizzy';
          until = time + 700;
          enemy.body.setVelocity(0, 0);
        }
      } else if (state === 'dizzy') {
        if (time > until) {
          state = 'glide';
          until = time + 1800 + Math.random() * 900;
          enemy.play(def.anim, true);
        }
      }
    },
  };
}

// Ravioli guardia: se acerca, levanta el sello (aviso) y lo estampa: sale una onda de tinta
// en anillo con un hueco chiquito. Con el dash se atraviesa.
function stamper(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1300;
  return {
    update(time) {
      const player = ctx.player;
      if (state === 'walk') {
        if (enemy.isKnocked()) return;
        const d = distTo(enemy, player);
        moveAngle(enemy, chaseAngle(enemy, player, time), d > 40 ? def.speed : 0);
        if (time > until && d < 110 && !player.isDead) {
          state = 'raise';
          until = time + def.windupMs;
          enemy.anims.stop();
          enemy.setFrame(2);
        }
      } else if (state === 'raise') {
        enemy.body.setVelocity(0, 0);
        enemy.y += Math.sin(time / 20) * 0.2;
        if (time > until) {
          const count = 16;
          const gap = Math.floor(Math.random() * count);
          for (let i = 0; i < count; i += 1) {
            if ((i - gap + count) % count < 2) continue;
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, (i / count) * Math.PI * 2, def.shotSpeed, 'inkDrop', { lifeMs: 1600 });
          }
          ctx.effects.shake(0.006, 120);
          ctx.effects.floatText(enemy.centerX, enemy.centerY - 18, 'DESPEDIDO', '#e63946', 8);
          ctx.sfx.play('bossSlam');
          state = 'walk';
          until = time + def.shotEveryMs;
          enemy.play(def.anim, true);
        }
      }
    },
  };
}

// Taza de cafe: salta a media distancia y escupe tres buches que salen lentos y aceleran.
function coffeeSpitter(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 1000 + Math.random() * 900;
  let windupUntil = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          const a = angleTo(enemy, player);
          [-0.3, 0, 0.3].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, a + s, 30, 'coffee', {
            motion: { accel: 260, maxSpeed: 230 },
            lifeMs: 2200,
          }));
          ctx.sfx.play('splat');
          enemy.play(def.anim, true);
          nextAt = time + def.shotEveryMs;
        }
        return;
      }
      const d = distTo(enemy, player);
      const a = angleTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, d < 100 ? a + Math.PI : d > 160 ? a : a - Math.PI / 2), def.speed);
      if (time > nextAt && !player.isDead) {
        windupUntil = time + 380;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

export const officeBehaviors = { paperPlane, stamper, coffeeSpitter };
