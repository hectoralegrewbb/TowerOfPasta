// El arma en la mano del cocinero: gira hacia donde apuntas, retrocede al disparar
// y marca la boca de fuego. Ayuda mucho a "leer" hacia donde vas a tirar.
import { depths, playerTuning } from '../config/constants.js';
import { weapons } from '../data/weapons.js';

const handOffset = { x: 0, y: -8 };
const reach = 6;

export class HeldWeapon {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.kickOffset = 0;
    this.swingStart = null;
    this.swingAngle = 0;
    this.swingMs = scene.anims.get('swingAnim').duration;
    this.motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.sprite = scene.add.image(player.x, player.y, player.weapon.held).setOrigin(0.18, 0.5);
  }

  get swinging() {
    return this.swingStart !== null && !this.player.isDead
      && this.scene.time.now - this.swingStart < this.swingMs;
  }

  beginSwing(angle) {
    this.swingStart = this.scene.time.now;
    this.swingAngle = angle;
    this.kickOffset = 0;
  }

  muzzle() {
    const a = this.player.aimAngle;
    const length = reach + this.sprite.width * 0.82 - this.kickOffset;
    return {
      x: this.player.x + handOffset.x + Math.cos(a) * length,
      y: this.player.y + handOffset.y + Math.sin(a) * length,
    };
  }

  kick(amount = 2) {
    this.kickOffset = amount;
  }

  update() {
    const p = this.player;
    let a = p.aimAngle;
    let extension = 0;
    if (this.swinging) {
      const progress = (this.scene.time.now - this.swingStart) / this.swingMs;
      // El filo recorre el arco en los primeros tres cuadros. Los dos finales
      // recogen la mano. El ángulo queda fijado al que usó el combate.
      const sweep = Math.min(progress / 0.6, 1);
      const recover = Math.max(0, (progress - 0.6) / 0.4);
      const offset = (2 * sweep - 1) * (1 - recover * recover);
      const amount = this.motion?.matches ? 0.35 : 1;
      a = this.swingAngle + offset * playerTuning.swingArc * 0.5 * amount;
      extension = Math.sin(progress * Math.PI) * amount;
    } else {
      this.swingStart = null;
    }
    const texture = this.swinging ? weapons.sarten.held : p.weapon.held;
    if (this.sprite.texture.key !== texture) this.sprite.setTexture(texture);
    this.kickOffset *= 0.7;
    const dist = (reach + extension * 5 - this.kickOffset) * p.scaleX;
    const handY = p.y + (handOffset.y - extension * 4) * p.scaleY;
    this.sprite.setPosition(Math.round(p.x + handOffset.x + Math.cos(a) * dist), Math.round(handY + Math.sin(a) * dist));
    this.sprite.setRotation(a);
    this.sprite.setFlipY(Math.cos(a) < 0);
    const behind = Math.sin(a) < -0.35; // apuntando para arriba, el arma va detras del cuerpo
    this.sprite.setDepth(depths.actorsBase + p.y + (behind ? -1 : 1));
    // sigue al cocinero tambien mientras baja la escalera (se achica y desaparece con el)
    this.sprite.setVisible(!p.isDead || p.isClimbing).setAlpha(p.alpha).setScale(p.scaleX);
  }

  destroy() {
    this.sprite.destroy();
  }
}
