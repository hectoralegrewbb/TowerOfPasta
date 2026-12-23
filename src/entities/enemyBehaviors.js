// Comportamientos de enemigos (patron estrategia). Cada uno recibe el enemigo y el contexto
// y expone update(time, delta). Agregar un enemigo nuevo = agregar una funcion aca.
import { pomodoroBoss } from './pomodoroBoss.js';
import { angleTo, distTo, moveAngle, keepInside, chaseAngle } from './steering.js';
import { kitchenBehaviors } from './kitchenBehaviors.js';
import { ollaBoss } from './ollaBoss.js';
import { freezerBehaviors } from './freezerBehaviors.js';
import { polloBoss } from './polloBoss.js';
import { bakeryBehaviors } from './bakeryBehaviors.js';
import { pizzaBoss } from './pizzaBoss.js';
import { cellarBehaviors } from './cellarBehaviors.js';
import { barrilBoss } from './barrilBoss.js';
import { pantryBehaviors } from './pantryBehaviors.js';
import { lasagnaBoss } from './lasagnaBoss.js';
import { terraceBehaviors } from './terraceBehaviors.js';
import { choriBoss } from './choriBoss.js';
import { officeBehaviors } from './officeBehaviors.js';
import { martinoBoss } from './martinoBoss.js';
import { guestBehaviorsA } from './guestBehaviorsA.js';
import { guestBehaviorsB } from './guestBehaviorsB.js';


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
        moveAngle(enemy, chaseAngle(enemy, player, time) + wiggle, def.speed);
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
          // La banana revolea su cascara: sale hacia vos y vuelve como un boomerang.
          if (def.throwsPeel && !player.isDead) {
            ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, angleTo(enemy, player), 125, 'peel', {
              motion: { boomerang: { owner: enemy, turnMs: 620 }, spin: 14 },
              lifeMs: 3200,
            });
            ctx.sfx.play('lunge');
          }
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
  let tearsLeft = 0;
  let spiralAngle = 0;
  let spiralDir = 1;
  let nextTearAt = 0;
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
          tearsLeft = def.spiralTears;
          spiralAngle = angle - 1.2;
          nextTearAt = time;
        }
        return;
      }
      if (tearsLeft > 0) {
        // Llanto en espiral: una lagrima cada tanto, girando alrededor de la cebolla.
        enemy.body.setVelocity(0, 0);
        if (time >= nextTearAt) {
          ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, spiralAngle, def.shotSpeed, 'tear', { motion: { curve: 0.35 } });
          spiralAngle += 0.62 * spiralDir;
          tearsLeft -= 1;
          nextTearAt = time + 85;
          ctx.sfx.play('cry');
          if (tearsLeft === 0) {
            enemy.play(def.anim, true);
            nextShotAt = time + def.shotEveryMs;
            spiralDir *= -1;
          }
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
      moveAngle(enemy, keepInside(enemy, move), def.speed);
      if (time > nextShotAt && !player.isDead) {
        windupUntil = time + 420;
        enemy.anims.stop();
        enemy.setFrame(2);
      }
    },
  };
}

// Rebota en diagonal contra paredes, como el logo del DVD pero con salsa.
function bouncer(enemy, ctx) {
  const { def } = enemy;
  const angle = (Math.floor(Math.random() * 4) * Math.PI) / 2 + Math.PI / 4;
  enemy.body.setBounce(1, 1);
  moveAngle(enemy, angle, def.speed);
  let lastSign = { x: 0, y: 0 };
  let nextSplashAt = 0;
  return {
    update(time) {
      if (enemy.isKnocked()) return;
      // Cada vez que rebota contra algo, salpica salsa en cruz.
      const sign = { x: Math.sign(enemy.body.velocity.x), y: Math.sign(enemy.body.velocity.y) };
      const flipped = (lastSign.x && sign.x !== lastSign.x) || (lastSign.y && sign.y !== lastSign.y);
      lastSign = sign;
      if (flipped && time > nextSplashAt) {
        nextSplashAt = time + 450;
        [0, 1, 2, 3].forEach((i) => ctx.combat.fireEnemy(enemy.centerX, enemy.centerY, (i * Math.PI) / 2 + Math.PI / 4, def.shotSpeed, 'sauce'));
        ctx.sfx.play('hit');
      }
      const v = enemy.body.velocity;
      const vx = Math.abs(v.x) < 8 ? Math.sign(v.x || 1) * def.speed * 0.7 : v.x;
      const vy = Math.abs(v.y) < 8 ? Math.sign(v.y || 1) * def.speed * 0.7 : v.y;
      const len = Math.hypot(vx, vy) || 1;
      enemy.body.setVelocity((vx / len) * def.speed, (vy / len) * def.speed);
    },
  };
}

export const behaviors = { chaser, shooter, bouncer, pomodoroBoss, ollaBoss, polloBoss, pizzaBoss, barrilBoss, lasagnaBoss, choriBoss, martinoBoss, ...officeBehaviors, ...kitchenBehaviors, ...freezerBehaviors, ...bakeryBehaviors, ...cellarBehaviors, ...pantryBehaviors, ...terraceBehaviors, ...guestBehaviorsA, ...guestBehaviorsB };
