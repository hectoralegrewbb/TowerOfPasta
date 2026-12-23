// Comensales nuevos, dos por piso, y sus proyectiles. Cuadros 0 y 1 caminan; el 2 avisa el ataque.
import { pal } from './palette.js';
import { clearColor } from './pixelCanvas.js';

const eyes = (pc, x1, x2, y, { angry = true } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};
const feet = (pc, x1, x2, y, frame) => {
  const step = frame === 1 ? 1 : 0;
  pc.rect(x1 + step, y, 2, 1, pal.ink).rect(x2 - step, y, 2, 1, pal.ink);
};
const actor = (width, height, draw) => ({ width, height, frames: 3, draw: (pc, frame) => {
  draw(pc, frame);
  pc.outline(pal.ink);
} });
const shot = (size, draw, line = pal.ink) => ({ width: size, height: size, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(line);
} });

const cheese = { base: '#ffd86a', dark: '#dba032', light: '#fff2b8' };
const pastry = { base: '#e0a24a', dark: '#a8682a', light: '#ffd890' };
const glaze = '#4a2a20';

export const guestArt = {
  // --- piso 1 ---
  aceituna: actor(15, 16, (pc, f) => {
    const squash = f === 2 ? 2 : f;
    pc.ball(7.5, 8 + squash * 0.7, 5.5 + squash * 0.4, 6 - squash * 0.8, { base: '#7fae3a', dark: '#4e7a22', light: '#c8e87a' });
    pc.ellipse(9, 3.5 + squash, 2, 1.6, pal.red);
    eyes(pc, 4, 8, 7 + squash);
    feet(pc, 4, 9, 14, f);
  }),
  gruyere: actor(21, 19, (pc, f) => {
    for (let y = 0; y < 13; y += 1) pc.rect(2, 3 + y, Math.min(17, 7 + y), 1, y < 2 ? cheese.light : cheese.base);
    pc.rect(2, 15, 17, 1, cheese.dark);
    [[4.5, 13.5, 1.3], [15, 13, 1.5], [6, 5.5, 1.2], [10, 14, 1]].forEach(([x, y, r]) => pc.ellipse(x, y, r, r, f === 2 ? pal.orange : cheese.dark));
    eyes(pc, 5, 10, 9);
    feet(pc, 4, 15, 17, f);
  }),
  // --- piso 2 ---
  papa: actor(11, 20, (pc, f) => {
    pc.rect(2, 2 + (f === 1 ? 1 : 0), 7, 15 - (f === 1 ? 1 : 0), '#ffcf5a').rect(2, 2, 2, 15, '#ffe9a8').rect(8, 3, 1, 14, '#d99a2a').rect(3, 1, 5, 1, '#d99a2a');
    if (f === 2) pc.rect(2, 2, 7, 3, pal.tomato).set(3, 5, pal.tomato).set(7, 6, pal.tomato);
    eyes(pc, 3, 6, 7);
    pc.rect(4, 11, 3, 1, pal.ink);
    feet(pc, 3, 6, 18, f);
  }),
  ajo: actor(19, 20, (pc, f) => {
    pc.ellipse(9.5, 12, 7.5, 6, pal.white).ellipse(9.5, 12, 7.5, 6, pal.cream, (x) => x > 12);
    pc.line(6, 7, 5, 17, pal.purpleLight).line(13, 7, 14, 17, pal.purpleLight).line(9, 7, 9, 9, pal.creamDark);
    pc.rect(8, 2 + (f === 1 ? 1 : 0), 3, 5, pal.greenLight).set(8, 1, pal.green);
    eyes(pc, 6, 11, 10);
    if (f === 2) pc.ellipse(9.5, 15.5, 2, 1.4, pal.ink);
    feet(pc, 5, 12, 18, f);
  }),
  dienteAjo: actor(10, 11, (pc, f) => {
    pc.ellipse(5, 6 + (f === 1 ? 0.5 : 0), 3.4, 3.8, pal.white).rect(4, 1, 2, 2, pal.greenLight).line(7, 4, 7, 8, pal.purpleLight);
    eyes(pc, 2, 5, 5);
  }),
  // --- piso 3 ---
  merluza: actor(24, 14, (pc, f) => {
    pc.ball(13, 7, 8, 4.4, { base: '#8ab8d8', dark: '#4a7898', light: '#e8f8ff' });
    pc.ellipse(13, 9.5, 6.5, 1.8, pal.white);
    const tail = f === 1 ? 1 : 0;
    pc.line(5, 7, 1, 3 + tail, '#4a7898').line(5, 7, 1, 11 - tail, '#4a7898').rect(1, 3 + tail, 2, 8 - tail * 2, '#4a7898').rect(1, 6, 1, 2, clearColor);
    pc.rect(16, 5, 3, 3, pal.white).set(18, 6, pal.ink);
    pc.rect(18, 9, 3, 1, pal.ink);
    if (f === 2) pc.rect(4, 1, 14, 2, '#dff4ff').line(15, 4, 19, 5, pal.ink);
  }),
  palito: actor(13, 22, (pc, f) => {
    pc.rect(5, 16, 3, 5, pal.brownLight);
    pc.rect(2, 4, 9, 12, '#ff5a7a').rect(3, 2, 7, 2, '#ff5a7a').rect(2, 9, 9, 3, pal.yellow).rect(2, 12, 9, 4, pal.blueLight);
    pc.rect(3, 3, 1, 11, pal.white);
    pc.rect(9, 15 + (f === 1 ? 1 : 0), 1, 2, pal.blueLight);
    eyes(pc, 3, 7, 6);
    if (f === 2) pc.ellipse(6.5, 11, 1.8, 1.4, pal.ink);
  }),
  // --- piso 4 ---
  churro: actor(13, 23, (pc, f) => {
    const lean = f === 1 ? 1 : 0;
    for (let y = 3; y < 20; y += 1) pc.rect(3 + (y < 10 ? lean : 0), y, 7, 1, y % 3 === 0 ? pastry.dark : pastry.base);
    pc.rect(3 + lean, 3, 2, 7, pastry.light).rect(3, 10, 2, 10, pastry.light);
    [[5, 5], [8, 12], [5, 16], [8, 7]].forEach(([x, y]) => pc.set(x, y, pal.white));
    pc.ellipse(6.5 + lean, 2.6, 2.8, 1.8, f === 2 ? '#dc9050' : '#b5652a');
    eyes(pc, 4, 7, 8);
    feet(pc, 4, 7, 21, f);
  }),
  tortita: actor(18, 16, (pc, f) => {
    pc.ball(9, 9, 7, 5.4, pastry);
    pc.ellipse(9, 6.5, 6.4, 3.4, glaze);
    [[5, 6], [8, 5], [12, 6], [10, 8]].forEach(([x, y], i) => pc.set(x + (f === 1 ? 1 : 0), y, i % 2 ? pal.white : '#8a5a48'));
    eyes(pc, 5, 11, 9);
    if (f === 2) pc.rect(8, 12, 3, 2, pal.ink);
    feet(pc, 5, 11, 14, f);
  }),
  // --- piso 5 ---
  roquefort: actor(20, 18, (pc, f) => {
    const sag = f === 1 ? 1 : 0;
    pc.rect(2, 5 + sag, 16, 10 - sag, '#eef0d8').rect(2, 5 + sag, 16, 2, pal.white).rect(2, 14, 16, 1, '#b8ba98');
    [[4, 9], [8, 12], [14, 8], [15, 12], [11, 7], [5, 12]].forEach(([x, y]) => pc.rect(x, y, 2, 1, '#4a8a9a').set(x + 1, y + 1, '#6ab0b0'));
    eyes(pc, 6, 11, 8);
    [[4, 3], [10, 1], [15, 3]].forEach(([x, y]) => pc.set(x, y - (f % 2), '#8ac060').set(x + 1, y + 1 - (f % 2), '#8ac060'));
    if (f === 2) pc.ellipse(10, 12.5, 2, 1.4, pal.ink);
    feet(pc, 4, 14, 16, f);
  }),
  champan: actor(13, 25, (pc, f) => {
    const shake = f === 1 ? 1 : 0;
    pc.rect(2, 11, 9, 12, '#2e6a3a').rect(2, 11, 2, 12, '#5a9a5a').rect(4 + shake, 4, 5, 7, '#2e6a3a').rect(3, 9, 7, 2, '#2e6a3a');
    pc.rect(4 + shake, 3, 5, 4, pal.yellow).rect(4 + shake, 3, 1, 4, pal.cream);
    if (f !== 2) pc.rect(5 + shake, 1, 3, 2, pal.brownLight);
    else pc.ellipse(6.5, 2.4, 3, 1.4, pal.white);
    pc.rect(3, 17, 7, 4, pal.cream).rect(4, 18, 5, 1, pal.redDark);
    eyes(pc, 3, 7, 13);
  }),
  // --- piso 6 ---
  pickles: actor(17, 21, (pc, f) => {
    const slosh = f === 1 ? 1 : 0;
    pc.rect(2, 5, 13, 14, '#b8e0a0').rect(2, 5, 2, 14, pal.white).rect(13, 5, 2, 14, '#78a860');
    pc.rect(3, 2, 11, 3, f === 2 ? pal.orange : pal.red).rect(3, 2, 11, 1, pal.tomatoLight);
    [[5, 14 - slosh], [9, 15], [11, 13 + slosh]].forEach(([x, y]) => pc.ellipse(x, y, 1.4, 2.6, pal.greenDark).set(x - 1, y - 1, pal.greenLight));
    eyes(pc, 5, 10, 8);
    feet(pc, 4, 11, 19, f);
  }),
  galletita: actor(19, 20, (pc, f) => {
    pc.rect(2, 2, 15, 15, '#f0d8a0').rect(2, 2, 15, 1, '#fff2cc').rect(2, 16, 15, 1, '#c09a58').rect(16, 2, 1, 15, '#c09a58');
    for (let x = 4; x < 16; x += 4) for (let y = 4; y < 16; y += 5) pc.set(x + (y % 2), y, '#a87a40');
    pc.rect(2, 2, 1, 1, clearColor).rect(16, 2, 1, 1, clearColor);
    if (f === 2) pc.line(9, 2, 7, 6, pal.brownDark).line(7, 6, 10, 9, pal.brownDark);
    eyes(pc, 5, 11, 8);
    pc.rect(8, 13, 3, 1, pal.ink);
    feet(pc, 4, 13, 18, f);
  }),
  galletitaMini: actor(12, 13, (pc, f) => {
    pc.rect(2, 2, 8, 8, '#f0d8a0').rect(2, 2, 8, 1, '#fff2cc').rect(9, 2, 1, 8, '#c09a58').set(2, 2, clearColor).set(9, 9, clearColor);
    eyes(pc, 3, 6, 5);
    feet(pc, 3, 7, 11, f);
  }),
  // --- piso 7 ---
  provoleta: actor(20, 16, (pc, f) => {
    const drip = f === 1 ? 1 : 0;
    pc.ball(10, 8, 8, 5, cheese);
    pc.ellipse(10, 6, 6, 2.6, '#f0a840').rect(4, 11, 2, 3 + drip, cheese.base).rect(13, 11, 3, 2 + drip, cheese.base);
    [[7, 5], [12, 6], [10, 4], [14, 7]].forEach(([x, y]) => pc.set(x, y, pal.greenDark));
    [[5, 7], [9, 6]].forEach(([x, y]) => pc.set(x, y, pal.red));
    eyes(pc, 6, 12, 8);
    if (f === 2) pc.ellipse(10, 12, 2.4, 1.4, pal.ink);
  }),
  choclo: actor(13, 23, (pc, f) => {
    pc.ellipse(6.5, 10, 4, 8, f === 2 ? '#ffb030' : pal.yellow);
    for (let y = 4; y < 17; y += 2) for (let x = 4; x < 10; x += 2) pc.set(x + ((y / 2) % 2), y, pal.yellowDark);
    pc.line(1, 11 + (f === 1 ? 1 : 0), 4, 20, pal.green).line(2, 11, 5, 20, pal.greenLight).line(11, 11 + (f === 1 ? 1 : 0), 8, 20, pal.green).line(10, 11, 7, 20, pal.greenDark);
    pc.rect(4, 18, 5, 3, pal.green);
    eyes(pc, 4, 7, 8);
    if (f === 2) pc.ellipse(6.5, 13, 1.6, 1.2, pal.ink);
  }),
  // --- piso 8 ---
  factura: actor(19, 21, (pc, f) => {
    const flap = f === 1 ? 1 : 0;
    pc.rect(3, 2, 13, 16, '#fbf1d9').rect(15, 3, 1, 15, '#d8c8a0');
    for (let x = 3; x < 16; x += 2) pc.set(x, 18 + (x % 4 === 3 ? flap : 0), '#fbf1d9');
    pc.rect(5, 4, 7, 1, pal.blueDark).rect(5, 13, 9, 1, pal.steelMid).rect(5, 15, 6, 1, pal.steelMid);
    pc.rect(9, 10, 6, 3, f === 2 ? pal.red : pal.tomatoLight);
    eyes(pc, 5, 11, 7);
    pc.rect(1, 9 - flap, 2, 3, '#fbf1d9').rect(16, 9 + flap, 2, 3, '#fbf1d9');
  }),
  empanada: actor(22, 17, (pc, f) => {
    pc.ellipse(11, 12, 9, 9, pastry.base, (x, y) => y < 13).rect(2, 12, 18, 2, pastry.dark);
    pc.ellipse(8, 7, 3, 2, pastry.light);
    for (let x = 2; x < 20; x += 3) pc.rect(x, 13, 2, 2, pastry.light);
    // anteojos de secretaria
    pc.rect(6, 7, 4, 4, pal.redDark).rect(12, 7, 4, 4, pal.redDark).rect(10, 8, 2, 1, pal.redDark);
    pc.rect(7, 8, 2, 2, pal.white).rect(13, 8, 2, 2, pal.white).set(8, 9, pal.ink).set(14, 9, pal.ink);
    if (f === 2) pc.rect(9, 12, 4, 1, pal.ink);
    pc.rect(4 + (f === 1 ? 1 : 0), 15, 2, 1, pal.ink).rect(16 - (f === 1 ? 1 : 0), 15, 2, 1, pal.ink);
  }),

  // --- proyectiles ---
  cheeseBit: shot(8, (pc) => pc.rect(2, 2, 4, 4, cheese.base).rect(2, 2, 4, 1, cheese.light).set(4, 4, cheese.dark), pal.brownDark),
  fry: shot(12, (pc) => pc.rect(1, 5, 10, 3, '#ffcf5a').rect(1, 5, 10, 1, '#ffe9a8').rect(9, 5, 2, 3, pal.tomato), pal.redDark),
  clove: shot(9, (pc) => pc.ellipse(4.5, 5, 2.4, 3, pal.cream).set(4, 2, pal.green).set(3, 4, pal.white), pal.purpleDark),
  dulce: shot(10, (pc) => pc.ball(5, 5, 3.6, 3.2, { base: '#b5652a', dark: '#7a3c14', light: '#ffc080' }), pal.brownDark),
  stink: shot(14, (pc) => pc.ellipse(4, 8, 3, 2.6, '#8ac060').ellipse(10, 8.5, 3, 2.4, '#8ac060').ellipse(7, 6, 3.4, 3, '#8ac060').rect(4, 9, 7, 2, '#8ac060').ellipse(6, 5, 1.4, 1, '#d0f0a0'), '#3e6a2a'),
  bubble: shot(8, (pc) => pc.ellipse(4, 4, 2.8, 2.8, '#ffe9a0').ellipse(4, 4, 1.4, 1.4, '#ffd23f').set(3, 2, pal.white), pal.orangeDark),
  pickle: shot(11, (pc) => pc.ellipse(5.5, 5.5, 4.2, 2.8, '#4e9a3a').ellipse(5, 4.6, 2.4, 1, '#a0d870').set(8, 6, '#2e6a22').set(3, 6, '#2e6a22')),
  cheeseHook: shot(11, (pc) => pc.ellipse(5.5, 5.5, 3.8, 3.4, cheese.base).ellipse(4.5, 4.4, 1.6, 1.2, cheese.light).rect(8, 5, 2, 2, '#f0a840'), pal.redDark),
  popcorn: shot(11, (pc) => pc.ellipse(4, 5, 2.6, 2.4, pal.white).ellipse(7, 5, 2.4, 2.4, pal.white).ellipse(5.5, 7.5, 2.4, 2, pal.cream).set(5, 6, pal.yellowDark), pal.orangeDark),
  invoice: shot(11, (pc) => pc.rect(2, 2, 7, 7, '#fbf1d9').rect(3, 3, 4, 1, pal.blueDark).rect(4, 6, 4, 2, pal.red), pal.redDark),
  dulcePuddle: { width: 28, height: 14, frames: 1, draw: (pc) => {
    pc.ellipse(14, 7, 13, 6, '#8a4a1c').ellipse(14, 6.5, 12, 5, '#b5652a').ellipse(10, 5, 4, 1.4, '#dc9050');
  } },
  letter: shot(9, (pc) => pc.rect(1, 1, 7, 7, pal.white).rect(1, 7, 7, 1, pal.steelMid).rect(3, 2, 3, 1, pal.ink).rect(4, 2, 1, 4, pal.ink), pal.redDark),
};

const walk = (texture, rate) => ({ key: `${texture}Walk`, texture, frames: [0, 1], rate, repeat: -1 });
export const guestAnims = [
  walk('aceituna', 5), walk('gruyere', 3), walk('papa', 7), walk('ajo', 4), walk('dienteAjo', 9), walk('merluza', 6), walk('palito', 3), walk('churro', 4),
  walk('tortita', 7), walk('roquefort', 3), walk('champan', 5), walk('pickles', 4), walk('galletita', 6), walk('galletitaMini', 9), walk('provoleta', 3), walk('choclo', 4), walk('factura', 5), walk('empanada', 4),
];
