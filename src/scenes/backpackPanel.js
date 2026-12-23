// Pantalla de la mochila: grilla de items, descripcion del elegido y el boton de soltar.
// Las reglas (cuando se abre, que pasa al soltar) estan en systems/backpack.js.
import { pal, hex } from '../art/palette.js';
import { makeButton, textStyle } from './menuKit.js';
import { uiBlock } from '../systems/uiBlock.js';
import { haptics } from '../systems/haptics.js';

const panelW = 300;
const panelH = 192;
const top = 8;
const cell = 24;
const perRow = 11;
const depth = 95;

export class BackpackPanel {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;
    this.isOpen = false;
    this.index = 0;
    this.parts = [];
    this.cells = [];
    this.handled = new WeakSet();
    const kb = scene.input.keyboard;
    kb.addCapture('TAB');
    kb.on('keydown', (event) => this.onKey(event));
    scene.events.once('shutdown', () => uiBlock.set('bag', null));
  }

  get bag() {
    return this.game.backpack;
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  open() {
    if (this.isOpen || this.game.ended || !this.bag.open()) return;
    this.isOpen = true;
    this.index = 0;
    const { width, height } = this.scene.scale;
    uiBlock.set('bag', { x: 0, y: 0, w: width, h: height });
    this.scene.input.setDefaultCursor('default');
    this.game.sfx.play('menuPick');
    haptics.play('tap');
    this.render();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.clear();
    this.bag.close();
    uiBlock.set('bag', null);
    this.scene.input.setDefaultCursor('none');
  }

  // Si la partida termina con la mochila abierta, se cierra sola.
  update() {
    if (this.isOpen && (this.game.ended || this.game.player.isDead)) this.close();
  }

  clear() {
    this.parts.forEach((o) => o.destroy());
    this.parts = [];
    this.cells = [];
  }

  add(object) {
    this.parts.push(object);
    return object.setDepth ? object.setDepth(depth) : object;
  }

  render() {
    this.clear();
    const cx = Math.round(this.scene.scale.width / 2);
    const left = cx - panelW / 2;
    const list = this.bag.list();
    this.index = Math.max(0, Math.min(this.index, list.length - 1));
    const g = this.add(this.scene.add.graphics());
    g.fillStyle(hex(pal.ink), 0.6).fillRect(0, 0, this.scene.scale.width, this.scene.scale.height);
    g.fillStyle(hex(pal.inkSoft)).fillRect(left, top, panelW, panelH);
    g.lineStyle(1, hex(pal.yellow)).strokeRect(left + 0.5, top + 0.5, panelW - 1, panelH - 1);
    this.add(this.scene.add.text(cx, top + 14, 'MOCHILA', textStyle(16, pal.yellow, 4)).setOrigin(0.5));
    this.frame = this.add(this.scene.add.graphics());
    list.forEach((item, i) => this.addCell(item, i, left + (panelW - perRow * cell) / 2, top + 28));
    this.name = this.add(this.scene.add.text(cx, top + 128, '', textStyle(8, pal.yellow)).setOrigin(0.5, 0));
    this.desc = this.add(this.scene.add.text(cx, top + 139, '', { ...textStyle(8, pal.cream), wordWrap: { width: panelW - 16 } }).setOrigin(0.5, 0));
    this.combo = this.add(this.scene.add.text(cx, top + 160, '', textStyle(8, '#a6f08f')).setOrigin(0.5, 0));
    this.dropButton = this.addButton(cx - 62, 'SOLTAR', () => this.drop());
    this.addButton(cx + 62, 'CERRAR', () => this.close());
    if (list.length) this.select(this.index, true);
    else {
      this.dropButton.text.setAlpha(0.4);
      this.desc.setText('Todavía no llevás nada. Tu sartén no cuenta: esa va siempre con vos.');
    }
  }

  addCell(item, i, x0, y0) {
    const x = x0 + (i % perRow) * cell + cell / 2;
    const y = y0 + Math.floor(i / perRow) * cell + cell / 2;
    const zone = this.add(this.scene.add.zone(x, y, cell, cell).setInteractive({ useHandCursor: true }));
    zone.on('pointerdown', () => this.select(i));
    this.add(this.scene.add.image(x, y, item.icon));
    this.cells.push({ item, x, y });
  }

  addButton(x, label, onPick) {
    const button = makeButton(this.scene, x, top + 180, 116, label, onPick);
    [button.box, button.text, button.zone].forEach((o) => o.setDepth(depth + 1));
    button.zone.on('pointerover', () => this.paintButton(button, true));
    button.zone.on('pointerout', () => this.paintButton(button, false));
    button.zone.on('pointerup', () => button.onPick());
    this.parts.push(button);
    return button;
  }

  paintButton(button, selected) {
    button.selected = selected;
    button.paint();
  }

  select(i, silent = false) {
    if (!this.cells[i]) return;
    this.index = i;
    const { item } = this.cells[i];
    this.frame.clear();
    this.cells.forEach(({ x, y }, k) => {
      this.frame.fillStyle(hex(k === i ? pal.purpleDark : pal.ink)).fillRect(x - 11, y - 11, 22, 22);
      if (k === i) this.frame.lineStyle(1, hex(pal.yellow)).strokeRect(x - 10.5, y - 10.5, 21, 21);
    });
    this.name.setText(item.name);
    this.desc.setText(item.desc);
    const combos = this.bag.synergiesOf(item).map((syn) => syn.name);
    this.combo.setText(this.comboText(combos));
    if (!silent) this.game.sfx.play('menuMove');
  }

  // Aviso de lo que se pierde ademas del item.
  comboText(names) {
    if (!names.length) return '';
    return names.length === 1 ? `Se corta: ${names[0]}` : `Se cortan ${names.length} sinergias`;
  }

  drop() {
    const picked = this.cells[this.index];
    if (!picked) return;
    this.bag.drop(picked.item);
    haptics.play('item');
    this.render();
  }

  onKey(event) {
    if (this.handled.has(event)) return; // Phaser repite un toque muy corto: soltaria dos items
    this.handled.add(event);
    const key = event.key.toLowerCase();
    if (key === 'i' || key === 'tab') {
      if (!event.repeat) this.toggle();
      return;
    }
    if (!this.isOpen) return;
    const step = { arrowright: 1, d: 1, arrowleft: -1, a: -1, arrowdown: perRow, s: perRow, arrowup: -perRow, w: -perRow }[key];
    if (step) this.select(this.index + step);
    else if (key === 'escape') this.close();
    else if ((key === 'enter' || key === 'delete') && !event.repeat) this.drop();
  }
}
