// Balas del jugador y de los enemigos, el sartenazo (que tambien devuelve balas) y los choques.
import { depths, playerTuning as tune } from '../config/constants.js';

export class Combat {
  constructor(scene, { effects, sfx, haptics, events }) {
    this.scene = scene;
    this.effects = effects;
    this.sfx = sfx;
    this.haptics = haptics;
    this.events = events;
    this.playerBullets = scene.physics.add.group({ maxSize: 160 });
    this.enemyBullets = scene.physics.add.group({ maxSize: 220 });
    this.enemies = scene.physics.add.group();
  }

  // Conecta colisiones una vez que existen el mundo y el jugador.
  attach(world, player) {
    const { physics } = this.scene;
    this.player = player;
    const killOnWall = (bullet) => this.killBullet(bullet, true);
    physics.add.collider(this.playerBullets, world.solidLayer, killOnWall);
    physics.add.collider(this.enemyBullets, world.solidLayer, killOnWall);
    physics.add.collider(this.playerBullets, world.doors, killOnWall);
    physics.add.collider(this.enemyBullets, world.doors, killOnWall);
    physics.add.overlap(this.playerBullets, this.enemies, (bullet, enemy) => this.bulletHitsEnemy(bullet, enemy));
    physics.add.overlap(this.enemyBullets, player, (a, b) => {
      const bullet = a === player ? b : a;
      if (player.hurt(1, bullet.x, bullet.y)) this.onPlayerHurt();
      this.killBullet(bullet, true);
    });
    physics.add.overlap(player, this.enemies, (p, enemy) => {
      if (!enemy.isDead && enemy.isAwake(this.scene.time.now) && player.hurt(enemy.contactDamage, enemy.centerX, enemy.centerY)) {
        this.onPlayerHurt();
        // el enemigo tambien rebota, asi no se queda pegado encima
        if (!enemy.def.isBoss) enemy.knock(Phaser.Math.Angle.Between(player.centerX, player.centerY, enemy.centerX, enemy.centerY), 200, 220);
      }
    });
  }

  onPlayerHurt() {
    this.effects.shake(0.01, 160);
    this.sfx.play('hurt');
    this.haptics.play('hurt');
  }

  spawnBullet(group, x, y, texture, angle, speed, lifeMs) {
    const bullet = group.get(x, y, texture);
    if (!bullet) return null;
    bullet.setActive(true).setVisible(true).setTexture(texture).clearTint().setAlpha(1);
    bullet.body.enable = true;
    bullet.body.reset(x, y);
    bullet.body.setCircle(Math.max(2, Math.floor(bullet.width / 2) - 1), 1, 1);
    bullet.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    bullet.setDepth(depths.bullets);
    bullet.expiresAt = this.scene.time.now + lifeMs;
    bullet.setScale(0.5);
    this.scene.tweens.add({ targets: bullet, scale: 1, duration: 80 });
    return bullet;
  }

  firePlayer(player, angle) {
    const w = player.weapon;
    const { x: ox, y: oy } = player.held.muzzle();
    player.held.kick(w.kick || 2);
    this.effects.muzzle(ox, oy, angle);
    for (let i = 0; i < w.count; i += 1) {
      const t = w.count > 1 ? i / (w.count - 1) - 0.5 : 0;
      const a = angle + t * w.spread + (Math.random() - 0.5) * (w.count > 1 ? 0.08 : w.spread);
      const speed = w.speed * (w.count > 1 ? 0.9 + Math.random() * 0.2 : 1);
      const bullet = this.spawnBullet(this.playerBullets, ox, oy, w.bullet, a, speed, w.lifeMs);
      if (!bullet) continue;
      bullet.damage = w.damage * player.stats.damageMul;
      bullet.knockback = w.knockback;
      bullet.pierce = Boolean(w.pierce);
      bullet.hitSet = new Set();
      bullet.trail = w.trailColor;
    }
    this.sfx.play(w.sfx);
    if (w.kick) this.effects.shake(0.003, 60);
    if (w.recoil) player.recoil(angle, w.recoil);
  }

  fireEnemy(x, y, angle, speed, texture) {
    const bullet = this.spawnBullet(this.enemyBullets, x, y, texture, angle, speed, 4000);
    if (!bullet) return;
    bullet.damage = 1;
    bullet.trail = false;
  }

  bulletHitsEnemy(bullet, enemy) {
    if (!bullet.active || enemy.isDead || bullet.hitSet.has(enemy)) return;
    bullet.hitSet.add(enemy);
    const angle = Math.atan2(bullet.body.velocity.y, bullet.body.velocity.x);
    enemy.takeDamage(bullet.damage, angle, bullet.knockback);
    if (!bullet.pierce) this.killBullet(bullet, true);
  }

  killBullet(bullet, splash) {
    if (!bullet.active) return;
    if (splash) {
      this.effects.splat(bullet.x, bullet.y, 0xfff6e8, 3);
      this.effects.impact(bullet.x, bullet.y);
    }
    bullet.setActive(false).setVisible(false);
    bullet.body.enable = false;
    bullet.body.setVelocity(0, 0);
  }

  // Sartenazo: arco cuerpo a cuerpo que pega fuerte y devuelve las balas enemigas.
  swing(player, angle) {
    const cx = player.centerX;
    const cy = player.centerY - 4;
    this.effects.swing(cx, cy, angle);
    this.sfx.play('swing');
    const inArc = (x, y, extra = 0) => {
      const dist = Phaser.Math.Distance.Between(cx, cy, x, y);
      const diff = Math.abs(Phaser.Math.Angle.Wrap(Phaser.Math.Angle.Between(cx, cy, x, y) - angle));
      return dist <= tune.swingRadius + extra && (diff <= tune.swingArc / 2 || dist < 10);
    };
    let landed = false;
    this.enemies.getChildren().forEach((enemy) => {
      if (enemy.isDead || !inArc(enemy.centerX, enemy.centerY, enemy.body.width / 2)) return;
      enemy.takeDamage(tune.swingDamage * player.stats.damageMul, angle, 330);
      landed = true;
    });
    this.enemyBullets.getChildren().forEach((bullet) => {
      if (!bullet.active || !inArc(bullet.x, bullet.y, 6)) return;
      const x = bullet.x;
      const y = bullet.y;
      this.killBullet(bullet, false);
      const back = this.spawnBullet(this.playerBullets, x, y, 'oilDrop', angle, 270, 700);
      if (!back) return;
      back.setTint(0xffd23f);
      back.damage = 2 * player.stats.damageMul;
      back.knockback = 90;
      back.pierce = false;
      back.hitSet = new Set();
      back.trail = 0xffd23f;
      landed = true;
      this.sfx.play('deflect');
    });
    if (landed) {
      player.recoil(angle, 120);
      this.effects.floatText(cx + Math.cos(angle) * 22, cy + Math.sin(angle) * 22 - 6, '¡PAF!', '#ffd23f');
      this.effects.shake(0.006, 90);
      this.haptics.play('swing');
    }
  }

  update(time) {
    const leaveTrail = time - (this.lastTrailAt || 0) > 34;
    if (leaveTrail) this.lastTrailAt = time;
    [this.playerBullets, this.enemyBullets].forEach((group) => {
      group.getChildren().forEach((bullet) => {
        if (!bullet.active) return;
        if (time > bullet.expiresAt) this.killBullet(bullet, true);
        else if (leaveTrail && bullet.trail) this.effects.trail(bullet.x, bullet.y, bullet.trail);
      });
    });
  }

  clearEnemyBullets() {
    this.enemyBullets.getChildren().forEach((bullet) => this.killBullet(bullet, false));
  }
}
