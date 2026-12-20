// Comportamientos de enemigos (patron estrategia). Cada uno recibe el enemigo y el contexto
// y expone update(time, delta). Agregar un enemigo nuevo = agregar una funcion aca.
import { pomodoroBoss } from './pomodoroBoss.js';
import { angleTo, distTo, moveAngle } from './steering.js';


// Persigue, y de cerca se agacha y se tira encima (telegrafiado).
function chaser(enemy, ctx) {
  const { def } = enemy;
  let state = 'walk';
  let until = 0;
  let lungeAngle = 0;
  let nextLungeAt = enemy.scene.time.now + 900;
  const wobble = Math.random() * Math.PI * 2;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      if (state === 'walk') {
        const wiggle = Math.sin(time / 260 + wobble) * 0.5;
        moveAngle(enemy, angleTo(enemy, player) + wiggle, def.speed);
        if (distTo(enemy, player) < 72 && time > nextLungeAt && !player.isDead) {
          state = 'windup';
          until = time + 380;
          enemy.anims.stop();
          enemy.setFrame(def.texture === 'banana' ? 2 : 0);
        }
      } else if (state === 'windup') {
        enemy.body.setVelocity(0, 0);
        enemy.x += Math.sin(time / 18) * 0.4;
        if (time > until) {
          state = 'lunge';
          until = time + 260;
          lungeAngle = angleTo(enemy, player);
          ctx.sfx.play('lunge');
        }
      } else if (state === 'lunge') {
        moveAngle(enemy, lungeAngle, def.lungeSpeed);
        if (time > until) {
          state = 'recover';
          until = time + 520;
        }
      } else if (state === 'recover') {
        enemy.body.velocity.scale(0.85);
        if (time > until) {
          state = 'walk';
          nextLungeAt = time + 1400;
          enemy.play(def.anim, true);
        }
      }
    },
  };
}

// Mantiene distancia, se mueve de costado y llora lagrimas en abanico.
function shooter(enemy, ctx) {
  const { def } = enemy;
  let nextShotAt = enemy.scene.time.now + 900 + Math.random() * 900;
  let windupUntil = 0;
  let strafe = Math.random() < 0.5 ? 1 : -1;
  let nextStrafeFlip = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      const player = ctx.player;
      const angle = angleTo(enemy, player);
      const dist = distTo(enemy, player);
      if (windupUntil) {
        enemy.body.setVelocity(0, 0);
        if (time > windupUntil) {
          windupUntil = 0;
          [-0.32, 0, 0.32].forEach((spread) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angle + spread, def.shotSpeed, 'tear'));
          ctx.sfx.play('cry');
          enemy.play(def.anim, true);
          nextShotAt = time + def.shotEveryMs;
        }
        return;
      }
      if (time > nextStrafeFlip) {
        strafe *= -1;
        nextStrafeFlip = time + 1200 + Math.random() * 900;
      }
      let move = angle + strafe * Math.PI * 0.5;
      if (dist < 85) move = angle + Math.PI;
      else if (dist > 160) move = angle;
      moveAngle(enemy, move, def.speed);
      if (time > nextShotAt && !player.isDead) {
        windupUntil = time + 420;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

// Rebota en diagonal contra paredes, como el logo del DVD pero con salsa.
function bouncer(enemy) {
  const { def } = enemy;
  const angle = (Math.floor(Math.random() * 4) * Math.PI) / 2 + Math.PI / 4;
  enemy.body.setBounce(1, 1);
  moveAngle(enemy, angle, def.speed);
  return {
    update() {
      if (enemy.isKnocked()) return;
      const v = enemy.body.velocity;
      const vx = Math.abs(v.x) < 8 ? Math.sign(v.x || 1) * def.speed * 0.7 : v.x;
      const vy = Math.abs(v.y) < 8 ? Math.sign(v.y || 1) * def.speed * 0.7 : v.y;
      const len = Math.hypot(vx, vy) || 1;
      enemy.body.setVelocity((vx / len) * def.speed, (vy / len) * def.speed);
    },
  };
}

export const behaviors = { chaser, shooter, bouncer, pomodoroBoss };
