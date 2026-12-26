// Enemigo generico: vida, dano, muerte. El "como se mueve y ataca" lo decide su comportamiento.
import { Actor } from './actor.js';
import { behaviors } from './enemyBehaviors.js';
import { EnemyHealthBar } from './enemyHealthBar.js';

export class Enemy extends Actor {
  constructor(scene, x, y, def, ctx) {
    super(scene, x, y, def.texture, { body: def.body, shadow: def.isBoss ? 'shadowBig' : 'shadow' });
    this.def = def;
    this.ctx = ctx;
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.isDead = false;
    this.awakeAt = scene.time.now + 450; // ventana para que el jugador lo vea aparecer
    this.contactDamage = def.contactDamage;
    this.play(def.anim);
    ctx.combat.enemies.add(this); // antes del comportamiento: el grupo pisa rebote y velocidad
    this.behavior = behaviors[def.behavior](this, ctx);
    this.healthBar = def.isBoss ? null : new EnemyHealthBar(scene);
    this.setScale(0.2);
    scene.tweens.add({ targets: this, scale: 1, duration: 260, ease: 'Back.Out' });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (this.healthBar) this.healthBar.follow(this.x, this.y - this.height - 3);
  }

  destroy(fromScene) {
    if (this.healthBar) this.healthBar.destroy();
    super.destroy(fromScene);
  }

  // Cuadro 2 = cara de aviso (ver art/guestArt.js). Al ponerla quieta, sale el brillito de aviso.
  setFrame(frame, ...rest) {
    const result = super.setFrame(frame, ...rest);
    const def = this.def;
    if (frame === 2 && def && !def.isBoss && !def.hpFrames && !this.isDead && this.anims && !this.anims.isPlaying) {
      const now = this.scene.time.now;
      if (now > (this.nextSparkAt || 0)) {
        this.nextSparkAt = now + 500;
        this.ctx.effects.windup(this);
      }
    }
    return result;
  }

  isAwake(time) {
    return time >= this.awakeAt;
  }

  update(time, delta) {
    if (this.isDead) return;
    if (!this.isAwake(time)) {
      this.body.setVelocity(0, 0);
      return;
    }
    this.behavior.update(time, delta);
    if (this.chillUntil > time) this.body.velocity.scale(0.5); // enfriado (hielo seco): va a la mitad
    if (this.body.velocity.x !== 0) this.setFlipX(this.body.velocity.x < 0);
  }

  takeDamage(amount, angle, force, source = 'shot') {
    if (this.isDead) return;
    this.hp -= amount;
    this.flash();
    if (this.healthBar) this.healthBar.hit(this.hp / this.maxHp);
    if (!this.def.isBoss) this.knock(angle, force, 180);
    if (!this.def.isBoss && !this.scene.tweens.isTweening(this)) {
      this.scene.tweens.add({ targets: this, scaleX: 1.25, scaleY: 0.8, duration: 60, yoyo: true });
    }
    this.ctx.effects.splat(this.centerX, this.centerY, this.def.color, 3);
    this.ctx.sfx.play('hit');
    if (this.behavior.onHit && this.hp > 0) this.behavior.onHit(amount, source);
    if (this.def.isBoss) this.ctx.events.emit('boss:hp', { name: this.def.name, pct: Math.max(0, this.hp / this.maxHp) });
    if (this.hp <= 0) this.die();
  }

  // Se destruye solo (el aji al explotar): cuenta para limpiar el cuarto pero no suelta premio.
  selfDestruct() {
    this.noLoot = true;
    this.die();
  }

  die() {
    this.isDead = true;
    this.body.enable = false;
    if (this.healthBar) this.healthBar.destroy();
    this.healthBar = null;
    if (this.behavior.onDeath) this.behavior.onDeath();
    const burst = this.quiet ? null : this.def.deathBurst; // quiet: se va sin efectos (murio el jefe)
    if (burst) {
      // algunos enemigos revientan y largan balas al morir (rompe el "mato y me quedo quieto")
      const offset = Math.random() * Math.PI;
      for (let i = 0; i < burst.count; i += 1) {
        this.ctx.combat.fireEnemy(this.centerX, this.centerY, offset + (i / burst.count) * Math.PI * 2, burst.speed, burst.texture);
      }
    }
    this.ctx.events.emit('enemy:killed', this);
    this.ctx.effects.burst(this.centerX, this.centerY, this.def.color, this.def.isBoss ? 40 : 12);
    this.ctx.effects.decal(this.x, this.y - 3, this.def.color, this.def.isBoss ? 3 : 1.4);
    // los que se rompen o se vuelcan dejan su charco (frasco de pickles, taza de cafe, copa)
    if (this.def.deathSpill && !this.quiet) this.ctx.hazards.spill(this.def.deathSpill, this.x, this.y - 2);
    this.ctx.sfx.play(this.def.isBoss ? 'bossDie' : 'enemyDie');
    this.ctx.effects.hitStop(this.def.isBoss ? 160 : 45);
    if (!this.def.isBoss) {
      // se parte en pedazos de su propio dibujo
      this.ctx.effects.shatter(this);
      this.setAlpha(0);
      this.shadow.setVisible(false);
      this.scene.time.delayedCall(120, () => this.destroy());
      return;
    }
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.5,
      scaleY: 0.3,
      alpha: 0,
      duration: this.def.isBoss ? 600 : 180,
      onComplete: () => this.destroy(),
    });
  }
}
