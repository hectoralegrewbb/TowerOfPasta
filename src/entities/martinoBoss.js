// Jefe final (piso 8): Don Martino. Primero pelea en persona: tira contratos en abanico y
// pagares que caen del techo, y llama a sus raviolis guardia. A la mitad de la vida se sube a
// la Maquina de Pasta: dos chorros de fideos que barren el cuarto girando, espiral de mono
// (farfalle), embestida de la maquina y mas raviolis.
import { angleTo, moveAngle } from './steering.js';

export function martinoBoss(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let state = 'walk';
  let until = scene.time.now + 1500;
  let lastAttack = '';
  let machine = false;
  let wavesLeft = 0;
  let nextAt = 0;
  let sweep = null;
  let spiral = 0;
  let chargeAngle = 0;

  const restAnim = () => enemy.play(machine ? 'machineCrank' : def.anim, true);
  const backToWalk = (time, ms) => {
    state = 'walk';
    until = time + ms;
    restAnim();
  };
  const windup = (time, next, ms) => {
    state = next;
    until = time + ms;
    enemy.anims.stop();
    enemy.setFrame(2);
  };

  const pagareLand = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 13 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    [0, 1, 2, 3, 4, 5].forEach((i) => ctx.combat.fireEnemy(x, y, (i / 6) * Math.PI * 2, 70, 'contract', { lifeMs: 900 }));
    ctx.sfx.play('splat');
  };

  const enterMachine = (time) => {
    machine = true;
    state = 'toMachine';
    until = time + 1300;
    enemy.body.setVelocity(0, 0);
    ctx.effects.floatText(enemy.centerX, enemy.centerY - 36, '¡A LA MAQUINA!', '#ffd23f', 10);
    ctx.effects.shake(0.012, 900);
    ctx.sfx.play('bossRoar');
    ctx.killMinions();
  };

  const finishMachine = (time) => {
    ctx.effects.poof(enemy.x, enemy.y - 20);
    ctx.effects.burst(enemy.centerX, enemy.centerY, 0xc7ced8, 30);
    enemy.setTexture('pastaMachine', 0);
    enemy.body.setSize(def.machineBody.w, def.machineBody.h).setOffset(def.machineBody.offsetX, def.machineBody.offsetY);
    ctx.sfx.play('bossSlam');
    backToWalk(time, 1000);
  };

  const pickAttack = (time) => {
    const options = machine ? ['extrude', 'spiral', 'charge'] : ['contracts', 'pagares'];
    if (ctx.countMinions() < 2) options.push('summon');
    const choices = options.filter((o) => o !== lastAttack);
    const attack = choices[Math.floor(Math.random() * choices.length)];
    lastAttack = attack;
    windup(time, `${attack}Windup`, attack === 'charge' ? 750 : 600);
    if (attack === 'extrude' || attack === 'spiral') ctx.sfx.play('steam');
  };

  return {
    update(time) {
      const player = ctx.player;
      if (!machine && enemy.hp < enemy.maxHp * def.machineAt) {
        enterMachine(time);
        return;
      }
      if (state === 'toMachine') {
        enemy.x += Math.sin(time / 14) * 0.8;
        if (time > until) finishMachine(time);
        return;
      }
      if (state === 'walk') {
        moveAngle(enemy, angleTo(enemy, player) + (machine ? 0 : Math.sin(time / 500) * 0.8), def.speed * (machine ? 0.8 : 1));
        if (time > until && !player.isDead) pickAttack(time);
        return;
      }
      if (state.endsWith('Windup')) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 16) * 0.6;
        if (time < until) return;
        const attack = state.replace('Windup', '');
        if (attack === 'contracts') {
          state = 'contracts';
          wavesLeft = 3;
          nextAt = time;
        } else if (attack === 'pagares') {
          for (let i = 0; i < 5; i += 1) {
            const tx = player.x + (i === 0 ? 0 : (Math.random() - 0.5) * 140);
            const ty = player.y - 2 + (i === 0 ? 0 : (Math.random() - 0.5) * 90);
            scene.time.delayedCall(i * 150, () => !enemy.isDead && ctx.telegraphs.mortar(tx, ty - 150, tx, ty, 'contract', { flightMs: 850, height: 0, onLand: pagareLand }));
          }
          backToWalk(time, 1500);
        } else if (attack === 'summon') {
          ctx.spawnMinion('ravioli', enemy.centerX - 34, enemy.centerY + 6);
          ctx.spawnMinion(machine ? 'ravioli' : 'taza', enemy.centerX + 34, enemy.centerY + 6);
          ctx.sfx.play('summon');
          backToWalk(time, 1300);
        } else if (attack === 'extrude') {
          state = 'extrude';
          sweep = { start: time, from: angleTo(enemy, player) };
          nextAt = time;
        } else if (attack === 'spiral') {
          state = 'spiral';
          until = time + 2600;
          spiral = Math.random() * Math.PI;
          nextAt = time;
        } else if (attack === 'charge') {
          state = 'charge';
          until = time + 1300;
          chargeAngle = angleTo(enemy, player);
          enemy.play('machineCrank', true);
        }
        return;
      }
      if (state === 'charge') {
        moveAngle(enemy, chargeAngle, def.chargeSpeed);
        const b = enemy.body.blocked;
        if (b.left || b.right || b.up || b.down || time > until) {
          enemy.body.setVelocity(0, 0);
          for (let i = 0; i < 12; i += 1) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, (i / 12) * Math.PI * 2, 85, 'contract');
          ctx.effects.shake(0.012, 220);
          ctx.sfx.play('bossSlam');
          backToWalk(time, 1300);
        }
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (state === 'contracts' && time >= nextAt) {
        const a = angleTo(enemy, player);
        for (let i = 0; i < 5; i += 1) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 10, a + (i / 4 - 0.5) * 0.9, 120, 'contract');
        ctx.sfx.play('puff');
        wavesLeft -= 1;
        nextAt = time + 420;
        if (wavesLeft <= 0) backToWalk(time, 1300);
      } else if (state === 'extrude') {
        // dos chorros de fideos que salen de la boca de la maquina y barren girando en sentidos opuestos
        if (time >= nextAt) {
          nextAt = time + 70;
          const t = (time - sweep.start) / 1000;
          [1, -1].forEach((dir) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 6, sweep.from + dir * t * 1.5, 160, 'spaghetti'));
        }
        if (time - sweep.start > 2500) backToWalk(time, 1300);
      } else if (state === 'spiral') {
        if (time >= nextAt) {
          nextAt = time + 150;
          for (let k = 0; k < 5; k += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 8, spiral + (k / 5) * Math.PI * 2, 80, 'farfalle', { motion: { curve: 0.25 } });
          }
          spiral += 0.23;
        }
        if (time > until) backToWalk(time, 1300);
      }
    },
    onDeath() {
      ctx.killMinions();
      if (machine) enemy.setFrame(3);
    },
  };
}
