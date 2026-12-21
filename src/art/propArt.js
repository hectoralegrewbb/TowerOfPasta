// Objetos del mundo: puertas, balas, propinas, pedestales, alacena, escalera y efectos.
import { playerTuning } from '../config/constants.js';
import { pal } from './palette.js';

function drawDoorH(pc, frame, frameColor) {
  pc.rect(0, 0, 32, 16, frameColor);
  pc.rect(2, 2, 28, 14, pal.ink);
  if (frame === 1) {
    pc.rect(3, 3, 26, 13, pal.inkSoft);
    pc.rect(3, 12, 26, 4, pal.floorLine);
    return;
  }
  pc.rect(3, 3, 12, 13, pal.brown).rect(17, 3, 12, 13, pal.brown);
  pc.rect(3, 3, 12, 1, pal.brownLight).rect(17, 3, 12, 1, pal.brownLight);
  pc.rect(5, 6, 8, 4, pal.brownDark).rect(19, 6, 8, 4, pal.brownDark);
  pc.rect(13, 10, 1, 2, pal.yellow).rect(18, 10, 1, 2, pal.yellow);
}

function drawDoorV(pc, frame, frameColor) {
  pc.rect(0, 0, 16, 48, frameColor);
  pc.rect(2, 2, 14, 44, pal.ink);
  if (frame === 1) {
    pc.rect(3, 3, 13, 42, pal.inkSoft);
    pc.rect(10, 3, 6, 42, pal.floorLine);
    return;
  }
  pc.rect(3, 3, 12, 20, pal.brown).rect(3, 25, 12, 20, pal.brown);
  pc.rect(3, 3, 1, 42, pal.brownLight);
  pc.rect(6, 7, 6, 12, pal.brownDark).rect(6, 29, 6, 12, pal.brownDark);
  pc.rect(12, 21, 2, 1, pal.yellow).rect(12, 26, 2, 1, pal.yellow);
}

const drop = (pc, base, dark, light) => {
  pc.ellipse(5, 5, 3.8, 3.8, base);
  pc.ellipse(5.6, 5.6, 2.4, 2.4, dark, (x, y) => x + y >= 11);
  pc.rect(3, 3, 2, 2, light).set(4, 4, pal.white);
  pc.outline(pal.ink);
};

function drawFlash(pc, frame) {
  // La boca del arma está en el centro de la textura, orientada hacia +X.
  const tip = [11, 15, 14, 15][frame];
  if (frame < 3) {
    pc.ellipse(8 + frame, 8, 4 - frame, 3 - frame, pal.orange);
    pc.line(7, 8, tip, 8, pal.yellow).line(7, 7, tip - 2, 7, pal.white);
    pc.line(8, 6, 11 + frame, 4 - frame, pal.yellow).line(8, 9, 11 + frame, 11 + frame, pal.orange);
    if (!frame) pc.rect(6, 6, 4, 4, pal.white);
  } else pc.set(14, 3, pal.orange).set(tip, 8, pal.yellow).set(13, 12, pal.orangeDark);
}

function drawRing(pc, frame) {
  const r = [2, 4, 6, 7, 8][frame];
  if (frame < 3) {
    pc.ellipse(9, 9, r, r, frame === 0 ? pal.white : pal.yellow);
    if (frame > 0) pc.ellipse(9, 9, r - 1, r - 1, 'clear');
  }
  for (let i = 0; i < 7; i += 1) {
    const a = i * Math.PI * 2 / 7 - 0.3;
    const stop = Math.min(8, r + (i % 2 ? 1 : 3));
    const inner = frame === 4 ? stop : r - 1;
    pc.line(8 + inner * Math.cos(a), 8 + inner * Math.sin(a),
      8 + stop * Math.cos(a), 8 + stop * Math.sin(a), frame < 2 ? pal.white : pal.orangeDark);
  }
}

function drawCloset(pc, frame) {
  pc.rect(2, 2, 28, 28, pal.brown);
  pc.rect(2, 2, 28, 2, pal.brownLight);
  pc.rect(2, 28, 28, 2, pal.brownDark);
  if (frame === 0) {
    pc.rect(4, 6, 11, 21, pal.brownLight).rect(17, 6, 11, 21, pal.brownLight);
    pc.rect(6, 8, 7, 8, pal.brownDark).rect(19, 8, 7, 8, pal.brownDark);
    pc.rect(13, 16, 2, 3, pal.yellow).rect(17, 16, 2, 3, pal.yellow);
    pc.set(16, 4, pal.yellow).set(15, 4, pal.yellowDark);
  } else {
    pc.rect(4, 6, 24, 21, pal.inkSoft);
    pc.rect(4, 15, 24, 1, pal.brownDark);
    pc.ellipse(9, 12.5, 2.5, 2.5, pal.tomato);
    pc.rect(15, 10, 3, 5, pal.cream).rect(21, 11, 4, 4, pal.yellow);
    pc.rect(7, 19, 6, 7, pal.blueLight).rect(18, 21, 7, 5, pal.green);
  }
  pc.outline(pal.ink);
}

function drawStairs(pc) {
  pc.rect(2, 2, 28, 28, pal.pitDeep);
  for (let i = 0; i < 5; i += 1) {
    pc.rect(4 + i * 2, 4 + i * 5, 24 - i * 4, 4, i % 2 ? pal.brown : pal.brownLight);
  }
  pc.rect(2, 2, 28, 2, pal.yellow);
  pc.outline(pal.ink);
}

// El filo marca el alcance desde el primer cuadro. El barrido de luz recorre
// el arco sin rellenar el centro, para dejar visibles las balas que se devuelven.
const radius = playerTuning.swingRadius;
const arcCenter = radius + 1;

function drawSwing(pc, frame) {
  const half = playerTuning.swingArc / 2;
  const head = [0.14, 0.42, 0.73, 1, 1.25][frame];
  for (let y = 0; y < pc.height; y += 1) {
    for (let x = arcCenter; x < pc.width; x += 1) {
      const dx = x + 0.5 - arcCenter;
      const dy = y + 0.5 - arcCenter;
      const t = (Math.atan2(dy, dx) / half + 1) / 2;
      const inset = radius - Math.hypot(dx, dy);
      if (t < 0 || t > 1 || inset < 0 || inset > 8) continue;
      const distance = head - t;
      const light = Math.max(0, 1 - Math.abs(distance) * (distance > 0 ? 2 : 5));
      if (frame > 1 && distance > 0.72) continue;
      const width = (1.5 + 4 * light) * Math.sin(t * Math.PI);
      if (inset < 1) pc.set(x, y, light > 0.55 ? pal.orangeDark : pal.redDark);
      else if (inset < 1 + width) pc.set(x, y, inset < 2 || light < 0.2 ? pal.yellow : pal.white);
      else if (light > 0.25 && inset > 7 && inset < 8) pc.set(x, y, pal.orange);
    }
  }
}

function drawPoof(pc, frame) {
  const r = [2, 4, 5, 6, 7][frame];
  const size = [2.1, 3.1, 2.5, 1.5, 0.8][frame];
  for (let i = 0; i < 6; i += 1) {
    const a = i * Math.PI / 3 + frame * 0.15;
    const x = 8 + Math.cos(a) * r;
    const y = 8 + Math.sin(a) * r * 0.8;
    pc.ball(x, y, size, size, { base: pal.white, dark: pal.creamDark });
  }
  if (frame < 2) pc.ellipse(8, 8, 3, 3, pal.cream);
  if (frame < 3) pc.outline(pal.inkSoft);
}

export const propArt = {
  doorH: { width: 32, height: 16, frames: 2, draw: (pc, f) => drawDoorH(pc, f, pal.wallTrim) },
  doorV: { width: 16, height: 48, frames: 2, draw: (pc, f) => drawDoorV(pc, f, pal.wallTrim) },
  doorHBoss: { width: 32, height: 16, frames: 2, draw: (pc, f) => drawDoorH(pc, f, pal.yellow) },
  doorVBoss: { width: 16, height: 48, frames: 2, draw: (pc, f) => drawDoorV(pc, f, pal.yellow) },
  oilDrop: { width: 10, height: 10, frames: 1, draw: (pc) => drop(pc, pal.orange, pal.orangeDark, pal.yellow) },
  pepper: { width: 7, height: 7, frames: 1, draw: (pc) => pc.rect(2, 2, 3, 3, pal.inkSoft).rect(2, 2, 1, 1, pal.steel).rect(1, 3, 5, 1, pal.inkSoft).outline(pal.white) },
  meatShot: { width: 12, height: 12, frames: 1, draw: (pc) => pc.ball(6, 6, 4.6, 4.6, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight }).outline(pal.ink) },
  whisk: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.6, 2.6, pal.cream).set(2, 2, pal.white).outline(pal.ink) },
  tear: { width: 10, height: 10, frames: 1, draw: (pc) => drop(pc, pal.blueLight, pal.blue, pal.white) },
  seed: { width: 9, height: 9, frames: 1, draw: (pc) => pc.ellipse(4.5, 4.5, 3.2, 2.8, pal.yellow).rect(3, 3, 2, 1, pal.white).outline(pal.redDark) },
  peel: { width: 12, height: 12, frames: 1, draw: (pc) => {
    pc.ellipse(6, 6, 4.5, 2.4, pal.yellow);
    pc.line(2, 6, 0, 9, pal.yellow).line(10, 6, 12, 9, pal.yellow).line(6, 8, 6, 11, pal.yellowDark);
    pc.rect(5, 4, 2, 1, pal.brownDark);
    pc.outline(pal.ink);
  } },
  sauce: { width: 9, height: 9, frames: 1, draw: (pc) => pc.ellipse(4.5, 4.5, 3.2, 3.2, pal.tomato).rect(3, 3, 2, 1, pal.tomatoLight).outline(pal.redDark) },
  flash: { width: 16, height: 16, frames: 4, draw: drawFlash },
  ring: { width: 18, height: 18, frames: 5, draw: drawRing },
  // propina girando: de frente, tres cuartos, de canto y tres cuartos del otro lado
  coin: { width: 10, height: 10, frames: 4, draw: (pc, f) => {
    const rx = [3.6, 2.6, 1, 2.6][f];
    pc.ellipse(5, 5, rx, 3.6, f === 2 ? pal.yellowDark : pal.yellow);
    if (f === 0) pc.rect(4, 3, 2, 4, pal.yellowDark).set(3, 3, pal.white);
    if (f === 1) pc.rect(4, 3, 1, 4, pal.yellowDark).set(4, 2, pal.white);
    if (f === 3) pc.rect(5, 3, 1, 4, pal.yellowDark).set(6, 2, pal.white);
    pc.outline(pal.ink);
  } },
  // billete que flamea con el aire
  bill: { width: 14, height: 11, frames: 3, draw: (pc, f) => {
    const lift = [[0, 0, 0], [1, 0, 0], [0, 0, 1]][f];
    for (let x = 1; x < 13; x += 1) {
      const dy = x < 5 ? lift[0] : x < 9 ? lift[1] : lift[2];
      pc.rect(x, 2 + dy, 1, 6, pal.green);
    }
    pc.rect(5, 3, 4, 4, pal.greenLight).set(7, 5, pal.greenDark);
    pc.set(2, 3 + lift[0], pal.greenLight);
    pc.outline(pal.ink);
  } },
  // medialuna recien horneada: brillito de manteca que recorre la masa
  croissant: { width: 14, height: 10, frames: 3, draw: (pc, f) => {
    pc.ellipse(7, 6, 5.5, 3, pal.orange);
    pc.ellipse(7, 5, 3.5, 2.2, pal.yellow);
    pc.line(5, 3, 5, 8, pal.orangeDark).line(9, 3, 9, 8, pal.orangeDark);
    pc.set([4, 7, 10][f], 4, pal.white);
    pc.outline(pal.ink);
  } },
  pedestal: { width: 18, height: 10, frames: 2, draw: (pc, f) => {
    pc.ellipse(9, 4, 7.5, 2.5, pal.white);
    pc.rect(3, 4, 12, 4, pal.red).rect(3, 5, 12, 1, pal.white);
    pc.rect(5 + f * 6, 6, 2, 1, pal.tomatoLight);
    pc.outline(pal.ink);
  } },
  // aura punteada bajo los items: los puntitos giran (cuatro cuadros)
  itemHalo: { width: 30, height: 11, frames: 4, draw: (pc, f) => {
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2 + (f / 4) * (Math.PI / 8) * 2;
      const color = i % 4 === 0 ? pal.white : i % 2 ? pal.yellow : pal.orange;
      pc.set(Math.round(15 + Math.cos(a) * 14), Math.round(5 + Math.sin(a) * 4.5), color);
    }
  } },
  shadowSmall: { width: 10, height: 4, frames: 1, draw: (pc) => pc.ellipse(5, 2, 5, 2, 'rgba(43,29,46,0.35)') },
  // bocanada de vapor: se agranda y se deshace en pixeles
  puff: { width: 6, height: 6, frames: 3, draw: (pc, f) => {
    if (f === 0) pc.rect(2, 2, 2, 2, pal.white);
    if (f === 1) pc.rect(1, 2, 4, 2, pal.white).rect(2, 1, 2, 4, pal.white);
    if (f === 2) pc.set(1, 1, pal.white).set(4, 2, pal.white).set(2, 4, pal.white);
  } },
  closet: { width: 32, height: 32, frames: 2, draw: drawCloset },
  stairs: { width: 32, height: 32, frames: 1, draw: drawStairs },
  swing: { width: arcCenter * 2, height: arcCenter * 2, frames: 5, draw: drawSwing },
  poof: { width: 16, height: 16, frames: 5, draw: drawPoof },
  dashStreak: { width: 12, height: 5, frames: 1, draw: (pc) => {
    pc.rect(3, 0, 8, 1, pal.yellow).rect(7, 0, 5, 1, pal.white);
    pc.rect(0, 3, 8, 1, pal.orange).rect(5, 3, 4, 1, pal.cream);
  } },
  shadow: { width: 14, height: 5, frames: 1, draw: (pc) => pc.ellipse(7, 2.5, 7, 2.5, 'rgba(43,29,46,0.35)') },
  shadowBig: { width: 32, height: 9, frames: 1, draw: (pc) => pc.ellipse(16, 4.5, 16, 4.5, 'rgba(43,29,46,0.35)') },
  chunk: { width: 3, height: 3, frames: 1, draw: (pc) => pc.rect(0, 0, 3, 3, pal.white) },
  dust: { width: 4, height: 4, frames: 1, draw: (pc) => pc.ellipse(2, 2, 2, 2, pal.white) },
};

export const propAnims = [
  { key: 'coinSpin', texture: 'coin', frames: [0, 0, 1, 2, 3], rate: 9, repeat: -1 },
  { key: 'billFlutter', texture: 'bill', frames: [0, 1, 0, 2], rate: 5, repeat: -1 },
  { key: 'croissantShine', texture: 'croissant', frames: [0, 0, 0, 0, 1, 2], rate: 6, repeat: -1 },
  { key: 'pedestalShine', texture: 'pedestal', frames: [0, 1], rate: 2, repeat: -1 },
  { key: 'itemHaloSpin', texture: 'itemHalo', frames: [0, 1, 2, 3], rate: 6, repeat: -1 },
  { key: 'puffAnim', texture: 'puff', frames: [0, 1, 2], rate: 6, repeat: 0 },
  { key: 'swingAnim', texture: 'swing', frames: [0, 1, 2, 3, 4], rate: 25, repeat: 0 },
  { key: 'poofAnim', texture: 'poof', frames: [0, 1, 2, 3, 4], rate: 20, repeat: 0 },
  { key: 'flashAnim', texture: 'flash', frames: [0, 1, 2, 3], rate: 32, repeat: 0 },
  { key: 'ringAnim', texture: 'ring', frames: [0, 1, 2, 3, 4], rate: 30, repeat: 0 },
];
