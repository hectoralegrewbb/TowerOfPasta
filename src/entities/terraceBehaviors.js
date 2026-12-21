// Comportamientos del piso 7 (La Terraza): paloma que te roba propinas, chorizo que escupe grasa
// que se prende fuego en el piso y morron que tira llamas como un soplete.
import { angleTo, distTo, moveAngle, keepInside } from './steering.js';

// Paloma glotona: revolotea cerca y cada tanto se tira en picada. Si te toca te roba propinas
// y se escapa; si la bajas, las suelta (con una de yapa). Sin propinas, te picotea.
function pigeon(enemy, ctx) {
  const { def } = enemy;
  let state = 'flutter';
  let until = enemy.scene.time.now + 1500 + Math.random() * 900;
  let anchor = Math.random() * Math.PI * 2;
  let nextAnchorAt = 0;
  let swoopAngle = 0;
  let loot = 0;
  let touchedAt = 0;
  return {
    onTouch() {
      const time = enemy.scene.time.now;
      const p = ctx.player;
      if (time - touchedAt < 900 || p.isDead || p.isDashing) return;
      touchedAt = time;
      if (p.coins > 0 && !loot) {
        loot = Math.min(def.steals, p.coins);
        p.coins -= loot;
        ctx.effects.floatText(p.x, p.y - 26, `-${loot}`, '#ff9a8a');
        ctx.sfx.play('cluck');
        enemy.play('palomaLoaded', true);
        state = 'flee';
        until = time + 2600;
      } else if (p.hurt(1, enemy.centerX, enemy.centerY)) {
        ctx.combat.onPlayerHurt();
      }
    },
    update(time) {
      const player = ctx.player;
      if (enemy.isKnocked()) return;
      if (state === 'flutter') {
        if (time > nextAnchorAt) {
          anchor += (Math.random() - 0.5) * 2.4;
          nextAnchorAt = time + 900;
        }
        const tx = player.centerX + Math.cos(anchor) * 70;
        const ty = player.centerY + Math.sin(anchor) * 50;
        moveAngle(enemy, Phaser.Math.Angle.Between(enemy.centerX, enemy.centerY, tx, ty) + Math.sin(time / 120) * 0.5, def.speed);
        if (time > until && !player.isDead) {
          state = 'windup';
          until = time + 380;
          enemy.anims.stop();
          enemy.setFrame(2);
        }
      } else if (state === 'windup') {
        enemy.body.setVelocity(0, 0);
        swoopAngle = angleTo(enemy, player);
        if (time > until) {
          state = 'swoop';
          until = time + 520;
          ctx.sfx.play('lunge');
        }
      } else if (state === 'swoop') {
        moveAngle(enemy, swoopAngle, def.swoopSpeed);
        if (time > until) {
          state = 'flutter';
          until = time + 2200 + Math.random() * 900;
          enemy.play(loot ? 'palomaLoaded' : def.anim, true);
        }
      } else if (state === 'flee') {
        moveAngle(enemy, keepInside(enemy, angleTo(enemy, player) + Math.PI + Math.sin(time / 150) * 0.4), def.swoopSpeed * 0.7);
        if (time > until) {
          state = 'flutter';
          until = time + 2600;
        }
      }
    },
    onDeath() {
      if (!loot || enemy.quiet) return;
      for (let i = 0; i <= loot; i += 1) ctx.pickups.spawnLoot('coin', enemy.x + (i - loot / 2) * 8, enemy.y, enemy.x, enemy.y - 10);
    },
  };
}

// Chorizo parrillero: se infla y escupe dos gotas de grasa que caen donde estas
// (marca en el piso) y quedan prendidas fuego un rato.
function greaseSpitter(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 1200 + Math.random() * 900;
  let windupUntil = 0;
  const land = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 12 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    ctx.hazards.fire(x, y);
    ctx.sfx.play('fuse');
  };
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          const lead = { x: player.body.velocity.x * 0.5, y: player.body.velocity.y * 0.5 };
          ctx.telegraphs.mortar(enemy.centerX, enemy.centerY - 4, player.x, player.y - 2, 'grease', { flightMs: 800, onLand: land });
          ctx.telegraphs.mortar(enemy.centerX, enemy.centerY - 4, player.x + lead.x, player.y - 2 + lead.y, 'grease', { flightMs: 950, onLand: land });
          ctx.sfx.play('splat');
          enemy.play(def.anim, true);
          nextAt = time + def.shotEveryMs;
        }
        return;
      }
      const d = distTo(enemy, player);
      const a = angleTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, d < 90 ? a + Math.PI : d > 150 ? a : a + Math.PI / 2), def.speed);
      if (time > nextAt && !player.isDead) {
        windupUntil = time + 420;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

// Morron asado: se acerca, tiembla y larga un chorro de llamas cortito que gira despacio hacia vos.
function flamethrower(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1200 + Math.random() * 800;
  let aim = 0;
  let nextFlameAt = 0;
  return {
    update(time, delta = 16) {
      const player = ctx.player;
      const dt = Math.min(0.05, delta / 1000);
      if (state === 'walk') {
        if (enemy.isKnocked()) return;
        const d = distTo(enemy, player);
        moveAngle(enemy, keepInside(enemy, angleTo(enemy, player) + (d < 60 ? Math.PI : 0)), d > 70 ? def.speed : 0);
        if (time > until && d < 130 && !player.isDead) {
          state = 'windup';
          until = time + 520;
          aim = angleTo(enemy, player);
          enemy.anims.stop();
          enemy.setFrame(2);
          ctx.sfx.play('fuse');
        }
      } else if (state === 'windup') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 15) * 0.4;
        if (time > until) {
          state = 'burn';
          until = time + def.burnMs;
        }
      } else if (state === 'burn') {
        enemy.body.setVelocity(0, 0);
        aim = Phaser.Math.Angle.RotateTo(aim, angleTo(enemy, player), def.turnRate * dt);
        if (time > nextFlameAt) {
          nextFlameAt = time + 45;
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 2, aim + (Math.random() - 0.5) * 0.45, 140, 'flame', { lifeMs: 560 });
        }
        if (time > until) {
          state = 'walk';
          until = time + def.shotEveryMs;
          enemy.play(def.anim, true);
        }
      }
    },
  };
}

export const terraceBehaviors = { pigeon, greaseSpitter, flamethrower };
