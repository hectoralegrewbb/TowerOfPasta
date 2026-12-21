// Comportamientos del piso 6 (La Despensa): fideos que disparan una rafaga en linea, lata con
// la tapa de escudo (hay que rodearla) y bolsa de arroz que junta granos girando y los suelta.
import { angleTo, distTo, moveAngle, keepInside } from './steering.js';
import { guideLine } from './bakeryBehaviors.js';

// Fideos secos: apuntan (linea de puntos) y largan una rafaga de fideos en fila, rapidisima.
function railgun(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = enemy.scene.time.now + 1100 + Math.random() * 900;
  let angle = 0;
  let shotsLeft = 0;
  let nextShotAt = 0;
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
        const a = angleTo(enemy, player);
        moveAngle(enemy, keepInside(enemy, d < 80 ? a + Math.PI : a + Math.PI / 2 * Math.sign(Math.sin(time / 1300))), def.speed);
        if (time > until && !player.isDead) {
          state = 'aim';
          until = time + def.windupMs;
          enemy.anims.stop();
          enemy.setFrame(2);
          guide = guideLine(enemy.scene, 0xf2d27a);
        }
      } else if (state === 'aim') {
        enemy.body.setVelocity(0, 0);
        if (until - time > def.windupMs * 0.35) angle = angleTo(enemy, player);
        guide.draw(enemy.centerX, enemy.centerY - 4, angle, 200, time);
        if (time > until) {
          dropGuide();
          state = 'fire';
          shotsLeft = def.burst;
          nextShotAt = time;
        }
      } else if (state === 'fire') {
        enemy.body.setVelocity(0, 0);
        if (time >= nextShotAt) {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 4, angle, def.shotSpeed, 'spaghetti');
          ctx.sfx.play('shootRapid');
          shotsLeft -= 1;
          nextShotAt = time + 45;
          if (shotsLeft <= 0) {
            state = 'walk';
            until = time + def.shotEveryMs;
            enemy.play(def.anim, true);
          }
        }
      }
    },
    onDeath: dropGuide,
  };
}

// Lata de arvejas: gira de a poco para mirarte y su tapa frena las balas de frente (se ve un
// arco de puntos). De costado o de atras recibe; el sartenazo la da vuelta un rato.
function shieldCan(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let facing = angleTo(enemy, ctx.player);
  let nextShotAt = scene.time.now + 1500 + Math.random() * 900;
  let windupUntil = 0;
  let stunnedUntil = 0;
  let recoverUntil = 0;
  const arc = scene.add.graphics();
  const drawArc = (time) => {
    arc.clear();
    if (time < stunnedUntil) return;
    arc.setDepth(enemy.depth + 1);
    arc.fillStyle(0xf2f5f8, 0.9);
    for (let k = -3; k <= 3; k += 1) {
      const a = facing + k * 0.32;
      arc.fillRect(Math.round(enemy.centerX + Math.cos(a) * 13) - 1, Math.round(enemy.centerY - 2 + Math.sin(a) * 11) - 1, 2, 2);
    }
  };
  return {
    // bala que viene de frente (dentro de +-60 grados de donde mira): rebota en la tapa
    blocks(bulletAngle) {
      if (scene.time.now < stunnedUntil) return false;
      const incoming = bulletAngle + Math.PI;
      return Math.abs(Phaser.Math.Angle.Wrap(incoming - facing)) < Math.PI * 0.28;
    },
    onHit(amount, source) {
      // el sartenazo la da vuelta: se queda sin escudo un rato
      if (source === 'swing') stunnedUntil = scene.time.now + 1600;
    },
    update(time, delta = 16) {
      const player = ctx.player;
      const dt = Math.min(0.05, delta / 1000);
      // gira mas lento de lo que el cocinero la rodea, y se queda quieta al tirar: ventanas para flanquearla
      if (time >= stunnedUntil && !windupUntil && time > recoverUntil) facing = Phaser.Math.Angle.RotateTo(facing, angleTo(enemy, player), def.turnRate * dt);
      drawArc(time);
      if (enemy.isKnocked()) return;
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          for (let i = 0; i < 5; i += 1) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 6, facing + (i / 4 - 0.5) * 1.0, def.shotSpeed, 'pea', { bounces: 1, lifeMs: 2600 });
          }
          ctx.sfx.play('lid');
          enemy.play(def.anim, true);
          nextShotAt = time + def.shotEveryMs;
          recoverUntil = time + 700;
        }
        return;
      }
      const d = distTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, d > 90 ? facing : facing + Math.PI), def.speed);
      if (time > nextShotAt && time > stunnedUntil && !player.isDead) {
        windupUntil = time + 420;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
    onDeath() {
      arc.destroy();
    },
  };
}

// Bolsa de arroz: junta granos que giran a su alrededor y, al rato, los suelta todos hacia vos.
function riceOrbit(enemy, ctx) {
  const { def } = enemy;
  let nextAt = enemy.scene.time.now + 1000 + Math.random() * 900;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      const d = distTo(enemy, player);
      const a = angleTo(enemy, player);
      moveAngle(enemy, keepInside(enemy, d < 100 ? a + Math.PI : d > 160 ? a : a + Math.PI / 2), def.speed);
      if (time > nextAt && !player.isDead) {
        nextAt = time + def.shotEveryMs;
        const start = Math.random() * Math.PI * 2;
        for (let i = 0; i < def.grains; i += 1) {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, 0, 1, 'riceGrain', {
            motion: { orbit: { owner: enemy, radius: 18, speed: 3.2, angle: start + (i / def.grains) * Math.PI * 2, ms: 1500 + i * 90, releaseSpeed: 120 } },
            lifeMs: 4200,
          });
        }
        enemy.anims.stop();
        enemy.setFrame(2);
        enemy.scene.time.delayedCall(500, () => enemy.active && !enemy.isDead && enemy.play(def.anim, true));
        ctx.sfx.play('puff');
      }
    },
  };
}

export const pantryBehaviors = { railgun, shieldCan, riceOrbit };
