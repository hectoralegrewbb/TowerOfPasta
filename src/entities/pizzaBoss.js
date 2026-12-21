// Jefe del piso 4: La Pizza de Muzzarella Gigante.
// Porciones que salen girando y vuelven como boomerang, lluvia de aceitunas (mortero con marca),
// latigazo de muzza que barre en abanico. Furiosa (sin dos porciones): anillos de pepperoni con
// hueco, dos latigazos cruzados y llama tostadoras.
import { angleTo, moveAngle } from './steering.js';

export function pizzaBoss(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1500;
  let lastAttack = '';
  let angry = false;
  let sweep = null;
  let wavesLeft = 0;
  let nextAt = 0;

  const idle = () => (angry ? 3 : null);
  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    if (angry) {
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

  const pickAttack = (time) => {
    const options = ['slices', 'olives', 'cheese'];
    if (angry) {
      options.push('pepperoni');
      if (ctx.countMinions() < 2) options.push('summon');
    }
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    windup(time, `${attack}Windup`, attack === 'olives' ? 500 : 650);
  };

  const oliveLand = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 13 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    [0, 1, 2, 3].forEach((i) => ctx.combat.fireEnemy(x, y, (i * Math.PI) / 2 + Math.PI / 4, 70, 'olive', { lifeMs: 900 }));
    ctx.sfx.play('splat');
  };

  return {
    update(time) {
      const player = ctx.player;
      if (!angry && enemy.hp < enemy.maxHp * 0.5) {
        angry = true;
        ctx.effects.floatText(enemy.centerX, enemy.centerY - 40, '¡FUGAZZETA!', '#ff9a8a', 10);
        ctx.effects.shake(0.01, 300);
        ctx.sfx.play('bossRoar');
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player) + Math.sin(time / 700) * 0.6, def.speed * (angry ? 1.3 : 1));
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state.endsWith('Windup')) {
        enemy.x += Math.sin(time / 16) * 0.6;
        if (time < until) return;
        const attack = state.replace('Windup', '');
        if (attack === 'slices') {
          // porciones en rayo que salen y vuelven
          const count = angry ? 6 : 8;
          const offset = Math.random();
          for (let i = 0; i < count; i += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, offset + (i / count) * Math.PI * 2, 130, 'pizzaSlice', {
              motion: { boomerang: { owner: enemy, turnMs: 700 }, spin: 8 },
              lifeMs: 3400,
            });
          }
          ctx.sfx.play('lunge');
          backToWalk(time, 1600);
        } else if (attack === 'olives') {
          state = 'olives';
          wavesLeft = angry ? 8 : 5;
          nextAt = time;
        } else if (attack === 'cheese') {
          const a = angleTo(enemy, player);
          sweep = { from: a - 1.2, to: a + 1.2, start: time, ms: 1400 };
          state = 'cheese';
          nextAt = time;
          ctx.sfx.play('steam');
        } else if (attack === 'pepperoni') {
          state = 'pepperoni';
          wavesLeft = 3;
          nextAt = time;
        } else if (attack === 'summon') {
          ctx.spawnMinion('tostadora', enemy.centerX - 34, enemy.centerY + 6);
          ctx.spawnMinion('tostadora', enemy.centerX + 34, enemy.centerY + 6);
          ctx.sfx.play('summon');
          backToWalk(time, 1400);
        }
        return;
      }
      if (state === 'olives' && time >= nextAt) {
        // la primera cae justo donde estas, las otras alrededor
        const spread = wavesLeft === (angry ? 8 : 5) ? 0 : 46;
        const tx = player.x + (Math.random() - 0.5) * 2 * spread;
        const ty = player.y - 2 + (Math.random() - 0.5) * spread;
        ctx.telegraphs.mortar(enemy.centerX, enemy.centerY - 20, tx, ty, 'olive', { flightMs: 900, height: 90, onLand: oliveLand });
        wavesLeft -= 1;
        nextAt = time + 170;
        if (wavesLeft <= 0) backToWalk(time, 1500);
      } else if (state === 'cheese') {
        if (time >= nextAt) {
          nextAt = time + 50;
          const t = Math.min(1, (time - sweep.start) / sweep.ms);
          const a = sweep.from + (sweep.to - sweep.from) * t;
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, a, 115, 'cheeseDrop');
          if (angry) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, sweep.to - (sweep.to - sweep.from) * t, 115, 'cheeseDrop');
        }
        if (time - sweep.start > sweep.ms) backToWalk(time, 1300);
      } else if (state === 'pepperoni' && time >= nextAt) {
        const count = 18;
        const gap = Math.floor(Math.random() * count);
        for (let i = 0; i < count; i += 1) {
          if ((i - gap + count) % count < 3) continue; // hueco por donde pasar
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, (i / count) * Math.PI * 2, 80, 'pepperoni');
        }
        ctx.sfx.play('seedBurst');
        wavesLeft -= 1;
        nextAt = time + 480;
        if (wavesLeft <= 0) backToWalk(time, 1400);
      }
      if (idle() !== null && state === 'walk') enemy.setFrame(3);
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
