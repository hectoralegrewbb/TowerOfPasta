// Efectos de los items pasivos que no son solo numeros: tiros que atraviesan, rebotan, buscan o
// crecen, criticos, quemado y enfriado en los enemigos, escudo de la tabla, curar al limpiar,
// fuego del dash, ravioli mascota y las sinergias. Combat y el director le avisan lo que pasa.
import { depths } from '../config/constants.js';
import { items, addArmor, maxArmor } from '../data/items.js';
import { synergies } from '../data/synergies.js';
import { synergyKey } from './loadout.js';
import { KitchenPerks } from './kitchenPerks.js';

const burnTickMs = 450;
const burnTicks = 4;
const chillMs = 2200;

export class Perks {
  constructor(scene, { player, combat, effects, sfx, events, pickups }) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.effects = effects;
    this.sfx = sfx;
    this.events = events;
    this.pickups = pickups;
    this.marks = new Map(); // enemigo -> { burn, chill } sprites de estado
    this.fires = [];
    this.lastFireAt = 0;
    this.pets = [];
    this.petAngle = 0;
    this.kitchen = new KitchenPerks(scene, { player, combat, effects, sfx, events, pickups, perks: this });
    combat.perks = this;
    events.on('item:taken', () => this.onItemTaken());
    events.on('item:dropped', () => this.onItemDropped());
    events.on('enemy:killed', (enemy) => this.onEnemyKilled(enemy));
    events.on('room:locked', () => this.rechargeShield());
    events.on('room:cleared', () => this.onRoomCleared());
    events.on('player:armorHit', () => {
      this.effects.floatText(this.player.centerX, this.player.centerY - 22, '¡Tapa!', '#d7dde5', 8);
      this.effects.burst(this.player.centerX, this.player.centerY, 0xd7dde5, 8);
    });
    events.on('player:blocked', () => {
      this.effects.floatText(this.player.centerX, this.player.centerY - 22, '¡Tabla!', '#d68c55', 8);
      this.effects.burst(this.player.centerX, this.player.centerY, 0xd68c55, 8);
      this.sfx.play('deflect');
    });
    this.rechargeShield();
    this.syncPets();
  }

  get stats() {
    return this.player.stats;
  }

  // ---------- tiros ----------
  decorateBullet(bullet) {
    const s = this.stats;
    if (s.pierce) bullet.pierce = true;
    if (s.bounces) {
      bullet.bounces += s.bounces;
      bullet.body.setBounce(1, 1);
    }
    if (s.seek || s.grow) {
      const own = bullet.motion || {};
      bullet.motion = { ...own, seek: s.seek + (own.seek || 0), grow: s.grow, baseDamage: bullet.damage };
    }
  }

  // Daño final de un tiro (critico y enfriado) y estados que deja.
  hitDamage(bullet, enemy) {
    const s = this.stats;
    let damage = bullet.damage;
    const time = this.scene.time.now;
    if (enemy.chillUntil > time && s.chillBonus) damage *= 1 + s.chillBonus;
    if (s.critChance && Math.random() < s.critChance) {
      damage *= s.critMul;
      this.effects.floatText(enemy.centerX, enemy.centerY - enemy.height - 4, '¡CRÍTICO!', '#ffd23f', 8);
      this.effects.shake(0.004, 70);
    }
    if (bullet.status) this.applyStatus(bullet.status, enemy);
    if (!enemy.def.isBoss || Math.random() < 0.5) {
      if (s.burnChance && Math.random() < s.burnChance) this.burn(enemy);
      if (s.chillChance && Math.random() < s.chillChance) this.chill(enemy);
    }
    return damage;
  }

  // Estados que trae el arma (soplete, cubetera).
  applyStatus({ burn = 0, chill = 0 }, enemy) {
    if (burn && Math.random() < burn) this.burn(enemy);
    if (chill && Math.random() < chill) this.chill(enemy);
  }

  burn(enemy) {
    if (enemy.isDead) return;
    enemy.burnTicks = burnTicks;
    enemy.nextBurnAt = this.scene.time.now + burnTickMs;
    this.mark(enemy, 'burn');
  }

  chill(enemy) {
    if (enemy.isDead) return;
    enemy.chillUntil = this.scene.time.now + chillMs;
    this.mark(enemy, 'chill');
  }

  mark(enemy, kind) {
    const entry = this.marks.get(enemy) || {};
    if (!entry[kind]) {
      entry[kind] = kind === 'burn'
        ? this.scene.add.sprite(enemy.x, enemy.y, 'burnMark').play('burnFlicker')
        : this.scene.add.image(enemy.x, enemy.y, 'chillMark');
      entry[kind].setDepth(depths.effects);
    }
    this.marks.set(enemy, entry);
  }

  updateStatuses(time) {
    this.marks.forEach((entry, enemy) => {
      const alive = enemy.active && !enemy.isDead;
      if (entry.burn) {
        if (alive && enemy.burnTicks > 0 && time >= enemy.nextBurnAt) {
          enemy.burnTicks -= 1;
          enemy.nextBurnAt = time + burnTickMs;
          enemy.takeDamage(this.stats.burnDamage, 0, 0, 'burn');
        }
        if (!alive || enemy.burnTicks <= 0) {
          entry.burn.destroy();
          entry.burn = null;
        } else entry.burn.setPosition(Math.round(enemy.x - 5), Math.round(enemy.y - enemy.height - 2));
      }
      if (entry.chill) {
        if (!alive || enemy.chillUntil <= time) {
          entry.chill.destroy();
          entry.chill = null;
        } else entry.chill.setPosition(Math.round(enemy.x + 5), Math.round(enemy.y - enemy.height - 2));
      }
      if (!entry.burn && !entry.chill) this.marks.delete(enemy);
    });
  }

  // ---------- cocinero ----------
  rechargeShield() {
    this.player.shieldCharges = this.stats.roomShield ? Math.max(1, this.stats.roomShieldCharges || 0) : 0;
  }

  onRoomCleared() {
    this.rechargeShield();
    this.regenArmor();
    const s = this.stats;
    if (s.clearHeal && Math.random() < s.clearHeal && this.player.heal(1)) {
      this.effects.floatText(this.player.centerX, this.player.centerY - 20, 'Mate: +½', '#ff7eb6', 8);
      this.sfx.play('heal');
    }
  }

  // Papel aluminio: al limpiar un cuarto, chance de sumar medio escudo.
  regenArmor() {
    const s = this.stats;
    if (!s.armorRegen || s.armor >= maxArmor || Math.random() >= s.armorRegen) return;
    addArmor(s, 1);
    this.effects.floatText(this.player.centerX, this.player.centerY - 30, 'Escudo +½', '#d7dde5', 8);
    this.sfx.play('deflect');
  }

  // Olla a presion: aviso al entrar al limite y chispas rojas mientras dura.
  updateRage(time) {
    const raging = this.player.isRaging();
    if (raging && !this.wasRaging) {
      this.effects.floatText(this.player.centerX, this.player.centerY - 30, '¡AL LÍMITE!', '#ff4d4d', 8);
      this.effects.shake(0.004, 120);
    }
    this.wasRaging = raging;
    if (raging && time >= (this.nextRageSparkAt || 0)) {
      this.nextRageSparkAt = time + 140;
      this.effects.burst(this.player.centerX + Phaser.Math.Between(-5, 5), this.player.centerY - 4, 0xff4d4d, 1);
    }
  }

  onEnemyKilled(enemy) {
    const s = this.stats;
    if (s.coinLuck && !enemy.noLoot && Math.random() < s.coinLuck) this.pickups.spawnLoot('coin', enemy.x + 6, enemy.y - 4);
  }

  onItemTaken() {
    const owned = new Set(this.player.inventory.map((item) => item.id));
    const s = this.stats;
    s.synergies = s.synergies || [];
    synergies.forEach((syn) => {
      if (s.synergies.includes(syn.id) || !syn.needs.every((id) => owned.has(id))) return;
      s.synergies.push(syn.id);
      this.player.tasted.add(synergyKey(syn.id));
      syn.apply(s);
      const first = items[syn.needs[0]];
      this.scene.time.delayedCall(900, () => {
        this.events.emit('hud:toast', { title: `¡SINERGIA! ${syn.name}`, desc: syn.desc, icon: first.icon });
        this.effects.floatText(this.player.centerX, this.player.centerY - 30, '¡SINERGIA!', '#a6f08f', 16);
        this.effects.burst(this.player.centerX, this.player.centerY, 0xa6f08f, 18);
        this.sfx.play('item');
      });
    });
    this.syncPets();
  }

  onItemDropped() {
    if (!this.stats.roomShield) this.player.shieldCharges = 0;
    this.syncPets();
  }

  // ---------- fuego del dash ----------
  updateDashFire(time) {
    if (this.stats.dashFire && this.player.isDashing && time - this.lastFireAt > 55) {
      this.lastFireAt = time;
      const fire = this.scene.add.sprite(Math.round(this.player.x), Math.round(this.player.y - 3), 'dashFire').play('dashFireBurn');
      fire.setDepth(depths.decals + 3);
      this.fires.push({ sprite: fire, until: time + 1400, nextHitAt: 0 });
    }
    this.fires = this.fires.filter((f) => {
      if (time > f.until) {
        f.sprite.destroy();
        return false;
      }
      if (time >= f.nextHitAt) {
        f.nextHitAt = time + 300;
        this.combat.enemies.getChildren().forEach((enemy) => {
          if (enemy.isDead || enemy.def.flying) return;
          if (Phaser.Math.Distance.Between(enemy.centerX, enemy.centerY + 4, f.sprite.x, f.sprite.y) < 12) this.burn(enemy);
        });
      }
      return true;
    });
  }

  // ---------- ravioli mascota ----------
  syncPets() {
    const want = this.stats.pets || 0;
    while (this.pets.length < want) {
      const pet = this.scene.add.sprite(this.player.x, this.player.y, 'ravioliPet').play('ravioliPetBob');
      this.pets.push(pet);
    }
    this.pets.splice(want).forEach((pet) => {
      this.effects.poof(pet.x, pet.y);
      pet.destroy();
    });
  }

  updatePets(time, dt) {
    if (!this.pets.length) return;
    this.petAngle += dt * 2.6;
    const p = this.player;
    this.pets.forEach((pet, i) => {
      const a = this.petAngle + (i / this.pets.length) * Math.PI * 2;
      const x = Math.round(p.centerX + Math.cos(a) * 22);
      const y = Math.round(p.centerY - 2 + Math.sin(a) * 16);
      pet.setPosition(x, y).setDepth(depths.actorsBase + y).setVisible(!p.isClimbing);
      this.combat.enemyBullets.getChildren().forEach((bullet) => {
        if (!bullet.active || bullet.heavy) return;
        if (Math.abs(bullet.x - x) < 7 && Math.abs(bullet.y - y) < 7) {
          this.combat.killBullet(bullet, true, false);
          this.sfx.play('deflect');
        }
      });
      if (time >= (pet.nextBiteAt || 0)) {
        const enemy = this.combat.enemies.getChildren().find((e) => !e.isDead && Math.abs(e.centerX - x) < 10 && Math.abs(e.centerY - y) < 10);
        if (enemy) {
          pet.nextBiteAt = time + 450;
          enemy.takeDamage(0.6 * this.player.powerMul(), a, 60, 'pet');
        }
      }
    });
  }

  update(time, delta = 16) {
    const dt = delta / 1000;
    this.updateStatuses(time);
    this.updateDashFire(time);
    this.updatePets(time, dt);
    this.updateRage(time);
    this.kitchen.update();
  }
}
