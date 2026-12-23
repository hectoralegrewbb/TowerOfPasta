// Como salen los tiros de cada arma: hacia donde y con que comportamiento. Los datos estan en
// data/weapons.js; Combat crea las balas y las mueve.
const tau = Math.PI * 2;
const swirlStep = 0.42;

// Un angulo por tiro. 'swirl': el primero va derecho a la mira y el resto en ronda, que gira en cada disparo.
export function shotAngles(weapon, aim, count, spread, player) {
  if (weapon.pattern === 'swirl') {
    player.swirl = ((player.swirl || 0) + swirlStep) % tau;
    return Array.from({ length: count }, (_, i) => (i === 0 ? aim : aim + player.swirl + (i / (count - 1)) * tau));
  }
  const jitter = weapon.motion && weapon.motion.wave ? 0 : count > 1 ? 0.08 : weapon.spread;
  return Array.from({ length: count }, (_, i) => aim + (count > 1 ? i / (count - 1) - 0.5 : 0) * spread + (Math.random() - 0.5) * jitter);
}

function explode(combat, player, { radius, damage }) {
  return (x, y) => combat.blast(x, y, radius, damage * player.powerMul());
}

function breakApart(combat, player, weapon) {
  const { count, texture, damage } = weapon.split;
  return (x, y) => {
    const offset = Math.random() * tau;
    for (let i = 0; i < count; i += 1) {
      const piece = combat.spawnBullet(combat.playerBullets, x, y, texture, offset + (i / count) * tau, 190, 260);
      if (!piece) return;
      piece.damage = damage * player.powerMul();
      piece.knockback = 40;
      piece.pierce = false;
      piece.hitSet = new Set();
      piece.trail = weapon.trailColor;
      piece.born = combat.scene.time.now;
    }
  };
}

// Le pone a la bala lo propio del arma. shot: { index, count, angle }
export function dressBullet(combat, bullet, weapon, player, shot) {
  const motion = weapon.motion ? JSON.parse(JSON.stringify(weapon.motion)) : {};
  if (motion.wave) motion.wave.phase = shot.index % 2 ? Math.PI : 0; // las dos de la pinza se cruzan
  if (weapon.pattern === 'swirl' && shot.index === 0) delete motion.curve;
  if (weapon.returnMs) motion.boomerang = { owner: player, turnMs: weapon.returnMs, turn: 70 };
  if (weapon.orbit) motion.orbit = { ...weapon.orbit, owner: player, angle: shot.angle + (shot.index / shot.count) * tau };
  bullet.motion = Object.keys(motion).length ? motion : null;
  bullet.bounces = weapon.bounces || 0;
  if (bullet.bounces) bullet.body.setBounce(1, 1);
  bullet.status = weapon.status || null;
  bullet.rehitMs = weapon.rehitMs || 0;
  bullet.nextRehitAt = bullet.born + bullet.rehitMs;
  bullet.face = Boolean(weapon.face);
  if (bullet.face) bullet.setRotation(shot.angle);
  if (weapon.blast) bullet.onEnd = explode(combat, player, weapon.blast);
  if (weapon.split) bullet.onEnd = breakApart(combat, player, weapon);
}
