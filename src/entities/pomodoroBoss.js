// Jefe del piso 1: Pomodoro Furioso. Ciclo: camina -> ataque (rafaga de semillas, embestida
// o llamar tomatitos). Cada ataque se telegrafía para que sea justo.
import { angleTo, moveAngle } from './steering.js';

const ring = (ctx, enemy, count, offset, speed, curve = 0) => {
  for (let i = 0; i < count; i += 1) {
    const a = offset + (i / count) * Math.PI * 2;
    ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, a, speed, 'seed', curve ? { motion: { curve } } : {});
  }
};

export function pomodoroBoss(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1400;
  let burstsLeft = 0;
  let chargeAngle = 0;
  let lastAttack = '';

  const setFrame = (frame) => {
    enemy.anims.stop();
    enemy.setFrame(frame);
  };

  const pickAttack = (time) => {
    const enraged = enemy.hp < enemy.maxHp * 0.5;
    const options = ['burst', 'charge'];
    if (enraged && ctx.countMinions() < 3) options.push('summon');
    const choices = options.filter((o) => o !== lastAttack || options.length === 1);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    if (attack === 'burst') {
      state = 'burstWindup';
      until = time + 520;
      burstsLeft = enraged ? 4 : 3;
      setFrame(2);
    } else if (attack === 'charge') {
      state = 'chargeWindup';
      until = time + 650;
      setFrame(2);
      ctx.sfx.play('bossRoar');
    } else {
      state = 'summon';
      until = time + 500;
      setFrame(2);
    }
  };

  return {
    update(time) {
      const player = ctx.player;
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed);
        if (time > until) pickAttack(time);
      } else if (state === 'burstWindup') {
        enemy.body.setVelocity(0, 0);
        enemy.setScale(1 + Math.sin(time / 40) * 0.04, 1 - Math.sin(time / 40) * 0.04);
        if (time > until) {
          enemy.setScale(1);
          state = 'burst';
          until = time;
        }
      } else if (state === 'burst') {
        if (time >= until) {
          // anillos que se curvan alternando sentido: dibujan un remolino de semillas
          ring(ctx, enemy, 12, burstsLeft * 0.26, def.shotSpeed, burstsLeft % 2 ? 0.55 : -0.55);
          ctx.sfx.play('seedBurst');
          burstsLeft -= 1;
          until = time + 360;
          if (burstsLeft <= 0) {
            state = 'walk';
            until = time + 1300;
            enemy.play(def.anim, true);
          }
        }
      } else if (state === 'chargeWindup') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 15) * 0.8;
        if (time > until) {
          state = 'charge';
          chargeAngle = angleTo(enemy, player);
          until = time + 1300;
        }
      } else if (state === 'charge') {
        moveAngle(enemy, chargeAngle, def.chargeSpeed);
        const b = enemy.body.blocked;
        if (b.up || b.down || b.left || b.right || time > until) {
          state = 'stunned';
          until = time + 950;
          enemy.body.setVelocity(0, 0);
          setFrame(3);
          ctx.effects.shake(0.012, 260);
          ctx.sfx.play('bossSlam');
          ring(ctx, enemy, 8, Math.random(), def.shotSpeed * 0.8);
        }
      } else if (state === 'stunned') {
        enemy.body.setVelocity(0, 0);
        if (time > until) {
          state = 'walk';
          until = time + 1100;
          enemy.play(def.anim, true);
        }
      } else if (state === 'summon') {
        enemy.body.setVelocity(0, 0);
        if (time > until) {
          ctx.spawnMinion('tomatito', enemy.centerX - 22, enemy.centerY + 10);
          ctx.spawnMinion('tomatito', enemy.centerX + 22, enemy.centerY + 10);
          ctx.sfx.play('summon');
          state = 'walk';
          until = time + 1500;
          enemy.play(def.anim, true);
        }
      }
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
