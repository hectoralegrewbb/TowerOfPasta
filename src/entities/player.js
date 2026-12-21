// El cocinero. Lee intenciones del InputController y le pide al combate que dispare o golpee.
import { Actor } from './actor.js';
import { playerTuning as tune } from '../config/constants.js';
import { weapons } from '../data/weapons.js';
import { HeldWeapon } from './heldWeapon.js';

export class Player extends Actor {
  constructor(scene, x, y, services) {
    super(scene, x, y, 'chef', { body: tune.hitbox });
    this.services = services;
    this.stats = {
      hp: tune.maxHp,
      maxHp: tune.maxHp,
      speedMul: 1,
      fireRateMul: 1,
      damageMul: 1,
      cooldownMul: 1,
    };
    this.coins = 0;
    this.weaponId = 'sarten';
    this.inventory = [];
    this.aimAngle = 0;
    this.nextFireAt = 0;
    this.dashUntil = 0;
    this.dashReadyAt = 0;
    this.swingReadyAt = 0;
    this.invulnUntil = 0;
    this.dashDir = { x: 1, y: 0 };
    this.isDashing = false;
    this.isDead = false;
    this.isClimbing = false;
    this.slowed = false;
    this.lastSafe = { x, y };
    this.lastGhostAt = 0;
    this.body.setCollideWorldBounds(true);
    this.play('chefIdle');
    this.held = new HeldWeapon(scene, this);
  }

  get weapon() {
    return weapons[this.weaponId];
  }

  dashCooldownPct(time) {
    const total = tune.dashCooldownMs * this.stats.cooldownMul;
    return Phaser.Math.Clamp(1 - (this.dashReadyAt - time) / total, 0, 1);
  }

  swingCooldownPct(time) {
    const total = tune.swingCooldownMs * this.stats.cooldownMul;
    return Phaser.Math.Clamp(1 - (this.swingReadyAt - time) / total, 0, 1);
  }

  overPit() {
    return Boolean(this.services.pitLayer.getTileAtWorldXY(this.centerX, this.centerY));
  }

  update(input, time) {
    if (this.isDead) return;
    this.aimAngle = input.aimAngle(this.centerX, this.centerY, this.aimAngle);
    if (this.isDashing) {
      this.updateDash(time);
    } else {
      this.updateWalk(input);
      if (input.dashPressed) this.tryDash(input, time);
    }
    if (input.fireHeld && time >= this.nextFireAt) {
      this.nextFireAt = time + this.weapon.fireDelayMs * this.stats.fireRateMul;
      this.services.combat.firePlayer(this, this.aimAngle);
    }
    if (input.swingPressed && time >= this.swingReadyAt) {
      this.swingReadyAt = time + tune.swingCooldownMs * this.stats.cooldownMul;
      this.services.combat.swing(this, this.aimAngle);
    }
    this.setFlipX(Math.cos(this.aimAngle) < 0);
    this.updateBlink(time);
  }

  // El arma se actualiza siempre, aunque el jugador no reciba input (escalera, muerte).
  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.held.update();
  }

  updateWalk(input) {
    if (this.isKnocked()) return;
    const speed = tune.speed * this.stats.speedMul * (this.slowed ? 0.5 : 1);
    this.body.setVelocity(input.move.x * speed, input.move.y * speed);
    const moving = input.move.x !== 0 || input.move.y !== 0;
    this.play(moving ? 'chefWalk' : 'chefIdle', true);
    if (!this.overPit()) this.lastSafe = { x: this.x, y: this.y };
  }

  tryDash(input, time) {
    if (time < this.dashReadyAt) return;
    const moving = input.move.x !== 0 || input.move.y !== 0;
    const dir = moving ? input.move : { x: Math.cos(this.aimAngle), y: Math.sin(this.aimAngle) };
    const len = Math.hypot(dir.x, dir.y) || 1;
    this.dashDir = { x: dir.x / len, y: dir.y / len };
    this.isDashing = true;
    this.dashUntil = time + tune.dashMs;
    this.dashReadyAt = this.dashUntil + tune.dashCooldownMs * this.stats.cooldownMul;
    this.anims.stop();
    this.setFrame(5);
    this.body.setVelocity(this.dashDir.x * tune.dashSpeed, this.dashDir.y * tune.dashSpeed);
    this.services.sfx.play('dash');
    this.services.haptics.play('dash');
    this.services.effects.dust(this.x, this.y, 5);
  }

  updateDash(time) {
    this.body.setVelocity(this.dashDir.x * tune.dashSpeed, this.dashDir.y * tune.dashSpeed);
    if (time - this.lastGhostAt > 28) {
      this.lastGhostAt = time;
      this.services.effects.afterimage(this);
    }
    if (time < this.dashUntil) return;
    const stuck = this.body.blocked.up || this.body.blocked.down || this.body.blocked.left || this.body.blocked.right;
    if (this.overPit() && !stuck && time < this.dashUntil + tune.dashPitGraceMs) return;
    this.isDashing = false;
    this.body.setVelocity(0, 0);
    if (this.overPit()) {
      this.setPosition(this.lastSafe.x, this.lastSafe.y);
      this.body.reset(this.lastSafe.x, this.lastSafe.y);
      this.services.effects.poof(this.x, this.y - 8);
    }
  }

  destroy(fromScene) {
    if (this.held) this.held.destroy();
    super.destroy(fromScene);
  }

  updateBlink(time) {
    const invulnerable = time < this.invulnUntil;
    this.setAlpha(invulnerable && Math.floor(time / 70) % 2 ? 0.35 : 1);
  }

  isInvulnerable(time) {
    return this.isDashing || this.isDead || time < this.invulnUntil;
  }

  hurt(amount, fromX, fromY) {
    const time = this.scene.time.now;
    if (this.isInvulnerable(time)) return false;
    this.stats.hp = Math.max(0, this.stats.hp - amount);
    this.invulnUntil = time + tune.hurtInvulnMs;
    this.knock(Phaser.Math.Angle.Between(fromX, fromY, this.centerX, this.centerY), 260, 170);
    this.flash(90);
    this.services.events.emit('player:hurt', this.stats.hp);
    if (this.stats.hp <= 0) this.die();
    return true;
  }

  // Empujon hacia atras al pegar fuerte (sartenazo, armas pesadas). No pisa un dash.
  recoil(angle, force) {
    if (this.isDashing || this.isDead) return;
    this.knock(angle + Math.PI, force, 80);
  }

  heal(amount) {
    if (this.stats.hp >= this.stats.maxHp) return false;
    this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + amount);
    return true;
  }

  applyItem(item) {
    if (item.kind === 'weapon') this.weaponId = item.weaponId;
    if (item.kind === 'passive') item.apply(this.stats);
    if (item.kind === 'heal') this.heal(item.heal);
    if (item.kind !== 'heal') this.inventory.push(item);
  }

  die() {
    this.isDead = true;
    this.body.setVelocity(0, 0);
    this.anims.stop();
    this.setFrame(4);
    this.services.events.emit('player:dead');
  }
}
