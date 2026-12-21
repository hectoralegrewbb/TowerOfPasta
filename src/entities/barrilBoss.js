// Jefe del piso 5: El Barril.
// Abre la canilla y gira un chorro de vino alrededor, escupe corchos que rebotan en las paredes
// y se tira rodando: cuando choca la pared caen uvas del techo (con marca en el piso).
// A la mitad se le aflojan los aros: salen volando en anillos con hueco, el chorro es doble
// y llama corchos.
import { angleTo, moveAngle } from './steering.js';

export function barrilBoss(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1500;
  let lastAttack = '';
  let loose = false;
  let streamStart = 0;
  let streamFrom = 0;
  let nextAt = 0;
  let wavesLeft = 0;
  let rollAngle = 0;

  const restFrame = () => {
    if (loose) {
      enemy.anims.stop();
      enemy.setFrame(3);
    } else enemy.play(def.anim, true);
  };
  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    restFrame();
  };
  const windup = (time, next, ms, frame = 2) => {
    state = next;
    until = time + ms;
    enemy.anims.stop();
    enemy.setFrame(frame);
  };

  const hoopRing = () => {
    const count = 16;
    const gap = Math.floor(Math.random() * count);
    for (let i = 0; i < count; i += 1) {
      if ((i - gap + count) % count < 3) continue;
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 12, (i / count) * Math.PI * 2, 85, 'hoopBit', { motion: { spin: 6 } });
    }
    ctx.sfx.play('lid');
  };

  const grapeLand = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 13 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    [0, 1, 2, 3].forEach((i) => ctx.combat.fireEnemy(x, y, (i * Math.PI) / 2, 65, 'grape', { lifeMs: 800 }));
    ctx.sfx.play('splat');
  };

  // Uvas que caen del techo: una sobre el cocinero, el resto al azar por el cuarto.
  const grapeRain = () => {
    const count = loose ? 8 : 5;
    const room = { x: Math.floor(enemy.centerX / 352) * 352, y: Math.floor(enemy.centerY / 208) * 208 };
    for (let i = 0; i < count; i += 1) {
      const p = ctx.player;
      const tx = i === 0 ? p.x : room.x + 40 + Math.random() * 272;
      const ty = i === 0 ? p.y - 2 : room.y + 36 + Math.random() * 140;
      enemy.scene.time.delayedCall(i * 120, () => ctx.telegraphs.mortar(tx, ty - 140, tx, ty, 'grape', { flightMs: 850, height: 0, onLand: grapeLand }));
    }
  };

  const pickAttack = (time) => {
    const options = ['spigot', 'corks', 'roll'];
    if (loose) {
      options.push('hoops');
      if (ctx.countMinions() < 2) options.push('summon');
    }
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    windup(time, `${attack}Windup`, attack === 'roll' ? 750 : 600);
    if (attack === 'spigot') ctx.sfx.play('steam');
  };

  return {
    update(time) {
      const player = ctx.player;
      if (!loose && enemy.hp < enemy.maxHp * 0.5 && (state === 'walk' || state.endsWith('Windup'))) {
        loose = true;
        hoopRing();
        enemy.scene.time.delayedCall(350, hoopRing);
        ctx.effects.floatText(enemy.centerX, enemy.centerY - 44, '¡SE LE SALTAN LOS AROS!', '#ff9a8a', 8);
        ctx.effects.shake(0.012, 300);
        backToWalk(time, 1200);
        return;
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed * (loose ? 1.3 : 1));
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      if (state.endsWith('Windup')) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 16) * 0.6;
        if (time < until) return;
        const attack = state.replace('Windup', '');
        if (attack === 'spigot') {
          state = 'spigot';
          streamStart = time;
          streamFrom = angleTo(enemy, player) - 0.6;
          nextAt = time;
        } else if (attack === 'corks') {
          const a = angleTo(enemy, player);
          const count = loose ? 5 : 3;
          for (let i = 0; i < count; i += 1) {
            const t = count > 1 ? i / (count - 1) - 0.5 : 0;
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, a + t * 0.9, 150, 'corkShot', { bounces: 2, lifeMs: 4000, motion: { spin: 10 } });
          }
          ctx.sfx.play('clack');
          backToWalk(time, 1400);
        } else if (attack === 'roll') {
          state = 'roll';
          until = time + 1700;
          rollAngle = angleTo(enemy, player);
          enemy.setFrame(4);
          ctx.sfx.play('slide');
        } else if (attack === 'hoops') {
          state = 'hoops';
          wavesLeft = 2;
          nextAt = time;
        } else if (attack === 'summon') {
          ctx.spawnMinion('corcho', enemy.centerX - 30, enemy.centerY + 10);
          ctx.spawnMinion('corcho', enemy.centerX + 30, enemy.centerY + 10);
          ctx.sfx.play('summon');
          backToWalk(time, 1400);
        }
        return;
      }
      if (state === 'roll') {
        // rueda derecho; al chocar contra la pared se aturde y caen uvas del techo
        moveAngle(enemy, rollAngle, def.rollSpeed);
        const b = enemy.body.blocked;
        if (b.left || b.right || b.up || b.down || time > until) {
          enemy.body.setVelocity(0, 0);
          ctx.effects.shake(0.012, 220);
          ctx.sfx.play('bossSlam');
          grapeRain();
          state = 'dizzy';
          until = time + 1100;
          enemy.setFrame(loose ? 3 : 0);
        }
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state === 'dizzy' && time > until) backToWalk(time, 600);
      else if (state === 'spigot') {
        // chorro que gira alrededor (enojado: dos chorros opuestos)
        if (time >= nextAt) {
          nextAt = time + 45;
          const a = streamFrom + ((time - streamStart) / 2200) * Math.PI * 2;
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY + 8, a, 90, 'wineDrop');
          if (loose) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY + 8, a + Math.PI, 90, 'wineDrop');
        }
        if (time - streamStart > 2200) backToWalk(time, 1300);
      } else if (state === 'hoops' && time >= nextAt) {
        hoopRing();
        wavesLeft -= 1;
        nextAt = time + 500;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      }
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
