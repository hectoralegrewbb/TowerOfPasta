// Dibuja solo el arte de la pantalla de carga y le pasa la posta: el resto se dibuja mientras carga.
import { createLoadingTextures } from '../art/textureFactory.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    createLoadingTextures(this);
    this.scene.start('loading');
  }
}
