// Personajes: el cocinero, los enemigos de comida, el jefe y la Nonna de la tienda.
// Cada entrada define tamano, cantidad de frames y como dibujar cada uno.
import { pal } from './palette.js';

const eye = (pc, x, y, { pupilDx = 0, pupilDy = 0, tall = 3, closed = false } = {}) => {
  if (closed) {
    pc.rect(x, y + 1, 2, 1, pal.ink);
    return;
  }
  pc.rect(x, y, 2, tall, pal.white);
  pc.set(x + (pupilDx > 0 ? 1 : 0), y + tall - 2 + pupilDy, pal.ink);
  pc.set(x + (pupilDx > 0 ? 1 : 0), y + tall - 1 + pupilDy, pal.ink);
};

const xEye = (pc, x, y) => {
  pc.set(x, y, pal.ink).set(x + 2, y, pal.ink).set(x + 1, y + 1, pal.ink).set(x, y + 2, pal.ink).set(x + 2, y + 2, pal.ink);
};

function drawChef(pc, frame) {
  const bob = frame === 3 || frame === 1 ? 1 : 0;
  const lean = frame === 5 ? 1 : 0;
  const y0 = bob;
  // pies
  const feet = {
    0: [[6, 19], [11, 19]],
    1: [[6, 19], [11, 19]],
    2: [[5, 19], [12, 18]],
    3: [[6, 18], [11, 19]],
    4: [[6, 19], [11, 19]],
    5: [[4, 18], [12, 19]],
  }[frame];
  feet.forEach(([fx, fy]) => pc.rect(fx, fy, 2, 2, pal.brownDark));
  // cuerpo (chaqueta de cocinero)
  pc.ball(9 + lean, 15.5 + y0, 5, 3.6, { base: pal.white, dark: pal.creamDark });
  pc.set(9 + lean, 15 + y0, pal.steelDark).set(9 + lean, 17 + y0, pal.steelDark);
  pc.rect(7 + lean, 12 + y0, 5, 1, pal.red); // panuelo
  pc.set(9 + lean, 13 + y0, pal.redDark);
  // cabeza
  pc.ball(9 + lean, 9.5 + y0, 5.2, 3.8, { base: pal.skin, dark: pal.skinDark });
  if (frame === 4) {
    xEye(pc, 5 + lean, 8 + y0);
    xEye(pc, 10 + lean, 8 + y0);
  } else {
    eye(pc, 6 + lean, 7 + y0, { pupilDx: 1, closed: frame === 1 });
    eye(pc, 11 + lean, 7 + y0, { pupilDx: 1, closed: frame === 1 });
  }
  pc.set(4 + lean, 10 + y0, pal.pink).set(14 + lean, 10 + y0, pal.pink);
  // bigote
  pc.rect(6 + lean, 11 + y0, 3, 1, pal.brownDark).rect(10 + lean, 11 + y0, 3, 1, pal.brownDark);
  pc.set(5 + lean, 10 + y0, pal.brownDark).set(13 + lean, 10 + y0, pal.brownDark);
  // gorro
  pc.rect(5 + lean, 5 + y0, 9, 2, pal.cream);
  pc.ellipse(6.5 + lean, 3.5 + y0, 2.6, 2.4, pal.white);
  pc.ellipse(12 + lean, 3.5 + y0, 2.6, 2.4, pal.white);
  pc.ellipse(9.2 + lean, 2.6 + y0, 3, 2.6, pal.white);
  pc.set(8 + lean, 2 + y0, pal.steel).set(12 + lean, 4 + y0, pal.steel);
  pc.outline(pal.ink);
}

function drawBanana(pc, frame) {
  const step = frame === 1 ? 1 : 0;
  const angry = frame === 2;
  for (let t = 0; t <= 1.0001; t += 0.08) {
    const cx = 8.5 + Math.sin(t * Math.PI) * 2.4;
    const cy = 3.5 + t * 11;
    const r = 2.6 + Math.sin(t * Math.PI) * 1.3;
    pc.ellipse(cx, cy, r, 2.2, angry ? pal.orange : pal.yellow);
  }
  for (let t = 0.1; t <= 0.9; t += 0.08) {
    const cx = 8.5 + Math.sin(t * Math.PI) * 2.4 + 2;
    pc.set(cx, 3.5 + t * 11, pal.yellowDark);
  }
  pc.rect(7, 1, 2, 2, pal.brownDark);
  pc.rect(7, 15, 2, 1, pal.brownDark);
  eye(pc, 7, 6, { pupilDx: 1, tall: 3 });
  eye(pc, 10, 6, { pupilDx: 1, tall: 3 });
  pc.line(6, 5, 8, angry ? 6 : 5, pal.ink).line(10, angry ? 6 : 5, 12, 5, pal.ink);
  pc.rect(8, 10, 3, 1, pal.ink);
  if (angry) pc.rect(8, 11, 3, 1, pal.red);
  pc.rect(6 + step, 16, 1, 2, pal.ink).rect(11 - step, 16, 1, 2, pal.ink);
  pc.outline(pal.ink);
}

function drawOnion(pc, frame) {
  const crying = frame === 2;
  const squash = frame === 1 ? 0.6 : 0;
  pc.ball(8, 10, 6.2 + squash, 5.6 - squash, { base: pal.purple, dark: pal.purpleDark, light: pal.purpleLight });
  pc.line(5, 6, 4, 11, pal.purpleLight).line(11, 6, 12, 11, pal.purpleDark);
  pc.line(8, 4, 8, 1, pal.green).line(8, 2, 10, 0, pal.greenLight);
  pc.rect(6, 15, 1, 1, pal.cream).rect(9, 16, 1, 1, pal.cream);
  eye(pc, 5, 8, { tall: 2, closed: crying });
  eye(pc, 9, 8, { tall: 2, closed: crying });
  pc.set(4, 7, pal.ink).set(7, 8, pal.ink).set(9, 8, pal.ink).set(12, 7, pal.ink);
  pc.set(5, 10, pal.blueLight).set(10, 10, pal.blueLight);
  if (crying) {
    pc.set(5, 11, pal.blue).set(10, 11, pal.blue).set(5, 12, pal.blue).set(10, 12, pal.blue);
    pc.rect(7, 12, 2, 2, pal.ink);
  } else {
    pc.rect(7, 12, 2, 1, pal.ink);
  }
  pc.outline(pal.ink);
}

function drawMeatball(pc, frame) {
  pc.ball(7, 7, 5.5, 5.2, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight });
  const specks = frame === 0 ? [[3, 4], [9, 9], [6, 10], [10, 4]] : [[4, 9], [10, 7], [7, 3], [3, 6]];
  specks.forEach(([x, y]) => pc.set(x, y, pal.brownDark));
  pc.set(frame === 0 ? 4 : 9, frame === 0 ? 8 : 10, pal.green);
  eye(pc, 4, 5, { tall: 2, pupilDx: 1 });
  eye(pc, 8, 5, { tall: 2, pupilDx: 1 });
  pc.line(3, 4, 5, 5, pal.ink).line(8, 5, 10, 4, pal.ink);
  pc.rect(5, 9, 4, 1, pal.ink);
  pc.outline(pal.ink);
}

function drawTomatito(pc, frame) {
  pc.ball(6, 7, 4.6, 4, { base: pal.tomato, dark: pal.redDark, light: pal.tomatoLight });
  pc.rect(5, 2, 2, 2, pal.green).set(4, 3, pal.greenDark).set(7, 3, pal.greenDark).set(6, 1, pal.greenDark);
  eye(pc, 3, 5, { tall: 2, pupilDx: frame });
  eye(pc, 7, 5, { tall: 2, pupilDx: frame });
  pc.set(5, 9, pal.ink).set(6, 9, pal.ink);
  pc.outline(pal.ink);
}

function drawPomodoro(pc, frame) {
  const squash = frame === 1 ? 1 : 0;
  pc.ball(17, 18 + squash, 15 + squash, 12.5 - squash, { base: pal.tomato, dark: pal.redDark, light: pal.tomatoLight });
  pc.ellipse(9, 12, 2.5, 1.5, pal.white);
  // caliz
  [[-6, 1], [-3, -1], [0, -2], [3, -1], [6, 1]].forEach(([dx, dy]) => {
    pc.line(17, 6 + squash, 17 + dx, 7 + dy + squash, pal.greenDark);
    pc.ellipse(17 + dx, 7 + dy + squash, 2, 1.4, pal.green);
  });
  pc.rect(16, 1 + squash, 2, 5, pal.greenDark);
  const ey = 13 + squash;
  if (frame === 3) {
    xEye(pc, 10, ey + 1);
    xEye(pc, 21, ey + 1);
  } else {
    pc.rect(9, ey, 5, 5, pal.white).rect(20, ey, 5, 5, pal.white);
    pc.rect(11, ey + 2, 2, 3, pal.ink).rect(21, ey + 2, 2, 3, pal.ink);
    pc.line(8, ey - 2, 14, ey, pal.ink).line(8, ey - 3, 14, ey - 1, pal.ink);
    pc.line(20, ey, 26, ey - 2, pal.ink).line(20, ey - 1, 26, ey - 3, pal.ink);
  }
  const my = 22 + squash;
  if (frame === 2) {
    pc.ellipse(17, my + 1, 6, 3.5, pal.ink);
    pc.rect(13, my - 2, 9, 1, pal.white);
    pc.ellipse(17, my + 3, 3, 1.2, pal.pink);
  } else {
    pc.rect(12, my, 11, 2, pal.ink);
    pc.rect(13, my, 2, 1, pal.white).rect(20, my, 2, 1, pal.white);
  }
  pc.outline(pal.ink);
}

function drawNonna(pc, frame) {
  pc.ball(9, 16, 6, 4, { base: pal.pink, dark: pal.pinkDark });
  pc.ball(9, 9.5, 5, 4, { base: pal.skin, dark: pal.skinDark });
  pc.ellipse(9, 5, 5.5, 2.8, pal.steel);
  pc.ellipse(9, 2.5, 2.4, 2, pal.steelMid);
  pc.rect(5, 9, 3, 2, pal.blueLight).rect(10, 9, 3, 2, pal.blueLight);
  pc.rect(8, 9, 2, 1, pal.ink);
  if (frame === 1) {
    pc.rect(5, 10, 3, 1, pal.ink).rect(10, 10, 3, 1, pal.ink);
  } else {
    pc.set(6, 10, pal.ink).set(11, 10, pal.ink);
  }
  pc.rect(8, 12, 3, 1, pal.redDark);
  pc.set(4, 11, pal.pink).set(14, 11, pal.pink);
  pc.outline(pal.ink);
}

export const characterArt = {
  chef: { width: 18, height: 22, frames: 6, draw: drawChef },
  banana: { width: 18, height: 19, frames: 3, draw: drawBanana },
  onion: { width: 16, height: 18, frames: 3, draw: drawOnion },
  meatball: { width: 14, height: 14, frames: 2, draw: drawMeatball },
  tomatito: { width: 12, height: 12, frames: 2, draw: drawTomatito },
  pomodoro: { width: 34, height: 33, frames: 4, draw: drawPomodoro },
  nonna: { width: 18, height: 21, frames: 2, draw: drawNonna },
};

export const characterAnims = [
  { key: 'chefIdle', texture: 'chef', frames: [0, 0, 0, 0, 0, 1], rate: 4, repeat: -1 },
  { key: 'chefWalk', texture: 'chef', frames: [2, 0, 3, 0], rate: 10, repeat: -1 },
  { key: 'bananaWalk', texture: 'banana', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'onionIdle', texture: 'onion', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'meatballRoll', texture: 'meatball', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'tomatitoWalk', texture: 'tomatito', frames: [0, 1], rate: 6, repeat: -1 },
  { key: 'pomodoroIdle', texture: 'pomodoro', frames: [0, 1], rate: 3, repeat: -1 },
  { key: 'nonnaIdle', texture: 'nonna', frames: [0, 0, 0, 0, 1], rate: 3, repeat: -1 },
];
