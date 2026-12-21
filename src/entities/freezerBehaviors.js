// Comportamientos del piso 3 (La Cámara Frigorífica). El frío es el tema: escarcha que congela,
// hielo que resbala y enemigos que patinan.
import { angleTo, distTo, moveAngle, keepInside } from './steering.js';

// Helado: se mantiene lejos y revolea una bocha que cae donde estabas. Al caer deja hielo
// en el piso y suelta un anillo de escarcha (tres copos seguidos te congelan).
function scooper(enemy, ctx) {
  const { def } = enemy;
  let nextShotAt = enemy.scene.time.now + 1000 + Math.random() * 1000;
  let windupUntil = 0;
  let strafe = Math.random() < 0.5 ? 1 : -1;
  let nextStrafeFlip = 0;
  const landScoop = (x, y) => {
    ctx.hazards.ice(x, y);
    ctx.sfx.play('puff');
    // si la bocha te pego directo, no suma el anillo encima (seria doble castigo)
    if (Phaser.Math.Distance.Between(x, y, ctx.player.centerX, ctx.player.centerY) < 16) return;
    const offset = Math.random() * Math.PI;
    for (let i = 0; i < def.flakes; i += 1) {
      ctx.combat.fireEnemy(x, y, offset + (i / def.flakes) * Math.PI * 2, 62, 'frostFlake', { effect: 'frost', lifeMs: 1100 });
    }
  };
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      const angle = angleTo(enemy, player);
      const dist = distTo(enemy, player);
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 20) * 0.3;
        if (time > windupUntil) {
          windupUntil = 0;
          const reach = Math.min(170, dist);
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY - 6, angle, def.shotSpeed, 'scoopShot', {
            lifeMs: (reach / def.shotSpeed) * 1000,
            onEnd: landScoop,
            motion: { spin: 4 },
          });
          ctx.sfx.play('scoop');
          enemy.play(def.anim, true);
          nextShotAt = time + def.shotEveryMs + Math.random() * 600;
        }
        return;
      }
      if (time > nextStrafeFlip) {
        strafe *= -1;
        nextStrafeFlip = time + 1300 + Math.random() * 900;
      }
      let move = angle + strafe * Math.PI * 0.5;
      if (dist < 90) move = angle + Math.PI;
      else if (dist > 170) move = angle;
      moveAngle(enemy, keepInside(enemy, move), def.speed);
      if (time > nextShotAt && !player.isDead) {
        windupUntil = time + 520;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

// Langostino: se acerca, se enrosca (aviso: una linea de puntos marca hacia donde sale) y
// sale disparado para atras rebotando en las paredes; en cada rebote larga escamas hacia vos.
function shrimp(enemy, ctx) {
  const { def } = enemy;
  const scene = enemy.scene;
  let state = 'approach';
  let until = scene.time.now + 900 + Math.random() * 700;
  let dashAngle = 0;
  let bounces = 0;
  let lastSign = { x: 0, y: 0 };
  let guide = null;
  const clearGuide = () => {
    if (guide) guide.destroy();
    guide = null;
  };
  const drawGuide = (time) => {
    if (!guide) guide = scene.add.graphics().setDepth(enemy.depth - 1);
    guide.clear();
    const blink = Math.floor(time / 90) % 2 ? 0.9 : 0.45;
    guide.fillStyle(0xff9f1c, blink);
    for (let d = 14; d <= 104; d += 10) {
      guide.fillRect(Math.round(enemy.centerX + Math.cos(dashAngle) * d) - 1, Math.round(enemy.centerY + Math.sin(dashAngle) * d) - 1, 2, 2);
    }
  };
  const shellFan = () => {
    const toPlayer = angleTo(enemy, ctx.player);
    [-0.35, 0, 0.35].forEach((spread) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, toPlayer + spread, def.shotSpeed, 'shell'));
    ctx.sfx.play('clack');
  };
  return {
    update(time) {
      const player = ctx.player;
      if (state === 'approach') {
        if (enemy.isKnocked()) return;
        const dist = distTo(enemy, player);
        const angle = angleTo(enemy, player);
        let move = angle + Math.sin(time / 300) * 0.6;
        if (dist < 60) move = angle + Math.PI;
        moveAngle(enemy, move, dist > 140 || dist < 60 ? def.speed : def.speed * 0.4);
        if (time > until && !player.isDead) {
          state = 'windup';
          until = time + def.windupMs;
          enemy.anims.stop();
          enemy.setFrame(2);
          ctx.sfx.play('clack');
        }
      } else if (state === 'windup') {
        enemy.body.setVelocity(0, 0);
        // apunta durante la primera parte del aviso y despues se traba: da tiempo a correrse
        if (until - time > def.windupMs * 0.35) dashAngle = angleTo(enemy, player);
        drawGuide(time);
        if (time > until) {
          clearGuide();
          state = 'dash';
          until = time + 1300;
          bounces = 0;
          lastSign = { x: Math.sign(Math.cos(dashAngle)), y: Math.sign(Math.sin(dashAngle)) };
          enemy.body.setBounce(1, 1);
          moveAngle(enemy, dashAngle, def.dashSpeed);
          ctx.sfx.play('lunge');
        }
      } else if (state === 'dash') {
        const v = enemy.body.velocity;
        const sign = { x: Math.sign(v.x), y: Math.sign(v.y) };
        if (enemy.isKnocked()) {
          lastSign = sign; // un balazo lo empuja: eso no cuenta como rebote
          return;
        }
        const flipped = (lastSign.x && sign.x && sign.x !== lastSign.x) || (lastSign.y && sign.y && sign.y !== lastSign.y);
        lastSign = sign;
        if (flipped) {
          bounces += 1;
          shellFan();
        }
        const len = Math.hypot(v.x, v.y) || 1;
        enemy.body.setVelocity((v.x / len) * def.dashSpeed, (v.y / len) * def.dashSpeed);
        if (bounces >= 2 || time > until) {
          state = 'recover';
          until = time + 800;
          enemy.body.setBounce(0, 0);
        }
      } else if (state === 'recover') {
        enemy.body.velocity.scale(0.85);
        if (time > until) {
          state = 'approach';
          until = time + 1500 + Math.random() * 800;
          enemy.play(def.anim, true);
        }
      }
    },
    onDeath: clearGuide,
  };
}

// Cubito de hielo: patina hacia vos (se pasa de largo y vuelve) y al romperse se parte en dos.
function slider(enemy, ctx) {
  const { def } = enemy;
  enemy.body.setBounce(0.7, 0.7);
  return {
    update(time, delta = 16) {
      if (enemy.isKnocked()) return;
      const dt = Math.min(0.05, delta / 1000);
      const angle = angleTo(enemy, ctx.player);
      const v = enemy.body.velocity;
      const k = Math.min(1, dt * def.grip);
      enemy.body.setVelocity(v.x + (Math.cos(angle) * def.speed - v.x) * k, v.y + (Math.sin(angle) * def.speed - v.y) * k);
    },
    onDeath() {
      if (!def.splitInto || enemy.quiet) return;
      [-1, 1].forEach((side) => ctx.spawnMinion(def.splitInto, enemy.x + side * 8, enemy.y + 2));
      ctx.sfx.play('crack');
    },
  };
}

export const freezerBehaviors = { scooper, shrimp, slider };
