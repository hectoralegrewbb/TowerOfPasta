// Piso 2, La Cocina: aji picante, noquis, huevo frito, la Olla a Presion y sus proyectiles.
import { pal } from './palette.js';

const eyes = (pc, x1, x2, y, { angry = false, closed = false } = {}) => {
  [x1, x2].forEach((x) => {
    if (closed) {
      pc.rect(x, y + 1, 2, 1, pal.ink);
      return;
    }
    pc.rect(x, y, 2, 2, pal.white).set(x + 1, y + 1, pal.ink);
  });
  if (angry) pc.line(x1 - 1, y - 1, x1 + 1, y, pal.ink).line(x2, y, x2 + 2, y - 1, pal.ink);
};

function drawAji(pc, frame) {
  const hot = frame === 2;
  const body = hot ? pal.yellow : pal.red;
  for (let t = 0; t <= 1.0001; t += 0.07) {
    const cx = 7 + Math.sin(t * Math.PI * 0.9) * 2.5;
    const cy = 4 + t * 11;
    pc.ellipse(cx, cy, 3.4 - t * 1.8, 2.4, body);
  }
  pc.set(9, 6, hot ? pal.white : pal.tomatoLight).set(9, 7, hot ? pal.white : pal.tomatoLight);
  pc.rect(5, 1, 4, 2, pal.green).set(7, 0, pal.greenDark);
  eyes(pc, 4, 8, 5, { angry: true });
  pc.rect(5, 9, 4, 1, pal.ink);
  const step = frame === 1 ? 1 : 0;
  pc.rect(4 + step, 15, 1, 2, pal.ink).rect(9 - step, 15, 1, 2, pal.ink);
  pc.outline(pal.ink);
}

function drawNoqui(pc, frame) {
  pc.ball(5.5, 5.5 + frame * 0.4, 4.6, 4 - frame * 0.4, { base: pal.cream, dark: pal.creamDark, light: pal.white });
  [2, 4, 6, 8].forEach((x) => pc.set(x, 7, pal.creamDark));
  eyes(pc, 2, 6, 3, { closed: frame === 1 });
  pc.set(5, 6, pal.pink);
  pc.outline(pal.ink);
}

function drawHuevo(pc, frame) {
  const wobble = frame === 1 ? 0.6 : 0;
  pc.ellipse(9, 10, 8 + wobble, 5.5 - wobble, pal.white);
  pc.ellipse(4, 8, 2.5, 2, pal.white).ellipse(14, 12, 2.5, 1.8, pal.white);
  pc.ball(9, 8.5, 4, 3.6, { base: pal.yellow, dark: pal.orange, light: pal.cream });
  if (frame === 2) {
    pc.ellipse(9, 10, 2, 1.4, pal.ink);
    eyes(pc, 6, 10, 6, { angry: true });
  } else {
    eyes(pc, 6, 10, 7);
    pc.rect(8, 10, 2, 1, pal.ink);
  }
  pc.outline(pal.ink);
}

function drawOlla(pc, frame) {
  const lidUp = frame === 2 ? 3 : 0;
  // cuerpo de la olla
  pc.rect(5, 12, 28, 17, pal.steel);
  pc.ellipse(19, 29, 14, 3, pal.steelMid);
  pc.rect(5, 12, 2, 17, pal.white).rect(30, 12, 3, 17, pal.steelMid);
  pc.rect(1, 15, 4, 3, pal.steelDark).rect(33, 15, 4, 3, pal.steelDark);
  // manometro
  pc.ellipse(29, 8 - lidUp, 3.5, 3.5, pal.white);
  pc.line(29, 8 - lidUp, 31, 6 - lidUp, pal.red);
  // tapa
  pc.ellipse(19, 11 - lidUp, 16, 3.5, pal.steelMid);
  pc.ellipse(19, 10 - lidUp, 14, 2.5, pal.steel);
  pc.rect(16, 5 - lidUp, 6, 3, pal.inkSoft);
  if (lidUp) pc.ellipse(19, 12, 13, 2, pal.white);
  // cara
  if (frame === 3) {
    [[11, 17], [24, 17]].forEach(([x, y]) => pc.line(x, y, x + 3, y + 3, pal.ink).line(x + 3, y, x, y + 3, pal.ink));
  } else {
    pc.rect(10, 17, 5, 4, pal.white).rect(23, 17, 5, 4, pal.white);
    pc.rect(12, 18, 2, 3, pal.ink).rect(24, 18, 2, 3, pal.ink);
    pc.line(9, 15, 15, 17, pal.ink).line(23, 17, 29, 15, pal.ink);
  }
  if (frame === 2) {
    pc.ellipse(19, 25, 5, 2.5, pal.ink);
    pc.ellipse(19, 26, 3, 1, pal.red);
  } else {
    pc.rect(14, 24, 10, 2, pal.ink).rect(15, 24, 2, 1, pal.white).rect(21, 24, 2, 1, pal.white);
  }
  pc.set(8, 22, pal.pink).set(30, 22, pal.pink);
  pc.outline(pal.ink);
}

export const kitchenArt = {
  aji: { width: 14, height: 18, frames: 3, draw: drawAji },
  noqui: { width: 12, height: 11, frames: 2, draw: drawNoqui },
  huevo: { width: 19, height: 17, frames: 3, draw: drawHuevo },
  olla: { width: 38, height: 34, frames: 4, draw: drawOlla },
  flame: { width: 9, height: 9, frames: 1, draw: (pc) => {
    pc.ellipse(4.5, 5, 3.4, 3.4, pal.orange).ellipse(4.5, 5.5, 2, 2, pal.yellow).set(4, 5, pal.white);
    pc.outline(pal.redDark);
  } },
  flour: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.6, 2.6, pal.white).set(2, 2, pal.cream).outline(pal.steelDark) },
  yolk: { width: 12, height: 12, frames: 1, draw: (pc) => {
    pc.ball(6, 6, 4.6, 4.4, { base: pal.yellow, dark: pal.orange, light: pal.white });
    pc.outline(pal.ink);
  } },
  steam: { width: 9, height: 9, frames: 1, draw: (pc) => pc.ellipse(4.5, 4.5, 3.4, 3.4, pal.blueLight).ellipse(3.8, 3.8, 1.6, 1.6, pal.white).outline(pal.blue) },
  noodle: { width: 10, height: 10, frames: 1, draw: (pc) => {
    pc.line(1, 7, 3, 3, pal.yellow).line(3, 3, 6, 6, pal.yellow).line(6, 6, 8, 2, pal.yellow);
    pc.line(1, 8, 3, 4, pal.yellowDark).line(6, 7, 8, 3, pal.yellowDark);
    pc.outline(pal.ink);
  } },
  lid: { width: 18, height: 18, frames: 1, draw: (pc) => {
    pc.ellipse(9, 9, 7.5, 7.5, pal.steelMid);
    pc.ellipse(9, 9, 5.5, 5.5, pal.steel);
    pc.ellipse(9, 9, 2, 2, pal.inkSoft);
    pc.set(6, 5, pal.white).set(5, 6, pal.white);
    pc.outline(pal.ink);
  } },
  puddle: { width: 28, height: 14, frames: 1, draw: (pc) => {
    pc.ellipse(14, 7, 13, 6, 'rgba(255,210,63,0.75)');
    pc.ellipse(10, 6, 5, 2.5, 'rgba(255,246,232,0.7)');
  } },
};

export const kitchenAnims = [
  { key: 'ajiRun', texture: 'aji', frames: [0, 1], rate: 10, repeat: -1 },
  { key: 'noquiHop', texture: 'noqui', frames: [0, 1], rate: 5, repeat: -1 },
  { key: 'huevoWobble', texture: 'huevo', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'ollaIdle', texture: 'olla', frames: [0, 1], rate: 3, repeat: -1 },
];
