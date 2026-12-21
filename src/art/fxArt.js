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
};
