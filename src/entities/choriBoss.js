// Jefe del piso 7: El Chori Supremo.
// Abanicos de chimichurri que se curvan, la ristra de chorizos que gira a su alrededor y despues
// sale disparada, y una embestida de pan. Furioso: rejas de fuego de la parrilla que cruzan el
// cuarto con un hueco, y llama palomas.
import { angleTo, moveAngle } from './steering.js';

const roomW = 352;
const roomH = 208;

export function choriBoss(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let state = 'walk';
  let until = scene.time.now + 1500;
  let lastAttack = '';
  let furious = false;
  let wavesLeft = 0;
  let nextAt = 0;
  let chargeAngle = 0;

  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    if (furious) {
      enemy.anims.stop();
      enemy.setFrame(3);
    } else enemy.play(def.anim, true);
  };
  const windup = (time, next, ms) => {
    state = next;
    until = time + ms;
    enemy.anims.stop();
    enemy.setFrame(2);
  };

  const fireWall = () => {
    const rx = Math.floor(enemy.centerX / roomW) * roomW;
    const ry = Math.floor(enemy.centerY / roomH) * roomH;
    const vertical = Math.random() < 0.5;
    const fromStart = Math.random() < 0.5;
    const span = vertical ? 11 : 20;
    const gap = 1 + Math.floor(Math.random() * (span - 4));
    for (let i = 0; i < span; i += 1) {
      if (i >= gap && i < gap + 3) continue;
      const x = vertical ? rx + (fromStart ? 28 : roomW - 28) : rx + 24 + i * 16;
      const y = vertical ? ry + 22 + i * 16 : ry + (fromStart ? 26 : roomH - 26);
      const angle = vertical ? (fromStart ? 0 : Math.PI) : (fromStart ? Math.PI / 2 : -Math.PI / 2);
      ctx.combat.fireEnemy(x, y, angle, 75, 'flame', { lifeMs: 5500 });
    }
    ctx.sfx.play('fuse');
  };

  const pickAttack = (time) => {
    const options = ['chimi', 'links', 'charge'];
    if (furious) {
      options.push('grill');
      if (ctx.countMinions() < 2) options.push('summon');
    }
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    windup(time, `${attack}Windup`, attack === 'charge' ? 750 : 600);
  };

  return {
    update(time) {
      const player = ctx.player;
      if (!furious && enemy.hp < enemy.maxHp * 0.5) {
        furious = true;
        ctx.effects.floatText(enemy.centerX, enemy.centerY - 36, '¡A LA PARRILLA!', '#ff9a8a', 10);
        ctx.effects.shake(0.01, 300);
        ctx.sfx.play('bossRoar');
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed * (furious ? 1.35 : 1));
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      if (state.endsWith('Windup')) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 16) * 0.6;
        if (time < until) return;
        const attack = state.replace('Windup', '');
        if (attack === 'chimi' || attack === 'grill') {
          state = attack;
          wavesLeft = attack === 'grill' ? 2 : 3;
          nextAt = time;
        } else if (attack === 'links') {
          // ristra: chorizos en fila que giran como un molinete y despues salen hacia vos
          const start = angleTo(enemy, player) + Math.PI;
          const count = furious ? 7 : 6;
          for (let i = 0; i < count; i += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, 0, 1, 'chorizoLink', {
              motion: { orbit: { owner: enemy, radius: 20 + i * 10, speed: furious ? 2.8 : 2.3, angle: start, ms: 2400 + i * 60, releaseSpeed: 140 } },
              lifeMs: 5000,
            });
          }
          ctx.sfx.play('lunge');
          state = 'links';
          until = time + 2500;
        } else if (attack === 'charge') {
          state = 'charge';
          until = time + 1100;
          chargeAngle = angleTo(enemy, player);
          ctx.sfx.play('bossRoar');
        } else if (attack === 'summon') {
          ctx.spawnMinion('paloma', enemy.centerX - 34, enemy.centerY - 6);
          ctx.spawnMinion('paloma', enemy.centerX + 34, enemy.centerY - 6);
          ctx.sfx.play('summon');
          backToWalk(time, 1300);
        }
        return;
      }
      if (state === 'charge') {
        moveAngle(enemy, chargeAngle, def.chargeSpeed);
        const b = enemy.body.blocked;
        if (b.left || b.right || b.up || b.down || time > until) {
          enemy.body.setVelocity(0, 0);
          ctx.effects.shake(0.01, 200);
          ctx.sfx.play('bossSlam');
          backToWalk(time, 1200);
        }
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state === 'links' && time > until) backToWalk(time, 900);
      else if (state === 'chimi' && time >= nextAt) {
        const a = angleTo(enemy, player);
        const curve = wavesLeft % 2 ? 0.5 : -0.5;
        for (let i = 0; i < 11; i += 1) {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, a + (i / 10 - 0.5) * 1.6 - curve * 0.5, 95, 'chimi', { motion: { curve }, lifeMs: 3200 });
        }
        ctx.sfx.play('puff');
        wavesLeft -= 1;
        nextAt = time + 450;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      } else if (state === 'grill' && time >= nextAt) {
        fireWall();
        wavesLeft -= 1;
        nextAt = time + 1300;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      }
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
