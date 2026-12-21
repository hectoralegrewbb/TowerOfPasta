// Piso 4, Panaderia y horno: baguette lancera, tostadora, bola de fraile, La Pizza de Muzzarella
// Gigante, sus proyectiles y la rejilla del horno que larga fuego.
import { pal } from './palette.js';

const crust = { base: '#e0a24a', dark: '#b4702a', light: '#ffd38a' };
const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

// Baguette parada, con cortes en diagonal. Frame 2: se inclina para tirarse (aviso).
function drawBaguette(pc, frame) {
  const lean = frame === 2 ? 2 : 0;
  for (let y = 1; y < 23; y += 1) {
    const x = 6 + Math.round(((y - 1) / 22) * -lean);
    pc.rect(x - 3, y, 7, 1, crust.base);
    pc.set(x + 3, y, crust.dark);
  }
  pc.ellipse(6 - lean / 2, 2, 3, 2, crust.base).ellipse(5, 22, 3, 1.5, crust.dark);
  [5, 11, 17].forEach((y) => pc.line(4, y + 2, 8, y, crust.light));
  eyes(pc, 3, 7, 7 - (frame === 1 ? 1 : 0), { angry: true });
  pc.rect(4, 11, 4, 1, pal.ink);
  const step = frame === 1 ? 1 : 0;
  pc.rect(3 + step, 23, 1, 2, pal.ink).rect(8 - step, 23, 1, 2, pal.ink);
  pc.outline(pal.ink);
}

function drawTostadora(pc, frame) {
  const lever = frame === 2 ? 4 : 0;
  pc.rect(1, 5, 18, 12, pal.steel);
  pc.rect(1, 5, 18, 2, pal.white).rect(1, 15, 18, 2, pal.steelMid).rect(17, 5, 2, 12, pal.steelMid);
  pc.rect(4, 3, 4, 3, pal.inkSoft).rect(12, 3, 4, 3, pal.inkSoft);
  if (frame !== 2) pc.rect(5, 1, 2, 3, crust.base).rect(13, 1 + (frame === 1 ? 1 : 0), 2, 3, crust.base);
  pc.rect(19, 7 + lever, 2, 3, pal.red);
  eyes(pc, 5, 12, 8, { angry: frame === 2 });
  pc.rect(7, 12, 6, 1, pal.ink);
  pc.rect(2, 17, 2, 1, pal.ink).rect(16, 17, 2, 1, pal.ink);
  pc.outline(pal.ink);
}

function drawBolaFraile(pc, frame) {
  const bob = frame === 1 ? 1 : 0;
  pc.ball(7.5, 7.5 + bob, 6.5, 6, { base: crust.base, dark: crust.dark, light: crust.light });
  pc.ellipse(7.5, 10 + bob, 4, 1.4, pal.brown); // dulce de leche que asoma
  [[3, 4], [10, 3], [12, 7], [5, 9], [8, 5]].forEach(([x, y]) => pc.set(x, y + bob, pal.white)); // azucar
  eyes(pc, 4, 9, 6 + bob, { angry: frame === 2 });
  if (frame === 2) pc.ellipse(7.5, 11, 1.6, 1.2, pal.ink);
  pc.outline(pal.ink);
}

// La Pizza de Muzzarella Gigante. 0-1 quieta (muzza que burbujea), 2 carga, 3 furiosa (le faltan porciones).
function drawPizza(pc, frame) {
  const cx = 24;
  const cy = 22;
  pc.ellipse(cx, cy + 2, 22, 18, crust.dark);
  pc.ellipse(cx, cy, 22, 18, crust.base);
  pc.ellipse(cx, cy, 18, 14.5, pal.tomato);
  pc.ellipse(cx, cy - 1, 16, 12.5, '#fff0c2');
  // burbujas de muzza
  const bubbles = frame === 1 ? [[14, 14], [32, 26]] : [[30, 13], [16, 27]];
  bubbles.forEach(([x, y]) => pc.ellipse(x, y, 2, 1.5, pal.white));
  // albahaca y morron en el borde (lejos de la cara, para no confundirse con ojos)
  [[10, 28], [38, 27], [24, 11]].forEach(([x, y]) => pc.ellipse(x, y, 2, 1.2, pal.green).set(x - 1, y, pal.greenDark));
  [[30, 33], [14, 12], [36, 13]].forEach(([x, y]) => pc.rect(x, y, 3, 2, pal.red));
  if (frame === 3) {
    // furiosa: la salsa le hierve y le chorrea por el borde
    pc.ellipse(cx, cy - 1, 16, 12.5, '#ffd0a0');
    [[8, 30], [40, 30], [24, 40]].forEach(([x, y]) => pc.rect(x, y, 2, 4, pal.tomato).set(x, y + 4, pal.tomato));
  }
  // cara
  const angry = frame >= 2;
  pc.rect(cx - 9, cy - 6, 5, 4, pal.white).rect(cx + 4, cy - 6, 5, 4, pal.white);
  pc.rect(cx - 7, cy - 5, 2, 3, pal.ink).rect(cx + 5, cy - 5, 2, 3, pal.ink);
  if (angry) pc.line(cx - 10, cy - 9, cx - 4, cy - 7, pal.ink).line(cx + 4, cy - 7, cx + 10, cy - 9, pal.ink);
  if (frame === 2) pc.ellipse(cx, cy + 4, 4, 2.6, pal.ink).ellipse(cx, cy + 5, 2.4, 1, pal.red);
  else pc.rect(cx - 4, cy + 4, 8, 1, pal.ink).set(cx - 5, cy + 3, pal.ink).set(cx + 4, cy + 3, pal.ink);
  pc.set(cx - 11, cy, pal.pink).set(cx + 11, cy, pal.pink);
  pc.outline(pal.ink);
}

function drawHeatVent(pc, frame) {
  const glow = ['#3a2416', '#d96f0c', '#ff9f1c'][frame];
  pc.rect(1, 3, 14, 11, pal.inkSoft);
  pc.rect(2, 4, 12, 9, glow);
  [3, 6, 9, 12].forEach((x) => pc.rect(x, 4, 1, 9, pal.steelDark));
  pc.rect(1, 3, 14, 1, pal.steelMid);
  pc.outline(pal.ink);
}

function drawVentFire(pc, frame) {
  const sway = frame ? 1 : -1;
  pc.ellipse(8, 18, 6, 5, pal.orange);
  pc.ellipse(8 + sway, 12, 4.5, 6, pal.orange);
  pc.ellipse(8 - sway, 6, 2.5, 4, pal.yellow);
  pc.ellipse(8, 15, 3, 4, pal.yellow).set(8, 16, pal.white);
  pc.outline(pal.redDark);
}

export const bakeryArt = {
  baguette: { width: 13, height: 26, frames: 3, draw: drawBaguette },
  tostadora: { width: 23, height: 19, frames: 3, draw: drawTostadora },
  bolaFraile: { width: 15, height: 15, frames: 3, draw: drawBolaFraile },
  pizza: { width: 48, height: 44, frames: 4, draw: drawPizza },
  heatVent: { width: 16, height: 16, frames: 3, draw: drawHeatVent },
  ventFire: { width: 16, height: 24, frames: 2, draw: drawVentFire },
  crumb: { width: 6, height: 6, frames: 1, draw: (pc) => pc.rect(1, 1, 3, 3, crust.base).set(1, 1, crust.light).outline(pal.brownDark) },
  toast: { width: 12, height: 12, frames: 1, draw: (pc) => {
    pc.rect(1, 2, 10, 9, crust.base).ellipse(6, 2.5, 5, 2, crust.base);
    pc.rect(3, 4, 6, 5, '#f6d6aa');
    pc.outline(pal.ink);
  } },
  sugar: { width: 6, height: 6, frames: 1, draw: (pc) => pc.rect(1, 1, 3, 3, pal.white).set(3, 3, pal.cream).outline(pal.steelDark) },
  cheeseDrop: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ellipse(4, 4, 3, 3, '#fff0c2').set(3, 3, pal.white).outline(pal.orangeDark) },
  olive: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ellipse(4, 4, 2.8, 3, pal.greenDark).set(3, 3, pal.greenLight).outline(pal.ink) },
  pizzaSlice: { width: 12, height: 12, frames: 1, draw: (pc) => {
    for (let y = 1; y < 11; y += 1) pc.rect(6 - Math.floor((11 - y) / 2), y, 1 + (11 - y), 1, '#fff0c2');
    pc.rect(1, 1, 11, 2, crust.base);
    pc.set(5, 5, pal.red).set(7, 4, pal.red);
    pc.outline(pal.ink);
  } },
  pepperoni: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ellipse(4, 4, 3, 3, pal.red).set(3, 3, pal.tomatoLight).set(5, 5, pal.redDark).outline(pal.ink) },
};

export const bakeryAnims = [
  { key: 'baguetteHop', texture: 'baguette', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'tostadoraIdle', texture: 'tostadora', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'bolaFloat', texture: 'bolaFraile', frames: [0, 1], rate: 4, repeat: -1 },
  { key: 'pizzaIdle', texture: 'pizza', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'ventFlames', texture: 'ventFire', frames: [0, 1], rate: 10, repeat: -1 },
];
