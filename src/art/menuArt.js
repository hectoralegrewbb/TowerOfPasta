// Arte del menu y de la pantalla de carga: la sarten gigante que brilla, chispas y la olla
// que hierve mientras carga.
import { pal } from './palette.js';

const panCenter = { x: 40, y: 34 };
const panRadius = { x: 33, y: 27 };

function insidePan(x, y, shrink = 0) {
  const dx = (x + 0.5 - panCenter.x) / (panRadius.x - shrink);
  const dy = (y + 0.5 - panCenter.y) / (panRadius.y - shrink);
  return dx * dx + dy * dy <= 1;
}

// Sarten vista de arriba (3/4), con mango de madera. Frames 1-5: un brillo que la cruza en diagonal.
function drawBigPan(pc, frame) {
  // mango
  for (let t = 0; t <= 1; t += 0.02) {
    const x = 70 + t * 26;
    const y = 46 + t * 14;
    pc.ellipse(x, y, 3.2, 3.2, t < 0.25 ? pal.steelDark : pal.brown);
  }
  pc.line(78, 49, 95, 59, pal.brownLight);
  pc.ellipse(95, 60, 1.4, 1.4, pal.ink);
  // cuerpo
  pc.ellipse(panCenter.x, panCenter.y + 2, panRadius.x, panRadius.y, pal.steelDark);
  pc.ellipse(panCenter.x, panCenter.y, panRadius.x, panRadius.y, pal.steelMid);
  pc.ellipse(panCenter.x, panCenter.y + 1, panRadius.x - 3, panRadius.y - 3, '#5b5468');
  pc.ellipse(panCenter.x + 1, panCenter.y + 2, panRadius.x - 6, panRadius.y - 6, '#433d52');
  pc.ellipse(panCenter.x + 1, panCenter.y + 2, panRadius.x - 14, panRadius.y - 12, '#4b4560');
  // reflejos fijos del borde y del fondo
  pc.line(15, 22, 24, 13, pal.white).line(16, 23, 25, 14, pal.steel);
  pc.line(58, 52, 64, 46, pal.steel);
  pc.ellipse(26, 26, 5, 3, '#6b6480').set(24, 25, pal.steel);
  // brillo que cruza el fondo de la sarten
  if (frame > 0) {
    const offset = -40 + frame * 18;
    for (let y = 0; y < 70; y += 1) {
      for (let x = 0; x < 80; x += 1) {
        const d = x + y - (panCenter.x + panCenter.y + offset);
        if (Math.abs(d) <= 3 && insidePan(x, y, 4)) pc.set(x, y, Math.abs(d) <= 1 ? pal.white : pal.steelMid);
      }
    }
  }
  pc.outline(pal.ink);
}

function drawSparkle(pc, frame) {
  const r = [1, 3, 2][frame];
  pc.rect(3 - r, 3, r * 2 + 1, 1, pal.white).rect(3, 3 - r, 1, r * 2 + 1, pal.white);
  if (frame === 1) pc.set(3, 3, pal.yellow);
}

// Olla sobre la hornalla: hierve y larga vapor (frames 0-2).
function drawLoadPot(pc, frame) {
  pc.rect(4, 30, 36, 4, pal.inkSoft);
  [10, 22, 34].forEach((x) => pc.rect(x - 2, 28, 4, 2, pal.orange).set(x, 27, pal.yellow));
  pc.rect(6, 12, 32, 16, pal.red);
  pc.rect(6, 12, 32, 2, pal.tomatoLight).rect(34, 12, 4, 16, pal.redDark);
  pc.rect(2, 14, 4, 3, pal.redDark).rect(38, 14, 4, 3, pal.redDark);
  pc.ellipse(22, 12, 16, 3, pal.steelMid).ellipse(22, 11.5, 14, 2, pal.blueLight);
  const bubbles = [[[14, 11], [27, 12]], [[20, 11], [31, 11], [11, 12]], [[24, 11], [16, 12]]][frame];
  bubbles.forEach(([x, y]) => pc.set(x, y, pal.white));
  pc.rect(6, 19, 32, 1, pal.redDark);
  pc.line(17, 10, 15, 2, pal.yellow).line(19, 10, 20, 1, pal.yellow).line(25, 10, 27, 3, pal.yellow);
  pc.outline(pal.ink);
  const steam = [[[12, 0], [30, 2]], [[13, 1], [29, 0], [21, 3]], [[11, 2], [31, 1]]][frame];
  steam.forEach(([x, y]) => pc.ellipse(x, y + 4, 2, 1.6, pal.white));
}

export const menuArt = {
  bigPan: { width: 100, height: 66, frames: 6, draw: drawBigPan },
  sparkle: { width: 7, height: 7, frames: 3, draw: drawSparkle },
  loadPot: { width: 44, height: 36, frames: 3, draw: drawLoadPot },
};

export const menuAnims = [
  { key: 'panGlint', texture: 'bigPan', frames: [1, 2, 3, 4, 5, 0], rate: 16, repeat: 0 },
  { key: 'sparkleTwinkle', texture: 'sparkle', frames: [0, 1, 2, 1, 0], rate: 10, repeat: 0 },
  { key: 'potBoil', texture: 'loadPot', frames: [0, 1, 2], rate: 6, repeat: -1 },
];
