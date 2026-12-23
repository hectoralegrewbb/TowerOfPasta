// Iconos de items y piezas de interfaz (corazones, mira, botones tactiles).
import { pal } from './palette.js';
import { clearColor } from './pixelCanvas.js';

const icon = (draw) => ({ width: 16, height: 16, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(pal.ink);
} });

const heart = (pc, fill) => {
  const shape = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  pc.stamp(shape, { '#': pal.inkSoft }, 1, 1);
  if (fill === 'empty') return;
  const filled = fill === 'half' ? shape.map((row) => row.slice(0, 4)) : shape;
  pc.stamp(filled, { '#': pal.red }, 1, 1);
  pc.set(2, 2, pal.tomatoLight);
};

export const iconArt = {
  iconSarten: icon((pc) => {
    pc.ellipse(6, 9, 4.6, 4.2, pal.inkSoft);
    pc.ellipse(6, 9, 3.3, 3, pal.steelDark);
    pc.set(5, 8, pal.orange).set(6, 8, pal.yellow);
    pc.line(10, 6, 14, 2, pal.brownDark).line(10, 7, 14, 3, pal.brown);
  }),
  iconPimentero: icon((pc) => {
    pc.rect(5, 5, 6, 9, pal.steel);
    pc.rect(5, 5, 1, 9, pal.white).rect(10, 5, 1, 9, pal.steelMid);
    pc.ellipse(8, 4, 3, 2, pal.steelDark);
    pc.set(7, 3, pal.ink).set(9, 3, pal.ink);
    pc.rect(6, 9, 4, 3, pal.inkSoft);
  }),
  iconAlbondigas: icon((pc) => {
    pc.line(2, 13, 8, 7, pal.steelDark).line(3, 13, 9, 7, pal.steel);
    pc.ellipse(10.5, 6, 3.5, 2.5, pal.steelMid);
    pc.ball(10.5, 5, 2.6, 2.4, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight });
  }),
  iconBatidor: icon((pc) => {
    pc.rect(7, 9, 2, 6, pal.red);
    pc.ellipse(8, 5, 3.5, 4.5, pal.steel);
    pc.ellipse(8, 5, 2.2, 3.3, clearColor);
    pc.line(8, 1, 8, 9, pal.steelMid);
    pc.ellipse(8, 5, 1.6, 3.2, pal.steelDark, (x) => x !== 8);
  }),
  iconDelantal: icon((pc) => {
    pc.rect(4, 5, 8, 9, pal.white);
    pc.rect(5, 2, 6, 4, pal.white);
    pc.line(4, 5, 2, 3, pal.red).line(12, 5, 14, 3, pal.red);
    pc.rect(6, 9, 4, 3, pal.red);
    pc.set(5, 6, pal.creamDark).set(10, 12, pal.creamDark);
  }),
  iconCafe: icon((pc) => {
    pc.rect(3, 6, 8, 7, pal.white);
    pc.rect(11, 8, 2, 3, pal.white);
    pc.rect(4, 6, 6, 2, pal.brownDark);
    pc.line(5, 1, 6, 4, pal.steel).line(8, 1, 7, 4, pal.steel);
    pc.rect(2, 13, 11, 1, pal.creamDark);
  }),
  iconGuante: icon((pc) => {
    pc.ellipse(8, 8, 4.5, 5, pal.red);
    pc.ellipse(3.5, 8, 1.8, 2.6, pal.red);
    pc.rect(5, 12, 7, 3, pal.white);
    pc.set(9, 6, pal.tomatoLight).set(10, 7, pal.tomatoLight);
  }),
  iconZuecos: icon((pc) => {
    pc.ellipse(8, 10, 6, 3, pal.green);
    pc.ellipse(10, 8, 3.5, 2.5, pal.green);
    pc.rect(3, 12, 11, 1, pal.greenDark);
    pc.set(7, 9, pal.greenLight).set(10, 7, pal.white).set(12, 9, pal.white);
  }),
  iconSal: icon((pc) => {
    pc.rect(5, 4, 6, 10, pal.white);
    pc.rect(5, 2, 6, 2, pal.blue);
    pc.rect(5, 7, 6, 3, pal.blueLight);
    pc.set(2, 6, pal.white).set(13, 9, pal.white).set(3, 12, pal.white);
  }),
  iconFideos: icon((pc) => {
    pc.ellipse(8, 10, 6.5, 3.2, pal.white);
    pc.ellipse(8, 8.5, 4.6, 2.6, pal.yellow);
    pc.line(5, 8, 10, 9, pal.yellowDark).line(6, 10, 11, 8, pal.yellowDark);
    pc.ellipse(8, 7.5, 2, 1.4, pal.tomato);
    pc.set(9, 6, pal.green);
  }),
  heartFull: { width: 9, height: 8, frames: 1, draw: (pc) => heart(pc, 'full') },
  heartHalf: { width: 9, height: 8, frames: 1, draw: (pc) => heart(pc, 'half') },
  heartEmpty: { width: 9, height: 8, frames: 1, draw: (pc) => heart(pc, 'empty') },
  crosshair: { width: 11, height: 11, frames: 1, draw: (pc) => {
    pc.rect(5, 0, 1, 3, pal.white).rect(5, 8, 1, 3, pal.white).rect(0, 5, 3, 1, pal.white).rect(8, 5, 3, 1, pal.white);
    pc.set(5, 5, pal.yellow);
    pc.outline(pal.ink);
  } },
  bagIcon: { width: 12, height: 11, frames: 1, draw: (pc) => {
    pc.rect(4, 1, 4, 1, pal.brownDark).set(3, 2, pal.brownDark).set(8, 2, pal.brownDark);
    pc.rect(2, 3, 8, 7, pal.brown).rect(2, 3, 8, 1, pal.brownLight).rect(2, 6, 8, 1, pal.brownDark);
    pc.rect(5, 6, 2, 2, pal.yellow);
    pc.outline(pal.ink);
  } },
  speakerOn: { width: 12, height: 10, frames: 1, draw: (pc) => {
    pc.rect(1, 3, 2, 4, pal.steel).rect(3, 2, 1, 6, pal.steel).rect(4, 1, 1, 8, pal.steel);
    pc.rect(7, 3, 1, 4, pal.steelMid).rect(9, 2, 1, 6, pal.steelMid);
  } },
  speakerOff: { width: 12, height: 10, frames: 1, draw: (pc) => {
    pc.rect(1, 3, 2, 4, pal.steelDark).rect(3, 2, 1, 6, pal.steelDark).rect(4, 1, 1, 8, pal.steelDark);
    pc.line(7, 3, 10, 6, pal.red).line(10, 3, 7, 6, pal.red);
  } },
  heldSarten: { width: 20, height: 12, frames: 1, draw: (pc) => {
    pc.rect(1, 5, 8, 2, pal.brownDark).rect(1, 5, 7, 1, pal.brown);
    pc.ellipse(13.5, 6, 5.5, 4.6, pal.inkSoft);
    pc.ellipse(13.5, 6, 4, 3.2, pal.steelDark);
    pc.ellipse(13, 5.5, 2, 1.4, pal.orange).set(12, 5, pal.yellow);
    pc.outline(pal.ink);
  } },
  heldPimentero: { width: 16, height: 10, frames: 1, draw: (pc) => {
    pc.rect(2, 2, 9, 6, pal.steel).rect(2, 2, 9, 1, pal.white).rect(2, 7, 9, 1, pal.steelMid);
    pc.rect(11, 3, 3, 4, pal.steelDark).set(13, 4, pal.ink).set(13, 6, pal.ink);
    pc.rect(4, 4, 4, 2, pal.inkSoft);
    pc.outline(pal.ink);
  } },
  heldAlbondigas: { width: 20, height: 12, frames: 1, draw: (pc) => {
    pc.rect(1, 5, 10, 2, pal.steelMid).rect(1, 5, 10, 1, pal.steel);
    pc.ellipse(14.5, 6, 4.5, 4, pal.steelDark);
    pc.ball(14.5, 5.5, 3, 2.8, { base: pal.brown, dark: pal.brownDark, light: pal.brownLight });
    pc.outline(pal.ink);
  } },
  heldBatidor: { width: 20, height: 12, frames: 1, draw: (pc) => {
    pc.rect(1, 4, 7, 4, pal.red).rect(1, 4, 7, 1, pal.tomatoLight);
    pc.ellipse(13, 6, 5.5, 4, pal.steel);
    pc.ellipse(13, 6, 4, 2.6, clearColor);
    pc.line(8, 6, 18, 6, pal.steelMid);
    pc.outline(pal.ink);
  } },
  fullscreenOn: { width: 12, height: 12, frames: 1, draw: (pc) => {
    [[1, 1, 1, 1], [10, 1, -1, 1], [1, 10, 1, -1], [10, 10, -1, -1]].forEach(([x, y, dx, dy]) => {
      pc.rect(Math.min(x, x + dx * 3), y, 4, 1, pal.steel).rect(x, Math.min(y, y + dy * 3), 1, 4, pal.steel);
    });
  } },
  fullscreenOff: { width: 12, height: 12, frames: 1, draw: (pc) => {
    [[4, 4, -1, -1], [7, 4, 1, -1], [4, 7, -1, 1], [7, 7, 1, 1]].forEach(([x, y, dx, dy]) => {
      pc.rect(Math.min(x, x + dx * 3), y, 4, 1, pal.steel).rect(x, Math.min(y, y + dy * 3), 1, 4, pal.steel);
    });
  } },
  lockMark: { width: 24, height: 24, frames: 2, draw: (pc, f) => {
    const color = f ? pal.yellow : pal.red;
    [[1, 1, 1, 1], [22, 1, -1, 1], [1, 22, 1, -1], [22, 22, -1, -1]].forEach(([x, y, dx, dy]) => {
      for (let i = 0; i < 5; i += 1) pc.set(x + dx * i, y, color).set(x, y + dy * i, color);
    });
    pc.outline(pal.ink);
  } },
  btnFire: { width: 16, height: 16, frames: 1, draw: (pc) => {
    pc.ellipse(8, 8, 6, 6, pal.white);
    pc.ellipse(8, 8, 4, 4, clearColor);
    pc.rect(7, 0, 2, 5, pal.white).rect(7, 11, 2, 5, pal.white).rect(0, 7, 5, 2, pal.white).rect(11, 7, 5, 2, pal.white);
    pc.rect(7, 7, 2, 2, pal.yellow);
  } },
  btnDash: { width: 16, height: 16, frames: 1, draw: (pc) => {
    pc.line(2, 8, 10, 8, pal.white).line(4, 5, 9, 5, pal.white).line(4, 11, 9, 11, pal.white);
    pc.line(10, 4, 14, 8, pal.white).line(14, 8, 10, 12, pal.white);
  } },
  btnPan: { width: 16, height: 16, frames: 1, draw: (pc) => {
    pc.ellipse(6, 9, 4.6, 4.2, pal.white);
    pc.ellipse(6, 9, 3, 2.6, clearColor);
    pc.line(10, 6, 14, 2, pal.white).line(10, 7, 14, 3, pal.white);
  } },
};
