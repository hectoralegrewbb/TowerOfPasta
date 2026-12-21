// Comportamientos del piso 4 (La Panaderia). Pan que ataca de tres maneras bien distintas:
// lanza (embestida en linea), mortero (tostadas que caen del cielo) y azucar que frena y vuelve.
import { angleTo, distTo, moveAngle, keepInside } from './steering.js';

// Linea de puntos del aviso (la usan la baguette y el jefe).
export function guideLine(scene, color = 0xffd23f) {
  const g = scene.add.graphics();
  return {
    draw(x, y, angle, length, time) {
      g.clear();
      g.setDepth(4999);
      g.fillStyle(color, Math.floor(time / 90) % 2 ? 0.9 : 0.45);
      for (let d = 14; d <= length; d += 10) g.fillRect(Math.round(x + Math.cos(angle) * d) - 1, Math.round(y + Math.sin(angle) * d) - 1, 2, 2);
    },
    destroy() {
      g.destroy();
    },
  };
}

// Baguette: se inclina apuntando (linea de puntos), se tira como una lanza y en el camino
// va soltando migas para los costados.
function lancer(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1000 + Math.random() * 800;
  let angle = 0;
  let nextCrumbAt = 0;
  let guide = null;
  const dropGuide = () => {
    if (guide) guide.destroy();
    guide = null;
  };
  return {
    update(time) {
      const player = ctx.player;
      if (state === 'walk') {
        if (enemy.isKnocked()) return;
        const d = distTo(enemy, player);
        moveAngle(enemy, angleTo(enemy, player) + (d < 70 ? Math.PI : Math.sin(time / 400) * 0.8), def.speed);
        if (time > until && d < 190 && !player.isDead) {
          state = 'aim';
          until = time + def.windupMs;
          enemy.anims.stop();
          enemy.setFrame(2);
          guide = guideLine(enemy.scene);
        }
      } else if (state === 'aim') {
        enemy.body.setVelocity(0, 0);
        if (until - time > def.windupMs * 0.3) angle = angleTo(enemy, player);
        guide.draw(enemy.centerX, enemy.centerY, angle, 140, time);
        if (time > until) {
          dropGuide();
          state = 'lunge';
          until = time + def.lungeMs;
          ctx.sfx.play('lunge');
        }
      } else if (state === 'lunge') {
        moveAngle(enemy, angle, def.lungeSpeed);
        if (time > nextCrumbAt) {
          nextCrumbAt = time + 70;
          [-1, 1].forEach((side) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angle + side * Math.PI / 2, def.shotSpeed, 'crumb', {
            motion: { accel: -50, minSpeed: 20 },
            lifeMs: 1500,
          }));
        }
        const blocked = enemy.body.blocked;
        if (time > until || blocked.left || blocked.right || blocked.up || blocked.down) {
          state = 'recover';
          until = time + 700;
        }
      } else if (state === 'recover') {
        enemy.body.velocity.scale(0.8);
        if (time > until) {
          state = 'walk';
          until = time + 1500 + Math.random() * 900;
          enemy.play(def.anim, true);
        }
      }
    },
    onDeath: dropGuide,
  };
}

// Tostadora: se aleja, baja la palanca y saltan dos tostadas que caen donde estas
// (una marca roja en el piso avisa). Al caer largan un anillo de migas.
function toaster(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 1200 + Math.random() * 900;
  let windupUntil = 0;
  const land = (x, y) => {
    const p = ctx.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 13 && p.hurt(1, x, y)) ctx.combat.onPlayerHurt();
    for (let i = 0; i < 6; i += 1) ctx.combat.fireEnemy(x, y, (i / 6) * Math.PI * 2 + 0.3, def.shotSpeed, 'crumb', { lifeMs: 900 });
    ctx.effects.dust(x, y, 4);
    ctx.sfx.play('bossSlam');
  };
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 18) * 0.3;
        if (time > windupUntil) {
          windupUntil = 0;
          [-1, 1].forEach((side) => {
            const tx = player.x + side * 14 + player.body.velocity.x * 0.3;
            const ty = player.y - 2 + player.body.velocity.y * 0.3;
            ctx.telegraphs.mortar(enemy.centerX + side * 4, enemy.centerY - 8, tx, ty, 'toast', { flightMs: 950, onLand: land });
          });
          ctx.sfx.play('lid');
          enemy.play(def.anim, true);
          nextAt = time + def.shotEveryMs;
        }
        return;
      }
      const d = distTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, angleTo(enemy, player) + (d < 100 ? Math.PI : Math.PI / 2)), def.speed);
      if (time > nextAt && !player.isDead) {
        windupUntil = time + 450;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

// Bola de fraile: escupe un abanico de azucar que se frena en el aire, espera y sale de nuevo
// directo hacia vos. Hay que moverse despues de que se quede quieto.
function sugarShooter(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 900 + Math.random() * 900;
  let windupUntil = 0;
  const born = Math.random() * 1000;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          const a = angleTo(enemy, player);
          for (let i = 0; i < def.grains; i += 1) {
            const t = i / (def.grains - 1) - 0.5;
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, a + t * 1.2, def.shotSpeed, 'sugar', {
              motion: { stopGo: { stopMs: 420, pauseMs: 300 + i * 60, speed: 150 } },
              lifeMs: 3000,
            });
          }
          ctx.sfx.play('puff');
          enemy.play(def.anim, true);
          nextAt = time + def.shotEveryMs;
        }
        return;
      }
      // flota en ochos a media distancia
      const d = distTo(enemy, player);
      const a = angleTo(enemy, player);
      const orbit = a + Math.PI / 2 + Math.sin((time + born) / 500) * 0.8;
      moveAngle(enemy, keepInside(enemy, d > 150 ? a : d < 90 ? a + Math.PI : orbit), def.speed);
      if (time > nextAt && !player.isDead) {
        windupUntil = time + 400;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

export const bakeryBehaviors = { lancer, toaster, sugarShooter };
