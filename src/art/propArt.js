// Objetos del mundo: puertas, balas, propinas, pedestales, alacena, escalera y efectos.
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
  pc.ellipse(3, 3.5, 2.6, 2.6, base);
  pc.set(4, 4, dark).set(4, 5, dark).set(2, 2, light);
  pc.outline(pal.ink);
};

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

function drawSwing(pc, frame) {
  const r = 13 + frame * 1.5;
  const span = 0.9 + frame * 0.35;
  for (let a = -span; a <= span; a += 0.04) {
    for (let k = 0; k < 3; k += 1) {
      const rr = r - k;
      pc.set(16 + Math.cos(a) * rr, 16 + Math.sin(a) * rr, k === 0 ? pal.white : pal.yellow);
    }
  }
  pc.ellipse(16 + Math.cos(0) * r, 16, 4.5, 4.5, pal.steelDark);
  pc.ellipse(16 + r, 16, 3.2, 3.2, pal.ink);
}

function drawPoof(pc, frame) {
  const r = 2.5 + frame * 1.5;
  [[0, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => pc.ellipse(8 + dx * r * 0.7, 8 + dy * r * 0.5, r * 0.75, r * 0.7, pal.white));
  if (frame < 2) pc.ellipse(8, 8, r * 0.5, r * 0.5, pal.cream);
  pc.outline(frame === 2 ? pal.creamDark : pal.inkSoft);
}

export const propArt = {
  doorH: { width: 32, height: 16, frames: 2, draw: (pc, f) => drawDoorH(pc, f, pal.wallTrim) },
  doorV: { width: 16, height: 48, frames: 2, draw: (pc, f) => drawDoorV(pc, f, pal.wallTrim) },
  doorHBoss: { width: 32, height: 16, frames: 2, draw: (pc, f) => drawDoorH(pc, f, pal.yellow) },
  doorVBoss: { width: 16, height: 48, frames: 2, draw: (pc, f) => drawDoorV(pc, f, pal.yellow) },
  oilDrop: { width: 7, height: 8, frames: 1, draw: (pc) => drop(pc, pal.orange, pal.orangeDark, pal.yellow) },
  pepper: { width: 5, height: 5, frames: 1, draw: (pc) => pc.rect(1, 1, 3, 3, pal.inkSoft).set(1, 1, pal.steel).outline(pal.ink) },
  meatShot: { width: 10, height: 10, frames: 1, draw: (pc) => pc.ball(5, 5, 3.6, 3.6, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight }).outline(pal.ink) },
  whisk: { width: 5, height: 5, frames: 1, draw: (pc) => pc.rect(1, 1, 3, 3, pal.cream).set(1, 1, pal.white).outline(pal.ink) },
  tear: { width: 7, height: 8, frames: 1, draw: (pc) => drop(pc, pal.blueLight, pal.blue, pal.white) },
  seed: { width: 7, height: 7, frames: 1, draw: (pc) => pc.ellipse(3.5, 3.5, 2.4, 2, pal.yellow).set(2, 2, pal.white).outline(pal.redDark) },
  coin: { width: 10, height: 10, frames: 2, draw: (pc, f) => {
    pc.ellipse(5, 5, f ? 2 : 3.6, 3.6, pal.yellow);
    if (!f) pc.rect(4, 3, 2, 4, pal.yellowDark);
    pc.outline(pal.ink);
  } },
  bill: { width: 14, height: 10, frames: 1, draw: (pc) => {
    pc.rect(1, 2, 12, 6, pal.green).rect(5, 3, 4, 4, pal.greenLight).set(7, 5, pal.greenDark);
    pc.outline(pal.ink);
  } },
  croissant: { width: 14, height: 10, frames: 1, draw: (pc) => {
    pc.ellipse(7, 6, 5.5, 3, pal.orange);
    pc.ellipse(7, 5, 3.5, 2.2, pal.yellow);
    pc.line(5, 3, 5, 8, pal.orangeDark).line(9, 3, 9, 8, pal.orangeDark);
    pc.outline(pal.ink);
  } },
  pedestal: { width: 18, height: 10, frames: 1, draw: (pc) => {
    pc.ellipse(9, 4, 7.5, 2.5, pal.white);
    pc.rect(3, 4, 12, 4, pal.red).rect(3, 5, 12, 1, pal.white);
    pc.outline(pal.ink);
  } },
  closet: { width: 32, height: 32, frames: 2, draw: drawCloset },
  stairs: { width: 32, height: 32, frames: 1, draw: drawStairs },
  swing: { width: 32, height: 32, frames: 3, draw: drawSwing },
  poof: { width: 16, height: 16, frames: 3, draw: drawPoof },
  shadow: { width: 14, height: 5, frames: 1, draw: (pc) => pc.ellipse(7, 2.5, 7, 2.5, 'rgba(43,29,46,0.35)') },
  shadowBig: { width: 32, height: 9, frames: 1, draw: (pc) => pc.ellipse(16, 4.5, 16, 4.5, 'rgba(43,29,46,0.35)') },
  chunk: { width: 3, height: 3, frames: 1, draw: (pc) => pc.rect(0, 0, 3, 3, pal.white) },
  dust: { width: 4, height: 4, frames: 1, draw: (pc) => pc.ellipse(2, 2, 2, 2, pal.white) },
};

export const propAnims = [
  { key: 'coinSpin', texture: 'coin', frames: [0, 0, 1], rate: 6, repeat: -1 },
  { key: 'swingAnim', texture: 'swing', frames: [0, 1, 2], rate: 30, repeat: 0 },
  { key: 'poofAnim', texture: 'poof', frames: [0, 1, 2], rate: 14, repeat: 0 },
];
