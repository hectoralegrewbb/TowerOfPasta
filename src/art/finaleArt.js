// Final del juego: la oficina de Don Martino despues de la pelea, el sobre del sueldo con las
// llaves y la fachada de Fetuchinni reabierta en un dia de sol.
import { pal } from './palette.js';

// Oficina: piso bordo con alfombra dorada, pared de madera con ventana y cuadro.
function drawOffice(pc) {
  pc.rect(0, 0, 480, 110, '#6b3a1a');
  for (let x = 0; x < 480; x += 24) pc.rect(x, 0, 1, 110, '#4a2410');
  pc.rect(0, 104, 480, 6, '#9a5a2e').rect(0, 110, 480, 2, '#ffd23f');
  // ventana con sol (ya paro la tormenta)
  pc.rect(58, 22, 76, 56, pal.ink).rect(60, 24, 72, 52, pal.blueLight);
  pc.ellipse(110, 40, 9, 9, pal.yellow);
  pc.rect(95, 24, 2, 52, pal.ink).rect(60, 49, 72, 2, pal.ink);
  // cuadro de Don Martino torcido
  pc.rect(346, 26, 46, 40, pal.yellowDark).rect(349, 29, 40, 34, '#3a3f5a');
  pc.ellipse(369, 42, 9, 10, pal.skin).rect(360, 52, 18, 11, '#262a3e');
  pc.rect(362, 34, 15, 3, pal.inkSoft);
  pc.rect(0, 112, 480, 96, '#7a2a3a');
  for (let y = 112; y < 208; y += 16) pc.rect(0, y, 480, 1, '#5a1c2a');
  pc.rect(120, 150, 240, 46, '#c9a24a').rect(124, 154, 232, 38, '#ffd23f');
  pc.rect(128, 158, 224, 30, '#e0a526');
}

// Fachada al sol: ladrillo lavado, persianas arriba, toldo a rayas y cartel nuevo.
function drawSunnyFacade(pc) {
  pc.rect(0, 0, 480, 176, '#c2344a');
  for (let by = 0; by < 176; by += 8) {
    const shift = (by / 8) % 2 ? 0 : 8;
    for (let bx = shift; bx < 480; bx += 16) pc.rect(bx, by, 1, 7, '#a82536');
    pc.rect(0, by + 7, 480, 1, '#a82536');
  }
  [[110, 70], [330, 70]].forEach(([x, y]) => {
    pc.rect(x - 2, y - 2, 44, 52, pal.ink).rect(x, y, 40, 48, '#ffe7b3');
    pc.rect(x, y, 40, 8, '#5c6270');
    pc.rect(x + 19, y + 8, 2, 40, pal.ink).rect(x, y + 27, 40, 2, pal.ink);
    pc.rect(x + 4, y + 36, 8, 6, pal.green).rect(x + 26, y + 36, 8, 6, pal.green); // macetas
  });
  // toldo a rayas sobre la puerta
  for (let i = 0; i < 12; i += 1) pc.rect(180 + i * 10, 52, 10, 10, i % 2 ? pal.white : pal.green);
  pc.rect(180, 62, 120, 2, pal.ink);
  pc.rect(170, 22, 140, 26, pal.ink).rect(172, 24, 136, 22, pal.yellowDark).rect(174, 26, 132, 18, pal.yellow);
  pc.rect(196, 64, 88, 2, pal.ink);
  pc.rect(196, 66, 88, 112, '#2b1d2e');
  pc.rect(0, 176, 480, 32, '#a3adbb').rect(0, 176, 480, 2, '#d7dde5');
  for (let x = 0; x < 480; x += 32) pc.rect(x, 178, 1, 30, '#8a93a6');
}

function drawEnvelope(pc) {
  pc.rect(0, 2, 16, 11, pal.cream).rect(0, 2, 16, 1, pal.white);
  pc.line(0, 3, 7, 8, pal.creamDark).line(15, 3, 8, 8, pal.creamDark);
  pc.rect(6, 8, 4, 3, pal.red); // sello de lacre
  pc.outline(pal.ink);
}

function drawKeys(pc) {
  pc.ellipse(4, 4, 3, 3, pal.yellow).set(4, 4, 'clear');
  pc.rect(6, 6, 6, 2, pal.yellow).rect(10, 8, 2, 2, pal.yellow).rect(8, 8, 1, 2, pal.yellow);
  pc.set(3, 3, pal.white);
  pc.outline(pal.ink);
}

export const finaleArt = {
  officeBg: { width: 480, height: 208, frames: 1, draw: drawOffice },
  sunnyFacade: { width: 480, height: 208, frames: 1, draw: drawSunnyFacade },
  payEnvelope: { width: 18, height: 15, frames: 1, draw: drawEnvelope },
  keyRing: { width: 14, height: 12, frames: 1, draw: drawKeys },
};
