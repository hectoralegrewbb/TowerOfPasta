// Escena corta entre pisos, sin dialogo: el cocinero sube la escalera hacia el piso nuevo y el
// hueco de la escalera ya muestra como es (escarcha en la camara, harina en la panaderia...).
// La escalera, la pared y la puerta salen de los colores del piso que viene; lo propio de cada
// piso lo agrega climbMoods. Tocar o cualquier tecla la saltea.
import { floors } from '../data/floors.js';
import { pal, hex } from '../art/palette.js';
import { Sfx } from '../systems/sfx.js';
import { playSong } from '../systems/music.js';
import { textStyle } from './menuKit.js';
import { climbMoods } from './climbMoods.js';

const stepCount = 9;
const stepW = 24;
const stepH = 14;
const stepMs = 520; // ritmo tranquilo: se llega a ver el piso que viene
const startPauseMs = 700;

export class ClimbScene extends Phaser.Scene {
  constructor() {
    super('climb');
  }

  create(data) {
    this.next = data;
    this.theme = floors[data.floor];
    this.sfx = new Sfx(this, { boss: this.theme.boss });
    this.done = false;
    this.cx = Math.round(this.scale.width / 2);
    this.cameras.main.setBackgroundColor(pal.ink).fadeIn(250, 26, 18, 32);
    const colors = this.theme.tiles;
    this.base = { x: this.cx - Math.round((stepCount * stepW) / 2) - 10, y: 196 };
    this.g = this.add.graphics();
    this.paintWall(colors);
    this.paintStairs(colors);
    this.door = this.paintDoor(colors);
    this.chef = this.add.sprite(this.base.x + 8, this.base.y, 'chef').setOrigin(0.5, 1).setDepth(20).play('chefWalk');
    this.shadow = this.add.image(this.chef.x, this.chef.y, 'shadow').setDepth(19);
    this.mood = (climbMoods[data.floor] || climbMoods.default)(this, colors);
    this.climb();
    const skip = this.add.text(this.scale.width - 8, 8, 'SALTAR >', textStyle(8, pal.cream)).setOrigin(1, 0).setDepth(40);
    skip.setAlpha(0.7);
    // saltear solo con un toque nuevo (un dedo que venia apretado del juego no la corta)
    const canSkip = () => this.time.now - this.startedAt > 350;
    this.startedAt = this.time.now;
    this.input.on('pointerdown', () => canSkip() && this.finish());
    this.input.keyboard.on('keydown', () => canSkip() && this.finish());
  }

  // Pared de ladrillos con los colores del piso nuevo.
  paintWall(c) {
    const g = this.g;
    const w = this.scale.width;
    g.fillStyle(hex(c.wall)).fillRect(0, 0, w, 208);
    g.fillStyle(hex(c.wallDark));
    for (let y = 7; y < 208; y += 8) g.fillRect(0, y, w, 1);
    for (let y = 0; y < 208; y += 8) {
      const off = (y / 8) % 2 ? 8 : 0;
      for (let x = off; x < w; x += 16) g.fillRect(x, y, 1, 7);
    }
    g.fillStyle(hex(c.wallLight), 0.5);
    for (let y = 0; y < 208; y += 8) {
      const off = (y / 8) % 2 ? 9 : 1;
      for (let x = off; x < w; x += 16) g.fillRect(x, y, 6, 1);
    }
    // franja oscura abajo: el hueco de la escalera
    g.fillStyle(hex(pal.ink), 0.55).fillRect(0, 0, w, 10).fillRect(0, 198, w, 10);
  }

  stepTop(i) {
    return { x: this.base.x + i * stepW, y: this.base.y - i * stepH };
  }

  // Escalones: huella con los dos colores del piso, contrahuella y canto, cada uno con su sombra.
  paintStairs(c) {
    const g = this.g;
    for (let i = 0; i <= stepCount; i += 1) {
      const { x, y } = this.stepTop(i);
      const w = i === stepCount ? this.scale.width - x : stepW;
      g.fillStyle(hex(pal.ink)).fillRect(x - 1, y - 1, w + 1, 208 - y + 1);
      g.fillStyle(hex(i % 2 ? c.floorA : c.floorB)).fillRect(x, y, w, 4);
      g.fillStyle(hex(c.floorLine)).fillRect(x, y + 4, w, 1);
      g.fillStyle(hex(c.wallDark)).fillRect(x, y + 5, w, 208 - y - 5);
      g.fillStyle(hex(pal.ink), 0.25).fillRect(x, y + 5, 3, 208 - y - 5);
      // juntas del muro de la escalera, desfasadas como ladrillos
      g.fillStyle(hex(pal.ink), 0.18);
      for (let by = y + 13; by < 200; by += 8) g.fillRect(x + 3, by, w - 3, 1);
    }
    this.paintRail();
  }

  // Baranda: un poste por escalon y el pasamanos que sube en escalera de pixeles.
  paintRail() {
    const g = this.g;
    for (let i = 0; i < stepCount; i += 1) {
      const { x, y } = this.stepTop(i);
      g.fillStyle(hex(pal.ink)).fillRect(x + 3, y - 18, 3, 18);
      g.fillStyle(hex(pal.brownLight)).fillRect(x + 4, y - 17, 1, 17);
      g.fillStyle(hex(pal.ink)).fillRect(x + 3, y - 21, stepW + 1, 4);
      g.fillStyle(hex(pal.brown)).fillRect(x + 4, y - 20, stepW - 1, 2);
      g.fillStyle(hex(pal.brownLight)).fillRect(x + 4, y - 20, stepW - 1, 1);
      if (i < stepCount - 1) g.fillStyle(hex(pal.ink)).fillRect(x + stepW + 3, y - 21 - stepH, 3, stepH + 1);
    }
  }

  // Puerta del piso nuevo arriba a la derecha, con luz que sale por la rendija.
  paintDoor(c) {
    const top = this.stepTop(stepCount);
    const x = top.x + 30;
    const y = top.y - 44;
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(hex(pal.ink)).fillRect(x - 2, y - 2, 32, 46);
    g.fillStyle(hex(c.wallTrim)).fillRect(x, y, 28, 44);
    g.fillStyle(hex(pal.brownDark)).fillRect(x + 3, y + 3, 22, 41);
    g.fillStyle(hex(pal.brown)).fillRect(x + 4, y + 4, 20, 40);
    g.fillStyle(hex(pal.brownLight)).fillRect(x + 4, y + 4, 20, 1).fillRect(x + 7, y + 8, 6, 14).fillRect(x + 15, y + 8, 6, 14);
    g.fillStyle(hex(pal.yellow)).fillRect(x + 20, y + 26, 2, 2);
    // el marco queda siempre; la hoja de la puerta es lo que se abre
    const frame = this.add.graphics().setDepth(4);
    frame.fillStyle(hex(pal.ink)).fillRect(x - 2, y - 2, 32, 46);
    frame.fillStyle(hex(c.wallTrim)).fillRect(x, y, 28, 44);
    const glow = this.add.rectangle(x + 2, y + 6, 2, 37, hex(pal.yellow)).setOrigin(0, 0).setDepth(6);
    this.time.addEvent({ delay: 220, loop: true, callback: () => glow.setVisible(!glow.visible || this.doorOpen) });
    // hueco de la puerta abierta: la luz del piso nuevo llena el marco
    const inside = this.add.rectangle(x + 3, y + 3, 22, 41, hex(pal.yellow)).setOrigin(0, 0).setDepth(5.5).setVisible(false);
    return { x, y, w: 28, h: 44, g, glow, inside };
  }

  openDoor(open) {
    this.doorOpen = open;
    if (this.onDoor) this.onDoor(open);
    this.door.g.setVisible(!open);
    this.door.inside.setVisible(open);
    this.door.glow.setVisible(true);
  }

  // Momento de la escena en ms: arranca con una pausa y despues un escalon cada stepMs.
  beat(step) {
    return startPauseMs + step * stepMs;
  }

  // Sube un escalon por paso, con un saltito de 2 px a mitad de cada uno.
  climb() {
    this.chef.play('chefIdle');
    this.time.delayedCall(startPauseMs, () => {
      this.chef.play('chefWalk');
      playSong(this, 'escalera', { fade: 0.1 }); // un tiempo de la musica por escalon
    });
    for (let i = 1; i <= stepCount + 1; i += 1) {
      this.time.delayedCall(this.beat(i), () => {
        const top = this.stepTop(Math.min(i, stepCount));
        const x = i > stepCount ? this.door.x + 14 : top.x + 8;
        this.chef.setPosition(x, top.y - 2);
        this.time.delayedCall(120, () => this.chef.setY(top.y));
        this.shadow.setPosition(x, top.y);
        if (this.mood && this.mood.onStep) this.mood.onStep(i, this.chef);
      });
    }
    // arriba se para frente a la puerta un instante antes de entrar
    this.time.delayedCall(this.beat(stepCount + 1) + 200, () => this.chef.play('chefIdle'));
    const atDoor = this.beat(stepCount + 2) + 500;
    this.time.delayedCall(atDoor, () => {
      this.sfx.play('doorOpen');
      this.openDoor(true);
      // entra: un paso adentro, desaparece y la puerta se cierra detras
      this.time.delayedCall(220, () => {
        this.chef.setVisible(false);
        this.shadow.setVisible(false);
      });
      this.time.delayedCall(420, () => {
        this.openDoor(false);
        this.sfx.play('doorClose');
      });
    });
    this.time.delayedCall(atDoor + 1100, () => this.finish());
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.cameras.main.fadeOut(260, 26, 18, 32);
    this.time.delayedCall(280, () => this.scene.start('game', this.next));
  }
}
