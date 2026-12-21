// Tileset de cada piso, dibujado con los colores y obstaculos de su tema (data/floors.js).
// Salon: baldosas calidas, azulejo rojo, mesadas y cajones de tomate.
// Cocina: baldosas frias, azulejo blanco con guarda azul, hornallas y bolsas de harina.
// Camara frigorifica: chapa celeste escarchada, bloques de hielo, cajas de pescado y rejillas.
// Panaderia: baldosa de barro, horno de ladrillo, canastos de pan y tablas enharinadas.
// Bodega: piedra oscura, barricas, estantes de botellas y tarimas de madera.
// Despensa: baldosa beige, estanterias con frascos, pilas de latas y alfombra de arpillera.
// Terraza: baldosa colorada, parrillas, macetas y deck de madera.
// Oficina: alfombra bordo, escritorios con papeles, archiveros y alfombra con guarda dorada.
import { pal } from './palette.js';
import { tiles } from '../config/constants.js';

// Contraste bajo en el suelo para que los brillos no se confundan con proyectiles.
function mix(a, b, amount) {
  const rgb = [1, 3, 5].map((start) => {
    const from = parseInt(a.slice(start, start + 2), 16);
    const to = parseInt(b.slice(start, start + 2), 16);
    return Math.round(from + (to - from) * amount).toString(16).padStart(2, '0');
  });
  return '#' + rgb.join('');
}

const grout = (pc, base, t) => {
  const lit = mix(base, pal.white, 0.24);
  const shade = mix(base, t.floorLine, 0.55);
  const alt = base === t.floorB;
  pc.rect(0, 0, 16, 16, base);
  if (t.island === 'desk') {
    // Alfombra de la oficina: rombos tejidos, sin juntas de cerámica.
    const thread = mix(base, pal.cream, 0.065);
    for (let i = 0; i < 8; i += 2) {
      pc.set(i, 7 - i, thread).set(8 + i, i, thread);
      pc.set(7 - i, 15 - i, thread).set(15 - i, 8 + i, thread);
    }
    if (alt) pc.rect(7, 7, 2, 2, thread);
    return;
  }
  pc.rect(15, 0, 1, 16, t.floorLine).rect(0, 15, 16, 1, t.floorLine);
  pc.rect(0, 0, 14, 1, lit).rect(0, 1, 1, 12, lit);
  pc.rect(14, 3, 1, 12, shade).rect(4, 14, 10, 1, shade);
  switch (t.island) {
    case 'iceBlock':
      pc.line(1, 6, 6, 1, lit).line(1, 7, 7, 1, lit).line(4, 7, 7, 4, lit);
      pc.set(12, 11, shade).set(11, 12, shade);
      break;
    case 'counter':
    case 'stove':
      pc.rect(1, 1, alt ? 3 : 5, 1, lit).set(1, 2, lit);
      if (!alt) pc.line(8, 2, 6, 4, lit).line(12, 10, 10, 12, lit);
      break;
    case 'shelf':
      pc.rect(0, 7, 15, 1, shade).rect(0, 8, 15, 1, lit);
      pc.rect(alt ? 2 : 9, 4, 4, 1, shade).rect(5, 11, 5, 1, shade);
      break;
    default:
      // Piedra y barro: bordes gastados y poros en grupos pequeños.
      pc.rect(11, 14, 2, 1, base).set(14, 5, base).set(0, 0, shade);
      pc.rect(alt ? 8 : 3, 4, 2, 1, shade).set(alt ? 11 : 6, 3, shade);
      pc.rect(alt ? 2 : 10, 11, 2, 1, lit).set(alt ? 5 : 9, 12, shade);
  }
};

const islands = {
  counter: (pc) => {
    pc.rect(0, 1, 16, 10, pal.steel);
    pc.rect(0, 1, 16, 1, pal.white);
    pc.rect(0, 11, 16, 5, pal.steelMid);
    pc.rect(0, 15, 16, 1, pal.steelDark);
    pc.rect(3, 12, 3, 1, pal.steelDark).rect(10, 12, 3, 1, pal.steelDark);
    pc.set(4, 4, pal.white).set(11, 7, pal.white);
    pc.rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 0, 16, 1, pal.ink);
  },
  stove: (pc) => {
    pc.rect(0, 1, 16, 10, pal.inkSoft);
    pc.rect(0, 1, 16, 1, pal.steelDark);
    pc.ellipse(8, 6, 4, 3, pal.ink);
    pc.ellipse(8, 6, 2.6, 1.8, pal.orange);
    pc.set(7, 5, pal.yellow).set(9, 6, pal.yellow);
    pc.rect(0, 11, 16, 5, pal.steelMid);
    pc.rect(2, 12, 2, 2, pal.red).rect(12, 12, 2, 2, pal.ink);
    pc.rect(0, 15, 16, 1, pal.steelDark);
    pc.rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 0, 16, 1, pal.ink);
  },
  iceBlock: (pc) => {
    // bloque de hielo: tapa clara arriba, frente mas oscuro, brillos y una rajadura
    pc.rect(0, 1, 16, 9, '#e8f8ff');
    pc.rect(0, 10, 16, 6, '#8ccfee');
    pc.rect(0, 15, 16, 1, '#4f9ccc');
    pc.line(2, 3, 5, 2, pal.white).line(9, 7, 12, 5, pal.white);
    pc.line(11, 10, 12, 13, '#4f9ccc').line(12, 13, 10, 15, '#4f9ccc');
    pc.rect(0, 1, 1, 15, '#4f9ccc').rect(15, 1, 1, 15, '#4f9ccc').rect(0, 0, 16, 1, '#4f9ccc');
  },
  oven: (pc) => {
    // horno de barro y ladrillo con la boca encendida
    pc.rect(0, 2, 16, 14, '#b4532a');
    for (let y = 4; y < 16; y += 3) pc.rect(0, y, 16, 1, '#7a3418');
    pc.ellipse(8, 11, 5, 4, pal.ink).ellipse(8, 12, 3.5, 2.5, pal.orange).set(8, 12, pal.yellow).set(7, 13, pal.yellow);
    pc.rect(0, 2, 16, 1, '#e08850');
    pc.rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 0, 16, 1, pal.ink).rect(0, 15, 16, 1, pal.ink);
  },
  barrels: (pc) => {
    // barrica vista de arriba, sobre caballete
    pc.rect(0, 12, 16, 4, '#3a2c40');
    pc.ellipse(8, 7.5, 7.5, 7, '#9a5a2e');
    pc.ellipse(8, 7.5, 5.5, 5, '#c07a44');
    pc.ellipse(8, 7.5, 7.5, 7, pal.steelDark, (x, y) => Math.hypot(x + 0.5 - 8, y + 0.5 - 7.5) > 6.4);
    pc.rect(5, 6, 6, 1, '#6b3a1a').rect(5, 9, 6, 1, '#6b3a1a');
    pc.outline(pal.ink);
  },
  shelf: (pc) => {
    // estanteria con frascos de conserva
    pc.rect(0, 1, 16, 15, '#8a5a34');
    pc.rect(1, 2, 14, 5, '#3a2416').rect(1, 9, 14, 5, '#3a2416');
    [[3, 3, pal.red], [7, 3, pal.yellow], [11, 3, pal.green], [3, 10, pal.orange], [8, 10, pal.purple], [12, 10, pal.red]].forEach(([x, y, c]) => {
      pc.rect(x, y + 1, 3, 3, c).rect(x, y, 3, 1, pal.steel);
    });
    pc.rect(0, 7, 16, 2, '#c07a44').rect(0, 14, 16, 2, '#c07a44');
    pc.rect(0, 0, 16, 1, pal.ink).rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink);
  },
  grill: (pc) => {
    // parrilla de ladrillo con brasas y la rejilla
    pc.rect(0, 6, 16, 10, '#a84a32');
    for (let y = 9; y < 16; y += 3) pc.rect(0, y, 16, 1, '#7a3020');
    pc.rect(0, 1, 16, 6, pal.ink);
    [[3, 4], [7, 3], [11, 4], [13, 2]].forEach(([x, y]) => pc.set(x, y, pal.orange).set(x + 1, y, pal.red));
    for (let x = 1; x < 16; x += 3) pc.rect(x, 1, 1, 6, pal.steelMid);
    pc.rect(0, 0, 16, 1, pal.ink).rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 15, 16, 1, pal.ink);
  },
  desk: (pc) => {
    // escritorio de madera con papeles y una lapicera
    pc.rect(0, 1, 16, 10, '#7a4422').rect(0, 1, 16, 1, '#a8683a');
    pc.rect(2, 3, 6, 5, '#fbf1d9').rect(3, 4, 4, 1, pal.steelMid).rect(3, 6, 3, 1, pal.steelMid);
    pc.rect(9, 4, 5, 4, '#fbf1d9').line(10, 9, 14, 5, pal.blueDark);
    pc.rect(0, 11, 16, 5, '#5a3016').rect(6, 12, 4, 1, pal.yellow);
    pc.rect(0, 0, 16, 1, pal.ink).rect(0, 1, 1, 15, pal.ink).rect(15, 1, 1, 15, pal.ink).rect(0, 15, 16, 1, pal.ink);
  },
};

const crates = {
  crate: (pc) => {
    pc.rect(1, 4, 14, 11, pal.brown);
    pc.rect(1, 4, 14, 1, pal.brownLight).rect(1, 9, 14, 1, pal.brownDark).rect(1, 14, 14, 1, pal.brownDark);
    pc.rect(1, 4, 1, 11, pal.brownDark).rect(14, 4, 1, 11, pal.brownDark);
    [[4, 3], [8, 2], [12, 3]].forEach(([x, y]) => {
      pc.ellipse(x, y + 0.5, 2.2, 1.8, pal.tomato);
      pc.set(x - 1, y - 1, pal.tomatoLight);
    });
    pc.outline(pal.ink);
  },
  sacks: (pc) => {
    // bolsa de harina de arpillera, atada arriba: nada de "ojitos" para no confundirla con un enemigo
    pc.rect(3, 5, 10, 10, pal.brownLight);
    pc.ellipse(8, 14, 5.5, 1.6, pal.brownLight);
    pc.rect(3, 5, 1, 10, pal.brown).rect(12, 5, 1, 10, pal.brown);
    pc.rect(5, 3, 6, 2, pal.brownLight).rect(6, 1, 4, 2, pal.brownLight);
    pc.rect(5, 4, 6, 1, pal.brownDark);
    pc.rect(4, 8, 8, 4, pal.white);
    pc.rect(5, 9, 6, 1, pal.blue).rect(5, 11, 4, 1, pal.creamDark);
    pc.outline(pal.ink);
  },
  fishBox: (pc) => {
    // caja de telgopor con colas de pescado asomando y escarcha
    pc.rect(1, 6, 14, 9, pal.white);
    pc.rect(1, 6, 14, 1, '#e8f8ff').rect(1, 13, 14, 2, '#bfe8ff');
    pc.rect(5, 9, 6, 2, '#8ccfee');
    [[4, 4], [11, 3]].forEach(([x, y]) => {
      pc.rect(x - 1, y, 3, 2, pal.steelMid).set(x - 2, y - 1, pal.steelMid).set(x + 2, y - 1, pal.steelMid);
    });
    pc.set(3, 7, pal.white).set(12, 8, '#bfe8ff');
    pc.outline(pal.ink);
  },
  breadBasket: (pc) => {
    // canasto de mimbre con panes
    [[5, 5], [10, 4], [8, 7]].forEach(([x, y]) => pc.ellipse(x, y, 3.5, 2.2, '#e0a24a').set(x - 1, y - 1, '#ffd38a'));
    pc.rect(1, 8, 14, 7, pal.brownLight);
    for (let x = 2; x < 15; x += 3) pc.rect(x, 8, 1, 7, pal.brown);
    pc.rect(1, 8, 14, 1, pal.brown).rect(1, 14, 14, 1, pal.brownDark);
    pc.outline(pal.ink);
  },
  wineRack: (pc) => {
    // estante con botellas acostadas
    pc.rect(1, 2, 14, 13, '#6b3a1a');
    [[4, 5], [8, 5], [12, 5], [4, 10], [8, 10], [12, 10]].forEach(([x, y]) => {
      pc.ellipse(x, y, 1.8, 1.8, '#2e5a3a').set(x, y, '#8e2a52');
    });
    pc.rect(1, 7, 14, 1, '#9a5a2e').rect(1, 12, 14, 1, '#9a5a2e');
    pc.outline(pal.ink);
  },
  cans: (pc) => {
    // pila de latas
    [[4, 9], [11, 9], [7.5, 3]].forEach(([x, y]) => {
      pc.rect(x - 3, y, 7, 6, '#c7ced8').rect(x - 3, y + 2, 7, 2, pal.red).rect(x - 3, y, 7, 1, '#f2f5f8');
    });
    pc.outline(pal.ink);
  },
  plantPot: (pc) => {
    // maceta de barro con malvones
    pc.rect(4, 9, 8, 6, '#c86a4a').rect(3, 8, 10, 2, '#e08850');
    pc.ellipse(8, 6, 5, 3.5, pal.greenDark).ellipse(7, 5, 3.5, 2.5, pal.green);
    [[5, 3], [10, 4], [8, 2]].forEach(([x, y]) => pc.rect(x, y, 2, 2, pal.red));
    pc.outline(pal.ink);
  },
  filing: (pc) => {
    // archivero metalico de tres cajones
    pc.rect(2, 1, 12, 14, pal.steelMid).rect(2, 1, 12, 1, pal.steel);
    [2, 6, 10].forEach((y) => pc.rect(3, y + 1, 10, 3, pal.steel).rect(7, y + 2, 2, 1, pal.steelDark));
    pc.outline(pal.ink);
  },
};

const rugs = {
  rug: (pc) => {
    pc.rect(0, 0, 16, 16, pal.red);
    pc.rect(0, 2, 16, 1, pal.yellow).rect(0, 13, 16, 1, pal.yellow);
    pc.rect(0, 0, 16, 2, pal.redDark).rect(0, 14, 16, 2, pal.redDark);
    pc.stamp(['...gg...', '..g..g..', '.g.rr.g.', 'g.rYYr.g', 'g.rYYr.g', '.g.rr.g.', '..g..g..', '...gg...'],
      { g: pal.yellowDark, r: pal.redDark, Y: pal.cream }, 4, 4);
    pc.rect(0, 7, 2, 2, pal.redDark).rect(14, 7, 2, 2, pal.redDark);
  },
  mat: (pc) => {
    pc.rect(0, 0, 16, 16, pal.blueDark);
    for (let y = 1; y < 16; y += 3) pc.rect(0, y, 16, 1, pal.blue);
    pc.rect(0, 0, 16, 1, pal.blueLight).rect(0, 15, 16, 1, pal.ink);
  },
  grate: (pc) => {
    // rejilla de desagote metalica
    pc.rect(0, 0, 16, 16, pal.steelDark);
    for (let x = 1; x < 16; x += 3) pc.rect(x, 1, 1, 14, pal.inkSoft);
    pc.rect(0, 0, 16, 1, pal.steel).rect(0, 15, 16, 1, pal.inkSoft);
    pc.set(4, 4, '#e8f8ff').set(10, 11, '#e8f8ff');
  },
  flourBoard: (pc) => {
    // tabla de madera con harina
    pc.rect(0, 0, 16, 16, '#c98a4e');
    [4, 9, 14].forEach((y) => pc.rect(0, y, 16, 1, '#a86a34'));
    pc.ellipse(7, 7, 4, 2.5, '#fff2d6').set(12, 11, '#fff2d6').set(3, 13, '#fff2d6');
  },
  planks: (pc) => {
    // tarima de madera oscura
    pc.rect(0, 0, 16, 16, '#6b3a1a');
    [5, 10, 15].forEach((y) => pc.rect(0, y, 16, 1, '#4a2410'));
    pc.set(3, 2, '#9a5a2e').set(11, 7, '#9a5a2e').set(6, 12, '#9a5a2e');
  },
  burlap: (pc) => {
    // alfombra de arpillera
    pc.rect(0, 0, 16, 16, '#b8955a');
    for (let y = 0; y < 16; y += 2) for (let x = (y / 2) % 2; x < 16; x += 2) pc.set(x, y, '#a07e44');
    pc.rect(0, 0, 16, 1, '#8a6a34').rect(0, 15, 16, 1, '#8a6a34');
  },
  deck: (pc) => {
    // deck de madera clara
    pc.rect(0, 0, 16, 16, '#c9965e');
    [3, 7, 11, 15].forEach((x) => pc.rect(x, 0, 1, 16, '#a07440'));
    pc.set(1, 5, '#e0b47c').set(9, 12, '#e0b47c');
  },
  goldRug: (pc) => {
    // alfombra con guarda dorada
    pc.rect(0, 0, 16, 16, '#4a1626');
    pc.rect(0, 2, 16, 1, pal.yellowDark).rect(0, 13, 16, 1, pal.yellowDark);
    pc.rect(6, 6, 4, 4, pal.yellowDark).set(7, 7, '#4a1626').set(8, 8, '#4a1626');
  },
};

function makeDrawers(t) {
  return {
    [tiles.floorA]: (pc) => grout(pc, t.floorA, t),
    [tiles.floorB]: (pc) => grout(pc, t.floorB, t),
    [tiles.floorStain]: (pc) => {
      grout(pc, t.floorA, t);
      pc.ellipse(8, 9, 4.5, 3, t.stain[0]);
      pc.ellipse(7.5, 8.5, 3.2, 2, t.stain[1]);
      pc.set(13, 5, t.stain[1]).set(3, 12, t.stain[1]);
    },
    [tiles.floorCrack]: (pc) => {
      grout(pc, t.floorB, t);
      pc.line(3, 2, 7, 7, t.floorLine).line(7, 7, 6, 12, t.floorLine).line(7, 7, 12, 9, t.floorLine);
    },
    [tiles.wallFace]: (pc) => {
      pc.rect(0, 0, 16, 16, t.wall);
      pc.rect(0, 0, 16, 3, t.wallDark);
      [6, 10].forEach((y) => pc.rect(0, y, 16, 1, t.wallDark));
      [[7, 3, 4], [3, 7, 4], [11, 7, 4], [7, 11, 2]].forEach(([x, y, h]) => pc.rect(x, y, 1, h, t.wallDark));
      const edge = mix(t.wall, t.wallLight, 0.38);
      pc.rect(0, 3, 7, 1, edge).rect(8, 3, 8, 1, edge);
      pc.rect(4, 7, 7, 1, edge).rect(0, 11, 7, 1, edge).rect(8, 11, 8, 1, edge);
      pc.set(1, 4, t.wallLight).set(5, 8, t.wallLight);
      pc.rect(0, 12, 16, 1, t.wallDark);
      pc.rect(0, 13, 16, 3, t.wallTrim);
      pc.rect(0, 15, 16, 1, pal.inkSoft);
    },
    [tiles.wallCap]: (pc) => {
      pc.rect(0, 0, 16, 16, t.wallDark);
      pc.rect(0, 0, 16, 1, t.wall);
      const bevel = mix(t.wallDark, t.wall, 0.55);
      pc.rect(0, 1, 1, 14, bevel).rect(15, 0, 1, 16, pal.inkSoft).rect(0, 15, 15, 1, pal.inkSoft);
      pc.rect(2, 2, 12, 12, bevel).rect(3, 3, 11, 11, t.wallDark);
      pc.rect(3, 3, 2, 1, t.wall).set(3, 4, t.wall);
      pc.rect(11, 12, 2, 1, pal.inkSoft).set(12, 11, pal.inkSoft);
    },
    [tiles.counter]: islands[t.island],
    [tiles.crate]: crates[t.crate],
    [tiles.pot]: (pc) => {
      pc.ball(8, 9.5, 6.5, 5.5, { base: pal.steel, dark: pal.steelMid, light: pal.white });
      pc.ellipse(8, 5.5, 5.5, 2, pal.steelDark);
      pc.ellipse(8, 5.8, 4.2, 1.2, pal.orange);
      pc.rect(0, 8, 2, 2, pal.steelDark).rect(14, 8, 2, 2, pal.steelDark);
      pc.rect(3, 8, 1, 3, pal.white).rect(12, 9, 1, 3, pal.steelDark);
      pc.rect(5, 13, 6, 1, pal.steelDark).rect(5, 5, 2, 1, pal.yellow).set(9, 6, pal.red);
      pc.outline(pal.ink);
    },
    [tiles.pit]: (pc) => {
      pc.rect(0, 0, 16, 16, pal.pitDeep);
      pc.rect(0, 0, 16, 4, pal.pitRim);
      pc.rect(0, 0, 16, 1, pal.ink).rect(0, 1, 16, 1, mix(t.floorLine, pal.ink, 0.55));
      pc.rect(2, 2, 1, 2, pal.ink).rect(10, 2, 1, 2, pal.ink).rect(6, 3, 3, 1, pal.inkSoft);
      pc.rect(0, 4, 16, 1, pal.inkSoft);
      pc.set(3, 9, pal.inkSoft).set(11, 12, pal.inkSoft);
    },
    [tiles.pitDeep]: (pc) => {
      pc.rect(0, 0, 16, 16, pal.pitDeep);
      pc.set(5, 6, pal.inkSoft).set(12, 11, pal.inkSoft);
    },
    [tiles.doorway]: (pc) => {
      pc.rect(0, 0, 16, 16, t.floorLine);
      const edge = t.doorLine || pal.creamDark;
      pc.rect(0, 0, 16, 1, edge).rect(0, 15, 16, 1, edge);
    },
    [tiles.rug]: rugs[t.rug],
  };
}

export function drawTile(pc, index, theme) {
  const drawer = makeDrawers(theme)[index];
  if (drawer) drawer(pc);
}
