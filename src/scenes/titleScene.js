// Menu principal: solo el nombre del juego sobre una sarten gigante que brilla, y tres botones:
// Jugar, Opciones y FAQ.
import { touchState } from '../systems/touchState.js';
import { floors } from '../data/floors.js';
import { pal } from '../art/palette.js';
import { Sfx } from '../systems/sfx.js';
import { playSong } from '../systems/music.js';
import { settings } from '../core/settings.js';
import { makeButton, ButtonList, openOptions, openFaq, textStyle } from './menuKit.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const { width } = this.scale;
    const cx = Math.round(width / 2);
    this.starting = false;
    this.sfx = new Sfx(this);
    this.cameras.main.setBackgroundColor(pal.ink).fadeIn(250, 26, 18, 32);
    playSong(this, 'titulo');
    this.drawPan(cx);
    const top = this.add.text(cx, 24, 'TOWER OF', textStyle(16, pal.cream, 5)).setOrigin(0.5);
    const pasta = this.add.text(cx, 50, 'PASTA', textStyle(32, pal.yellow, 6)).setOrigin(0.5);
    pasta.setShadow(3, 3, pal.red, 0, true, true);
    // flota de a 1 px por paso (nada de movimiento suave en pixel art)
    this.time.addEvent({ delay: 450, loop: true, callback: () => {
      const dy = top.y === 24 ? 1 : -1;
      top.y += dy;
      pasta.y += dy;
    } });
    this.openMain();
    this.input.on('pointerdown', (pointer) => {
      if (pointer.wasTouch) touchState.active = true;
    });
  }

  drawPan(cx) {
    this.pan = this.add.sprite(cx + 8, 104, 'bigPan', 0).setScale(2).setAlpha(0.9);
    this.time.addEvent({ delay: 2600, loop: true, callback: () => this.pan.play('panGlint') });
    // chispitas que aparecen sobre el borde de la sarten
    this.time.addEvent({ delay: 380, loop: true, callback: () => {
      const a = Math.random() * Math.PI * 2;
      const x = Math.round(this.pan.x - 20 + Math.cos(a) * 62);
      const y = Math.round(this.pan.y - 30 + Math.sin(a) * 50);
      const spark = this.add.sprite(x, y, 'sparkle').play('sparkleTwinkle');
      spark.once('animationcomplete', () => spark.destroy());
    } });
  }

  openMain() {
    const cx = Math.round(this.scale.width / 2);
    const buttons = [
      makeButton(this, cx, 124, 110, 'JUGAR', () => this.play()),
      makeButton(this, cx, 148, 110, 'OPCIONES', () => this.openSub('options')),
      makeButton(this, cx, 172, 110, 'FAQ', () => this.openSub('faq')),
    ];
    this.main = new ButtonList(this, buttons, { sfx: this.sfx });
  }

  openSub(kind) {
    this.main.destroy();
    const back = () => this.openMain();
    if (kind === 'options') openOptions(this, { sfx: this.sfx, onClose: back, onReplayIntro: () => this.begin() });
    else openFaq(this, { sfx: this.sfx, onClose: back });
  }

  play() {
    // En celular, este primer toque tambien pone pantalla completa (necesita un gesto del usuario).
    if (touchState.active && !this.scale.isFullscreen) this.scale.startFullscreen();
    this.begin();
  }

  // Arranca la partida. La primera vez pasa antes por la intro.
  begin() {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(250, 26, 18, 32);
    // ?piso=2 arranca directo en ese piso (para probar pisos sin jugar los anteriores)
    const asked = Number(new URLSearchParams(window.location.search).get('piso'));
    const floor = floors[asked] ? asked : 1;
    const next = settings.introSeen ? 'game' : 'intro';
    this.time.delayedCall(260, () => this.scene.start(next, { floor }));
  }
}
