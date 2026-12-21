// Arte de avisos compartido por todos los pisos.
import { pal } from './palette.js';

export const fxArt = {
  // marca de "aca cae algo": aro rojo con cruz, dos cuadros para parpadear
  targetMark: { width: 22, height: 12, frames: 2, draw: (pc, frame) => {
    const color = frame ? pal.yellow : pal.red;
    pc.ellipse(11, 6, 10, 5, color);
    pc.ellipse(11, 6, 8, 3.5, 'clear');
    pc.rect(10, 4, 2, 4, color).rect(8, 5, 6, 2, color);
  } },
  // pared rajada que esconde un cuarto secreto (dos dibujos para que no se repita)
  wallCrack: { width: 16, height: 16, frames: 2, draw: (pc, frame) => {
    const path = frame
      ? [[3, 2], [5, 5], [4, 8], [7, 10], [8, 13], [11, 12], [12, 15]]
      : [[11, 1], [9, 4], [10, 7], [7, 9], [6, 12], [3, 13], [4, 15]];
    for (let i = 1; i < path.length; i += 1) pc.line(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], pal.ink);
    const [bx, by] = path[3];
    pc.line(bx, by, bx + (frame ? 4 : -4), by - 2, pal.ink);
    pc.set(path[2][0] + 1, path[2][1], pal.inkSoft).set(path[4][0] + 1, path[4][1], pal.inkSoft);
    // bordes claros de la rajadura (se lee sobre cualquier pared)
    for (let i = 1; i < path.length; i += 2) pc.set(path[i][0] + 1, path[i][1] + 1, pal.cream);
  } },
  // cascote que salta al romper la pared
  rubble: { width: 4, height: 4, frames: 2, draw: (pc, frame) => {
    pc.rect(0, frame, 3, 3 - frame, pal.inkSoft).set(0, frame, pal.steelMid);
  } },
};
