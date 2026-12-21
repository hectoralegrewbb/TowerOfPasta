// Piso 7, La Terraza: paloma glotona, chorizo parrillero, morron asado, El Chori Supremo,
// sus proyectiles y el fuego que queda en el piso.
import { pal } from './palette.js';

const chori = { base: '#b8442e', dark: '#7e2a1c', light: '#e06a4a' };
const bread = { base: '#e0a24a', dark: '#b4702a', light: '#ffd38a' };
const pigeon = { base: '#9aa3b4', dark: '#6c7686', light: '#d7dde5' };

const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

// Paloma de costado (mira a la derecha). 0-1 aletea, 2 se tira en picada, 3 lleva propinas robadas.
function drawPaloma(pc, frame) {
  const up = frame === 0;
  pc.ball(8, 9, 6, 4.5, { base: pigeon.base, dark: pigeon.dark, light: pigeon.light });
  pc.ellipse(13, 6, 3, 3, pigeon.base);
  pc.rect(12, 7, 3, 1, pal.purpleLight).rect(12, 8, 3, 1, pal.green); // cuello tornasolado
  pc.rect(16, 6, 2, 1, pal.orange);
  pc.set(14, 5, pal.ink).set(13, 5, pal.white);
  pc.rect(1, 9, 3, 2, pigeon.dark);
  if (frame === 2) {
    pc.line(4, 7, 10, 4, pigeon.dark).line(4, 8, 10, 5, pigeon.light);
  } else {
    const wy = up ? 1 : 10;
    pc.ellipse(7, wy + 2, 4, 2.4, pigeon.light).set(4, wy + 2, pigeon.dark).set(9, wy + 3, pigeon.dark);
  }
  if (frame === 3) pc.ellipse(10, 14, 2, 1.6, pal.yellow).set(9, 13, pal.white);
  pc.line(7, 13, 7, 14, pal.orange).line(9, 13, 9, 14, pal.orange);
  pc.outline(pal.ink);
}

// Chorizo parado con patitas, atado en las puntas. Frame 2: se infla para escupir grasa.
function drawChorizo(pc, frame) {
  const puff = frame === 2 ? 1 : 0;
  pc.ball(9, 7, 7.5 + puff, 4.5 + puff, { base: chori.base, dark: chori.dark, light: chori.light });
  pc.rect(0, 6, 2, 2, pal.cream).rect(16 + puff, 6, 2, 2, pal.cream); // hilo de las puntas
  [[5, 5], [11, 8], [8, 9], [13, 5]].forEach(([x, y]) => pc.set(x, y, pal.cream)); // grasita
  eyes(pc, 6, 10, 4, { angry: true });
  if (frame === 2) pc.ellipse(9, 9, 1.4, 1.2, pal.ink);
  const step = frame === 1 ? 1 : 0;
  pc.rect(5 + step, 12, 1, 2, pal.ink).rect(12 - step, 12, 1, 2, pal.ink);
  pc.outline(pal.ink);
}

// Morron asado: 0-1 humea, 2 abre la boca y larga fuego.
function drawMorron(pc, frame) {
  pc.ball(4.5, 9, 3.5, 6, { base: pal.red, dark: pal.redDark, light: pal.tomatoLight });
  pc.ball(10, 9, 3.5, 6, { base: pal.red, dark: pal.redDark, light: pal.tomatoLight });
  pc.ball(7.2, 10, 3.5, 6.2, { base: pal.red, dark: pal.redDark, light: pal.tomatoLight });
  pc.rect(6, 1, 3, 3, pal.greenDark).set(7, 0, pal.green);
  [[3, 12], [11, 6], [8, 14]].forEach(([x, y]) => pc.set(x, y, pal.ink)); // quemadito de la parrilla
  eyes(pc, 4, 9, 7, { angry: true });
  if (frame === 2) pc.ellipse(7.5, 12, 2.2, 1.6, pal.ink).set(7, 12, pal.orange);
  else pc.rect(6, 12, 3, 1, pal.ink);
  if (frame === 1) pc.set(12, 2, pal.steel).set(13, 1, pal.steel);
  pc.outline(pal.ink);
}

// El Chori Supremo: choripan con chimichurri. 0-1 quieto, 2 carga, 3 furioso (pan abierto).
function drawChori(pc, frame) {
  const open = frame === 3 ? 3 : frame === 1 ? 1 : 0;
  pc.ellipse(29, 26 + open, 27, 8, bread.dark);
  pc.ellipse(29, 24 + open, 27, 7, bread.base);
  pc.ball(29, 18, 25, 7, { base: chori.base, dark: chori.dark, light: chori.light });
  pc.rect(2, 16, 3, 4, pal.cream).rect(53, 16, 3, 4, pal.cream);
  // chimichurri por arriba
  for (let x = 8; x < 52; x += 5) pc.rect(x, 12 + ((x * 3) % 3), 3, 2, pal.green).set(x + 1, 12, pal.greenDark);
  pc.ellipse(29, 12 - open, 27, 6, bread.base);
  pc.ellipse(29, 10 - open, 25, 4, bread.light);
  [[16, 9], [30, 8], [42, 9]].forEach(([x, y]) => pc.line(x, y - open, x + 4, y - 2 - open, bread.dark));
  for (let x = 9; x < 50; x += 6) pc.rect(x, 14 + (x % 2), 2, 1, pal.green); // chimichurri que chorrea
  // cara en el chorizo
  const angry = frame >= 2;
  pc.rect(18, 16, 6, 4, pal.white).rect(34, 16, 6, 4, pal.white);
  pc.rect(20, 17, 2, 3, pal.ink).rect(36, 17, 2, 3, pal.ink);
  if (angry) pc.line(17, 14, 23, 16, pal.ink).line(35, 16, 41, 14, pal.ink);
  if (frame === 2) pc.ellipse(29, 21, 3, 1.6, pal.ink);
  else pc.rect(26, 21, 6, 1, pal.ink);
  pc.outline(pal.ink);
}

export const terraceArt = {
  paloma: { width: 19, height: 16, frames: 4, draw: drawPaloma },
  chorizo: { width: 19, height: 15, frames: 3, draw: drawChorizo },
  morron: { width: 15, height: 17, frames: 3, draw: drawMorron },
  chori: { width: 58, height: 36, frames: 4, draw: drawChori },
  grease: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ellipse(4, 4, 2.8, 2.8, pal.yellow).set(3, 3, pal.white).outline(pal.orangeDark) },
  chimi: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.5, 2.5, pal.green).set(2, 2, pal.greenLight).set(4, 4, pal.redDark).outline(pal.greenDark) },
  chorizoLink: { width: 11, height: 9, frames: 1, draw: (pc) => pc.ball(5.5, 4.5, 4.5, 3, { base: chori.base, dark: chori.dark, light: chori.light }).outline(pal.ink) },
  floorFire: { width: 16, height: 16, frames: 2, draw: (pc, frame) => {
    const s = frame ? 1 : -1;
    pc.ellipse(8, 12, 6, 3.5, pal.orange);
    pc.ellipse(8 + s, 8, 3.5, 4.5, pal.orange).ellipse(8 - s, 9, 2, 3, pal.yellow).set(8, 10, pal.white);
    pc.outline(pal.redDark);
  } },
};

export const terraceAnims = [
  { key: 'palomaFlap', texture: 'paloma', frames: [0, 1], rate: 9, repeat: -1 },
  { key: 'palomaLoaded', texture: 'paloma', frames: [3, 1], rate: 9, repeat: -1 },
  { key: 'chorizoWalk', texture: 'chorizo', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'morronSmoke', texture: 'morron', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'choriIdle', texture: 'chori', frames: [0, 1], rate: 2, repeat: -1 },
  { key: 'floorFireBurn', texture: 'floorFire', frames: [0, 1], rate: 8, repeat: -1 },
];
