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
      // efectos de items (los usa systems/perks.js)
      pierce: false,
      bounces: 0,
      extraShots: 0,
      seek: 0,
      grow: 0,
      critChance: 0,
      critMul: 2.5,
      burnChance: 0,
      burnDamage: 0.7,
      chillChance: 0,
      chillBonus: 0,
      roomShield: false,
      clearHeal: 0,
      coinLuck: 0,
      coinDouble: 0,
      magnet: 0,
      dashFire: false,
      swingMul: 1,
      swingRadiusMul: 1,
      deflectMul: 1,
      pets: 0,
      armor: 0, // escudo en medios corazones: se gasta antes que la vida
      armorRegen: 0,
      rageMul: 1, // olla a presion: multiplicador de dano con 1 corazon o menos
      roomShieldCharges: 0,
      floorHeal: false,
      // alacena ampliada (los usa systems/kitchenPerks.js)
      healEveryKills: 0,
      killCount: 0,
      deathBlast: 0,
      blastBurns: false,
      napkin: false,
      timerShots: 0,
      shotCount: 0,
      dashSweep: false,
      dashCooldownMul: 1,
      discount: 0,
      thorns: 0,
      stickyStart: false,
      doughPerRoom: 0,
      doughBonus: 0,
      coinPower: 0,
      synergies: [],
    };
    this.shieldCharges = 0;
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
    this.onIce = false;
    this.wind = null;
    this.frost = 0;
    this.frostDecayAt = 0;
    this.frozenUntil = 0;
    this.lastSafe = { x, y };
    this.lastGhostAt = 0;
    this.body.setCollideWorldBounds(true);
    this.play('chefIdle');
    this.held = new HeldWeapon(scene, this);
    this.frozenBlock = scene.add.image(x, y, 'frozenBlock').setOrigin(0.5, 1).setVisible(false);
    this.frostPips = [0, 1, 2].map(() => scene.add.image(x, y, 'frostPip').setVisible(false));
  }

  get weapon() {
    return weapons[this.weaponId];
  }

  dashCooldownPct(time) {
    const total = tune.dashCooldownMs * this.stats.cooldownMul * this.stats.dashCooldownMul;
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
    if (!this.held.swinging) this.aimAngle = input.aimAngle(this.centerX, this.centerY, this.aimAngle);
    if (this.isDashing) {
      this.updateDash(time);
    } else if (this.isFrozen(time)) {
      this.body.setVelocity(0, 0); // congelado: no camina ni hace dash, pero puede disparar
    } else {
      this.updateWalk(input);
      if (input.dashPressed) this.tryDash(input, time);
    }
    // El golpe tiene prioridad incluso si ambos botones se pulsan en el mismo cuadro.
    // Durante el barrido no acumulamos tiros ni reiniciamos la cadencia del arma.
    if (input.swingPressed && !this.held.swinging && time >= this.swingReadyAt) {
      this.swingReadyAt = time + tune.swingCooldownMs * this.stats.cooldownMul;
      this.aimAngle = input.swingAngle(this.centerX, this.centerY, this.aimAngle);
      this.held.beginSwing(this.aimAngle);
      this.services.combat.swing(this, this.aimAngle);
    }
    this.held.update();
    if (!this.held.swinging && input.fireHeld && time >= this.nextFireAt) {
      this.nextFireAt = time + this.weapon.fireDelayMs * this.stats.fireRateMul;
      this.services.combat.firePlayer(this, this.aimAngle);
    }
    this.setFlipX(Math.cos(this.aimAngle) < 0);
    this.updateBlink(time);
    this.updateFrost(time);
  }

  // Al subir la escalera o morir, update no procesa controles y el arma sigue al chef.
  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (this.isDead) this.held.update();
    this.frozenBlock.setPosition(this.x, this.y + 1).setDepth(this.depth + 0.5);
    this.frostPips.forEach((pip, i) => pip.setPosition(this.x - 5 + i * 5, this.y - 25).setDepth(this.depth + 0.6));
  }

  isFrozen(time) {
    return time < this.frozenUntil;
  }

  // Copo de escarcha: no saca vida, pero tres seguidos te dejan hecho un cubito un instante.
  addFrost() {
    const time = this.scene.time.now;
    if (this.isDashing || this.isDead || this.isFrozen(time)) return false;
    this.frost += 1;
    this.frostDecayAt = time + tune.frostDecayMs;
    this.services.sfx.play('chill');
    if (this.frost >= tune.frostToFreeze) this.freeze(time);
    return true;
  }

  freeze(time) {
    this.frost = 0;
    this.frozenUntil = time + tune.freezeMs;
    this.body.setVelocity(0, 0);
    this.anims.stop();
    this.setFrame(0);
    this.frozenBlock.setVisible(true).setScale(0.6);
    this.scene.tweens.add({ targets: this.frozenBlock, scale: 1, duration: 120, ease: 'Back.Out' });
    this.services.sfx.play('freeze');
    this.services.haptics.play('hurt');
    this.services.effects.floatText(this.x, this.y - 30, '¡BRRR!', '#bfe8ff');
  }

  thaw() {
    this.frozenUntil = 0;
    this.frozenBlock.setVisible(false);
    this.services.sfx.play('crack');
    this.services.effects.burst(this.x, this.y - 10, 0xbfe8ff, 10);
  }

  updateFrost(time) {
    if (this.frozenBlock.visible && !this.isFrozen(time)) this.thaw();
    if (this.frost > 0 && time > this.frostDecayAt) {
      this.frost -= 1;
      this.frostDecayAt = time + tune.frostDecayMs / 2;
    }
    this.frostPips.forEach((pip, i) => pip.setVisible(i < this.frost));
    const chilled = this.frost > 0 || this.isFrozen(time);
    if (chilled && !this.tintFill) this.setTint(this.isFrozen(time) ? 0x9fdcff : [0xffffff, 0xd8f0ff, 0xb5e2ff][this.frost]);
    else if (!chilled && this.isTinted && !this.tintFill) this.clearTint();
  }

  updateWalk(input) {
    if (this.isKnocked()) return;
    const speed = tune.speed * this.stats.speedMul * (this.slowed ? 0.5 : 1);
    // el viento de la terraza empuja aunque no te muevas
    const tx = input.move.x * speed + (this.wind ? this.wind.x : 0);
    const ty = input.move.y * speed + (this.wind ? this.wind.y : 0);
    if (this.onIce) {
      // sobre hielo patina: la velocidad se acerca de a poco a la pedida y cuesta frenar
      const dt = Math.min(0.05, this.scene.game.loop.delta / 1000);
      const k = Math.min(1, dt * tune.iceGrip);
      const v = this.body.velocity;
      this.body.setVelocity(v.x + (tx - v.x) * k, v.y + (ty - v.y) * k);
    } else {
      this.body.setVelocity(tx, ty);
    }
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
    this.dashReadyAt = this.dashUntil + tune.dashCooldownMs * this.stats.cooldownMul * this.stats.dashCooldownMul;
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
    if (this.frozenBlock) this.frozenBlock.destroy();
    if (this.frostPips) this.frostPips.forEach((pip) => pip.destroy());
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
    if (this.shieldCharges > 0) {
      // la tabla de picar frena el golpe (una vez por cuarto)
      this.shieldCharges -= 1;
      this.invulnUntil = time + tune.hurtInvulnMs;
      this.flash(90);
      this.services.events.emit('player:blocked');
      return false;
    }
    const absorbed = Math.min(this.stats.armor || 0, amount);
    this.stats.armor -= absorbed;
    this.stats.hp = Math.max(0, this.stats.hp - (amount - absorbed));
    this.invulnUntil = time + tune.hurtInvulnMs;
    if (absorbed) this.services.events.emit('player:armorHit', this.stats.armor);
    if (this.isFrozen(time)) this.thaw(); // el golpe rompe el hielo
    this.knock(Phaser.Math.Angle.Between(fromX, fromY, this.centerX, this.centerY), 260, 170);
    this.flash(90);
    this.services.events.emit('player:hurt', this.stats.hp);
    if (this.stats.hp <= 0) this.die();
    return true;
  }

  // Al limite (1 corazon o menos) la olla a presion multiplica el dano.
  isRaging() {
    return this.stats.rageMul > 1 && this.stats.hp <= 2 && !this.isDead;
  }

  powerMul() {
    const s = this.stats;
    const savings = Math.min(s.coinPower, this.coins * 0.01); // frasco de propinas
    return s.damageMul * (this.isRaging() ? s.rageMul : 1) * (1 + s.doughBonus + savings);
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
    if (item.kind === 'passive') item.apply(this.stats, this);
    if (item.kind === 'heal') this.heal(item.heal);
    if (item.kind !== 'heal' && !this.inventory.includes(item)) this.inventory.push(item);
  }

  die() {
    if (this.frozenBlock.visible) this.thaw();
    this.frost = 0;
    this.isDead = true;
    this.body.setVelocity(0, 0);
    this.anims.stop();
    this.setFrame(4);
    this.services.events.emit('player:dead');
  }
}
