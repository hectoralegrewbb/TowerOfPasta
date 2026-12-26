// Arte del entorno vivo y de los ataques nuevos: carozo de la aceituna, lanzallamas y brasas de la
// panaderia, hielo fino que se rompe en la camara, charcos que dejan los que se rompen al morir y
// el brillito de aviso antes de un ataque. Todo pixel art con el contorno ciruela de la casa.
import { pal } from './palette.js';

const pit = { base: '#b07a4a', dark: '#7a4a2a', light: '#e0b080' };
const ice = { deep: '#4f7fa8', mid: '#8fc3e6', light: '#e8f8ff', water: '#1f3f66', waterLight: '#3f6f9a' };

// Charco ovalado de un liquido (base, borde y brillo).
const puddle = (base, rim, shine) => ({ width: 28, height: 14, frames: 1, draw: (pc) => {
  pc.ellipse(14, 7, 13, 6, rim).ellipse(14, 6.5, 12, 5, base).ellipse(9, 5, 4, 1.4, shine);
  pc.ellipse(22, 8, 2.5, 1.2, base).set(20, 4, shine);
} });

// Chorro de fuego de un tramo (16 px) que avanza hacia la derecha; se gira de a 90 grados.
// Los tramos se tocan entre si: se lee como un solo chorro continuo.
function drawJetFlame(pc, frame) {
  for (let x = 0; x < 16; x += 1) {
    const wave = Math.round(Math.sin((x + frame * 3) * 0.9));
    pc.rect(x, 4 + wave, 1, 8 - wave * 2, pal.orange);
    pc.rect(x, 6 + (x % 3 === frame ? 0 : 1), 1, 3, pal.yellow);
  }
  for (let x = frame * 2; x < 16; x += 5) pc.rect(x, 7, 3, 1, pal.white);
  pc.set(3 + frame * 4, 2, pal.orange).set(11 - frame * 3, 13, pal.orange).set(8, 3 - frame, pal.yellow);
}

// Boquilla del lanzallamas amurada a la pared: mira a la derecha. 0 apagada, 1 calentando, 2 al rojo.
function drawNozzle(pc, frame) {
  const hot = ['#6c7686', '#d96f0c', '#ff4d4d'][frame];
  pc.rect(0, 4, 4, 8, pal.steelDark).rect(4, 5, 7, 6, pal.steelMid).rect(4, 5, 7, 1, pal.steel);
  pc.rect(11, 3, 4, 10, pal.steelDark).rect(11, 3, 4, 1, pal.steelMid);
  pc.rect(13, 6, 2, 4, frame ? hot : pal.ink);
  pc.rect(6, 7, 3, 2, frame ? hot : pal.steelDark);
  [1, 13].forEach((x) => pc.set(x, 5, pal.steel).set(x, 10, pal.steel));
  pc.outline(pal.ink);
}

// Brasas en el piso: carbon con vetas que laten (la llama la pone el peligro de fuego).
function drawEmbers(pc, frame) {
  pc.ellipse(8, 9, 7.5, 5.5, '#3a2416').ellipse(8, 9, 6.5, 4.5, '#5a3420');
  const glow = frame ? pal.orange : pal.red;
  [[4, 8], [7, 10], [10, 7], [12, 10], [6, 6], [9, 12]].forEach(([x, y], i) => pc.set(x, y, i % 2 ? glow : pal.orangeDark));
  pc.set(8, 8, frame ? pal.yellow : pal.orange);
}

// Hielo fino de la camara: 0 sano, 1 rajado, 2 roto (agua helada abajo). Mas oscuro que el piso
// (se ve el agua a traves) para que se distinga de lejos.
function drawThinIce(pc, frame) {
  if (frame === 2) {
    pc.rect(1, 1, 14, 14, ice.water).rect(2, 2, 12, 3, ice.waterLight);
    pc.set(4, 7, ice.light).set(10, 10, ice.mid).set(12, 5, ice.light).rect(6, 11, 3, 1, ice.waterLight);
    [[0, 0], [5, 0], [11, 0], [0, 6], [14, 9], [3, 15], [9, 15], [14, 2]].forEach(([x, y]) => pc.rect(x, y, 2, 1, ice.light));
    pc.outline(ice.deep);
    return;
  }
  pc.rect(0, 0, 16, 16, '#7fb3d9');
  pc.ellipse(8, 9, 5.5, 4.5, '#5f8fb8').ellipse(7, 9, 3, 2.4, ice.waterLight);
  pc.rect(0, 0, 16, 1, ice.light).rect(0, 0, 1, 16, ice.light).rect(15, 1, 1, 15, ice.deep).rect(1, 15, 15, 1, ice.deep);
  pc.line(2, 4, 5, 2, pal.white).line(11, 13, 13, 11, pal.white).set(12, 3, pal.white);
  if (frame === 1) {
    pc.line(8, 8, 2, 2, pal.white).line(8, 8, 14, 4, pal.white).line(8, 8, 5, 14, pal.white).line(8, 8, 13, 13, pal.white).line(4, 11, 1, 12, pal.white);
    pc.set(8, 8, ice.water).set(9, 8, ice.water);
  }
}

// Aceituna con 4 cuadros: 0 y 1 caminan, 2 carga el carozo (se infla, se ve en la boca), 3 hueca.
function drawAceituna(pc, f) {
  const greens = { base: '#7fae3a', dark: '#4e7a22', light: '#c8e87a' };
  const eye = (x, y, angry) => {
    pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink);
    if (angry) pc.line(x - 1, y - 1, x + 1, y, pal.ink);
  };
  if (f === 2) {
    pc.ball(7.5, 8, 6.6, 6.4, greens);
    pc.ellipse(9, 2.6, 2, 1.4, pal.red);
    eye(3, 5, true);
    pc.rect(9, 5, 2, 2, pal.white).set(10, 6, pal.ink).line(9, 5, 11, 4, pal.ink);
    pc.ellipse(7.5, 11, 2.6, 2, pal.ink).ellipse(7.5, 11, 1.8, 1.4, pit.base).set(7, 10, pit.light);
    pc.rect(1, 13, 2, 1, pal.ink).rect(12, 13, 2, 1, pal.ink);
  } else if (f === 3) {
    pc.ball(7.5, 9.5, 5.2, 5, greens);
    pc.ellipse(8.5, 5.4, 1.8, 1.2, pal.ink).set(8, 5, greens.dark);
    pc.rect(4, 8, 2, 2, pal.white).set(4, 8, pal.ink).rect(8, 8, 2, 2, pal.white).set(9, 9, pal.ink);
    pc.rect(6, 12, 3, 1, pal.ink);
    pc.rect(4, 14, 2, 1, pal.ink).rect(9, 14, 2, 1, pal.ink);
  } else {
    pc.ball(7.5, 8 + f * 0.7, 5.5 + f * 0.4, 6 - f * 0.8, greens);
    pc.ellipse(9, 3.5 + f, 2, 1.6, pal.red);
    eye(4, 7 + f, true);
    pc.rect(8, 7 + f, 2, 2, pal.white).set(9, 8 + f, pal.ink).line(8, 7 + f, 10, 6 + f, pal.ink);
    const step = f === 1 ? 1 : 0;
    pc.rect(4 + step, 14, 2, 1, pal.ink).rect(9 - step, 14, 2, 1, pal.ink);
  }
  pc.outline(pal.ink);
}

export const hazardArt = {
  aceituna: { width: 15, height: 16, frames: 4, draw: drawAceituna },
  carozo: { width: 9, height: 9, frames: 2, draw: (pc, f) => {
    pc.ellipse(4.5, 4.5, 2.6 + f * 0.4, 3.4 - f * 0.4, pit.base);
    pc.line(3, 2, 3, 6, pit.dark).line(5, 2, 6, 6, pit.dark).set(4, 2, pit.light);
    pc.outline(pal.ink);
  } },
  pitShard: { width: 5, height: 5, frames: 1, draw: (pc) => pc.rect(1, 1, 2, 2, pit.base).set(1, 1, pit.light).outline(pal.ink) },
  flameNozzle: { width: 16, height: 16, frames: 3, draw: drawNozzle },
  jetFlame: { width: 16, height: 16, frames: 2, draw: (pc, f) => {
    drawJetFlame(pc, f);
    pc.outline(pal.redDark);
  } },
  embers: { width: 16, height: 16, frames: 2, draw: drawEmbers },
  thinIce: { width: 16, height: 16, frames: 3, draw: drawThinIce },
  iceChip: { width: 4, height: 4, frames: 1, draw: (pc) => pc.rect(1, 1, 2, 2, ice.light).outline(ice.deep) },
  brinePuddle: puddle('#b8d870', '#6a9a3a', '#e8f8c0'),
  coffeePuddle: puddle('#6b3420', '#3a1c10', '#b0683a'),
  winePuddle: puddle('#8e2a52', '#5a1834', '#d06a8a'),
  // brillito de aviso: aparece sobre la cabeza del que va a atacar
  windupSpark: { width: 9, height: 9, frames: 2, draw: (pc, f) => {
    if (f === 0) pc.rect(4, 1, 1, 7, pal.white).rect(1, 4, 7, 1, pal.white).set(4, 4, pal.yellow);
    else pc.rect(4, 2, 1, 5, pal.yellow).rect(2, 4, 5, 1, pal.yellow).set(4, 4, pal.white);
    pc.outline(pal.ink);
  } },
};

export const hazardAnims = [
  { key: 'carozoSpin', texture: 'carozo', frames: [0, 1], rate: 12, repeat: -1 },
  { key: 'jetFlameBurn', texture: 'jetFlame', frames: [0, 1], rate: 12, repeat: -1 },
  { key: 'embersGlow', texture: 'embers', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'windupSparkle', texture: 'windupSpark', frames: [0, 1, 0, 1], rate: 14, repeat: 0 },
];
