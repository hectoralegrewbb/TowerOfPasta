// Tileset del piso 1 ("El Salon"): baldosas, paredes de azulejo rojo, mesadas, cajones, ollas y pozos.
import { pal } from './palette.js';
import { tiles } from '../config/constants.js';

const grout = (pc, base) => {
  pc.rect(0, 0, 16, 16, base);
  pc.rect(15, 0, 1, 16, pal.floorLine).rect(0, 15, 16, 1, pal.floorLine);
  pc.set(1, 1, pal.white).set(2, 1, pal.white).set(1, 2, pal.white);
};

const drawers = {
  [tiles.floorA]: (pc) => grout(pc, pal.floorA),
  [tiles.floorB]: (pc) => grout(pc, pal.floorB),
  [tiles.floorStain]: (pc) => {
    grout(pc, pal.floorA);
    pc.ellipse(8, 9, 4.5, 3, pal.tomatoLight);
    pc.ellipse(7.5, 8.5, 3.2, 2, pal.tomato);
    pc.set(13, 5, pal.tomato).set(3, 12, pal.tomato);
  },
  [tiles.floorCrack]: (pc) => {
    grout(pc, pal.floorB);
    pc.line(3, 2, 7, 7, pal.floorLine).line(7, 7, 6, 12, pal.floorLine).line(7, 7, 12, 9, pal.floorLine);
  },
  [tiles.wallFace]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.wall);
    pc.rect(0, 0, 16, 3, pal.wallDark);
    [6, 10].forEach((y) => pc.rect(0, y, 16, 1, pal.wallDark));
    [[7, 3, 4], [3, 7, 4], [11, 7, 4], [7, 11, 2]].forEach(([x, y, h]) => pc.rect(x, y, 1, h, pal.wallDark));
    pc.set(2, 4, pal.tomatoLight).set(9, 8, pal.tomatoLight);
    pc.rect(0, 13, 16, 3, pal.wallTrim);
    pc.rect(0, 15, 16, 1, pal.creamDark);
  },
  [tiles.wallCap]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.wallDark);
    pc.rect(0, 0, 16, 1, pal.wall);
    pc.set(4, 5, pal.wall).set(11, 10, pal.wall).set(12, 3, pal.inkSoft).set(3, 12, pal.inkSoft);
  },
  [tiles.counter]: (pc) => {
    pc.rect(0, 1, 16, 10, pal.steel);
    pc.rect(0, 1, 16, 1, pal.white);
    pc.rect(0, 11, 16, 5, pal.steelMid);
    pc.rect(0, 15, 16, 1, pal.steelDark);
    pc.rect(3, 12, 3, 1, pal.steelDark).rect(10, 12, 3, 1, pal.steelDark);
    pc.set(4, 4, pal.white).set(11, 7, pal.white);
    pc.rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 0, 16, 1, pal.ink);
  },
  [tiles.crate]: (pc) => {
    pc.rect(1, 4, 14, 11, pal.brown);
    pc.rect(1, 4, 14, 1, pal.brownLight).rect(1, 9, 14, 1, pal.brownDark).rect(1, 14, 14, 1, pal.brownDark);
    pc.rect(1, 4, 1, 11, pal.brownDark).rect(14, 4, 1, 11, pal.brownDark);
    [[4, 3], [8, 2], [12, 3]].forEach(([x, y]) => {
      pc.ellipse(x, y + 0.5, 2.2, 1.8, pal.tomato);
      pc.set(x - 1, y - 1, pal.tomatoLight);
    });
    pc.outline(pal.ink);
  },
  [tiles.pot]: (pc) => {
    pc.ball(8, 9.5, 6.5, 5.5, { base: pal.steel, dark: pal.steelMid, light: pal.white });
    pc.ellipse(8, 5.5, 5.5, 2, pal.steelDark);
    pc.ellipse(8, 5.8, 4.2, 1.2, pal.orange);
    pc.rect(0, 8, 2, 2, pal.steelDark).rect(14, 8, 2, 2, pal.steelDark);
    pc.outline(pal.ink);
  },
  [tiles.pit]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.pitDeep);
    pc.rect(0, 0, 16, 4, pal.pitRim);
    pc.rect(0, 4, 16, 1, pal.inkSoft);
    pc.set(3, 9, pal.inkSoft).set(11, 12, pal.inkSoft);
  },
  [tiles.pitDeep]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.pitDeep);
    pc.set(5, 6, pal.inkSoft).set(12, 11, pal.inkSoft);
  },
  [tiles.doorway]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.floorLine);
    pc.rect(0, 0, 16, 1, pal.creamDark).rect(0, 15, 16, 1, pal.creamDark);
  },
  [tiles.rug]: (pc) => {
    pc.rect(0, 0, 16, 16, pal.red);
    pc.rect(0, 2, 16, 1, pal.yellow).rect(0, 13, 16, 1, pal.yellow);
    pc.rect(6, 6, 4, 4, pal.yellow).set(7, 7, pal.red).set(8, 8, pal.red);
  },
};

export function drawTile(pc, index) {
  const drawer = drawers[index];
  if (drawer) drawer(pc);
}
