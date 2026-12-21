// Piso 8: en los cuartos de pelea cae del techo un sello gigante cerca del cocinero.
// Una marca parpadea en el piso, el sello baja y al golpear larga un anillo de gotas de tinta.
const firstMs = 2500;

export class StampDrops {
  constructor(scene, { telegraphs, combat, sfx, effects, player }) {
    this.scene = scene;
    this.telegraphs = telegraphs;
    this.combat = combat;
    this.sfx = sfx;
    this.effects = effects;
    this.player = player;
    this.nextAt = 0;
  }

  update(room, time, spec) {
    if (!this.nextAt) this.nextAt = time + firstMs;
    if (time < this.nextAt || this.player.isDead) return;
    this.nextAt = time + spec.everyMs * (0.8 + Math.random() * 0.4);
    const p = this.player;
    // cae donde estas o un poquito adelante, siempre dentro del cuarto
    const tx = Phaser.Math.Clamp(p.x + (Math.random() - 0.5) * 40, room.originX + 32, room.originX + 320);
    const ty = Phaser.Math.Clamp(p.y - 2 + (Math.random() - 0.5) * 30, room.originY + 36, room.originY + 180);
    this.telegraphs.mortar(tx, ty - 160, tx, ty, 'bigStamp', { flightMs: 1100, height: 0, onLand: (x, y) => this.land(x, y) });
  }

  land(x, y) {
    const p = this.player;
    if (!p.isDead && Phaser.Math.Distance.Between(x, y, p.x, p.y - 3) < 16 && p.hurt(1, x, y)) this.combat.onPlayerHurt();
    for (let i = 0; i < 8; i += 1) this.combat.fireEnemy(x, y, (i / 8) * Math.PI * 2, 70, 'inkDrop', { lifeMs: 1000 });
    this.effects.shake(0.006, 140);
    this.sfx.play('bossSlam');
  }

  reset() {
    this.nextAt = 0;
  }
}
