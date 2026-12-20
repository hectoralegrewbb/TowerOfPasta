// Genera todas las texturas (el arte es codigo) y pasa al titulo.
import { createAllTextures } from '../art/textureFactory.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    createAllTextures(this);
    this.scene.start('title');
  }
}
