// Final del juego (despues de vencer a Don Martino en el piso 8).
// 1. La maquina de pasta rota y Martino en el piso: la verdad.  2. Te paga el sueldo y te da las llaves.
// 3. Fetuchinni reabre al sol, con la comida trabajando en blanco.  Tocar avanza; SALTAR va al resumen.
import { pal } from '../art/palette.js';
import { Sfx } from '../systems/sfx.js';
import { playSong } from '../systems/music.js';
import { haptics } from '../systems/haptics.js';
import { textStyle } from './menuKit.js';

const staff = [
  ['tomatito', 'tomatitoWalk'],
  ['meatball', 'meatballRoll'],
  ['noqui', 'noquiHop'],
  ['ravioli', 'ravioliWalk'],
  ['taza', 'tazaHop'],
  ['corcho', 'corchoHop'],
];

export class FinaleScene extends Phaser.Scene {
  constructor() {
    super('finale');
  }

  create(summary) {
    this.summary = summary;
    this.sfx = new Sfx(this);
    this.cx = Math.round(this.scale.width / 2);
    this.layer = [];
    this.timers = [];
    this.finished = false;
    this.cameras.main.setBackgroundColor(pal.ink).fadeIn(300, 26, 18, 32);
    const skip = this.add.text(this.scale.width - 8, 8, 'SALTAR >', textStyle(8, pal.cream)).setOrigin(1, 0).setDepth(30);
    skip.setInteractive({ useHandCursor: true }).on('pointerup', (p, x, y, event) => {
      event.stopPropagation();
      this.finish();
    });
    // franja oscura abajo para el texto: asi nunca tapa a los personajes
    this.add.rectangle(0, 184, this.scale.width, 24, 0x2b1d2e).setOrigin(0, 0).setDepth(29);
    this.caption = this.add.text(this.cx, 196, '', { ...textStyle(8, pal.cream, 0), wordWrap: { width: 340 }, lineSpacing: 3, align: 'center' }).setOrigin(0.5).setDepth(30);
    this.input.on('pointerup', () => this.advance());
    this.input.keyboard.on('keydown', (event) => (event.key === 'Escape' ? this.finish() : this.advance()));
    this.steps = [() => this.truth(), () => this.payday(), () => this.reopen()];
    this.step = -1;
    this.advance();
  }

  later(ms, fn) {
    const timer = this.time.delayedCall(ms, fn);
    this.timers.push(timer);
    return timer;
  }

  add2(obj) {
    this.layer.push(obj);
    return obj;
  }

  clear() {
    this.timers.forEach((t) => t.remove(false));
    this.timers = [];
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.caption.setText('');
  }

  advance() {
    if (this.finished) return;
    this.step += 1;
    if (this.step >= this.steps.length) {
      this.finish();
      return;
    }
    this.clear();
    this.cameras.main.flash(120, 26, 18, 32);
    this.steps[this.step]();
  }

  say(text) {
    this.caption.setText(text);
  }

  // Globo de dialogo arriba de alguien (texto pixel, sin bordes redondeados).
  bubble(x, y, text, color = pal.white) {
    return this.add2(this.add.text(x, y, text, { ...textStyle(8, color), align: 'center', lineSpacing: 4 }).setOrigin(0.5, 1).setDepth(20));
  }

  office() {
    const cx = this.cx;
    this.add2(this.add.image(cx, 0, 'officeBg').setOrigin(0.5, 0));
    this.add2(this.add.image(cx + 70, 166, 'pastaMachine', 3).setOrigin(0.5, 1));
    const martino = this.add2(this.add.sprite(cx - 4, 168, 'martino', 3).setOrigin(0.5, 1));
    const chef = this.add2(this.add.sprite(cx - 110, 168, 'chef').setOrigin(0.5, 1).play('chefIdle'));
    return { martino, chef };
  }

  truth() {
    playSong(this, 'intro', { fade: 1 });
    const { martino } = this.office();
    this.say('La máquina de pasta quedó hecha chatarra.');
    this.later(1600, () => {
      this.bubble(martino.x - 20, martino.y - 46, 'Esa máquina le daba\nvida a la comida...', pal.cream);
      this.sfx.play('cry');
    });
    this.later(3600, () => {
      this.say('La usaba para que la comida\ntrabajara gratis. Así no pagaba sueldos.');
    });
    this.later(7400, () => this.advance());
  }

  payday() {
    playSong(this, 'tienda', { fade: 1 });
    const { martino, chef } = this.office();
    const talk = this.bubble(martino.x - 20, martino.y - 46, 'Está bien, está bien.\nTomá tu sueldo.', pal.cream);
    const envelope = this.add2(this.add.image(martino.x, martino.y - 10, 'payEnvelope'));
    const keys = this.add2(this.add.image(martino.x + 8, martino.y - 8, 'keyRing'));
    // el sobre y las llaves saltan hasta el cocinero de a pixeles enteros
    [envelope, keys].forEach((obj, k) => {
      const fx = obj.x;
      const fy = obj.y;
      const tx = chef.x + (k ? 10 : -4);
      const ty = chef.y - 30 - k * 6;
      this.later(900 + k * 400, () => {
        const start = this.time.now;
        const hop = this.time.addEvent({ delay: 16, loop: true, callback: () => {
          const t = Math.min(1, (this.time.now - start) / 600);
          obj.setPosition(Math.round(fx + (tx - fx) * t), Math.round(fy + (ty - fy) * t - Math.sin(t * Math.PI) * 30));
          if (t < 1) return;
          hop.remove(false);
          this.sfx.play(k ? 'item' : 'coin');
          haptics.play('coin');
        } });
        this.timers.push(hop);
      });
    });
    this.later(2200, () => {
      talk.setVisible(false);
      this.add2(this.add.text(chef.x, chef.y - 52, '+ SUELDO\n+ LLAVES', { ...textStyle(8, pal.yellow), align: 'center', lineSpacing: 4 }).setOrigin(0.5, 1));
      this.say('Cobraste el mes. Y te quedás\ncon las llaves del local.');
    });
    this.later(6000, () => this.advance());
  }

  reopen() {
    const cx = this.cx;
    playSong(this, 'final', { fade: 0.4 });
    this.add2(this.add.image(cx, 0, 'sunnyFacade').setOrigin(0.5, 0));
    this.add2(this.add.text(cx, 35, 'FETUCHINNI', textStyle(8, pal.ink, 0)).setOrigin(0.5));
    this.add2(this.add.image(cx, 66, 'restaurantDoors', 2).setOrigin(0.5, 0));
    const open = this.add2(this.add.text(cx, 84, 'ABIERTO', textStyle(8, pal.greenLight)).setOrigin(0.5).setDepth(5));
    const blink = this.time.addEvent({ delay: 400, loop: true, callback: () => open.setVisible(!open.visible) });
    this.timers.push(blink);
    const chef = this.add2(this.add.sprite(cx, 182, 'chef').setOrigin(0.5, 1).play('chefIdle'));
    this.add2(this.add.image(chef.x, chef.y, 'shadow'));
    // la comida ahora trabaja en el salon, de a una va llegando a su lugar
    staff.forEach(([texture, anim], i) => {
      const side = i % 2 ? 1 : -1;
      const slot = cx + side * (44 + Math.floor(i / 2) * 34);
      const sprite = this.add2(this.add.sprite(cx + side * 280, 182, texture).setOrigin(0.5, 1).play(anim));
      sprite.setFlipX(side > 0);
      this.later(300 + i * 350, () => {
        const walk = this.time.addEvent({ delay: 20, loop: true, callback: () => {
          if (sprite.x === slot) {
            walk.remove(false);
            return;
          }
          sprite.x += Math.sign(slot - sprite.x);
        } });
        this.timers.push(walk);
      });
    });
    this.say('Fetuchinni reabrió. La comida ya no ataca:\nahora cobra a fin de mes.');
    this.later(2800, () => this.sfx.play('clear'));
    this.later(8000, () => this.advance());
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.cameras.main.fadeOut(300, 26, 18, 32);
    this.time.delayedCall(320, () => this.scene.start('end', this.summary));
  }
}
