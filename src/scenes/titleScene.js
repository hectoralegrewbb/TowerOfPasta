// Pantalla de titulo: la torre, la comida viva rondando y el cocinero con su sarten.
import { fontFamily } from '../config/constants.js';
import { touchState } from '../systems/touchState.js';
import { floors } from '../data/floors.js';
import { pal, hex } from '../art/palette.js';

const style = (size, color, stroke = 4) => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: stroke, align: 'center' });

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const gameWidth = this.scale.width;
    this.cameras.main.setBackgroundColor(pal.ink);
    this.drawTower();
    const title = this.add.text(gameWidth / 2, 26, 'TOWER OF', style(16, pal.cream, 5)).setOrigin(0.5);
    const pasta = this.add.text(gameWidth / 2, 52, 'PASTA', style(32, pal.yellow, 6)).setOrigin(0.5);
    pasta.setShadow(3, 3, pal.red, 0, true, true);
    this.tweens.add({ targets: [title, pasta], y: '+=3', duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.text(gameWidth / 2, 77, '8 pisos de comida viva · sin revivir', style(8, pal.pink, 3)).setOrigin(0.5);
    this.add
      .text(gameWidth / 2, 162, 'Don Martino cerró sin avisar y no te pagó.\nSubí la torre y reclamá lo tuyo.', {
        ...style(8, pal.cream, 3),
        lineSpacing: 5,
      })
      .setOrigin(0.5);
    const prompt = this.add.text(gameWidth / 2, 194, 'CLICK O TOCÁ PARA EMPEZAR', style(8, pal.white, 3)).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 520, yoyo: true, repeat: -1 });
    this.addCast();
    // En celular, el primer toque tambien pone pantalla completa (necesita un gesto del usuario).
    this.input.once('pointerup', (pointer) => {
      if (pointer.wasTouch || touchState.active) {
        touchState.active = true;
        if (!this.scale.isFullscreen) this.scale.startFullscreen();
      }
      this.begin();
    });
    this.input.keyboard.once('keydown', () => this.begin());
  }

  drawTower() {
    const gameWidth = this.scale.width;
    const g = this.add.graphics();
    const cx = gameWidth / 2;
    g.fillStyle(hex(pal.inkSoft), 1).fillRect(cx - 70, 0, 140, 116);
    g.fillStyle(hex(pal.wallDark), 1).fillRect(cx - 62, 0, 124, 116);
    for (let y = 8; y < 100; y += 26) {
      for (let x = -44; x <= 28; x += 36) {
        const lit = (x + y) % 3 !== 0;
        g.fillStyle(hex(lit ? pal.yellow : pal.ink), lit ? 0.85 : 1).fillRect(cx + x, y, 14, 12);
      }
    }
    g.fillStyle(hex(pal.floorB), 1).fillRect(0, 118, gameWidth, 26);
    g.fillStyle(hex(pal.floorLine), 1);
    for (let x = 0; x < gameWidth; x += 16) g.fillRect(x, 118, 1, 26);
    g.fillStyle(hex(pal.red), 1).fillRect(0, 116, gameWidth, 3);
  }

  addCast() {
    const gameWidth = this.scale.width;
    const cx = gameWidth / 2;
    const chef = this.add.sprite(cx, 140, 'chef').setOrigin(0.5, 1).setScale(2).play('chefIdle');
    this.add.image(cx + 18, 120, 'heldSarten').setScale(2).setAngle(-30);
    this.tweens.add({ targets: chef, scaleY: 2.1, duration: 400, yoyo: true, repeat: -1 });
    const foes = [
      ['banana', 'bananaWalk', cx - 150, 138],
      ['onion', 'onionIdle', cx - 92, 140],
      ['meatball', 'meatballRoll', cx + 92, 140],
      ['pomodoro', 'pomodoroIdle', cx + 150, 142],
    ];
    foes.forEach(([texture, anim, x, y], i) => {
      const foe = this.add.sprite(x, y, texture).setOrigin(0.5, 1).setScale(texture === 'pomodoro' ? 1.4 : 2).play(anim);
      foe.setFlipX(x > cx);
      this.tweens.add({ targets: foe, y: y - 6, duration: 300 + i * 60, yoyo: true, repeat: -1, ease: 'Quad.Out', delay: i * 120 });
    });
  }

  begin() {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(250, 26, 18, 32);
    // ?piso=2 arranca directo en ese piso (para probar pisos sin jugar los anteriores)
    const asked = Number(new URLSearchParams(window.location.search).get('piso'));
    const floor = floors[asked] ? asked : 1;
    this.time.delayedCall(260, () => this.scene.start('game', { floor }));
  }
}
