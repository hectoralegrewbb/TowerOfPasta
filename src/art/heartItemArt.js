// Iconos de los items de vida, escudo y riesgo (16x16, contorno ciruela) y los escuditos del HUD
// (tapa de olla llena, media y vacia, del mismo tamano que los corazones).
import { pal } from './palette.js';

const icon = (draw) => ({ width: 16, height: 16, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(pal.ink);
} });

// Tapita del HUD: medio escudo = la mitad izquierda pintada.
const lid = (pc, fill) => {
  const shape = ['..###..', '.#####.', '#######', '#######', '.#####.', '..###..'];
  pc.stamp(['...#...'], { '#': pal.steelDark }, 1, 0);
  pc.stamp(shape, { '#': pal.inkSoft }, 1, 1);
  if (fill === 'empty') return;
  const filled = fill === 'half' ? shape.map((row) => row.slice(0, 4)) : shape;
  pc.stamp(filled, { '#': pal.steel }, 1, 1);
  pc.stamp(filled.slice(3), { '#': pal.steelMid }, 1, 4);
  pc.set(2, 3, pal.white).set(3, 2, pal.white);
};

export const heartItemArt = {
  armorFull: { width: 9, height: 8, frames: 1, draw: (pc) => lid(pc, 'full') },
  armorHalf: { width: 9, height: 8, frames: 1, draw: (pc) => lid(pc, 'half') },
  iconGuiso: icon((pc) => {
    pc.ellipse(8, 10, 6.5, 4, pal.brownDark);
    pc.ellipse(8, 8, 5.5, 2, pal.orangeDark);
    pc.set(5, 8, pal.orange).set(9, 7, pal.greenLight).set(11, 8, pal.cream).set(7, 9, pal.red);
    pc.rect(2, 9, 1, 2, pal.brown).rect(13, 9, 1, 2, pal.brown);
    pc.set(6, 4, pal.white).set(7, 3, pal.white).set(10, 4, pal.white).set(9, 2, pal.white);
  }),
  iconBife: icon((pc) => {
    pc.ellipse(8, 9, 6, 4.5, pal.redDark);
    pc.ellipse(7, 8, 4.5, 3, pal.red);
    pc.ellipse(11, 10, 2, 1.6, pal.cream);
    pc.line(4, 7, 9, 11, pal.brownDark).line(6, 6, 11, 10, pal.brownDark);
    pc.set(5, 7, pal.tomatoLight);
  }),
  iconTapaOlla: icon((pc) => {
    pc.ellipse(8, 10, 6.5, 3.5, pal.steelMid);
    pc.ellipse(8, 9, 6, 2.6, pal.steel);
    pc.rect(6, 4, 4, 3, pal.ink).rect(7, 5, 2, 2, pal.steelDark);
    pc.set(4, 8, pal.white).set(5, 8, pal.white);
  }),
  iconAluminio: icon((pc) => {
    pc.rect(2, 6, 12, 6, pal.steel);
    pc.rect(2, 6, 12, 1, pal.white).rect(2, 11, 12, 1, pal.steelMid);
    pc.ellipse(3, 9, 1.5, 3, pal.steelDark).ellipse(13, 9, 1.5, 3, pal.steelDark);
    pc.set(6, 8, pal.white).set(9, 9, pal.white).set(11, 8, pal.steelMid);
  }),
  iconAjiDiablo: icon((pc) => {
    pc.line(5, 5, 10, 13, pal.redDark).line(6, 5, 11, 13, pal.red).line(7, 5, 11, 12, pal.red);
    pc.set(6, 6, pal.tomatoLight);
    pc.rect(4, 3, 4, 2, pal.greenDark);
    pc.line(4, 1, 3, 3, pal.ink).line(11, 1, 12, 3, pal.ink); // cuernitos
    pc.set(13, 7, pal.orange).set(14, 5, pal.yellow);
  }),
  iconRecetario: icon((pc) => {
    pc.rect(3, 2, 10, 12, pal.purpleDark).rect(4, 3, 8, 10, pal.purple);
    pc.rect(3, 2, 1, 12, pal.ink);
    pc.ellipse(8, 7, 2, 2, pal.cream);
    pc.set(7, 7, pal.ink).set(9, 7, pal.ink).rect(7, 10, 3, 1, pal.cream);
    pc.rect(11, 1, 2, 4, pal.red);
  }),
  iconOllaPresion: icon((pc) => {
    pc.rect(3, 7, 10, 7, pal.steelDark).rect(3, 7, 10, 1, pal.steel);
    pc.rect(4, 8, 1, 5, pal.steelMid);
    pc.rect(2, 6, 12, 1, pal.steelMid).rect(7, 4, 2, 2, pal.red);
    pc.rect(13, 8, 2, 1, pal.ink).rect(1, 8, 2, 1, pal.ink);
    pc.set(9, 2, pal.white).set(10, 1, pal.white).set(6, 2, pal.white);
  }),
};
