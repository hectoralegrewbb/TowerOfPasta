// Piso 8, La Oficina de Don Martino: avion de papel, ravioli guardia, taza de cafe, Don Martino,
// la Maquina de Pasta y sus proyectiles.
import { pal } from './palette.js';

const paper = '#fbf1d9';
const paperDark = '#e3d2ad';
const ravioli = { base: '#f2d27a', dark: '#c9a24a', light: '#fff0b8' };
const suit = { base: '#3a3f5a', dark: '#262a3e', light: '#5a6080' };
const steel = { base: '#c7ced8', dark: '#8a94a3', light: '#f2f5f8' };

const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

// Avion de papel hecho con un telegrama (mira a la derecha). 0-1 planea, 2 apunta en picada.
function drawAvion(pc, frame) {
  const tilt = frame === 1 ? 1 : 0;
  for (let x = 0; x < 16; x += 1) {
    const h = Math.round((16 - x) / 3);
    pc.rect(x, 5 - Math.floor(h / 2) + tilt, 1, h + 1, x % 4 === 0 ? paperDark : paper);
  }
  pc.line(0, 5 + tilt, 15, 5, paperDark);
  pc.rect(2, 3 + tilt, 4, 1, pal.blue); // franja del telegrama
  eyes(pc, 8, 11, 3, { angry: frame === 2 });
  pc.outline(pal.ink);
}

// Ravioli guardia de seguridad: gorra y sello. 0-1 camina, 2 levanta el sello (aviso).
function drawRavioli(pc, frame) {
  pc.rect(2, 5, 14, 12, ravioli.base);
  for (let x = 2; x < 16; x += 2) pc.set(x, 5, ravioli.dark).set(x + 1, 16, ravioli.dark);
  for (let y = 5; y < 17; y += 2) pc.set(2, y, ravioli.dark).set(15, y + 1, ravioli.dark);
  pc.ellipse(9, 11, 4, 3.5, ravioli.light);
  pc.rect(3, 2, 12, 4, suit.base).rect(2, 5, 14, 1, suit.dark).rect(7, 3, 4, 2, pal.yellow); // gorra
  eyes(pc, 5, 11, 8, { angry: true });
  pc.rect(7, 13, 4, 1, pal.ink);
  const up = frame === 2 ? 6 : 0;
  pc.rect(16, 9 - up, 4, 3, pal.brown).rect(15, 12 - up, 6, 3, pal.red); // sello
  const step = frame === 1 ? 1 : 0;
  pc.rect(4 + step, 17, 2, 2, pal.ink).rect(12 - step, 17, 2, 2, pal.ink);
  pc.outline(pal.ink);
}

function drawTaza(pc, frame) {
  const hop = frame === 1 ? 1 : 0;
  pc.rect(2, 4 + hop, 10, 10, pal.white).rect(2, 4 + hop, 10, 2, '#6b3a1a');
  pc.rect(12, 6 + hop, 3, 5, pal.white).rect(13, 7 + hop, 1, 3, 'clear');
  pc.rect(2, 12 + hop, 10, 2, pal.steel);
  eyes(pc, 4, 8, 7 + hop, { angry: true });
  if (frame === 2) pc.ellipse(7, 11, 1.6, 1, pal.ink);
  pc.set(5, 1 + hop, pal.steel).set(8, 0 + hop, pal.steel).set(6, 2 + hop, pal.steel); // vapor
  pc.outline(pal.ink);
}

// Don Martino: petiso, traje, bigote, pelada con tres pelos y maletin.
// 0-1 camina, 2 tira (brazo arriba), 3 derrotado (sentado en el piso).
function drawMartino(pc, frame) {
  if (frame === 3) {
    pc.ellipse(13, 24, 9, 5, suit.base);
    pc.ellipse(13, 15, 6, 6, pal.skin);
    pc.line(9, 9, 12, 8, pal.inkSoft).line(13, 8, 16, 9, pal.inkSoft);
    pc.rect(10, 17, 7, 2, pal.white); // bigote canoso
    [[10, 14], [15, 14]].forEach(([x, y]) => pc.line(x - 1, y - 1, x + 1, y + 1, pal.ink).line(x + 1, y - 1, x - 1, y + 1, pal.ink));
    pc.rect(3, 26, 6, 3, pal.ink).rect(17, 26, 6, 3, pal.ink);
    pc.outline(pal.ink);
    return;
  }
  const step = frame === 1 ? 1 : 0;
  pc.rect(6, 14, 13, 12, suit.base).rect(6, 14, 2, 12, suit.light).rect(17, 14, 2, 12, suit.dark);
  pc.rect(11, 14, 3, 8, pal.white).rect(12, 15, 1, 6, pal.red); // camisa y corbata
  pc.ellipse(12.5, 9, 6, 6.5, pal.skin);
  pc.line(9, 3, 12, 2, pal.inkSoft).line(12, 2, 16, 3, pal.inkSoft).line(10, 4, 15, 3, pal.inkSoft); // tres pelos
  pc.rect(8, 7, 3, 2, pal.white).rect(14, 7, 3, 2, pal.white).set(9, 8, pal.ink).set(15, 8, pal.ink);
  pc.line(7, 5, 11, 6, pal.white).line(14, 6, 18, 5, pal.white); // cejas canosas
  pc.rect(9, 11, 8, 2, pal.white).set(8, 12, pal.white).set(17, 12, pal.white); // bigote
  pc.set(6, 9, pal.pink).set(19, 9, pal.pink);
  if (frame === 2) {
    pc.rect(19, 6, 3, 9, suit.base).rect(19, 3, 4, 4, paper); // brazo arriba con un contrato
  } else {
    pc.rect(19, 18, 3, 6, suit.base);
    pc.rect(19, 23, 7, 5, pal.brown).rect(21, 22, 3, 1, pal.brownDark); // maletin
  }
  pc.rect(3, 16, 3, 7, suit.base);
  pc.rect(8 + step, 26, 3, 3, pal.ink).rect(14 - step, 26, 3, 3, pal.ink);
  pc.outline(pal.ink);
}

// La Maquina de Pasta con Don Martino arriba. 0-1 manivela girando, 2 carga (vapor), 3 rota.
function drawMachine(pc, frame) {
  const broken = frame === 3;
  pc.rect(6, 16, 46, 30, steel.base);
  pc.rect(6, 16, 46, 3, steel.light).rect(48, 16, 4, 30, steel.dark).rect(6, 43, 46, 3, steel.dark);
  // boca con rodillos
  pc.rect(14, 30, 30, 10, pal.ink);
  [17, 23, 29, 35, 41].forEach((x) => pc.rect(x, 31, 2, 8, ravioli.base));
  // manivela
  const crank = [[54, 20], [56, 26], [54, 32], [52, 26]][frame % 4 === 3 ? 0 : frame];
  pc.rect(52, 24, 4, 4, steel.dark).line(54, 26, crank[0], crank[1], steel.dark).rect(crank[0] - 1, crank[1] - 1, 3, 3, pal.red);
  // ojos de la maquina (dos tuercas)
  pc.ellipse(18, 23, 3, 3, steel.dark).ellipse(40, 23, 3, 3, steel.dark);
  pc.rect(17, 22, 3, 3, broken ? pal.inkSoft : pal.red).rect(39, 22, 3, 3, broken ? pal.inkSoft : pal.red);
  // Don Martino asomado arriba
  pc.ellipse(29, 10, 7, 7, pal.skin);
  pc.rect(25, 12, 8, 2, pal.white);
  pc.rect(25, 8, 3, 2, pal.white).rect(31, 8, 3, 2, pal.white).set(26, 9, pal.ink).set(32, 9, pal.ink);
  pc.line(25, 6, 28, 7, pal.white).line(31, 7, 34, 6, pal.white);
  pc.rect(21, 14, 16, 3, suit.base);
  if (frame === 2) [[10, 10], [48, 8], [12, 5]].forEach(([x, y]) => pc.ellipse(x, y, 3, 2.4, pal.white));
  if (broken) {
    pc.line(10, 18, 18, 30, pal.inkSoft).line(44, 18, 38, 28, pal.inkSoft);
    [[14, 8], [44, 6], [30, 0]].forEach(([x, y]) => pc.ellipse(x, y + 3, 3, 2.4, pal.steelMid));
  }
  pc.outline(pal.ink);
}

export const officeArt = {
  avion: { width: 17, height: 11, frames: 3, draw: drawAvion },
  ravioli: { width: 22, height: 19, frames: 3, draw: drawRavioli },
  taza: { width: 16, height: 15, frames: 3, draw: drawTaza },
  martino: { width: 26, height: 30, frames: 4, draw: drawMartino },
  pastaMachine: { width: 58, height: 48, frames: 4, draw: drawMachine },
  contract: { width: 9, height: 10, frames: 1, draw: (pc) => {
    pc.rect(1, 1, 7, 8, paper);
    [3, 5, 7].forEach((y) => pc.rect(2, y, 5, 1, pal.steelMid));
    pc.set(6, 7, pal.red);
    pc.outline(pal.ink);
  } },
  inkDrop: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.6, 2.6, pal.blueDark).set(2, 2, pal.blue).outline(pal.ink) },
  coffee: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.6, 2.6, '#6b3a1a').set(2, 2, '#c07a44').outline(pal.ink) },
  farfalle: { width: 10, height: 8, frames: 1, draw: (pc) => {
    pc.ellipse(2.5, 4, 2.4, 3, ravioli.base).ellipse(7.5, 4, 2.4, 3, ravioli.base).rect(4, 3, 2, 2, ravioli.dark);
    pc.outline(pal.brownDark);
  } },
  bigStamp: { width: 20, height: 22, frames: 1, draw: (pc) => {
    pc.rect(7, 0, 6, 10, pal.brown).ellipse(10, 2, 4, 2, pal.brownLight);
    pc.rect(2, 10, 16, 4, pal.brownDark).rect(1, 14, 18, 7, pal.red);
    pc.rect(3, 16, 14, 2, pal.redDark);
    pc.outline(pal.ink);
  } },
};

export const officeAnims = [
  { key: 'avionGlide', texture: 'avion', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'ravioliWalk', texture: 'ravioli', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'tazaHop', texture: 'taza', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'martinoWalk', texture: 'martino', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'machineCrank', texture: 'pastaMachine', frames: [0, 1], rate: 6, repeat: -1 },
];
