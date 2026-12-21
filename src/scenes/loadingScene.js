// Pantalla de carga de cocina: la olla hierve y la barra de fideos se llena. Sube rapido hasta
// ~72% y despues va mas lento (da tiempo a leer el consejo y genera expectativa).
// El arte se dibuja de verdad en el medio, de a poquito por cuadro.
import { fontFamily } from '../config/constants.js';
import { pal, hex } from '../art/palette.js';
import { textureJobs } from '../art/textureFactory.js';

const tips = [
  'El sartenazo devuelve las balas.',
  'Con el dash cruzás pozos y balas.',
  'Las propinas compran en la tienda.',
  'Si te mata, la torre arranca de cero.',
  'Tres copos de escarcha te congelan.',
  'La alacena siempre esconde algo.',
];
const fastUntil = 0.72;
const fastMs = 550;
const slowMs = 1600;
const jobsPerFrame = 4;

const style = (size, color) => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: 3, align: 'center' });

export class LoadingScene extends Phaser.Scene {
  constructor() {
    super('loading');
  }

  create() {
    const { width, height } = this.scale;
    const cx = Math.round(width / 2);
    this.cameras.main.setBackgroundColor(pal.ink);
    this.jobs = textureJobs(this);
    this.totalJobs = this.jobs.length;
    this.startedAt = this.time.now;
    this.add.sprite(cx, 82, 'loadPot').setScale(2).play('potBoil');
    this.add.text(cx, 128, 'HIRVIENDO EL AGUA', style(8, pal.cream)).setOrigin(0.5);
    // barra: marco de madera y fideo que avanza
    this.barX = cx - 80;
    this.barY = 142;
    const frame = this.add.graphics();
    frame.fillStyle(hex(pal.ink), 1).fillRect(this.barX - 3, this.barY - 3, 166, 16);
    frame.fillStyle(hex(pal.brown), 1).fillRect(this.barX - 2, this.barY - 2, 164, 14);
    frame.fillStyle(hex(pal.brownDark), 1).fillRect(this.barX, this.barY, 160, 10);
    this.fill = this.add.graphics();
    this.percent = this.add.text(cx, 164, '0%', style(8, pal.yellow)).setOrigin(0.5);
    this.add.text(cx, 186, tips[Math.floor(Math.random() * tips.length)], style(8, pal.pink)).setOrigin(0.5);
    this.shown = 0;
  }

  // Avance de mentira por tiempo: rapido hasta fastUntil, despues mas lento.
  timeline(elapsed) {
    if (elapsed < fastMs) return (elapsed / fastMs) * fastUntil;
    return Math.min(1, fastUntil + ((elapsed - fastMs) / slowMs) * (1 - fastUntil));
  }

  update(time) {
    for (let i = 0; i < jobsPerFrame && this.jobs.length; i += 1) this.jobs.shift()();
    const real = 1 - this.jobs.length / this.totalJobs;
    const target = Math.min(real, this.timeline(time - this.startedAt));
    if (target <= this.shown && target < 1) return;
    this.shown = target;
    const pct = Math.floor(this.shown * 100);
    this.percent.setText(`${pct}%`);
    const w = Math.floor(160 * this.shown);
    this.fill.clear();
    this.fill.fillStyle(hex(pal.yellow), 1).fillRect(this.barX, this.barY + 2, w, 6);
    this.fill.fillStyle(hex(pal.yellowDark), 1);
    for (let x = 0; x < w; x += 6) this.fill.fillRect(this.barX + x, this.barY + 2 + ((x / 6) % 2 ? 4 : 1), 3, 1);
    this.fill.fillStyle(hex(pal.white), 1).fillRect(this.barX, this.barY + 2, w, 1);
    if (this.shown >= 1 && !this.done) {
      this.done = true;
      this.time.delayedCall(250, () => {
        this.cameras.main.fadeOut(220, 26, 18, 32);
        this.time.delayedCall(240, () => this.scene.start('title'));
      });
    }
  }
}
