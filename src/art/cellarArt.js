// Piso 5, La Bodega: corcho, racimo de uvas, copa de vino, El Barril, sus proyectiles y el
// barril que cruza rodando el cuarto.
import { pal } from './palette.js';

const wine = { base: '#8e2a52', dark: '#5e1638', light: '#c95a86' };
const grape = { base: '#7b4bb8', dark: '#4e2a80', light: '#b48ae6' };
const cork = { base: '#d6a46a', dark: '#a8743e', light: '#f0cc9a' };
const wood = { base: '#9a5a2e', dark: '#6b3a1a', light: '#c07a44' };

const eyes = (pc, x1, x2, y, { angry = false } = {}) => {
  [x1, x2].forEach((x) => pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink));
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

// Corcho: 0-1 saltando, 2 se hincha (aviso: va a salir disparado).
function drawCorcho(pc, frame) {
  const swell = frame === 2 ? 1 : 0;
  const hop = frame === 1 ? 1 : 0;
  pc.rect(3 - swell, 3 + hop, 8 + swell * 2, 11 - hop, cork.base);
  pc.ellipse(7, 3 + hop, 4 + swell, 1.6, cork.light);
  pc.rect(9 + swell, 4 + hop, 2, 9, cork.dark);
  [[4, 7], [8, 10], [6, 12]].forEach(([x, y]) => pc.set(x, y, cork.dark));
  pc.rect(3 - swell, 6 + hop, 8 + swell * 2, 1, wine.base); // mancha de vino del pico de la botella
  eyes(pc, 4, 7, 8 + hop - 1, { angry: frame === 2 });
  pc.outline(pal.ink);
}

// Racimo: frame = cuantas uvas le quedan (0 lleno, 1 medio, 2 pocas).
function drawRacimo(pc, frame) {
  const layout = [
    [5, 6], [10, 6], [15, 6], [7.5, 10], [12.5, 10], [5, 14], [10, 14], [15, 14], [7.5, 18], [12.5, 18], [10, 22],
  ];
  const keep = [11, 7, 4][frame];
  layout.slice(0, keep).forEach(([x, y]) => pc.ball(x, y, 2.8, 2.8, grape));
  pc.line(10, 0, 10, 4, pal.greenDark).ellipse(13, 2, 2.4, 1.4, pal.green);
  eyes(pc, 6, 11, 8, { angry: true });
  pc.rect(8, 12, 4, 1, pal.ink);
  pc.outline(pal.ink);
}

// Copa de vino: 0-1 se mece, 2 se inclina para tirar.
function drawCopa(pc, frame) {
  const tilt = frame === 2 ? 1 : 0;
  pc.ellipse(7 + tilt, 5, 5.5, 5, pal.white);
  pc.ellipse(7 + tilt, 6, 4.5, 3.5, wine.base);
  pc.rect(3 + tilt, frame === 1 ? 5 : 4, 8, 1, wine.light);
  pc.rect(6, 10, 2, 5, pal.white);
  pc.rect(3, 15 + (frame === 1 ? 0 : 0), 8, 2, pal.white);
  eyes(pc, 4 + tilt, 8 + tilt, 5, { angry: true });
  pc.outline(pal.ink);
}

// El Barril: 0-1 quieto, 2 abre la canilla, 3 enojado (aros flojos), 4 rodando de costado.
function drawBarril(pc, frame) {
  if (frame === 4) {
    pc.ellipse(23, 24, 18, 18, wood.base);
    pc.ellipse(23, 24, 14, 14, wood.light);
    pc.ellipse(23, 24, 3, 3, wood.dark);
    [0, 1, 2, 3].forEach((k) => {
      const a = (k * Math.PI) / 2 + 0.4;
      pc.line(23, 24, 23 + Math.cos(a) * 13, 24 + Math.sin(a) * 13, wood.dark);
    });
    pc.ellipse(23, 24, 18, 18, pal.steelDark, (x, y) => Math.hypot(x + 0.5 - 23, y + 0.5 - 24) > 16);
    pc.outline(pal.ink);
    return;
  }
  const angry = frame === 3;
  pc.ellipse(23, 26, 19, 17, wood.base);
  pc.rect(6, 12, 34, 28, wood.base);
  for (let x = 9; x < 40; x += 6) pc.rect(x, 10, 1, 32, wood.dark);
  pc.ellipse(23, 10, 17, 4, wood.light).ellipse(23, 10, 14, 2.6, wood.dark);
  // aros de hierro (enojado: se le aflojan y se tuercen)
  [[15, 0], [34, angry ? 2 : 0]].forEach(([y, drop]) => {
    pc.rect(5, y + drop, 36, 2, pal.steelDark);
    if (angry) pc.line(5, y + drop, 41, y - 1, pal.steelMid);
  });
  // canilla
  const open = frame === 2;
  pc.rect(20, 33, 6, 3, pal.yellowDark).rect(22, 36, 2, open ? 4 : 2, pal.yellow);
  if (open) pc.rect(22, 40, 2, 3, wine.light);
  // cara
  pc.rect(13, 19, 6, 5, pal.white).rect(27, 19, 6, 5, pal.white);
  pc.rect(15, 20, 2, 3, pal.ink).rect(29, 20, 2, 3, pal.ink);
  pc.line(12, angry ? 16 : 17, 18, 18, pal.ink).line(28, 18, 34, angry ? 16 : 17, pal.ink);
  pc.rect(19, 27, 8, 1, pal.ink);
  if (angry) pc.rect(20, 28, 6, 2, wine.base);
  pc.set(11, 25, pal.pink).set(35, 25, pal.pink);
  pc.outline(pal.ink);
}

function drawRoller(pc, frame) {
  // barril rodando de costado: las duelas se corren para dar la idea de giro
  pc.rect(1, 3, 20, 12, wood.base);
  pc.ellipse(2, 9, 2, 6, wood.dark).ellipse(20, 9, 2, 6, wood.light);
  for (let x = 2 + (frame ? 2 : 0); x < 20; x += 4) pc.rect(x, 3, 1, 12, wood.dark);
  pc.rect(1, 5, 20, 1, pal.steelDark).rect(1, 12, 20, 1, pal.steelDark);
  pc.outline(pal.ink);
}

export const cellarArt = {
  corcho: { width: 14, height: 16, frames: 3, draw: drawCorcho },
  racimo: { width: 20, height: 26, frames: 3, draw: drawRacimo },
  copa: { width: 15, height: 18, frames: 3, draw: drawCopa },
  barril: { width: 46, height: 46, frames: 5, draw: drawBarril },
  roller: { width: 22, height: 18, frames: 2, draw: drawRoller },
  wineDrop: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.6, 2.6, wine.base).set(2, 2, wine.light).outline(pal.ink) },
  grape: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ball(4, 4, 3, 3, grape).outline(pal.ink) },
  corkShot: { width: 8, height: 8, frames: 1, draw: (pc) => pc.rect(2, 1, 4, 6, cork.base).set(3, 2, cork.light).set(4, 5, cork.dark).outline(pal.ink) },
  hoopBit: { width: 8, height: 8, frames: 1, draw: (pc) => pc.ellipse(4, 4, 3, 3, pal.steelMid).ellipse(4, 4, 1.4, 1.4, 'clear').outline(pal.ink) },
};

export const cellarAnims = [
  { key: 'corchoHop', texture: 'corcho', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'racimoIdle', texture: 'racimo', frames: [0], rate: 1, repeat: -1 },
  { key: 'copaSway', texture: 'copa', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'barrilIdle', texture: 'barril', frames: [0, 1], rate: 2, repeat: -1 },
  { key: 'rollerRoll', texture: 'roller', frames: [0, 1], rate: 12, repeat: -1 },
];
