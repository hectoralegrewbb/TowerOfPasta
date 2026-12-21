// Piso 3, La Cámara Frigorífica: helado, langostino, cubitos de hielo, El Pollo Congelado,
// sus proyectiles y el hielo del piso.
import { pal } from './palette.js';

const ice = {
  light: '#e8f8ff',
  base: '#bfe8ff',
  mid: '#8ccfee',
  deep: '#4f9ccc',
  glass: 'rgba(191,232,255,0.55)',
  glassLight: 'rgba(232,248,255,0.8)',
};
const skin = { base: '#ffe2c4', dark: '#f0b98d', light: '#fff6e8' };

const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

function drawHelado(pc, frame) {
  const bob = frame === 1 ? 1 : 0;
  const windup = frame === 2;
  // cucurucho de galleta con rombos
  for (let y = 12; y <= 21; y += 1) {
    const half = Math.max(1, Math.round(5 - (y - 12) * 0.48));
    pc.rect(8 - half, y, half * 2, 1, pal.brownLight);
  }
  for (let k = 0; k < 4; k += 1) pc.line(4 + k * 2, 12, 7 + k, 18, pal.brown).line(12 - k * 2, 12, 9 - k, 18, pal.brown);
  // bocha de frutilla con chorreado
  const top = windup ? -1 : bob;
  pc.ball(8, 8 + top, 6.5, 5.5, { base: pal.pink, dark: pal.pinkDark, light: pal.white });
  [[3, 13], [7, 14], [12, 13]].forEach(([x, y]) => pc.rect(x, y + top - 1, 2, 2, pal.pink));
  pc.set(11, 5 + top, pal.pinkDark).set(5, 9 + top, pal.pinkDark);
  // cereza arriba
  pc.ellipse(9, 2 + top, 1.6, 1.6, pal.red).line(9, 1 + top, 11, -1 + top, pal.greenDark);
  eyes(pc, 4, 9, 7 + top, { angry: true });
  if (windup) pc.ellipse(8, 11 + top, 1.6, 1.3, pal.ink);
  else pc.rect(7, 11 + top, 3, 1, pal.ink);
  pc.outline(pal.ink);
}

function drawLangostino(pc, frame) {
  const body = pal.orange;
  const dark = pal.orangeDark;
  if (frame === 2) {
    // enroscado: bolita lista para salir disparada (el aviso)
    pc.ball(10, 7, 6, 5.5, { base: body, dark, light: pal.cream });
    for (let k = 0; k < 3; k += 1) pc.line(6 + k * 3, 3, 5 + k * 3, 11, dark);
    pc.ellipse(4, 9, 2.2, 1.8, pal.tomatoLight);
    pc.rect(13, 4, 2, 2, pal.white).set(14, 5, pal.ink);
    pc.line(15, 3, 19, 0, pal.red).line(15, 4, 19, 3, pal.red);
    pc.outline(pal.ink);
    return;
  }
  // de costado, mirando a la derecha: cabeza adelante, cola curvada atras
  const flick = frame === 1 ? 1 : 0;
  [[14, 5, 3.6, 3.2], [10.5, 5.5, 3, 3], [7, 6, 2.8, 2.8], [4, 7 + flick, 2.4, 2.4]].forEach(([x, y, rx, ry]) => {
    pc.ball(x, y, rx, ry, { base: body, dark, light: pal.cream });
  });
  [9, 12].forEach((x) => pc.line(x, 3, x, 8, dark));
  // abanico de la cola
  pc.rect(0, 8 + flick, 3, 2, pal.tomatoLight).set(1, 10 + flick, pal.tomatoLight).set(0, 7 + flick, pal.tomatoLight);
  // patitas y antenas
  [8, 10, 12].forEach((x) => pc.line(x, 9, x - 1, 11, pal.redDark));
  pc.line(17, 3, 19, 0, pal.red).line(17, 4, 19, 2, pal.red);
  pc.rect(14, 3, 2, 2, pal.white).set(15, 4, pal.ink);
  pc.set(17, 6, pal.ink);
  pc.outline(pal.ink);
}

function drawCubo(pc, size, frame) {
  const s = size;
  pc.rect(1, 2, s - 2, s - 3, ice.base);
  pc.rect(1, 2, s - 2, 2, ice.light);
  pc.rect(1, s - 3, s - 2, 2, ice.mid);
  pc.rect(s - 3, 2, 2, s - 3, ice.mid);
  const shine = frame === 1 ? 2 : 0;
  pc.line(2 + shine, 4, 3 + shine, 3, pal.white);
  if (s > 10) {
    eyes(pc, 3, 8, 6, { angry: true });
    pc.rect(5, 10, 4, 1, ice.deep);
  } else {
    pc.set(3, 4, pal.ink).set(5, 4, pal.ink).rect(3, 6, 3, 1, ice.deep);
  }
  pc.outline(ice.deep);
}

// El Pollo Congelado. 0-2: adentro del bloque de hielo. 3-5: descongelado y furioso.
// Pollo pelado de supermercado con cresta y pico (para que se lea "pollo" de un vistazo).
function drawPollo(pc, frame) {
  const frozen = frame < 3;
  const windup = frame === 2 || frame === 5;
  const kick = frame === 4 ? 1 : 0;
  const cx = 21;
  const cy = 25;
  if (frozen) pc.rect(3, 7, 36, 31, ice.glass);
  // cresta
  [[cx - 4, 13], [cx, 12], [cx + 4, 13]].forEach(([x, y]) => pc.ellipse(x, y, 2.4, 2.6, pal.red));
  // muslos con hueso para afuera, abajo a los costados
  [-1, 1].forEach((side) => {
    const x = cx + side * 11;
    const y = cy + 7 - (side > 0 ? kick : 0);
    pc.line(x + side * 3, y + 3, x + side * 7, y + 6, pal.white).line(x + side * 3, y + 4, x + side * 7, y + 7, pal.white);
    pc.ellipse(x + side * 8, y + 7, 1.8, 1.6, pal.white);
    pc.ellipse(x, y, 4.5, 3.6, skin.base);
    pc.ellipse(x + side, y + 1, 2.6, 2, skin.dark);
  });
  // cuerpo pelado con piel de gallina
  pc.ball(cx, cy, 13.5, 10, { base: skin.base, dark: skin.dark, light: skin.light });
  [[cx - 7, cy + 4], [cx + 5, cy + 6], [cx - 2, cy + 7], [cx + 9, cy + 2], [cx - 10, cy - 1]].forEach(([x, y]) => pc.set(x, y, skin.dark));
  // alitas
  pc.ellipse(cx - 13, cy - 1, 3, 3.5, skin.base).set(cx - 14, cy - 1, skin.dark);
  pc.ellipse(cx + 13, cy - 1, 3, 3.5, skin.base).set(cx + 14, cy - 1, skin.dark);
  // ojos
  if (frozen) {
    pc.rect(cx - 7, cy - 6, 3, 3, pal.white).rect(cx + 4, cy - 6, 3, 3, pal.white);
    pc.rect(cx - 6, cy - 5, 2, 2, pal.ink).rect(cx + 5, cy - 5, 2, 2, pal.ink);
    if (windup) pc.line(cx - 8, cy - 8, cx - 4, cy - 6, pal.ink).line(cx + 4, cy - 6, cx + 8, cy - 8, pal.ink);
  } else {
    pc.rect(cx - 7, cy - 6, 4, 3, pal.white).rect(cx + 3, cy - 6, 4, 3, pal.white);
    pc.rect(cx - 5, cy - 5, 2, 2, pal.ink).rect(cx + 3, cy - 5, 2, 2, pal.ink);
    pc.line(cx - 8, cy - 9, cx - 3, cy - 7, pal.ink).line(cx + 3, cy - 7, cx + 8, cy - 9, pal.ink);
    pc.set(cx - 9, cy - 2, pal.pink).set(cx + 9, cy - 2, pal.pink);
  }
  // pico y moco rojo
  if (windup) {
    pc.rect(cx - 2, cy - 2, 4, 1, pal.yellow).rect(cx - 2, cy + 1, 4, 1, pal.yellowDark);
    pc.rect(cx - 1, cy - 1, 2, 2, pal.ink);
  } else {
    pc.rect(cx - 2, cy - 2, 4, 2, pal.yellow).rect(cx - 1, cy, 2, 1, pal.yellowDark);
  }
  pc.ellipse(cx, cy + 3, 1.2, 1.6, pal.red);
  if (frozen) {
    pc.rect(cx - 3, cy + 6, 6, 1, pal.blueDark); // tirita
    // bloque de hielo: bordes, brillos y, al cargar, rajaduras
    pc.rect(3, 7, 36, 1, ice.light).rect(3, 7, 1, 31, ice.light);
    pc.rect(3, 37, 36, 1, ice.deep).rect(38, 7, 1, 31, ice.deep);
    const shine = frame === 1 ? 3 : 0;
    pc.line(6 + shine, 12, 10 + shine, 9, pal.white).line(6 + shine, 15, 13 + shine, 9, ice.glassLight);
    pc.line(32, 33, 36, 30, ice.glassLight);
    if (windup) pc.line(12, 37, 16, 31, ice.deep).line(16, 31, 15, 27, ice.deep).line(30, 7, 27, 12, ice.deep);
  }
  pc.outline(frozen ? ice.deep : pal.ink);
}

export const freezerArt = {
  helado: { width: 16, height: 22, frames: 3, draw: drawHelado },
  langostino: { width: 20, height: 13, frames: 3, draw: drawLangostino },
  cubito: { width: 14, height: 14, frames: 2, draw: (pc, f) => drawCubo(pc, 14, f) },
  cubitoMini: { width: 9, height: 9, frames: 2, draw: (pc, f) => drawCubo(pc, 9, f) },
  pollo: { width: 42, height: 40, frames: 6, draw: drawPollo },
  scoopShot: { width: 11, height: 11, frames: 1, draw: (pc) => {
    pc.ball(5.5, 5.5, 4.2, 4.2, { base: pal.pink, dark: pal.pinkDark, light: pal.white });
    pc.outline(pal.ink);
  } },
  frostFlake: { width: 7, height: 7, frames: 1, draw: (pc) => {
    pc.rect(3, 0, 1, 7, ice.light).rect(0, 3, 7, 1, ice.light);
    pc.set(1, 1, ice.base).set(5, 1, ice.base).set(1, 5, ice.base).set(5, 5, ice.base);
    pc.set(3, 3, pal.white);
    pc.outline(ice.deep);
  } },
  iceShard: { width: 9, height: 9, frames: 1, draw: (pc) => {
    for (let y = 0; y < 7; y += 1) {
      const half = 3 - Math.abs(3 - y);
      pc.rect(4 - half, y + 1, half * 2 + 1, 1, ice.base);
    }
    pc.set(3, 3, pal.white).set(4, 2, pal.white).set(5, 6, ice.mid);
    pc.outline(ice.deep);
  } },
  shell: { width: 7, height: 7, frames: 1, draw: (pc) => {
    pc.ellipse(3.5, 3.5, 2.6, 2.2, pal.orange).set(2, 2, pal.cream).set(4, 4, pal.orangeDark);
    pc.outline(pal.redDark);
  } },
  feather: { width: 9, height: 9, frames: 1, draw: (pc) => {
    pc.ellipse(4.5, 4, 2.4, 3.6, pal.white).line(4, 1, 5, 8, pal.creamDark).set(4, 8, skin.dark);
    pc.outline(pal.steelDark);
  } },
  icePatch: { width: 38, height: 18, frames: 1, draw: (pc) => {
    pc.ellipse(19, 9, 18, 8, ice.mid);
    pc.ellipse(19, 9, 17, 7, 'rgba(232,248,255,0.92)');
    pc.ellipse(20, 10, 13, 4.5, 'rgba(191,232,255,0.9)');
    pc.line(8, 7, 14, 4, pal.white).line(9, 8, 12, 6, pal.white).line(22, 12, 28, 9, pal.white).set(31, 6, pal.white);
  } },
  frozenBlock: { width: 22, height: 26, frames: 1, draw: (pc) => {
    pc.rect(1, 1, 20, 24, 'rgba(191,232,255,0.6)');
    pc.rect(1, 1, 20, 1, ice.light).rect(1, 1, 1, 24, ice.light);
    pc.rect(1, 24, 20, 1, ice.deep).rect(20, 1, 1, 24, ice.deep);
    pc.line(4, 7, 8, 3, pal.white).line(4, 10, 10, 4, 'rgba(255,255,255,0.7)');
    pc.outline(ice.deep);
  } },
  frostPip: { width: 4, height: 4, frames: 1, draw: (pc) => pc.rect(1, 1, 2, 2, ice.light).outline(ice.deep) },
};

export const freezerAnims = [
  { key: 'heladoBob', texture: 'helado', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'langostinoSwim', texture: 'langostino', frames: [0, 1], rate: 8, repeat: -1 },
  { key: 'cubitoShine', texture: 'cubito', frames: [0, 0, 0, 1], rate: 4, repeat: -1 },
  { key: 'cubitoMiniShine', texture: 'cubitoMini', frames: [0, 0, 1], rate: 4, repeat: -1 },
  { key: 'polloFrozen', texture: 'pollo', frames: [0, 1], rate: 2, repeat: -1 },
  { key: 'polloThawed', texture: 'pollo', frames: [3, 4], rate: 5, repeat: -1 },
];

export const iceColors = ice;
