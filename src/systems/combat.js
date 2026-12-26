// Balas del jugador y de los enemigos, el sartenazo (que tambien devuelve balas) y los choques.
import { depths, playerTuning as tune } from '../config/constants.js';
import { shotAngles, dressBullet } from './shotPatterns.js';
import { projectileLook } from '../data/projectileColors.js';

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
    const killOnWall = (bullet) => {
      if (bullet.bounces > 0) {
        bullet.bounces -= 1; // la tapa de la olla rebota contra las paredes
        this.effects.impact(bullet.x, bullet.y);
        return;
      }
      this.killBullet(bullet, true);
    };
    physics.add.collider(this.playerBullets, world.solidLayer, killOnWall);
    physics.add.collider(this.enemyBullets, world.solidLayer, killOnWall);
    physics.add.collider(this.playerBullets, world.doors, killOnWall);
    physics.add.collider(this.enemyBullets, world.doors, killOnWall);
    physics.add.overlap(this.playerBullets, this.enemies, (bullet, enemy) => this.bulletHitsEnemy(bullet, enemy));
    physics.add.overlap(this.enemyBullets, player, (a, b) => {
      const bullet = a === player ? b : a;
      if (bullet.onTouch) {
        // hace otra cosa en vez de lastimar (la provoleta te engancha)
        if (!player.isInvulnerable(this.scene.time.now)) bullet.onTouch(player, bullet);
        this.killBullet(bullet, true);
        return;
      }
      if (bullet.effect === 'frost') {
        // escarcha: no saca vida, suma frio (tres seguidos te congelan)
        player.addFrost();
        this.killBullet(bullet, true);
        return;
      }
      if (player.hurt(1, bullet.x, bullet.y)) this.onPlayerHurt();
      this.killBullet(bullet, true);
    });
    physics.add.overlap(player, this.enemies, (p, enemy) => {
      if (enemy.isDead || !enemy.isAwake(this.scene.time.now)) return;
      // algunos no lastiman al tocarte: hacen otra cosa (la paloma te roba propinas)
      if (enemy.contactDamage === 0) {
        if (enemy.behavior.onTouch) enemy.behavior.onTouch();
        return;
      }
      if (player.hurt(enemy.contactDamage, enemy.centerX, enemy.centerY)) {
        this.onPlayerHurt();
        if (this.perks) this.perks.kitchen.onTouched(enemy);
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
    if (bullet.anims) bullet.anims.stop(); // una bala reciclada puede venir animada (el barril rodando)
    bullet.setActive(true).setVisible(true).setTexture(texture).clearTint().setAlpha(1).setFlipX(false);
    bullet.body.enable = true;
    bullet.body.reset(x, y);
    bullet.body.setCircle(Math.max(2, Math.floor(bullet.width / 2) - 1), 1, 1);
    bullet.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    bullet.body.setBounce(0, 0);
    bullet.setRotation(0).setDepth(depths.bullets);
    bullet.motion = null;
    bullet.bounces = 0;
    bullet.onEnd = null;
    bullet.effect = null;
    bullet.onTouch = null;
    bullet.status = null;
    bullet.rehitMs = 0;
    bullet.face = false;
    bullet.heavy = false;
    bullet.look = null;
    bullet.expiresAt = this.scene.time.now + lifeMs;
    bullet.setScale(0.5);
    this.scene.tweens.add({ targets: bullet, scale: 1, duration: 80 });
    return bullet;
  }

  // Enemigo que corta el tramo entre el cuerpo del cocinero y la boca del arma (si lo hay).
  pointBlank(player, mx, my) {
    const line = new Phaser.Geom.Line(player.centerX, player.centerY - 4, mx, my);
    return this.enemies.getChildren().find((enemy) => {
      if (enemy.isDead || !enemy.body || !enemy.body.enable) return false;
      const b = enemy.body;
      const rect = new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
      return Phaser.Geom.Intersects.LineToRectangle(line, rect) || rect.contains(mx, my);
    });
  }

  firePlayer(player, angle) {
    const w = player.weapon;
    const { x: ox, y: oy } = player.held.muzzle();
    player.held.kick(w.kick || 2);
    this.effects.muzzle(ox, oy, angle);
    const close = w.pattern || w.orbit || w.returnMs ? null : this.pointBlank(player, ox, oy);
    const extra = player.stats.extraShots || 0; // el colador suma tiros mas chicos
    const count = w.count + extra;
    const spread = w.spread + extra * 0.14;
    const lucky = this.perks ? this.perks.kitchen.shotBonus(ox, oy) : 1; // timer de cocina
    const shotDamage = w.damage * player.powerMul() * (extra ? 0.7 : 1) * lucky;
    const angles = shotAngles(w, angle, count, spread, player);
    for (let i = 0; i < count; i += 1) {
      const a = angles[i];
      const speed = w.speed * (count > 1 && !w.motion ? 0.9 + Math.random() * 0.2 : 1);
      if (close) {
        // A quemarropa: el enemigo esta entre la mano y la boca del arma, el tiro pega directo.
        close.takeDamage(shotDamage, a, w.knockback);
        if (w.status && this.perks) this.perks.applyStatus(w.status, close);
        if (w.blast) this.blast(close.centerX, close.centerY, w.blast.radius, w.blast.damage * player.powerMul());
        this.effects.impact(close.centerX, close.centerY);
        continue;
      }
      const bullet = this.spawnBullet(this.playerBullets, ox, oy, w.bullet, a, speed, w.lifeMs);
      if (!bullet) continue;
      bullet.damage = shotDamage;
      bullet.speed = speed;
      bullet.knockback = w.knockback;
      bullet.pierce = Boolean(w.pierce);
      bullet.hitSet = new Set();
      bullet.trail = w.trailColor;
      bullet.born = this.scene.time.now;
      dressBullet(this, bullet, w, player, { index: i, count, angle: a });
      if (lucky > 1) bullet.setTint(0xffd23f);
      if (this.perks) this.perks.decorateBullet(bullet);
    }
    this.sfx.play(w.sfx);
    if (w.kick) this.effects.shake(0.003, 60);
    if (w.recoil) player.recoil(angle, w.recoil);
  }

  // Explosion chica del lado del cocinero (mortero de ajo, polvo de hornear).
  blast(x, y, radius, damage) {
    this.effects.boom(x, y, radius);
    this.sfx.play('blast');
    this.enemies.getChildren().slice().forEach((enemy) => {
      if (enemy.isDead || Phaser.Math.Distance.Between(x, y, enemy.centerX, enemy.centerY) > radius + enemy.body.width / 2) return;
      enemy.takeDamage(damage, Phaser.Math.Angle.Between(x, y, enemy.centerX, enemy.centerY), 170, 'blast');
      if (this.player.stats.blastBurns && this.perks) this.perks.burn(enemy);
    });
  }

  // Explosion del lado de los enemigos (el carozo de la aceituna): lastima al cocinero si esta cerca,
  // tambien a los enemigos de al lado (menos al que la tiro) y larga esquirlas en ronda.
  enemyBlast(x, y, { radius = 16, owner = null, enemyDamage = 0, shards = 0, shardTexture = 'pitShard', shardSpeed = 70 } = {}) {
    this.effects.boom(x, y, radius);
    this.sfx.play('blast');
    const p = this.player;
    const reach = radius + 4;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.centerX, p.centerY - 2) < reach && p.hurt(1, x, y)) this.onPlayerHurt();
    if (enemyDamage) {
      this.enemies.getChildren().slice().forEach((enemy) => {
        if (enemy === owner || enemy.isDead || !enemy.body || !enemy.body.enable) return;
        if (Phaser.Math.Distance.Between(x, y, enemy.centerX, enemy.centerY) > reach + enemy.body.width / 2) return;
        enemy.takeDamage(enemyDamage, Phaser.Math.Angle.Between(x, y, enemy.centerX, enemy.centerY), 160, 'enemyBlast');
      });
    }
    const offset = Math.random() * Math.PI;
    for (let i = 0; i < shards; i += 1) {
      this.fireEnemy(x, y, offset + (i / shards) * Math.PI * 2, shardSpeed, shardTexture, { lifeMs: 520, motion: { accel: -90, minSpeed: 20 } });
    }
  }

  // Bala enemiga. opts.motion define trayectorias de "bullet hell":
  //   curve (rad/s, gira la direccion), accel (px/s2, + acelera / - frena hasta minSpeed),
  //   boomerang ({ owner, turnMs }: vuelve a quien la tiro), spin (rad/s, solo visual).
  // opts.bounces: rebotes en paredes antes de romperse. opts.onEnd(x, y): al terminar (charco, etc.).
  // opts.effect: 'frost' = escarcha que no saca vida pero congela de a poco.
  // opts.onTouch(player, bullet): reemplaza el daño al tocar al cocinero.
  fireEnemy(x, y, angle, speed, texture, opts = {}) {
    const bullet = this.spawnBullet(this.enemyBullets, x, y, texture, angle, speed, opts.lifeMs || 4000);
    if (!bullet) return null;
    bullet.damage = 1;
    bullet.trail = opts.trail || false;
    bullet.speed = speed;
    bullet.born = this.scene.time.now;
    // cada bala lleva su copia del movimiento (algunos guardan estado, como stopGo y wave)
    // (los que apuntan a un enemigo, boomerang y orbit, guardan la referencia al duenio)
    bullet.motion = opts.motion ? JSON.parse(JSON.stringify({ ...opts.motion, boomerang: null, orbit: null })) : null;
    if (bullet.motion && opts.motion.boomerang) bullet.motion.boomerang = opts.motion.boomerang;
    if (bullet.motion && opts.motion.orbit) bullet.motion.orbit = { ...opts.motion.orbit };
    bullet.onEnd = opts.onEnd || null;
    bullet.bounces = opts.bounces || 0;
    bullet.effect = opts.effect || null;
    bullet.onTouch = opts.onTouch || null;
    bullet.look = projectileLook(texture);
    if (opts.anim) bullet.play(opts.anim);
    if (bullet.bounces) bullet.body.setBounce(1, 1);
    return bullet;
  }

  moveBullet(bullet, time, dt) {
    const m = bullet.motion;
    const v = bullet.body.velocity;
    if (m.curve) v.rotate(m.curve * dt);
    if (m.accel) {
      bullet.speed = Math.max(m.minSpeed || 0, Math.min(m.maxSpeed || 400, bullet.speed + m.accel * dt));
      v.setLength(bullet.speed);
    }
    if (m.boomerang && time - bullet.born > m.boomerang.turnMs) {
      const owner = m.boomerang.owner;
      if (!owner || !owner.active || owner.isDead) {
        bullet.motion = { ...m, boomerang: null };
      } else {
        const back = Phaser.Math.Angle.Between(bullet.x, bullet.y, owner.centerX, owner.centerY);
        const now = Math.atan2(v.y, v.x);
        const turned = Phaser.Math.Angle.RotateTo(now, back, (m.boomerang.turn || 6) * dt);
        v.setToPolar(turned, Math.min(bullet.speed * 1.25, v.length() + 260 * dt));
        if (Phaser.Math.Distance.Between(bullet.x, bullet.y, owner.centerX, owner.centerY) < 10) this.killBullet(bullet, false, false);
      }
    }
    if (m.orbit) {
      // gira alrededor de su duenio un rato y despues sale hacia el cocinero
      const o = m.orbit;
      const owner = o.owner;
      const alive = owner && owner.active && !owner.isDead;
      if (alive && time - bullet.born < o.ms) {
        o.angle += o.speed * dt;
        bullet.body.reset(owner.centerX + Math.cos(o.angle) * o.radius, owner.centerY - 4 + Math.sin(o.angle) * o.radius);
      } else if (!o.released) {
        o.released = true;
        // las del cocinero se juntan en su mira (a 90 px); las enemigas salen hacia el
        const a = owner === this.player
          ? Phaser.Math.Angle.Between(bullet.x, bullet.y, owner.centerX + Math.cos(owner.aimAngle) * 90, owner.centerY - 4 + Math.sin(owner.aimAngle) * 90)
          : Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.centerX, this.player.centerY) + (Math.random() - 0.5) * 0.5;
        bullet.body.velocity.setToPolar(a, o.releaseSpeed);
      }
    }
    if (m.stopGo) {
      // frena hasta quedar quieta, espera y sale de nuevo apuntando al cocinero
      const s = m.stopGo;
      const age = time - bullet.born;
      if (age < s.stopMs) v.setLength(Math.max(0, bullet.speed * (1 - age / s.stopMs)));
      else if (age < s.stopMs + s.pauseMs) v.set(0, 0);
      else if (!s.launched) {
        s.launched = true;
        const a = Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.centerX, this.player.centerY);
        v.setToPolar(a, s.speed);
      }
    }
    if (m.wave) {
      // ola: avanza derecho y se mueve de costado en zigzag
      const w = m.wave;
      if (!w.base) w.base = { angle: Math.atan2(v.y, v.x), speed: v.length() };
      const age = (time - bullet.born) / 1000;
      const side = Math.cos(age * w.freq + (w.phase || 0)) * w.amp * w.freq;
      const a = w.base.angle;
      v.set(Math.cos(a) * w.base.speed - Math.sin(a) * side, Math.sin(a) * w.base.speed + Math.cos(a) * side);
    }
    if (m.home) {
      // gira de a poco hacia el cocinero
      const now = Math.atan2(v.y, v.x);
      const want = Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.centerX, this.player.centerY);
      v.setToPolar(Phaser.Math.Angle.RotateTo(now, want, m.home * dt), v.length());
    }
    if (m.seek) {
      // tenedor imantado: el tiro del cocinero dobla hacia el enemigo mas cercano
      let best = null;
      let bestD = 140;
      this.enemies.getChildren().forEach((e) => {
        if (e.isDead || bullet.hitSet.has(e)) return;
        const d = Phaser.Math.Distance.Between(bullet.x, bullet.y, e.centerX, e.centerY);
        if (d < bestD) {
          best = e;
          bestD = d;
        }
      });
      if (best) {
        const now = Math.atan2(v.y, v.x);
        const want = Phaser.Math.Angle.Between(bullet.x, bullet.y, best.centerX, best.centerY);
        v.setToPolar(Phaser.Math.Angle.RotateTo(now, want, m.seek * dt), v.length());
      }
    }
    if (m.grow && time - bullet.born > 90) {
      // levadura: el tiro crece de a escalones enteros de 0.25 y pega mas
      const age = (time - bullet.born) / 1000;
      const scale = Math.min(2.25, 1 + Math.floor(age * m.grow * 4) / 4);
      bullet.setScale(scale);
      bullet.damage = m.baseDamage * scale;
    }
    if (m.spin) bullet.rotation += m.spin * dt;
  }

  bulletHitsEnemy(bullet, enemy) {
    if (!bullet.active || enemy.isDead || bullet.hitSet.has(enemy)) return;
    bullet.hitSet.add(enemy);
    const angle = Math.atan2(bullet.body.velocity.y, bullet.body.velocity.x);
    // la lata frena las balas que le pegan de frente: hay que rodearla (o darle un sartenazo)
    if (enemy.behavior.blocks && enemy.behavior.blocks(angle)) {
      this.effects.impact(bullet.x, bullet.y);
      this.sfx.play('deflect');
      this.killBullet(bullet, false, false);
      return;
    }
    const damage = this.perks ? this.perks.hitDamage(bullet, enemy) : bullet.damage;
    enemy.takeDamage(damage, angle, bullet.knockback);
    if (!bullet.pierce) this.killBullet(bullet, true);
  }

  killBullet(bullet, splash, runEnd = true) {
    if (!bullet.active) return;
    if (!runEnd) bullet.onEnd = null;
    if (bullet.onEnd) {
      const end = bullet.onEnd;
      bullet.onEnd = null;
      end(bullet.x, bullet.y);
    }
    if (splash) {
      // salpica del color de lo que era (salsa, vino, harina); los liquidos dejan una gotita
      const look = bullet.look || { color: 0xfff6e8 };
      this.effects.splat(bullet.x, bullet.y, look.color, 3);
      this.effects.impact(bullet.x, bullet.y);
      if (look.liquid) this.effects.drip(bullet.x, bullet.y, look.color);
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
      return dist <= tune.swingRadius * player.stats.swingRadiusMul + extra && (diff <= tune.swingArc / 2 || dist < 10);
    };
    this.events.emit('player:swing', { x: cx + Math.cos(angle) * 12, y: cy + Math.sin(angle) * 12, radius: tune.swingRadius * player.stats.swingRadiusMul });
    let landed = false;
    this.enemies.getChildren().forEach((enemy) => {
      if (enemy.isDead || !inArc(enemy.centerX, enemy.centerY, enemy.body.width / 2)) return;
      enemy.takeDamage(tune.swingDamage * player.powerMul() * player.stats.swingMul, angle, 330, 'swing');
      landed = true;
    });
    this.enemyBullets.getChildren().forEach((bullet) => {
      if (!bullet.active || bullet.heavy || !inArc(bullet.x, bullet.y, 6)) return; // un barril no se devuelve
      const x = bullet.x;
      const y = bullet.y;
      this.killBullet(bullet, false, false);
      const back = this.spawnBullet(this.playerBullets, x, y, 'oilDrop', angle, 270, 700);
      if (!back) return;
      back.setTint(0xffd23f);
      back.damage = 2 * player.powerMul() * player.stats.deflectMul;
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

  update(time, delta = 16) {
    const dt = delta / 1000;
    const leaveTrail = time - (this.lastTrailAt || 0) > 34;
    if (leaveTrail) this.lastTrailAt = time;
    [this.playerBullets, this.enemyBullets].forEach((group) => {
      group.getChildren().forEach((bullet) => {
        if (!bullet.active) return;
        if (time > bullet.expiresAt) {
          this.killBullet(bullet, true);
          return;
        }
        if (bullet.rehitMs && time > bullet.nextRehitAt) {
          bullet.nextRehitAt = time + bullet.rehitMs;
          bullet.hitSet.clear();
        }
        if (bullet.face) bullet.setRotation(Math.atan2(bullet.body.velocity.y, bullet.body.velocity.x));
        if (bullet.motion) this.moveBullet(bullet, time, dt);
        else if (leaveTrail && bullet.trail) this.effects.trail(bullet.x, bullet.y, bullet.trail);
      });
    });
  }

  clearEnemyBullets() {
    this.enemyBullets.getChildren().forEach((bullet) => this.killBullet(bullet, false, false));
  }
}
