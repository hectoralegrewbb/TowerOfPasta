// Piso 6, La Despensa: fideos secos, lata de arvejas, bolsa de arroz, La Lasaña de 8 Capas,
// sus proyectiles y la trampa para ratones del piso.
import { pal } from './palette.js';

const pasta = { base: '#f2d27a', dark: '#c9a24a', light: '#fff0b8' };
const can = { base: '#c7ced8', dark: '#8a94a3', light: '#f2f5f8' };
const rice = { base: '#f4efe2', dark: '#cfc6ad', light: '#ffffff' };

const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

// Atado de fideos secos con faja azul. Frame 2: se tensa para disparar.
function drawFideos(pc, frame) {
  const tense = frame === 2;
  for (let x = 2; x < 13; x += 1) {
    const top = 1 + ((x * 7) % 3) - (tense ? 1 : 0);
    pc.rect(x, top, 1, 22 - top, x % 2 ? pasta.base : pasta.dark);
  }
  pc.rect(1, 10, 13, 5, pal.blue).rect(1, 10, 13, 1, pal.blueLight);
  pc.rect(4, 11, 7, 3, pal.white);
  eyes(pc, 3, 9, 5 + (frame === 1 ? 1 : 0), { angry: true });
  pc.rect(2 + (frame === 1 ? 1 : 0), 22, 1, 2, pal.ink).rect(12 - (frame === 1 ? 1 : 0), 22, 1, 2, pal.ink);
  pc.outline(pal.ink);
}

function drawLata(pc, frame) {
  const pop = frame === 2 ? 2 : 0;
  pc.rect(2, 4, 14, 13, can.base);
  pc.rect(2, 4, 3, 13, can.light).rect(13, 4, 3, 13, can.dark);
  pc.ellipse(9, 4 - pop, 7, 2.2, can.light).ellipse(9, 4 - pop, 5, 1.2, can.dark);
  pc.rect(2, 8, 14, 6, pal.green); // etiqueta de arvejas
  [[5, 10], [9, 11], [12, 10]].forEach(([x, y]) => pc.ellipse(x, y, 1.4, 1.4, pal.greenLight));
  eyes(pc, 5, 10, 5, { angry: true });
  pc.rect(3, 17, 2, 1, pal.ink).rect(13, 17, 2, 1, pal.ink);
  pc.outline(pal.ink);
}

function drawArroz(pc, frame) {
  const slump = frame === 1 ? 1 : 0;
  pc.rect(3, 6 + slump, 12, 12 - slump, rice.base);
  pc.ellipse(9, 18, 6.5, 2, rice.base);
  pc.rect(5, 3 + slump, 8, 4, rice.base).rect(6, 3 + slump, 6, 1, pal.brown); // atado con hilo
  pc.rect(3, 6 + slump, 2, 12, rice.light).rect(13, 6 + slump, 2, 12, rice.dark);
  pc.rect(4, 12, 10, 4, pal.blue).rect(5, 13, 8, 1, pal.white).rect(5, 14, 5, 1, pal.blueLight); // etiqueta
  eyes(pc, 6, 10, 8 + slump, { angry: frame === 2 });
  if (frame === 2) pc.ellipse(9, 16, 1.6, 1, pal.ink);
  pc.outline(pal.ink);
}

// La Lasaña: el cuadro es cuantas capas le quedan (0: 8 capas, 1: 6, 2: 4, 3: 2).
function drawLasagna(pc, frame) {
  const layers = [8, 6, 4, 2][frame];
  const bottom = 42;
  const h = { 8: 4, 6: 4, 4: 5, 2: 7 }[layers];
  for (let i = 0; i < layers; i += 1) {
    const y = bottom - (i + 1) * h;
    pc.rect(4, y, 46, h - 1, pasta.base);
    pc.rect(4, y + h - 1, 46, 1, i % 2 ? pal.tomato : pal.white);
    pc.rect(46, y, 4, h, pasta.dark);
  }
  const top = bottom - layers * h;
  // gratinado arriba con salsa que chorrea
  pc.rect(4, top - 3, 46, 3, '#e0a24a');
  [[10, top], [26, top + 1], [40, top]].forEach(([x, y]) => pc.rect(x, y, 3, 3, pal.tomato));
  // cara en el frente
  const fy = top + Math.floor((bottom - top) / 2) - 5;
  pc.rect(14, fy, 6, 5, pal.white).rect(32, fy, 6, 5, pal.white);
  pc.rect(16, fy + 1, 2, 3, pal.ink).rect(34, fy + 1, 2, 3, pal.ink);
  pc.line(13, fy - 2, 19, fy, pal.ink).line(33, fy, 39, fy - 2, pal.ink);
  pc.rect(21, fy + 8, 10, 2, pal.ink).rect(22, fy + 8, 2, 1, pal.white).rect(28, fy + 8, 2, 1, pal.white);
  pc.outline(pal.ink);
}

export const pantryArt = {
  fideos: { width: 15, height: 25, frames: 3, draw: drawFideos },
  lata: { width: 18, height: 19, frames: 3, draw: drawLata },
  arroz: { width: 18, height: 21, frames: 3, draw: drawArroz },
  lasagna: { width: 54, height: 46, frames: 4, draw: drawLasagna },
  spaghetti: { width: 10, height: 10, frames: 1, draw: (pc) => pc.rect(1, 4, 8, 2, pasta.base).rect(1, 4, 8, 1, pasta.light).outline(pal.brownDark) },
  pea: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ball(3.5, 3.5, 2.6, 2.6, { base: pal.green, dark: pal.greenDark, light: pal.greenLight }).outline(pal.ink) },
  riceGrain: { width: 5, height: 6, frames: 1, draw: (pc) => pc.ellipse(2.5, 3, 1.4, 2.2, rice.base).outline(pal.steelDark) },
  pastaSheet: { width: 12, height: 12, frames: 1, draw: (pc) => {
    pc.rect(1, 2, 10, 8, pasta.base).rect(1, 2, 10, 1, pasta.light);
    for (let x = 1; x < 11; x += 2) pc.set(x, 10, pasta.dark).set(x + 1, 1, pasta.dark);
    pc.outline(pal.brownDark);
  } },
  bechamelBlob: { width: 12, height: 12, frames: 1, draw: (pc) => pc.ball(6, 6, 4.5, 4, { base: pal.white, dark: pal.cream, light: '#ffffff' }).outline(pal.creamDark) },
  bechamel: { width: 30, height: 15, frames: 1, draw: (pc) => {
    pc.ellipse(15, 7.5, 14, 6.5, 'rgba(255,246,232,0.85)');
    pc.ellipse(11, 6, 5, 2.5, 'rgba(255,255,255,0.9)');
  } },
  mouseTrap: { width: 16, height: 12, frames: 2, draw: (pc, frame) => {
    pc.rect(1, 3, 14, 8, pal.brownLight).rect(1, 10, 14, 1, pal.brown);
    if (frame === 0) {
      pc.rect(3, 1, 1, 4, pal.steel).rect(3, 1, 10, 1, pal.steel).rect(12, 1, 1, 4, pal.steel);
      pc.rect(9, 6, 3, 2, pal.yellow).set(10, 6, pal.yellowDark); // queso de carnada
    } else {
      pc.rect(3, 8, 10, 1, pal.steel).rect(3, 5, 1, 4, pal.steelMid).rect(12, 5, 1, 4, pal.steelMid);
    }
    pc.outline(pal.ink);
  } },
};

export const pantryAnims = [
  { key: 'fideosHop', texture: 'fideos', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'lataIdle', texture: 'lata', frames: [0, 1], rate: 2, repeat: -1 },
  { key: 'arrozSlump', texture: 'arroz', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'lasagnaIdle', texture: 'lasagna', frames: [0], rate: 1, repeat: -1 },
];
