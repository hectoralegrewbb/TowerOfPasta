// Jefe del piso 3: El Pollo Congelado. Dos fases.
// Congelado: patina por el cuarto como un tejo dejando hielo, tira anillos de carámbanos con un
// hueco para pasar y sopla escarcha. A la mitad de la vida se le rompe el hielo y, descongelado,
// suma abanicos de plumas que se curvan, llama cubitos y todo va más rápido.
import { angleTo, moveAngle } from './steering.js';

export function polloBoss(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let state = 'walk';
  let until = scene.time.now + 1500;
  let lastAttack = '';
  let thawed = false;
  // estado de cada ataque
  let bounces = 0;
  let lastSign = { x: 0, y: 0 };
  let nextIceAt = 0;
  let wavesLeft = 0;
  let nextWaveAt = 0;
  let nextPuffAt = 0;
  let puffCount = 0;

  const windupFrame = () => (thawed ? 5 : 2);
  const idleAnim = () => (thawed ? 'polloThawed' : def.anim);
  const slideSpeed = () => def.slideSpeed * (thawed ? 1.2 : 1);

  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    enemy.body.setBounce(0, 0);
    enemy.play(idleAnim(), true);
  };

  const startWindup = (time, next, ms) => {
    state = next;
    until = time + ms;
    enemy.anims.stop();
    enemy.setFrame(windupFrame());
  };

  const pickAttack = (time) => {
    const options = ['slide', 'hail', 'breath'];
    if (thawed) {
      options.push('feathers');
      if (ctx.countMinions() < 2) options.push('summon');
    }
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    if (attack === 'slide') startWindup(time, 'slideWindup', 700);
    else if (attack === 'hail') startWindup(time, 'hailWindup', 600);
    else if (attack === 'breath') startWindup(time, 'breathWindup', 550);
    else if (attack === 'feathers') startWindup(time, 'feathersWindup', 500);
    else startWindup(time, 'summonWindup', 500);
    if (attack === 'breath') ctx.sfx.play('steam');
    if (attack === 'feathers' || attack === 'summon') ctx.sfx.play('cluck');
  };

  // Anillo de carambanos con un hueco de 3 lugares: es por donde se pasa.
  const hailRing = () => {
    const count = 16;
    const gap = Math.floor(Math.random() * count);
    const offset = Math.random() * 0.4;
    for (let i = 0; i < count; i += 1) {
      const fromGap = (i - gap + count) % count;
      if (fromGap < 3) continue;
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, offset + (i / count) * Math.PI * 2, def.shotSpeed, 'iceShard');
    }
    ctx.sfx.play('crack');
  };

  const featherFan = (wave) => {
    const base = angleTo(enemy, ctx.player);
    const curve = wave % 2 ? 0.55 : -0.55;
    for (let i = 0; i < 7; i += 1) {
      const t = i / 6 - 0.5;
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, base + t * 1.3 - curve * 0.6, 92, 'feather', {
        motion: { curve, spin: 5 },
        lifeMs: 3200,
      });
    }
    ctx.sfx.play('puff');
  };

  // A la mitad de la vida se rompe el bloque de hielo: aviso grande y anillo de esquirlas.
  const shatter = (time) => {
    thawed = true;
    state = 'shatter';
    until = time + 1100;
    enemy.body.setVelocity(0, 0);
    enemy.body.setBounce(0, 0);
    enemy.anims.stop();
    enemy.setFrame(2);
    ctx.effects.shake(0.008, 900);
    ctx.sfx.play('freeze');
  };

  const finishShatter = (time) => {
    for (let i = 0; i < 20; i += 1) {
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, (i / 20) * Math.PI * 2, 70 + (i % 2) * 30, 'iceShard', {
        motion: { accel: -40, minSpeed: 40 },
      });
    }
    ctx.effects.burst(enemy.centerX, enemy.centerY - 12, 0xbfe8ff, 30);
    ctx.effects.floatText(enemy.centerX, enemy.centerY - 40, '¡SE DESCONGELO!', '#ff9a8a', 10);
    ctx.effects.shake(0.014, 260);
    ctx.sfx.play('crack');
    ctx.sfx.play('cluck');
    backToWalk(time, 900);
  };

  return {
    update(time) {
      const player = ctx.player;
      if (!thawed && enemy.hp < enemy.maxHp * 0.5 && state !== 'shatter') {
        shatter(time);
        return;
      }
      if (state === 'shatter') {
        enemy.x += Math.sin(time / 14) * 0.8;
        if (time > until) finishShatter(time);
        return;
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player), def.speed * (thawed ? 1.4 : 1));
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      if (state.endsWith('Windup')) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 16) * 0.6; // tiembla antes de atacar: es el aviso
        if (time < until) return;
        if (state === 'slideWindup') {
          state = 'slide';
          until = time + 3200;
          bounces = 0;
          const a = angleTo(enemy, player);
          lastSign = { x: Math.sign(Math.cos(a)), y: Math.sign(Math.sin(a)) };
          enemy.body.setBounce(1, 1);
          moveAngle(enemy, a, slideSpeed());
          ctx.sfx.play('slide');
        } else if (state === 'hailWindup') {
          state = 'hail';
          wavesLeft = thawed ? 3 : 2;
          nextWaveAt = time;
        } else if (state === 'breathWindup') {
          state = 'breath';
          until = time + (thawed ? 1700 : 1400);
          nextPuffAt = time;
          puffCount = 0;
        } else if (state === 'feathersWindup') {
          state = 'feathers';
          wavesLeft = 3;
          nextWaveAt = time;
        } else if (state === 'summonWindup') {
          ctx.spawnMinion('cubito', enemy.centerX - 30, enemy.centerY + 8);
          ctx.spawnMinion('cubito', enemy.centerX + 30, enemy.centerY + 8);
          ctx.sfx.play('summon');
          backToWalk(time, 1400);
        }
        return;
      }
      if (state === 'slide') {
        // patina como un tejo: rebota en las paredes y va dejando hielo
        const v = enemy.body.velocity;
        const sign = { x: Math.sign(v.x), y: Math.sign(v.y) };
        const flipped = (lastSign.x && sign.x && sign.x !== lastSign.x) || (lastSign.y && sign.y && sign.y !== lastSign.y);
        lastSign = sign;
        if (flipped) {
          bounces += 1;
          ctx.effects.shake(0.005, 90);
          ctx.sfx.play('bossSlam');
        }
        const len = Math.hypot(v.x, v.y) || 1;
        enemy.body.setVelocity((v.x / len) * slideSpeed(), (v.y / len) * slideSpeed());
        if (time > nextIceAt) {
          nextIceAt = time + 170;
          ctx.hazards.ice(enemy.x, enemy.y - 4);
        }
        if (bounces >= (thawed ? 4 : 3) || time > until) {
          enemy.body.setVelocity(0, 0);
          backToWalk(time, 1300);
        }
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state === 'hail' && time >= nextWaveAt) {
        hailRing();
        wavesLeft -= 1;
        nextWaveAt = time + 430;
        if (wavesLeft <= 0) backToWalk(time, 1400);
      } else if (state === 'breath') {
        // soplido de escarcha hacia vos, con algun carambano mezclado (ese si duele)
        if (time >= nextPuffAt) {
          puffCount += 1;
          const a = angleTo(enemy, player) + (Math.random() - 0.5) * 0.6;
          if (puffCount % 4 === 0) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, a, 105, 'iceShard');
          else ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, a, 125, 'frostFlake', { effect: 'frost', lifeMs: 1600 });
          nextPuffAt = time + 85;
        }
        if (time > until) backToWalk(time, 1300);
      } else if (state === 'feathers' && time >= nextWaveAt) {
        featherFan(wavesLeft);
        wavesLeft -= 1;
        nextWaveAt = time + 480;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      }
    },
    onDeath() {
      enemy.body.setBounce(0, 0);
      ctx.killMinions();
    },
  };
}
