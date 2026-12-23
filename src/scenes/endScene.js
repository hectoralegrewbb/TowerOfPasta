// Fin de la partida: despedido (muerte) o juego ganado (despues del final).
import { fontFamily } from '../config/constants.js';
import { playSong } from '../systems/music.js';
import { pal } from '../art/palette.js';

const style = (size, color, stroke = 3) => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: stroke, align: 'center' });

const deathLines = [
  'Te despidieron... otra vez.',
  'La comida ganó esta vuelta.',
  'Ni el mes, ni la vida.',
  'Don Martino se ríe desde arriba.',
];

export class EndScene extends Phaser.Scene {
  constructor() {
    super('end');
  }

  create(summary) {
    this.cameras.main.setBackgroundColor(pal.ink).fadeIn(300, 26, 18, 32);
    playSong(this, summary.win ? 'final' : 'despedido', { fade: 0.8, level: 1 });
    const cx = this.scale.width / 2;
    const gameHeight = this.scale.height;
    const beatGame = summary.win && summary.floor >= 8;
    let title = '¡DESPEDIDO!';
    if (summary.win) title = beatGame ? '¡COBRASTE!' : `¡PISO ${summary.floor} SUPERADO!`;
    const titleText = this.add.text(cx, 26, title, style(16, summary.win ? pal.yellow : pal.tomato, 5)).setOrigin(0.5);
    titleText.setScale(0.3);
    this.tweens.add({ targets: titleText, scale: 1, duration: 400, ease: 'Back.Out' });
    let line = deathLines[summary.seed % deathLines.length];
    if (summary.win) line = beatGame ? 'Fetuchinni reabrió con los sueldos al día.' : `Subiste hasta el piso ${summary.floor}.`;
    this.add.text(cx, 52, line, { ...style(8, pal.cream), lineSpacing: 5 }).setOrigin(0.5);
    const mins = Math.floor(summary.seconds / 60);
    const secs = `${summary.seconds % 60}`.padStart(2, '0');
    const rows = [
      ['Piso alcanzado', `${summary.floor}/8`],
      ['Tiempo', `${mins}:${secs}`],
      ['Cuartos limpiados', summary.rooms],
      ['Comida vencida', summary.kills],
      ['Propinas', summary.coins],
      ['Sinergias', summary.synergies || 0],
      ['Semilla', summary.seed],
    ];
    rows.forEach(([label, value], i) => {
      this.add.text(cx - 110, 72 + i * 12, label, style(8, pal.steelMid)).setOrigin(0, 0.5);
      this.add.text(cx + 110, 72 + i * 12, `${value}`, style(8, pal.white)).setOrigin(1, 0.5);
    });
    // items de la partida como iconos (hasta 2 filas de 16)
    const icons = summary.icons || [];
    const perRow = 16;
    icons.slice(0, perRow * 2).forEach((key, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, icons.length - row * perRow);
      const x = Math.round(cx - ((inRow - 1) * 18) / 2 + (i % perRow) * 18);
      this.add.image(x, 160 + row * 17, key);
    });
    const prompt = this.add.text(cx, gameHeight - 18, 'CLICK O TOCA PARA OTRA PARTIDA', style(8, pal.white)).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 520, yoyo: true, repeat: -1 });
    this.time.delayedCall(700, () => {
      this.input.once('pointerdown', () => this.restart());
      this.input.keyboard.once('keydown', () => this.restart());
    });
  }

  restart() {
    this.cameras.main.fadeOut(220, 26, 18, 32);
    this.time.delayedCall(240, () => this.scene.start('game', { floor: 1 }));
  }
}
