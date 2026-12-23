// Piezas de menu en pixel art: botones con borde, una lista navegable con teclado, mouse y dedo,
// y los paneles de Opciones y FAQ del titulo.
import { fontFamily } from '../config/constants.js';
import { pal, hex } from '../art/palette.js';
import { haptics } from '../systems/haptics.js';
import { settings } from '../core/settings.js';

export const textStyle = (size, color, stroke = 3) => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: stroke, align: 'center' });

// Boton: rectangulo con contorno y sombra, enteros siempre (nada de bordes redondeados).
export function makeButton(scene, x, y, width, label, onPick) {
  const height = 18;
  const box = scene.add.graphics();
  const text = scene.add.text(x, y, label, textStyle(8, pal.cream, 0)).setOrigin(0.5);
  const zone = scene.add.zone(x, y, width, height).setInteractive({ useHandCursor: true });
  const button = { box, text, zone, x, y, width, height, label, onPick, selected: false };
  button.paint = () => {
    const left = Math.round(x - width / 2);
    const top = Math.round(y - height / 2);
    box.clear();
    box.fillStyle(hex(pal.ink), 1).fillRect(left + 2, top + 2, width, height);
    box.fillStyle(hex(button.selected ? pal.yellow : pal.inkSoft), 1).fillRect(left, top, width, height);
    box.fillStyle(hex(button.selected ? pal.white : pal.purpleDark), 1).fillRect(left, top, width, 1);
    box.lineStyle(1, hex(pal.ink), 1).strokeRect(left + 0.5, top + 0.5, width - 1, height - 1);
    text.setColor(button.selected ? pal.ink : pal.cream);
    text.setY(button.selected ? y : y);
  };
  button.setLabel = (value) => {
    button.label = value;
    text.setText(value);
  };
  button.destroy = () => [box, text, zone].forEach((o) => o.destroy());
  button.paint();
  return button;
}

// Lista vertical: flechas/W/S para elegir, Enter/Espacio/Z para aceptar, mouse encima elige.
export class ButtonList {
  constructor(scene, buttons, { sfx, onBack } = {}) {
    this.scene = scene;
    this.buttons = buttons;
    this.sfx = sfx;
    this.onBack = onBack;
    this.index = 0;
    this.enabled = true;
    buttons.forEach((b, i) => {
      b.zone.on('pointerover', () => this.select(i));
      b.zone.on('pointerup', () => this.enabled && this.pick(i));
    });
    this.keyHandler = (event) => {
      if (!this.enabled) return;
      const key = event.key;
      if (key === 'ArrowDown' || key === 's' || key === 'S') this.select((this.index + 1) % this.buttons.length);
      else if (key === 'ArrowUp' || key === 'w' || key === 'W') this.select((this.index + this.buttons.length - 1) % this.buttons.length);
      else if (key === 'Enter' || key === ' ' || key === 'z' || key === 'Z') this.pick(this.index);
      else if (key === 'Escape' && this.onBack) this.onBack();
    };
    scene.input.keyboard.on('keydown', this.keyHandler);
    this.select(0, true);
  }

  select(i, silent = false) {
    if (i === this.index && !silent && this.buttons[i].selected) return;
    this.buttons.forEach((b, k) => {
      b.selected = k === i;
      b.paint();
    });
    this.index = i;
    if (!silent && this.sfx) this.sfx.play('menuMove');
  }

  pick(i) {
    this.select(i, true);
    const b = this.buttons[i];
    if (this.sfx) this.sfx.play('menuPick');
    haptics.play('tap');
    // saltito de 1 px: respuesta inmediata al toque
    b.text.setY(b.y + 1);
    this.scene.time.delayedCall(90, () => b.text.active && b.text.setY(b.y));
    b.onPick(b);
  }

  destroy() {
    this.scene.input.keyboard.off('keydown', this.keyHandler);
    this.buttons.forEach((b) => b.destroy());
  }
}

const faqPages = [
  ['¿De qué se trata?', 'Don Martino cerró el restaurante sin avisar y no te pagó. Subí los 8 pisos de la torre, vencé a la comida viva y reclamá lo tuyo.'],
  ['¿Cómo juego en la compu?', 'WASD o flechas: moverte. Mouse: apuntar y disparar. Espacio: dash. Click derecho o Q: sartenazo.'],
  ['¿Y en el celular?', 'Dedo izquierdo: moverte. Botón grande: dispara solo al enemigo más cercano. Tocá un enemigo para marcarlo. Botones chicos: dash y sartenazo.'],
  ['¿Qué pasa si me matan?', 'Se termina la partida. La próxima vez la torre se arma distinta. No hay vuelta atrás ni guardado a mitad de camino.'],
  ['¿Para qué son las propinas?', 'Para comprar armas y ayudas en la tienda de cada piso. Con la vida llena, la medialuna también te da una propina.'],
  ['¿Cómo devuelvo balas?', 'Con el sartenazo: las balas que tocan la sartén salen para el otro lado y le pegan a la comida.'],
  ['¿Qué es una sinergia?', 'Algunos ítems combinan: si juntás los dos correctos, aparece el cartel de sinergia y ganás un bonus extra.'],
  ['¿Puedo sacarme un ítem?', 'Sí. Con el cuarto en calma abrí la mochila (I o el ícono de arriba), elegí y soltalo. Queda en el piso por si te arrepentís.'],
  ['¿Hay cuartos secretos?', 'Uno por piso. Buscá una pared rajada en un cuarto limpio y dale un sartenazo.'],
];

// Panel oscuro a pantalla completa con titulo; devuelve un destructor.
function openPanel(scene, title) {
  const { width, height } = scene.scale;
  const parts = [];
  const g = scene.add.graphics().setDepth(50);
  g.fillStyle(hex(pal.ink), 0.94).fillRect(0, 0, width, height);
  g.fillStyle(hex(pal.inkSoft), 1).fillRect(Math.round(width / 2 - 150), 8, 300, 192);
  g.lineStyle(1, hex(pal.yellow), 1).strokeRect(Math.round(width / 2 - 150) + 0.5, 8.5, 299, 191);
  parts.push(g);
  parts.push(scene.add.text(width / 2, 22, title, textStyle(16, pal.yellow, 4)).setOrigin(0.5).setDepth(51));
  return { parts, close: () => parts.forEach((p) => p.destroy()) };
}

export function openOptions(scene, { sfx, onClose, onReplayIntro }) {
  const panel = openPanel(scene, 'OPCIONES');
  const cx = scene.scale.width / 2;
  const yesNo = (on) => (on ? 'SI' : 'NO');
  const labels = {
    sound: () => `SONIDO: ${yesNo(sfx.enabled)}`,
    music: () => `MUSICA: ${yesNo(sfx.musicEnabled)}`,
    haptics: () => `VIBRACION: ${yesNo(haptics.enabled)}`,
    full: () => `PANTALLA COMPLETA: ${yesNo(scene.scale.isFullscreen)}`,
  };
  let list = null;
  const close = () => {
    list.destroy();
    panel.close();
    onClose();
  };
  const buttons = [
    makeButton(scene, cx, 48, 200, labels.sound(), (b) => {
      sfx.toggle();
      b.setLabel(labels.sound());
    }),
    makeButton(scene, cx, 70, 200, labels.music(), (b) => {
      sfx.toggleMusic();
      b.setLabel(labels.music());
    }),
    makeButton(scene, cx, 92, 200, labels.haptics(), (b) => {
      haptics.toggle();
      haptics.play('item');
      b.setLabel(labels.haptics());
    }),
    makeButton(scene, cx, 114, 200, labels.full(), (b) => {
      if (scene.scale.isFullscreen) scene.scale.stopFullscreen();
      else scene.scale.startFullscreen();
      scene.time.delayedCall(250, () => b.text.active && b.setLabel(labels.full()));
    }),
    makeButton(scene, cx, 136, 200, 'VER LA INTRO', () => {
      settings.introSeen = false;
      list.destroy();
      panel.close();
      onReplayIntro();
    }),
    makeButton(scene, cx, 170, 120, 'VOLVER', close),
  ];
  buttons.forEach((b) => [b.box, b.text, b.zone].forEach((o) => o.setDepth(52)));
  list = new ButtonList(scene, buttons, { sfx, onBack: close });
  return list;
}

export function openFaq(scene, { sfx, onClose }) {
  const panel = openPanel(scene, 'FAQ');
  const cx = scene.scale.width / 2;
  let page = 0;
  const question = scene.add.text(cx, 46, '', textStyle(8, pal.yellow)).setOrigin(0.5, 0).setDepth(51);
  const answer = scene.add.text(cx, 64, '', { ...textStyle(8, pal.cream), lineSpacing: 6, wordWrap: { width: 270 } }).setOrigin(0.5, 0).setDepth(51);
  const counter = scene.add.text(cx, 160, '', textStyle(8, pal.pink)).setOrigin(0.5).setDepth(51);
  panel.parts.push(question, answer, counter);
  const show = () => {
    question.setText(faqPages[page][0]);
    answer.setText(faqPages[page][1]);
    counter.setText(`${page + 1}/${faqPages.length}`);
  };
  let list = null;
  const close = () => {
    scene.input.keyboard.off('keydown', arrows);
    list.destroy();
    panel.close();
    onClose();
  };
  const turn = (step) => {
    page = (page + step + faqPages.length) % faqPages.length;
    show();
  };
  const arrows = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') turn(-1);
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') turn(1);
  };
  scene.input.keyboard.on('keydown', arrows);
  // < y > cambian de pregunta (tambien las flechas del teclado); VOLVER cierra
  const buttons = [
    makeButton(scene, cx - 60, 160, 40, '<', () => turn(-1)),
    makeButton(scene, cx + 60, 160, 40, '>', () => turn(1)),
    makeButton(scene, cx, 184, 120, 'VOLVER', close),
  ];
  buttons.forEach((b) => [b.box, b.text, b.zone].forEach((o) => o.setDepth(52)));
  list = new ButtonList(scene, buttons, { sfx, onBack: close });
  list.select(2, true);
  show();
  return list;
}
