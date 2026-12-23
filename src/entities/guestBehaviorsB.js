// Comensales nuevos de los pisos 5 a 8. Cada uno tiene un ataque propio que se ve venir.
import { angleTo, distTo, moveAngle, chaseAngle } from './steering.js';
import { guideLine } from './bakeryBehaviors.js';
import { attackCycle, keepRange, ring } from './guestSteps.js';

// Roquefort: te sigue despacio dejando nubes de olor que cierran el paso un rato.
function stinker(enemy, ctx) {
  const { def } = enemy;
  let nextCloudAt = enemy.scene.time.now + 1000;
  return attackCycle(enemy, ctx, {
    walk: (time) => {
      moveAngle(enemy, chaseAngle(enemy, ctx.player, time), def.speed);
      if (time < nextCloudAt) return;
      nextCloudAt = time + def.cloudEveryMs;
      ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, Math.random() * Math.PI * 2, 5, 'stink', { lifeMs: 2600 });
    },
    attack: () => { // eructo: cuatro nubes que avanzan lento hacia vos
      const a = angleTo(enemy, ctx.player);
      [-0.6, -0.2, 0.2, 0.6].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, a + s, def.shotSpeed, 'stink', { lifeMs: 2400 }));
      ctx.sfx.play('steam');
    },
  });
}

// Champan: se agita, salta el corcho y sale propulsado hacia vos regando espuma para atras.
function rocketBottle(enemy, ctx) {
  const { def } = enemy;
  let heading = 0;
  let nextAt = 0;
  return attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 90, 150),
    warn: () => ctx.sfx.play('fuse'),
    attack: () => {
      heading = angleTo(enemy, ctx.player);
      ctx.sfx.play('pop');
      return def.flyMs;
    },
    during: (time, delta) => {
      heading = Phaser.Math.Angle.RotateTo(heading, angleTo(enemy, ctx.player), 1.1 * Math.min(0.05, delta / 1000));
      moveAngle(enemy, heading, def.flySpeed);
      if (time > nextAt) {
        nextAt = time + 85;
        [-1, 1].forEach((side) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, heading + Math.PI + side * (0.25 + Math.random() * 0.5), 60 + Math.random() * 60, 'bubble', { lifeMs: 1100 }));
      }
      const b = enemy.body.blocked;
      return !(b.left || b.right || b.up || b.down);
    },
  });
}

// Pickles: tira tres pepinitos que rebotan por todo el cuarto.
function pickleTosser(enemy, ctx) {
  const { def } = enemy;
  return attackCycle(enemy, ctx, {
    walk: (time) => keepRange(enemy, ctx.player, 90, 150, Math.sin(time / 1900) > 0 ? 1 : -1),
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      [-0.7, 0, 0.7].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, a + s, def.shotSpeed, 'pickle', { bounces: 3, lifeMs: 4200, motion: { spin: 7 } }));
      ctx.sfx.play('lid');
    },
  });
}

// Galletita de agua: camina en linea recta, dobla en angulo recto y suelta migas a los costados.
// Al romperse quedan dos mitades que hacen lo mismo mas rapido.
function marcher(enemy, ctx) {
  const { def } = enemy;
  let heading = 0;
  let turnAt = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const b = enemy.body.blocked;
      const stuck = b.left || b.right || b.up || b.down;
      if (time > turnAt || (stuck && time > turnAt - def.turnMs + 200)) {
        const dx = ctx.player.centerX - enemy.centerX;
        const dy = ctx.player.centerY - enemy.centerY;
        // alterna los ejes para acercarse en escalera; trabada, prueba el otro lado
        const wasVertical = Math.abs(Math.sin(heading)) > 0.5;
        heading = wasVertical ? (dx >= 0 ? 0 : Math.PI) : (dy >= 0 ? Math.PI / 2 : -Math.PI / 2);
        turnAt = time + def.turnMs;
        if (def.crumbs && !ctx.player.isDead) {
          [-1, 1].forEach((side) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, heading + (side * Math.PI) / 2, def.shotSpeed, 'crumb', { lifeMs: 1500 }));
          ctx.sfx.play('clack');
        }
      }
      moveAngle(enemy, heading, def.speed);
    },
    onDeath() {
      if (!def.splitInto || enemy.quiet) return;
      [-1, 1].forEach((side) => ctx.spawnMinion(def.splitInto, enemy.x + side * 9, enemy.y + 1));
      ctx.sfx.play('crack');
    },
  };
}

// Provoleta: tira una hebra de queso. Si te engancha no duele, pero te trae hasta ella y ahi salpica.
function cheeseHook(enemy, ctx) {
  const { def } = enemy;
  let guide = null;
  let angle = 0;
  const dropGuide = () => {
    if (guide) guide.destroy();
    guide = null;
  };
  const splash = () => {
    if (!enemy.active || enemy.isDead) return;
    ring(ctx, enemy.centerX, enemy.centerY, 7, def.shotSpeed, 'cheeseBit', { lifeMs: 900 });
    ctx.sfx.play('splat');
  };
  const pull = (player) => {
    const back = Phaser.Math.Angle.Between(player.centerX, player.centerY, enemy.centerX, enemy.centerY);
    const reach = Math.max(0, distTo(player, enemy) - 26);
    player.knock(back, 300, (reach / 300) * 1000);
    ctx.effects.floatText(player.centerX, player.centerY - 24, '¡ENGANCHADO!', '#ffd86a');
    ctx.sfx.play('stretch');
    enemy.scene.time.delayedCall(620, splash); // tiempo de sobra para salir con el dash
  };
  const cycle = attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 80, 130),
    warn: () => {
      guide = guideLine(enemy.scene, 0xffd86a);
    },
    attack: () => {
      dropGuide();
      // cinco bolitas seguidas dibujan la hebra; la primera que toca engancha
      let hooked = false;
      for (let i = 0; i < 5; i += 1) {
        enemy.scene.time.delayedCall(i * 40, () => {
          if (!enemy.active || enemy.isDead) return;
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angle, def.hookSpeed, 'cheeseHook', {
            lifeMs: 900,
            onTouch: (player) => {
              if (hooked || !enemy.active || enemy.isDead) return;
              hooked = true;
              pull(player);
            },
          });
        });
      }
      ctx.sfx.play('lunge');
      return 500;
    },
    during: () => enemy.body.setVelocity(0, 0),
  });
  return {
    update(time, delta) {
      cycle.update(time, delta);
      if (!guide) return;
      angle = angleTo(enemy, ctx.player);
      guide.draw(enemy.centerX, enemy.centerY, angle, 150, time);
    },
    onDeath: dropGuide,
  };
}

// Choclo: se calienta y revienta en pochoclos que llueven alrededor tuyo (cada uno con su marca).
function popcorn(enemy, ctx) {
  const { def } = enemy;
  const land = (x, y) => {
    const p = ctx.player;
    ctx.sfx.play('pop');
    ctx.effects.splat(x, y, 0xfff6e8, 4);
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 12 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
  };
  return attackCycle(enemy, ctx, {
    walk: (time) => keepRange(enemy, ctx.player, 90, 160, Math.sin(time / 1500) > 0 ? 1 : -1),
    warn: () => ctx.sfx.play('fuse'),
    attack: () => {
      const p = ctx.player;
      for (let i = 0; i < def.kernels; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const r = i === 0 ? 0 : 24 + Math.random() * 44;
        ctx.telegraphs.mortar(enemy.centerX, enemy.centerY - 8, p.x + Math.cos(a) * r, p.y - 2 + Math.sin(a) * r * 0.8, 'popcorn', { flightMs: 850 + i * 110, height: 80, onLand: land });
      }
      ctx.sfx.play('seedBurst');
      return 400;
    },
    during: () => enemy.body.setVelocity(0, 0),
  });
}

// Factura vencida: escapa y te manda intereses que te persiguen un rato.
function homingMail(enemy, ctx) {
  const { def } = enemy;
  return attackCycle(enemy, ctx, {
    walk: () => keepRange(enemy, ctx.player, 105, 165),
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      [-0.9, 0.9].forEach((s) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, a + s, def.shotSpeed, 'invoice', { motion: { home: 1.7 }, lifeMs: 2800 }));
      ctx.effects.floatText(enemy.centerX, enemy.centerY - 20, 'VENCIDA', '#e63946');
      ctx.sfx.play('paper');
    },
  });
}

// Empanada secretaria: teclea renglones enteros que avanzan hacia vos, con un espacio para pasar.
function typist(enemy, ctx) {
  const { def } = enemy;
  return attackCycle(enemy, ctx, {
    walk: (time) => keepRange(enemy, ctx.player, 100, 160, Math.sin(time / 1700) > 0 ? 1 : -1),
    attack: () => {
      const a = angleTo(enemy, ctx.player);
      const side = { x: Math.cos(a + Math.PI / 2), y: Math.sin(a + Math.PI / 2) };
      const gap = 1 + Math.floor(Math.random() * (def.letters - 3));
      for (let i = 0; i < def.letters; i += 1) {
        if (i === gap || i === gap + 1) continue;
        const off = (i - (def.letters - 1) / 2) * 13;
        enemy.scene.time.delayedCall(i * 45, () => {
          if (!enemy.active || enemy.isDead) return;
          // salen de a una pero la fila queda pareja: las ultimas arrancan mas adelante
          const lead = (i * 45 * def.shotSpeed) / 1000;
          ctx.combat.fireEnemy(enemy.centerX + side.x * off + Math.cos(a) * lead, enemy.centerY + side.y * off + Math.sin(a) * lead, a, def.shotSpeed, 'letter');
          ctx.sfx.play('typeKey');
        });
      }
      return def.letters * 45 + 150;
    },
    during: () => enemy.body.setVelocity(0, 0),
  });
}

export const guestBehaviorsB = { stinker, rocketBottle, pickleTosser, marcher, cheeseHook, popcorn, homingMail, typist };
