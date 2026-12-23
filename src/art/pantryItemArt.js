// Iconos de la alacena ampliada (16x16, contorno ciruela).
import { pal } from './palette.js';

const icon = (draw) => ({ width: 16, height: 16, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(pal.ink);
} });

export const pantryItemArt = {
  iconCaldo: icon((pc) => {
    pc.rect(3, 5, 10, 9, pal.yellow).rect(3, 5, 10, 2, pal.cream).rect(11, 7, 2, 7, pal.yellowDark);
    pc.rect(5, 9, 5, 3, pal.red).rect(6, 10, 3, 1, pal.white);
    pc.line(3, 4, 6, 2, pal.steel).line(6, 2, 9, 4, pal.steelMid).line(9, 4, 12, 2, pal.steel);
  }),
  iconPolvoHornear: icon((pc) => {
    pc.rect(4, 4, 8, 11, pal.red).rect(4, 4, 1, 11, pal.tomatoLight).rect(3, 2, 10, 2, pal.steel);
    pc.rect(5, 7, 6, 5, pal.white).rect(7, 7, 2, 5, pal.orange).rect(5, 9, 6, 1, pal.orange);
  }),
  iconServilleta: icon((pc) => {
    for (let i = 0; i < 11; i += 1) pc.rect(2, 3 + i, 12 - Math.floor(i * 0.8), 1, i % 4 < 2 ? pal.white : pal.cream);
    for (let i = 0; i < 9; i += 2) pc.rect(3 + i, 3, 1, 10 - i, pal.red);
  }),
  iconTimer: icon((pc) => {
    pc.ball(8, 9, 5.5, 5.5, { base: pal.tomato, dark: pal.redDark, light: pal.tomatoLight });
    pc.ellipse(8, 10, 3.4, 3, pal.white).line(8, 10, 10, 8, pal.ink).set(8, 10, pal.ink);
    pc.rect(7, 2, 2, 2, pal.greenDark).rect(5, 3, 6, 1, pal.green);
  }),
  iconBandeja: icon((pc) => {
    pc.ellipse(8, 11, 7, 3, pal.steel).ellipse(8, 10.5, 5, 1.8, pal.white).ellipse(8, 12, 7, 2, pal.steelMid, (x, y) => y > 12);
    pc.ellipse(8, 7, 4.5, 4, pal.steel).rect(2, 9, 12, 1, pal.steelMid).set(6, 5, pal.white).set(5, 6, pal.white).rect(7, 2, 2, 1, pal.yellow);
  }),
  iconLibreta: icon((pc) => {
    pc.rect(3, 2, 10, 13, pal.blueDark).rect(5, 3, 7, 11, pal.white).rect(3, 2, 2, 13, pal.blue);
    [5, 7, 9].forEach((y) => pc.rect(6, y, 5, 1, pal.steelMid));
    pc.rect(6, 11, 5, 2, pal.red);
  }),
  iconVinagre: icon((pc) => {
    pc.rect(5, 6, 6, 9, '#7a2a3a').rect(5, 6, 1, 9, pal.tomatoLight).rect(6, 2, 4, 4, '#a8485a').rect(6, 1, 4, 1, pal.brownLight);
    pc.rect(5, 9, 6, 4, pal.cream).line(6, 11, 9, 10, pal.greenDark);
  }),
  iconDulceLeche: icon((pc) => {
    pc.rect(3, 5, 10, 10, '#b5652a').rect(3, 5, 1, 10, '#dc9050').rect(12, 5, 1, 10, pal.brownDark).rect(2, 3, 12, 2, pal.white);
    pc.rect(4, 8, 8, 4, pal.blueLight).rect(5, 9, 6, 2, pal.white).rect(9, 5, 2, 3, '#dc9050');
  }),
  iconMasaMadre: icon((pc) => {
    pc.rect(3, 6, 10, 9, pal.steel).rect(4, 7, 8, 7, pal.cream).rect(4, 5, 8, 2, pal.cream).ellipse(8, 4.5, 4, 2, pal.white);
    [[6, 9], [9, 11], [7, 12], [10, 8]].forEach(([x, y]) => pc.set(x, y, pal.creamDark));
    pc.rect(3, 10, 10, 1, pal.red);
  }),
  iconFrasco: icon((pc) => {
    pc.rect(3, 4, 10, 11, pal.blueLight).rect(3, 4, 1, 11, pal.white).rect(4, 2, 8, 2, pal.steelMid);
    [[6, 13], [9, 13], [7, 11], [10, 11], [5, 11], [8, 9]].forEach(([x, y]) => pc.ellipse(x, y, 1.5, 1.5, pal.yellow).set(x, y, pal.yellowDark));
  }),
};
