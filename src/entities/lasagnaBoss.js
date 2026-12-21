// Jefe del piso 6: La Lasagna de 8 Capas. Cada octavo de vida pierde una capa: se sacude, larga
// un anillo de salsa y se vuelve mas rapida. Ataques: paredes de masa que cruzan el cuarto con
// un hueco, bechamel que cae del techo y deja charcos que frenan, y una lluvia de ragu.
// Con 4 capas o menos tira la capa de arriba entera, que explota al caer.
import { angleTo, moveAngle } from './steering.js';

const roomW = 352;
const roomH = 208;

export function lasagnaBoss(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let state = 'walk';
  let until = scene.time.now + 1500;
  let lastAttack = '';
  let layers = 8;
  let wavesLeft = 0;
  let nextAt = 0;

  enemy.anims.stop(); // el cuadro lo deciden las capas que le quedan
  const room = () => ({ x: Math.floor(enemy.centerX / roomW) * roomW, y: Math.floor(enemy.centerY / roomH) * roomH });
  const showLayers = () => enemy.setFrame(layers > 6 ? 0 : layers > 4 ? 1 : layers > 2 ? 2 : 3);
  const pace = () => 1 + (8 - layers) * 0.08;
  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms / pace();
    showLayers();
  };

  // Pared de masa que cruza el cuarto de un lado al otro con un hueco de tres lugares.
  const sheetWall = () => {
    const r = room();
    const vertical = Math.random() < 0.5;
    const fromStart = Math.random() < 0.5;
    const span = vertical ? 11 : 20;
    const gap = 1 + Math.floor(Math.random() * (span - 4));
    for (let i = 0; i < span; i += 1) {
      if (i >= gap && i < gap + 3) continue;
      const x = vertical ? r.x + (fromStart ? 28 : roomW - 28) : r.x + 24 + i * 16;
      const y = vertical ? r.y + 22 + i * 16 : r.y + (fromStart ? 26 : roomH - 26);
      const angle = vertical ? (fromStart ? 0 : Math.PI) : (fromStart ? Math.PI / 2 : -Math.PI / 2);
      ctx.combat.fireEnemy(x, y, angle, 62 * pace(), 'pastaSheet', { lifeMs: 6000 });
    }
    ctx.sfx.play('lid');
  };

  const bechamelLand = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 13 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    ctx.hazards.bechamel(x, y);
    ctx.sfx.play('splat');
  };

  const loseLayer = (time) => {
    layers -= 1;
    showLayers();
    const offset = Math.random();
    for (let i = 0; i < 14; i += 1) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, offset + (i / 14) * Math.PI * 2, 75, 'sauce');
    ctx.effects.floatText(enemy.centerX, enemy.centerY - 46, `${layers} CAPAS`, '#ffd23f', 8);
    ctx.effects.shake(0.008, 200);
    ctx.sfx.play('splat');
    state = 'stagger';
    until = time + 700;
  };

  const pickAttack = (time) => {
    const options = ['walls', 'bechamel', 'ragu'];
    if (layers <= 4) options.push('slab');
    if (layers <= 5 && ctx.countMinions() < 2) options.push('summon');
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    state = `${attack}Windup`;
    until = time + 600;
  };

  return {
    update(time) {
      const player = ctx.player;
      const shouldHave = Math.max(1, Math.ceil((enemy.hp / enemy.maxHp) * 8));
      if (shouldHave < layers && state !== 'stagger') {
        loseLayer(time);
        return;
      }
      if (state === 'stagger') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 14) * 0.8;
        if (time > until) backToWalk(time, 700);
        return;
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed * pace());
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state.endsWith('Windup')) {
        enemy.x += Math.sin(time / 16) * 0.6;
        if (time < until) return;
        const attack = state.replace('Windup', '');
        if (attack === 'walls') {
          state = 'walls';
          wavesLeft = layers <= 4 ? 3 : 2;
          nextAt = time;
        } else if (attack === 'bechamel') {
          const count = layers <= 4 ? 6 : 4;
          for (let i = 0; i < count; i += 1) {
            const tx = player.x + (i === 0 ? 0 : (Math.random() - 0.5) * 120);
            const ty = player.y - 2 + (i === 0 ? 0 : (Math.random() - 0.5) * 80);
            scene.time.delayedCall(i * 140, () => ctx.telegraphs.mortar(enemy.centerX, enemy.centerY - 24, tx, ty, 'bechamelBlob', { flightMs: 950, onLand: bechamelLand }));
          }
          backToWalk(time, 1600);
        } else if (attack === 'ragu') {
          state = 'ragu';
          wavesLeft = 3;
          nextAt = time;
        } else if (attack === 'slab') {
          // tira la capa de arriba: un pedazo grande y lento que al terminar explota en ronda
          const a = angleTo(enemy, player);
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 20, a, 70, 'pastaSheet', {
            lifeMs: 1400,
            onEnd: (x, y) => {
              for (let i = 0; i < 10; i += 1) ctx.combat.fireEnemy(x, y, (i / 10) * Math.PI * 2, 90, 'pastaSheet', { lifeMs: 2400 });
              ctx.sfx.play('boom');
            },
          });
          backToWalk(time, 1500);
        } else if (attack === 'summon') {
          ctx.spawnMinion('arroz', enemy.centerX - 36, enemy.centerY + 8);
          ctx.spawnMinion('fideos', enemy.centerX + 36, enemy.centerY + 8);
          ctx.sfx.play('summon');
          backToWalk(time, 1400);
        }
        return;
      }
      if (state === 'walls' && time >= nextAt) {
        sheetWall();
        wavesLeft -= 1;
        nextAt = time + 1500 / pace();
        if (wavesLeft <= 0) backToWalk(time, 1400);
      } else if (state === 'ragu' && time >= nextAt) {
        const a = angleTo(enemy, player);
        for (let i = 0; i < 7; i += 1) {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, a + (Math.random() - 0.5) * 0.9, 110 + Math.random() * 50, 'meatShot', {
            motion: { accel: -70, minSpeed: 45 },
            lifeMs: 2600,
          });
        }
        ctx.sfx.play('shootSpread');
        wavesLeft -= 1;
        nextAt = time + 380;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      }
    },
    onDeath() {
      ctx.killMinions();
    },
  };
}
