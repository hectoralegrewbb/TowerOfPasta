// Intro de la primera partida (se ve una sola vez; se puede repetir desde Opciones).
// 1. Una mano sostiene el telegrama de despido.  2. La mano lo aprieta.
// 3. Salis en un dia de tormenta a buscar respuestas.  4. Restos de comida en la puerta: juntas valor y entras.
// Tocar avanza a la escena siguiente; SALTAR la termina.
import { pal } from '../art/palette.js';
import { Sfx } from '../systems/sfx.js';
import { playSong } from '../systems/music.js';
import { haptics } from '../systems/haptics.js';
import { Effects } from '../systems/effects.js';
import { settings } from '../core/settings.js';
import { textStyle } from './menuKit.js';

export class IntroScene extends Phaser.Scene {
  constructor() {
    super('intro');
  }

  create(data = {}) {
    this.floor = data.floor || 1;
    this.sfx = new Sfx(this);
    this.effects = new Effects(this);
    playSong(this, 'intro', { fade: 0.8 });
    this.cx = Math.round(this.scale.width / 2);
    this.layer = [];
    this.timers = [];
    this.rain = null;
    this.finished = false;
    this.cameras.main.setBackgroundColor(pal.ink);
    const skip = this.add.text(this.scale.width - 8, 8, 'SALTAR >', textStyle(8, pal.cream)).setOrigin(1, 0).setDepth(30);
    skip.setInteractive({ useHandCursor: true }).on('pointerup', (p, x, y, event) => {
      event.stopPropagation();
      this.finish();
    });
    this.caption = this.add.text(this.cx, 192, '', { ...textStyle(8, pal.cream), wordWrap: { width: 330 } }).setOrigin(0.5).setDepth(30);
    this.input.on('pointerup', () => this.advance());
    this.input.keyboard.on('keydown', (event) => (event.key === 'Escape' ? this.finish() : this.advance()));
    this.steps = [() => this.telegram(), () => this.crumple(), () => this.storm(), () => this.door()];
    this.step = -1;
    this.advance();
  }

  later(ms, fn) {
    const timer = this.time.delayedCall(ms, fn);
    this.timers.push(timer);
    return timer;
  }

  clear() {
    this.timers.forEach((t) => t.remove(false));
    this.timers = [];
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    if (this.rain) this.rain.destroy();
    this.rain = null;
    this.caption.setText('');
  }

  add2(obj) {
    this.layer.push(obj);
    return obj;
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

  // Sacudon de a pixeles enteros (sin tween suave).
  jolt(target, times = 4) {
    const baseX = target.x;
    for (let i = 0; i < times; i += 1) this.later(i * 45, () => target.setX(baseX + (i % 2 ? -2 : 2)));
    this.later(times * 45, () => target.setX(baseX));
  }

  telegram() {
    const cx = this.cx;
    this.add2(this.add.image(cx, 96, 'telegram', 0));
    const left = cx - 75;
    this.add2(this.add.text(left + 8, 50, 'TELEGRAMA', textStyle(8, pal.white, 0)));
    const lines = ['FETUCHINNI CERRO', 'QUEDA DESPEDIDO.', 'SUELDO: NO HAY.', '', 'DON MARTINO'];
    lines.forEach((line, i) => {
      const t = this.add2(this.add.text(left + 8, 66 + i * 12, '', textStyle(8, pal.inkSoft, 0)));
      // la maquina de escribir: letra por letra
      [...line].forEach((ch, k) => this.later(250 + i * 420 + k * 18, () => {
        t.setText(t.text + ch);
        if (k % 3 === 0) this.sfx.play('typeKey');
      }));
    });
    this.later(400, () => this.say('Llegó un telegrama.'));
    this.later(3600, () => this.advance());
  }

  crumple() {
    const paper = this.add2(this.add.image(this.cx, 96, 'telegram', 1));
    this.sfx.play('paper');
    haptics.play('hurt');
    this.jolt(paper);
    this.later(650, () => {
      paper.setFrame(2);
      this.sfx.play('paper');
      haptics.play('hurt');
      this.jolt(paper, 6);
      this.say('La mano aprieta el papel.');
    });
    this.later(2400, () => this.advance());
  }

  storm() {
    const cx = this.cx;
    this.add2(this.add.image(cx, 0, 'streetBg').setOrigin(0.5, 0));
    const left = cx - 240;
    this.add2(this.add.text(left + 310, 130, 'FETUCHINNI', textStyle(8, pal.yellow, 0)).setOrigin(0.5));
    const chef = this.add2(this.add.sprite(left + 40, 166, 'chef').setOrigin(0.5, 1).play('chefWalk'));
    this.add2(this.add.image(chef.x, chef.y, 'shadow'));
    // camina de a 1 px por paso hacia la torre
    const target = left + 296;
    this.later(0, () => {
      const walk = this.time.addEvent({ delay: 40, loop: true, callback: () => {
        if (chef.x < target) chef.x += 1;
        else {
          chef.play('chefIdle');
          walk.remove(false);
        }
      } });
      this.timers.push(walk);
    });
    this.makeRain();
    this.say('Salís en un día de tormenta a buscar respuestas.');
    [900, 3300].forEach((ms) => this.later(ms, () => this.lightning()));
    this.later(6000, () => this.advance());
  }

  makeRain() {
    const g = this.add.graphics().setDepth(20);
    const drops = Array.from({ length: 70 }, () => ({ x: Math.random() * this.scale.width, y: Math.random() * 208 }));
    const tick = this.time.addEvent({ delay: 33, loop: true, callback: () => {
      g.clear();
      g.fillStyle(0xa9bcd6, 0.7);
      drops.forEach((d) => {
        d.y += 7;
        d.x -= 2;
        if (d.y > 208) {
          d.y = -6;
          d.x = Math.random() * (this.scale.width + 40);
        }
        g.fillRect(Math.round(d.x), Math.round(d.y), 1, 4);
      });
    } });
    this.timers.push(tick);
    this.rain = g;
  }

  lightning() {
    this.cameras.main.flash(90, 255, 255, 240);
    this.later(160, () => this.cameras.main.flash(60, 255, 255, 240));
    this.sfx.play('thunder');
    haptics.play('doorClose');
  }

  door() {
    const cx = this.cx;
    this.add2(this.add.image(cx, 0, 'facadeBg').setOrigin(0.5, 0));
    this.add2(this.add.text(cx, 39, 'FETUCHINNI', textStyle(8, pal.yellow, 0)).setOrigin(0.5));
    const doors = this.add2(this.add.image(cx, 58, 'restaurantDoors', 0).setOrigin(0.5, 0));
    // restos de comida en la vereda: manchas de los enemigos, una cascara y un fideo
    [[cx - 30, 186, 0xff4d4d, 'splat0'], [cx + 22, 190, 0xffd23f, 'splat3'], [cx + 52, 182, 0x9b5de5, 'splat5'], [cx - 64, 194, 0xb0683a, 'splat1']].forEach(([x, y, color, key]) => {
      this.add2(this.add.image(x, y, this.effects.splatTexture(key, color)).setAlpha(0.8));
    });
    this.add2(this.add.image(cx + 34, 186, 'peel'));
    this.add2(this.add.image(cx - 14, 196, 'noodle'));
    const chef = this.add2(this.add.sprite(cx - 150, 196, 'chef').setOrigin(0.5, 1).play('chefWalk'));
    const shadow = this.add2(this.add.image(chef.x, chef.y, 'shadow'));
    const walkTo = (x, then) => {
      chef.play('chefWalk');
      const walk = this.time.addEvent({ delay: 30, loop: true, callback: () => {
        chef.x += Math.sign(x - chef.x);
        shadow.x = chef.x;
        if (chef.x === x) {
          walk.remove(false);
          chef.play('chefIdle');
          if (then) then();
        }
      } });
      this.timers.push(walk);
    };
    this.makeRain();
    walkTo(cx - 76, () => {
      const q = this.add2(this.add.text(chef.x, chef.y - 30, '?', textStyle(16, pal.white)).setOrigin(0.5));
      this.say('Hay restos de comida en la puerta...');
      this.later(1700, () => {
        q.setText('!').setColor(pal.yellow);
        this.sfx.play('lunge');
        this.say('Juntás valor y entrás.');
        this.later(700, () => {
          q.destroy();
          walkTo(cx, () => {
            doors.setFrame(1);
            this.sfx.play('doorOpen');
            this.later(180, () => doors.setFrame(2));
            this.later(500, () => {
              chef.setDepth(1);
              const fade = this.time.addEvent({ delay: 40, repeat: 10, callback: () => {
                chef.y -= 1;
                chef.alpha = Math.max(0, chef.alpha - 0.1);
              } });
              this.timers.push(fade);
              this.later(700, () => this.finish());
            });
          });
        });
      });
    });
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    settings.introSeen = true;
    this.cameras.main.fadeOut(300, 26, 18, 32);
    this.time.delayedCall(320, () => this.scene.start('game', { floor: this.floor }));
  }
}
