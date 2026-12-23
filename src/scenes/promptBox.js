// Pregunta corta en pantalla con dos botones (subir la escalera, comprar un item).
// Se contesta con el dedo, el mouse o el teclado (Enter acepta, Escape no). La abre y la cierra
// el juego por el bus; esta pieza solo la dibuja y avisa la respuesta.
import { pal, hex } from '../art/palette.js';
import { makeButton, textStyle } from './menuKit.js';
import { uiBlock } from '../systems/uiBlock.js';
import { haptics } from '../systems/haptics.js';

const minBoxW = 220;
const boxH = 50;

export class PromptBox {
  constructor(scene, bus) {
    this.scene = scene;
    this.bus = bus;
    this.parts = [];
    this.current = null;
    bus.on('prompt:open', (ask) => this.open(ask));
    bus.on('prompt:close', (id) => this.close(id));
    this.onKey = (event) => {
      if (!this.current) return;
      if (event.key === 'Enter') this.answer(true);
      else if (event.key === 'Escape' || event.key === 'Backspace') this.answer(false);
    };
    scene.input.keyboard.on('keydown', this.onKey);
    scene.events.once('shutdown', () => uiBlock.set('prompt', null));
  }

  open(ask) {
    if (this.current && this.current.id === ask.id) return;
    this.clear();
    this.current = ask;
    const { width } = this.scene.scale;
    const cx = Math.round(width / 2);
    const top = 40; // arriba al centro: no tapa al cocinero ni los botones tactiles de abajo
    const title = this.scene.add.text(cx, top + 10, ask.title, textStyle(8, pal.yellow)).setOrigin(0.5).setDepth(91);
    const boxW = Math.max(minBoxW, Math.ceil(title.width / 2) * 2 + 16); // los nombres largos ensanchan el cartel
    const left = cx - boxW / 2;
    const g = this.scene.add.graphics().setDepth(90);
    g.fillStyle(hex(pal.ink)).fillRect(left + 2, top + 2, boxW, boxH);
    g.fillStyle(hex(pal.ink), 0.92).fillRect(left, top, boxW, boxH);
    g.fillStyle(hex(pal.yellow)).fillRect(left, top, boxW, 1).fillRect(left, top + boxH - 1, boxW, 1).fillRect(left, top, 1, boxH).fillRect(left + boxW - 1, top, 1, boxH);
    const yes = makeButton(this.scene, cx - 52, top + 32, 96, ask.yes, () => this.answer(true));
    const no = makeButton(this.scene, cx + 52, top + 32, 96, ask.no, () => this.answer(false));
    yes.selected = true;
    yes.paint();
    [yes, no].forEach((b) => {
      [b.box, b.text, b.zone].forEach((o) => o.setDepth(92));
      b.zone.on('pointerup', () => b.onPick());
    });
    this.parts = [g, title];
    this.buttons = [yes, no];
    // aparece de abajo de a pixel entero
    [g, title, ...this.buttons.flatMap((b) => [b.box, b.text])].forEach((o) => {
      o.y += 6;
      [4, 2, 0].forEach((dy, i) => this.scene.time.delayedCall(30 * (i + 1), () => o.active && (o.y = o.y - 2)));
    });
    uiBlock.set('prompt', { x: left - 4, y: top - 4, w: boxW + 8, h: boxH + 8 });
    haptics.play('tap');
  }

  answer(accepted) {
    const ask = this.current;
    if (!ask) return;
    this.clear();
    this.bus.emit('prompt:answer', { id: ask.id, accepted });
  }

  close(id) {
    if (this.current && (!id || this.current.id === id)) this.clear();
  }

  clear() {
    this.parts.forEach((o) => o.destroy());
    (this.buttons || []).forEach((b) => b.destroy());
    this.parts = [];
    this.buttons = [];
    this.current = null;
    uiBlock.set('prompt', null);
  }
}
