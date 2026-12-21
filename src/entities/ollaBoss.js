// Jefe del piso 2: La Olla a Presion. Ataques de "bullet hell" telegrafiados:
// vapor en espiral, tapa que rebota por el cuarto, hervor de fideos y, enojada, llama ajies.
import { angleTo, moveAngle } from './steering.js';

export function ollaBoss(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1500;
  let lastAttack = '';
  let spiralAngle = 0;
  let nextPuffAt = 0;

  const setFrame = (frame) => {
    enemy.anims.stop();
    enemy.setFrame(frame);
  };
  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    enemy.play(def.anim, true);
  };

  const pickAttack = (time) => {
    const enraged = enemy.hp < enemy.maxHp * 0.5;
    const options = ['steam', 'lid', 'boil'];
    if (enraged && ctx.countMinions() < 2) options.push('summon');
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    setFrame(2);
    if (attack === 'steam') {
      state = 'steamWindup';
      until = time + 600;
      ctx.sfx.play('steam');
    } else if (attack === 'lid') {
      state = 'lidWindup';
      until = time + 700;
    } else if (attack === 'boil') {
      state = 'boilWindup';
      until = time + 650;
    } else {
      state = 'summon';
      until = time + 500;
    }
  };

  return {
    update(time) {
      const player = ctx.player;
      const enraged = enemy.hp < enemy.maxHp * 0.5;
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed);
        if (time > until) pickAttack(time);
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state.endsWith('Windup')) {
        enemy.x += Math.sin(time / 16) * 0.6; // tiembla antes de atacar: es el aviso
        if (time < until) return;
        if (state === 'steamWindup') {
          state = 'steam';
          until = time + (enraged ? 2800 : 2300);
          spiralAngle = Math.random() * Math.PI;
          nextPuffAt = time;
        } else if (state === 'lidWindup') {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 6, angleTo(enemy, player), 150, 'lid', {
            bounces: enraged ? 5 : 3,
            lifeMs: 6000,
            motion: { spin: 10 },
          });
          ctx.sfx.play('lid');
          backToWalk(time, 1400);
        } else if (state === 'boilWindup') {
          const count = enraged ? 26 : 18;
          for (let i = 0; i < count; i += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, Math.random() * Math.PI * 2, 60 + Math.random() * 90, 'noodle', {
              motion: { accel: -55, minSpeed: 18, spin: 6 },
              lifeMs: 2600,
            });
          }
          ctx.effects.shake(0.006, 160);
          ctx.sfx.play('boom');
          backToWalk(time, 1500);
        }
        return;
      }
      if (state === 'steam') {
        // espiral de vapor: varios brazos que giran (el hueco entre brazos es por donde se pasa)
        if (time >= nextPuffAt) {
          const arms = enraged ? 5 : 4;
          for (let k = 0; k < arms; k += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, spiralAngle + (k / arms) * Math.PI * 2, def.shotSpeed, 'steam');
          }
          spiralAngle += 0.21;
          nextPuffAt = time + 140;
        }
        if (time > until) backToWalk(time, 1300);
      } else if (state === 'summon' && time > until) {
        ctx.spawnMinion('aji', enemy.centerX - 26, enemy.centerY + 12);
        ctx.spawnMinion('aji', enemy.centerX + 26, enemy.centerY + 12);
        ctx.sfx.play('summon');
        backToWalk(time, 1600);
      }
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
