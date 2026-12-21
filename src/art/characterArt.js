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

// El jugador y las escenas comparten esta hoja. 0 = quieto, 4 = KO, 5 = dash.
// Por paso: contacto, peso sobre el pie de apoyo y despegue del pie trasero.
const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const stride = [2, 6, 7, 3, 8, 9];
const chefColors = {
  W: pal.white, C: pal.cream, S: pal.steel, M: pal.steelMid, K: pal.ink,
  B: pal.brownDark, A: pal.skin, D: pal.skinDark,
};

function drawChef(pc, frame) {
  const step = stride.indexOf(frame);
  const dash = frame === 5;
  const down = frame === 4;
  const low = step === 1 || step === 4 || frame === 10;
  const y = dash || down ? 2 : low ? 1 : 0;
  const x = dash ? 2 : step >= 0 ? 1 : 0;
  // Los zapatos se alternan por delante y detrás del delantal.
  const shoes = [
    [3, 18, 12, 19], [5, 18, 10, 19], [11, 17, 7, 19],
    [12, 19, 3, 18], [10, 19, 5, 18], [7, 19, 11, 17],
  ][step] || (dash ? [1, 17, 9, 19] : [5, 19, 10, 19]);
  const [lx, ly, rx, ry] = shoes;
  pc.rect(lx, ly, 3, 2, pal.inkSoft).rect(rx, ry, 3, 2, pal.brownDark);
  pc.set(rx + 1, ry, pal.brownLight);
  const coat = Math.min(y, 1);
  pc.stamp([
    '..WWWWWS..',
    '.WWWWWWWS.',
    'WWWWKWWKWS',
    'SWWWWWWWSM',
    '.SWWKWWKM.',
    '..SSSSSM..',
  ], chefColors, 4, 13 + coat);
  const fist = dash ? 1 : [2, 3, 5, 6, 5, 3][step] ?? 3;
  pc.rect(fist, 14 + coat, 3, 3, pal.steel).rect(fist, 14 + coat, 3, 2, pal.white);
  pc.rect(fist, 16 + coat, 2, 2, pal.skinDark).set(fist, 16 + coat, pal.skin);
  // Pañuelo: el extremo libre tarda un cuadro en acompañar el rebote.
  const tail = dash ? 10 : [11, 12, 14, 13, 11, 10][step] ?? 14;
  const end = dash || step >= 0 ? 1 : 3;
  pc.line(end, tail + 1, 7, 14 + coat, pal.redDark).line(end, tail, 7, 13 + coat, pal.red);
  pc.rect(5, 13 + coat, 8, 2, pal.redDark).rect(6, 13 + coat, 7, 1, pal.tomato);
  pc.rect(7, 14 + coat, 2, 2, pal.red).set(7, 14 + coat, pal.tomatoLight);
  // Cara en tres cuartos. La nariz sobresale entre las puntas del bigote.
  pc.stamp([
    '.BBBDDDDDDB.',
    '.BBAAAAAAAD.',
    'DABAAAAAAAAD',
    'DAAAAACCAADD',
    '.DBBBBBABBBK',
    '..DBBBKKBBK.',
    '....DDDDD...',
  ], chefColors, 3 + x, 6 + y);
  if (down) {
    xEye(pc, 6, 7 + y);
    xEye(pc, 11, 7 + y);
  } else if (frame === 1 || dash) {
    pc.rect(7 + x, 9 + y, 2, 1, pal.ink).rect(12 + x, 9 + y, 2, 1, pal.ink);
    if (dash) pc.set(6 + x, 8 + y, pal.ink).set(14 + x, 8 + y, pal.ink);
  } else {
    eye(pc, 7 + x, 7 + y, { pupilDx: 1 });
    eye(pc, 12 + x, 7 + y, { pupilDx: 1 });
  }
  pc.set(6 + x, 9 + y, pal.tomatoLight).set(10 + x, 10 + y, pal.skinDark);
  // Tres pliegues de la cofia, con sombra fría para separarla de la cara.
  pc.stamp([
    '....KKKK....',
    '....WWWW....',
    '.WWWWWWWWWW.',
    'WWWWWWWWWWWS',
    'SSWWWSWWWWSS',
    '..SWWWWWWS..',
    '..SSSSSSSM..',
  ], chefColors, 3 + (dash ? 0 : x), y);
  pc.outline(pal.ink);
}

function drawBanana(pc, frame) {
  const angry = frame === 2;
  const lift = frame === 1 || frame === 4 ? 1 : 0;
  const top = angry ? 4 : 2 - lift;
  const bend = angry ? 5 : frame === 3 ? 3 : 4;
  // Curva de la cáscara y nervio iluminado, comprimidos al preparar la embestida.
  for (let row = 0; row <= 12; row += 1) {
    const t = row / 12;
    const x = 6 + Math.round(Math.sin(t * Math.PI) * bend);
    const y = top + Math.round(t * (15 - lift - top));
    const w = Math.round(1 + 3 * Math.sin(t * Math.PI));
    pc.rect(x - w, y, 2 * w + 1, 1, angry ? pal.orange : pal.yellow);
    pc.rect(x + w - 1, y, 2, 1, angry ? pal.orangeDark : pal.yellowDark);
    pc.set(x - w, y, pal.cream);
  }
  pc.rect(4, top - 1, 3, 2, pal.brownDark).set(5, top - 1, pal.green);
  pc.rect(4, 14 - lift, 2, 2, pal.brownDark);
  const ey = top + 4;
  eye(pc, 7, ey, { pupilDx: 1 });
  eye(pc, 11, ey, { pupilDx: 1 });
  pc.line(6, ey - 1, 9, ey + (angry ? 1 : 0), pal.ink).line(11, ey, 13, ey - 1, pal.ink);
  pc.rect(8, ey + 4, 4, angry ? 2 : 1, pal.ink).set(11, ey + 3, pal.ink);
  if (angry) pc.rect(9, ey + 4, 2, 1, pal.white);
  const left = [4, 6, 5, 10, 8][frame];
  const right = [11, 9, 12, 4, 6][frame];
  pc.rect(left, 15 - lift, 2, 2, pal.inkSoft).rect(right, 15, 2, 2, pal.brownDark);
  pc.rect(right, 16, 3, 1, pal.brown);
  pc.outline(pal.ink);
}

function drawOnion(pc, frame) {
  const crying = frame === 2;
  const squash = [0, 0.7, 0.9, -0.5, 0][frame];
  const sway = [0, 1, -2, 0, -1][frame];
  pc.ball(8, 10, 6.2 + squash, 5.6 - squash, { base: pal.purple, dark: pal.purpleDark, light: pal.purpleLight });
  pc.line(5, 6, 4, 11, pal.purpleLight).line(11, 6, 12, 11, pal.purpleDark);
  pc.line(8, 5, 7 + sway, 1, pal.greenDark).line(8, 4, 10 + sway, 1, pal.green);
  pc.line(9, 3, 11 + sway, 2, pal.greenLight).set(6, 6, pal.white);
  pc.line(4, 12, 6, 14, pal.purpleLight).set(12, 10, pal.purpleDark);
  pc.rect(6, 15, 1, 1, pal.cream).rect(9, 16, 1, 1, pal.cream);
  eye(pc, 5, 8, { tall: 2, closed: crying });
  eye(pc, 9, 8, { tall: 2, closed: crying });
  pc.set(4, 7, pal.ink).set(7, 8, pal.ink).set(9, 8, pal.ink).set(12, 7, pal.ink);
  pc.set(5, 10, pal.blueLight).set(10, 10, pal.blueLight);
  if (crying) {
    pc.set(5, 11, pal.blue).set(10, 11, pal.blue).set(5, 12, pal.blue).set(10, 12, pal.blue);
    pc.rect(6, 11, 4, 3, pal.ink).rect(7, 13, 2, 1, pal.pink);
    pc.rect(4, 10, 2, 4, pal.blueLight).rect(10, 10, 2, 4, pal.blueLight);
    pc.set(4, 10, pal.white).set(10, 10, pal.white);
  } else {
    pc.rect(7, 12, 2, 1, pal.ink);
    if (frame === 4) pc.rect(5, 11, 1, 2, pal.blueLight).set(10, 11, pal.blueLight);
  }
  pc.outline(pal.ink);
}

function drawMeatball(pc, frame) {
  pc.ball(7, 7, 5.5, 5.2, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight });
  // El perejil y los puntos tostados giran sin perder la expresión.
  const spin = frame * Math.PI / 3;
  for (let i = 0; i < 5; i += 1) {
    const a = spin + i * Math.PI * 2 / 5;
    const x = Math.round(6.5 + Math.cos(a) * 4.3);
    const y = Math.round(6.5 + Math.sin(a) * 4);
    pc.set(x, y, i === 0 ? pal.green : pal.brownDark);
    if (i === 0) pc.set(x, y - 1, pal.greenLight);
    if (i === 2) pc.set(x - 1, y, pal.orangeDark);
  }
  eye(pc, 4, 5, { tall: 2, pupilDx: 1 });
  eye(pc, 8, 5, { tall: 2, pupilDx: 1 });
  pc.line(3, 4, 5, 5, pal.ink).line(8, 5, 10, 4, pal.ink);
  pc.rect(5, 9, 4, 1, pal.ink);
  pc.outline(pal.ink);
}

function drawTomatito(pc, frame) {
  const hop = frame % 2;
  pc.ball(6, 7 - hop, 4.6 - hop * 0.5, 4, { base: pal.tomato, dark: pal.redDark, light: pal.tomatoLight });
  pc.rect(5, 2, 2, 2, pal.green).set(4, 3, pal.greenDark).set(7, 3, pal.greenDark).set(6, 1, pal.greenDark);
  pc.line(6, 3, frame < 2 ? 3 : 8, 1, pal.greenLight);
  eye(pc, 3, 5 - hop, { tall: 2, pupilDx: 1 });
  eye(pc, 7, 5 - hop, { tall: 2, pupilDx: 1 });
  pc.rect(5, 8 - hop, 2, 1, pal.ink).rect(frame < 2 ? 3 : 7, 10 - hop, 2, 1, pal.inkSoft);
  pc.outline(pal.ink);
}

function drawPomodoro(pc, frame) {
  const squash = [0, 1, 0, 2, 0, 1][frame];
  const sway = [0, 1, -1, 2, -1, 0][frame];
  pc.ball(17, 18 + squash, 15 + Math.min(1, squash), 12.5 - squash, { base: pal.tomato, dark: pal.redDark, light: pal.tomatoLight });
  // Reflejo de la piel, lóbulos y luz rebotada en la base.
  pc.ellipse(10, 10 + squash, 4, 2, pal.tomatoLight);
  pc.rect(7, 9 + squash, 3, 2, pal.white).set(5, 12 + squash, pal.cream);
  pc.line(5, 20 + squash, 7, 23 + squash, pal.red).line(27, 22, 29, 19, pal.red);
  pc.line(10, 26, 13, 28, pal.red).rect(14, 28, 7, 1, pal.red).line(21, 28, 24, 26, pal.red);
  pc.set(7, 19 + squash, pal.tomatoLight).set(26, 20 + squash, pal.tomatoLight);
  // caliz
  [[-6, 1], [-3, -1], [0, -2], [3, -1], [6, 1]].forEach(([dx, dy]) => {
    pc.line(17, 6 + squash, 17 + dx, 7 + dy + squash, pal.greenDark);
    pc.ellipse(17 + dx, 7 + dy + squash, 2, 1.4, pal.green);
  });
  pc.line(17, 6 + squash, 16 + sway, 1 + squash, pal.greenDark);
  pc.line(16, 5 + squash, 15 + sway, 1 + squash, pal.green);
  for (const dx of [-7, 0, 7]) {
    const tip = 17 + dx + sway;
    const ty = (dx ? 5 : 9) + squash;
    pc.line(17, 6 + squash, tip, ty, pal.greenDark).line(17, 5 + squash, tip, ty - 1, pal.greenLight);
  }
  const ey = 13 + squash;
  if (frame === 3) {
    pc.ellipse(11, ey + 2, 3, 3, pal.cream).ellipse(22, ey + 2, 3, 3, pal.cream);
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
    pc.ellipse(17, my + 1, 7, 4.5, pal.ink);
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
  chef: { width: 18, height: 22, frames: 11, draw: drawChef },
  banana: { width: 18, height: 19, frames: 5, draw: drawBanana },
  onion: { width: 16, height: 18, frames: 5, draw: drawOnion },
  meatball: { width: 14, height: 14, frames: 6, draw: drawMeatball },
  tomatito: { width: 12, height: 12, frames: 4, draw: drawTomatito },
  pomodoro: { width: 34, height: 33, frames: 6, draw: drawPomodoro },
  nonna: { width: 18, height: 21, frames: 2, draw: drawNonna },
};

export const characterAnims = [
  { key: 'chefIdle', texture: 'chef', frames: reducedMotion ? [0] : [0, 0, 0, 10, 10, 10, 0, 0, 0, 0, 1, 0, 10, 10, 10, 0], rate: 7, repeat: -1 },
  { key: 'chefWalk', texture: 'chef', frames: reducedMotion ? [2, 3] : stride, rate: reducedMotion ? 5 : 14, repeat: -1 },
  { key: 'bananaWalk', texture: 'banana', frames: [0, 1, 3, 4], rate: 10, repeat: -1 },
  { key: 'onionIdle', texture: 'onion', frames: [0, 1, 0, 3, 4, 0], rate: 5, repeat: -1 },
  { key: 'meatballRoll', texture: 'meatball', frames: [0, 1, 2, 3, 4, 5], rate: 12, repeat: -1 },
  { key: 'tomatitoWalk', texture: 'tomatito', frames: [0, 1, 2, 3], rate: 10, repeat: -1 },
  { key: 'pomodoroIdle', texture: 'pomodoro', frames: [0, 0, 1, 5, 4, 4], rate: 5, repeat: -1 },
  { key: 'nonnaIdle', texture: 'nonna', frames: [0, 0, 0, 0, 1], rate: 3, repeat: -1 },
];
