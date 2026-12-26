// Comensales nuevos de los pisos 1 a 4. Cada uno tiene un ataque propio que se ve venir.
import { angleTo, distTo, moveAngle, chaseAngle, roomCenter } from './steering.js';
import { guideLine } from './bakeryBehaviors.js';
import { attackCycle, keepRange, ring } from './guestSteps.js';

// Aceituna: salta de a saltitos para acomodarse. Para atacar se infla (se le ve el carozo en la
// boca), lo escupe hacia vos y el carozo explota al chocar con algo (pared, mueble o vos).
// Despues queda hueca un rato: se aleja a los saltos hasta que le crece otro. Es su ventana.
function pitSpitter(enemy, ctx) {
  const { def } = enemy;
  let hop = null;
  let nextHopAt = enemy.scene.time.now + 500 + Math.random() * 600;
  let hollowUntil = 0;
  const hollow = (time) => time < hollowUntil;
  const land = () => {
    hop = null;
    enemy.contactDamage = def.contactDamage;
    enemy.body.setVelocity(0, 0);
    ctx.effects.dust(enemy.x, enemy.y, 3);
  };
  const startHop = (time) => {
    const p = ctx.player;
    const d = distTo(enemy, p);
    // hueca: se aleja; con carozo: se acomoda a media distancia, de costado
    const away = hollow(time) || d < 60;
    const a = angleTo(enemy, p) + (away ? Math.PI : d > 130 ? 0 : (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2) + (Math.random() - 0.5) * 0.6;
    const c = roomCenter(enemy);
    const tx = Phaser.Math.Clamp(enemy.centerX + Math.cos(a) * 48, c.centerX - 140, c.centerX + 140);
    const ty = Phaser.Math.Clamp(enemy.centerY + Math.sin(a) * 40, c.centerY - 66, c.centerY + 72);
    moveAngle(enemy, Phaser.Math.Angle.Between(enemy.centerX, enemy.centerY, tx, ty), def.jumpSpeed);
    enemy.contactDamage = 0; // en el aire pasa por encima tuyo
    hop = { until: time + def.jumpMs };
    nextHopAt = time + def.jumpMs + def.hopEveryMs * (0.7 + Math.random() * 0.6);
    enemy.scene.tweens.add({ targets: enemy, scaleX: 0.85, scaleY: 1.3, duration: def.jumpMs / 2, yoyo: true });
    ctx.sfx.play('scoop');
  };
  const regrow = () => {
    enemy.play(def.anim, true);
    ctx.effects.splat(enemy.centerX, enemy.y - 12, 0x7fae3a, 3);
    ctx.sfx.play('pop');
  };
  return attackCycle(enemy, ctx, {
    walk: (time) => {
      if (hop) {
        if (time >= hop.until || enemy.body.blocked.left || enemy.body.blocked.right || enemy.body.blocked.up || enemy.body.blocked.down) land();
        return;
      }
      enemy.body.setVelocity(0, 0);
      if (hollowUntil && !hollow(time)) {
        hollowUntil = 0;
        regrow();
      }
      if (hollow(time)) {
        enemy.anims.stop();
        enemy.setFrame(3);
      }
      if (time > nextHopAt) startHop(time);
    },
    canStart: (time) => !hop && !hollow(time),
    attack: (time) => {
      const p = ctx.player;
      const aim = { centerX: p.centerX + p.body.velocity.x * 0.18, centerY: p.centerY + p.body.velocity.y * 0.18 };
      const a = angleTo(enemy, aim);
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 2, a, def.shotSpeed, 'carozo', {
        anim: 'carozoSpin',
        lifeMs: 1700,
        onEnd: (x, y) => ctx.combat.enemyBlast(x, y, { radius: 16, owner: enemy, enemyDamage: 2, shards: 5 }),
      });
      enemy.knock(a + Math.PI, 90, 160); // el escupitajo la empuja para atras
      enemy.setFrame(3);
      hollowUntil = time + def.hollowMs;
      ctx.effects.splat(enemy.centerX, enemy.centerY - 2, 0x7fae3a, 4);
      ctx.sfx.play('lunge');
      return 220;
    },
  });
}

// Gruyere: se planta y tira por los agujeros, cuatro chorros en cruz que giran despacio.
function sprinkler(enemy, ctx) {
  const { def } = enemy;
  let spin = 0;
  let dir = 1;
  let nextAt = 0;
  return attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 60, 120, dir),
    attack: () => {
      spin = angleTo(enemy, ctx.player) + Math.PI / 4; // arranca apuntando a los costados: hay lugar
      dir *= -1;
      return def.sprayMs;
    },
    during: (time) => {
      enemy.body.setVelocity(0, 0);
      if (time < nextAt) return;
      nextAt = time + 170;
      spin += 0.17 * dir;
      for (let i = 0; i < 4; i += 1) ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 3, spin + (i * Math.PI) / 2, def.shotSpeed, 'cheeseBit', { lifeMs: 2200 });
      ctx.sfx.play('puff');
    },
  });
}

// Papas fritas: van de a dos, corren de costado y tiran tres dardos con ketchup al hilo.
let friesSide = 1;
function dartThrower(enemy, ctx) {
  const { def } = enemy;
  friesSide *= -1;
  const side = friesSide;
  let left = 0;
  let nextAt = 0;
  return attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 75, 125, side),
    attack: () => {
      left = 3;
      return 420;
    },
    during: (time) => {
      enemy.body.setVelocity(0, 0);
      if (!left || time < nextAt) return;
      nextAt = time + 120;
      left -= 1;
      const bullet = ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, angleTo(enemy, ctx.player), def.shotSpeed, 'fry');
      if (bullet) bullet.setRotation(Math.atan2(bullet.body.velocity.y, bullet.body.velocity.x));
      ctx.sfx.play('shootRapid');
    },
  });
}

// Cabeza de ajo: siembra dientes que quedan de mina y, al morir, se desarma en tres que corren.
function cloveSower(enemy, ctx) {
  const { def } = enemy;
  const cycle = attackCycle(enemy, ctx, {
    walk: (time) => moveAngle(enemy, chaseAngle(enemy, ctx.player, time) + Math.sin(time / 500) * 0.8, def.speed),
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      [-0.55, 0, 0.55].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, a + s, 125, 'clove', { motion: { accel: -120, minSpeed: 0 }, lifeMs: 3000 }));
      ctx.sfx.play('seedBurst');
    },
  });
  return {
    ...cycle,
    onDeath() {
      if (enemy.quiet) return;
      [-1, 0, 1].forEach((side) => ctx.spawnMinion('dienteAjo', enemy.x + side * 11, enemy.y + (side ? 0 : 6)));
      ctx.sfx.play('crack');
    },
  };
}

// Merluza: se pone en tu misma fila o columna, avisa con la linea y cruza el cuarto de punta a
// punta dejando hielo.
function sweeper(enemy, ctx) {
  const { def } = enemy;
  let guide = null;
  let angle = 0;
  let nextIceAt = 0;
  const lined = () => Math.min(Math.abs(ctx.player.centerX - enemy.centerX), Math.abs(ctx.player.centerY - enemy.centerY)) < 10;
  const dropGuide = () => {
    if (guide) guide.destroy();
    guide = null;
  };
  const cycle = attackCycle(enemy, ctx, {
    walk: () => {
      const dx = ctx.player.centerX - enemy.centerX;
      const dy = ctx.player.centerY - enemy.centerY;
      if (Math.abs(dx) > Math.abs(dy)) enemy.body.setVelocity(Math.sign(dx) * def.speed * 0.2, Math.sign(dy) * def.speed);
      else enemy.body.setVelocity(Math.sign(dx) * def.speed, Math.sign(dy) * def.speed * 0.2);
    },
    canStart: lined,
    warn: () => {
      angle = Math.round(angleTo(enemy, ctx.player) / (Math.PI / 2)) * (Math.PI / 2);
      guide = guideLine(enemy.scene, 0xbfe8ff);
    },
    attack: () => {
      dropGuide();
      ctx.sfx.play('slide');
      return 1500;
    },
    during: (time) => {
      moveAngle(enemy, angle, def.dashSpeed);
      if (time > nextIceAt) {
        nextIceAt = time + 190;
        ctx.hazards.ice(enemy.x, enemy.y);
      }
      const b = enemy.body.blocked;
      return !(b.left || b.right || b.up || b.down);
    },
  });
  return {
    update(time, delta) {
      cycle.update(time, delta);
      if (guide) guide.draw(enemy.centerX, enemy.centerY, angle, 260, time);
    },
    onDeath: dropGuide,
  };
}

// Palito de agua: se derrite, desaparece y se vuelve a congelar cerca tuyo (la marca avisa donde).
function melter(enemy, ctx) {
  const { def } = enemy;
  const spot = () => {
    const c = roomCenter(enemy);
    const a = Math.random() * Math.PI * 2;
    const x = Phaser.Math.Clamp(ctx.player.x + Math.cos(a) * 58, c.centerX - 135, c.centerX + 135);
    const y = Phaser.Math.Clamp(ctx.player.y + Math.sin(a) * 46, c.centerY - 62, c.centerY + 72);
    return ctx.pickups.freeSpot(x, y);
  };
  return attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 80, 140),
    attack: () => {
      const to = spot();
      enemy.body.enable = false;
      ctx.hazards.ice(enemy.x, enemy.y);
      ctx.effects.splat(enemy.centerX, enemy.centerY, 0xff5a7a, 8);
      enemy.scene.tweens.add({ targets: enemy, scaleY: 0.1, alpha: 0, duration: 200 });
      ctx.telegraphs.marker(to.x, to.y, def.hiddenMs);
      ctx.sfx.play('splat');
      enemy.scene.time.delayedCall(def.hiddenMs, () => {
        if (!enemy.active || enemy.isDead) return;
        enemy.body.enable = true;
        enemy.body.reset(to.x, to.y);
        enemy.setScale(1).setAlpha(1);
        ring(ctx, enemy.centerX, enemy.centerY, def.flakes, 66, 'frostFlake', { effect: 'frost', lifeMs: 1300 });
        ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angleTo(enemy, ctx.player), def.shotSpeed, 'iceShard');
        ctx.sfx.play('freeze');
      });
      return def.hiddenMs + 250;
    },
  });
}

// Churro: apunta y larga un chorro de dulce de leche que deja un camino pegajoso.
function syrupLine(enemy, ctx) {
  const { def } = enemy;
  return attackCycle(enemy, ctx, {
    walk: (time) => keepRange(enemy, ctx.player, 85, 145, Math.sin(time / 1600) > 0 ? 1 : -1),
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      [38, 72, 106, 140].forEach((reach) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 5, a, def.shotSpeed, 'dulce', {
        lifeMs: (reach / def.shotSpeed) * 1000,
        onEnd: (x, y) => ctx.hazards.dulce(x, y),
      }));
      ctx.sfx.play('splat');
    },
  });
}

// Tortita negra: rueda por el borde del cuarto y tira granas hacia adentro. Si se traba, pega la vuelta.
function perimeter(enemy, ctx) {
  const { def } = enemy;
  const corners = () => {
    const c = roomCenter(enemy);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => ({ centerX: c.centerX + sx * 132, centerY: c.centerY + sy * 62 }));
  };
  let goal = Math.floor(Math.random() * 4);
  let dir = Math.random() < 0.5 ? 1 : -1;
  let turnAt = 0;
  return attackCycle(enemy, ctx, {
    walk: (time) => {
      const target = corners()[goal];
      moveAngle(enemy, angleTo(enemy, target), def.speed);
      const b = enemy.body.blocked;
      if (distTo(enemy, target) < 10) goal = (goal + dir + 4) % 4;
      else if ((b.left || b.right || b.up || b.down) && time > turnAt) {
        turnAt = time + 700;
        dir *= -1;
        goal = (goal + dir + 4) % 4;
      }
    },
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      [-0.22, 0, 0.22].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, a + s, def.shotSpeed, 'crumb'));
      ctx.sfx.play('seedBurst');
    },
  });
}

export const guestBehaviorsA = { pitSpitter, sprinkler, dartThrower, cloveSower, sweeper, melter, syrupLine, perimeter };
