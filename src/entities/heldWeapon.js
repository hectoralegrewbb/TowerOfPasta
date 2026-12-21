// El arma en la mano del cocinero: gira hacia donde apuntas, retrocede al disparar
// y marca la boca de fuego. Ayuda mucho a "leer" hacia donde vas a tirar.
import { depths } from '../config/constants.js';

const handOffset = { x: 0, y: -8 };
const reach = 6;

export class HeldWeapon {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.kickOffset = 0;
    this.sprite = scene.add.image(player.x, player.y, player.weapon.held).setOrigin(0.18, 0.5);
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
    const a = p.aimAngle;
    if (this.sprite.texture.key !== p.weapon.held) this.sprite.setTexture(p.weapon.held);
    this.kickOffset *= 0.7;
    const dist = (reach - this.kickOffset) * p.scaleX;
    const handY = p.y + handOffset.y * p.scaleY;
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
