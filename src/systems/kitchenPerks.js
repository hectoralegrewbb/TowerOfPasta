// Efectos de la alacena ampliada: caldo, polvo de hornear, servilleta, timer, bandeja, vinagre,
// dulce de leche y masa madre. Los numeros salen de las stats que prenden los items (data/items.js).
const maxDough = 0.6;
const sweepRadius = 20;
const stickyMs = 3200;
const deathBlast = { radius: 30, damage: 1.6 };

export class KitchenPerks {
  constructor(scene, { player, combat, effects, sfx, events, pickups, perks }) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.effects = effects;
    this.sfx = sfx;
    this.pickups = pickups;
    this.perks = perks;
    events.on('enemy:killed', (enemy) => this.onEnemyKilled(enemy));
    events.on('player:hurt', () => this.onHurt());
    events.on('room:locked', (room) => this.onRoomLocked(room));
    events.on('room:cleared', () => this.onRoomCleared());
  }

  get stats() {
    return this.player.stats;
  }

  say(text, color, dy = 30) {
    this.effects.floatText(this.player.centerX, this.player.centerY - dy, text, color, 8);
  }

  // Timer: uno de cada tantos disparos pega el triple.
  shotBonus(x, y) {
    const s = this.stats;
    if (!s.timerShots) return 1;
    s.shotCount += 1;
    if (s.shotCount % s.timerShots) return 1;
    this.sfx.play('ding');
    this.effects.burst(x, y, 0xffd23f, 4);
    return 3;
  }

  onEnemyKilled(enemy) {
    const s = this.stats;
    if (enemy.quiet) return;
    if (s.healEveryKills) {
      s.killCount += 1;
      if (s.killCount % s.healEveryKills === 0 && this.player.heal(1)) {
        this.say('Caldo: +½', '#ff7eb6');
        this.sfx.play('heal');
      }
    }
    if (s.deathBlast && !enemy.def.isBoss && Math.random() < s.deathBlast) {
      const { centerX: x, centerY: y } = enemy;
      // un instante despues, para que se lea que exploto por morir
      this.scene.time.delayedCall(90, () => this.combat.blast(x, y, deathBlast.radius, deathBlast.damage * this.player.powerMul()));
    }
  }

  // Servilleta: el golpe duele igual, pero te despeja el lugar.
  onHurt() {
    if (!this.stats.napkin || this.player.isDead) return;
    this.combat.clearEnemyBullets();
    const p = this.player;
    this.combat.enemies.getChildren().forEach((enemy) => {
      if (enemy.isDead || enemy.def.isBoss) return;
      enemy.knock(Phaser.Math.Angle.Between(p.centerX, p.centerY, enemy.centerX, enemy.centerY), 230, 260);
    });
    this.effects.burst(p.centerX, p.centerY, 0xfff6e8, 16);
    this.sfx.play('napkin');
  }

  onTouched(enemy) {
    const { thorns } = this.stats;
    if (!thorns || enemy.isDead) return;
    const p = this.player;
    enemy.takeDamage(thorns * p.powerMul(), Phaser.Math.Angle.Between(p.centerX, p.centerY, enemy.centerX, enemy.centerY), 120, 'thorns');
  }

  onRoomLocked(room) {
    if (!this.stats.stickyStart || !room.enemies) return;
    room.enemies.forEach((enemy) => {
      this.perks.chill(enemy);
      enemy.chillUntil = this.scene.time.now + stickyMs;
    });
  }

  onRoomCleared() {
    const s = this.stats;
    if (!s.doughPerRoom || s.doughBonus >= maxDough) return;
    s.doughBonus = Math.min(maxDough, s.doughBonus + s.doughPerRoom);
    this.say(`Masa madre: +${Math.round(s.doughBonus * 100)}%`, '#ffe7b3', 40);
  }

  // Bandeja: mientras dura el dash, las balas que toca desaparecen.
  update() {
    const p = this.player;
    if (!this.stats.dashSweep || !p.isDashing) return;
    this.combat.enemyBullets.getChildren().forEach((bullet) => {
      if (!bullet.active || bullet.heavy) return;
      if (Phaser.Math.Distance.Between(bullet.x, bullet.y, p.centerX, p.centerY - 4) > sweepRadius) return;
      this.combat.killBullet(bullet, true, false);
      this.sfx.play('deflect');
    });
  }
}
