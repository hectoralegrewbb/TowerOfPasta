// Decoracion de pared por piso (va sobre la cara de la pared de arriba) y algunas animadas.
// Cada pieza respeta el ancho disponible del muro o la guarda del piso.
import { pal } from './palette.js';

const deco = (width, height, frames, draw) => ({ width, height, frames, draw: (pc, f) => {
  draw(pc, f);
  pc.outline(pal.ink);
} });

// Vitrinas empotradas en la pared inferior. Las dos variantes se dibujan una
// sola vez al cargar las texturas. Cada una ocupa tres baldosas de pared.
function showcase(draw) {
  return deco(46, 14, 2, (pc, variant) => {
    pc.rect(1, 1, 44, 12, pal.brownDark).rect(2, 2, 42, 9, pal.ink);
    pc.rect(1, 1, 44, 1, pal.brownLight).rect(1, 11, 44, 1, pal.creamDark);
    draw(pc, variant);
  });
}

const showcases = {
  // Salón: vajilla, botellas verdes y mantel a cuadros.
  diningHutch: showcase((pc, v) => {
    for (const x of [7, 22, 37]) {
      pc.ellipse(x, 7, 4, 4, pal.cream).ellipse(x, 7, 3, 3, v ? pal.blueDark : pal.redDark);
      pc.ellipse(x, 7, 2, 2, pal.white).set(x - 2, 4, pal.white);
    }
    for (const x of [13, 28]) pc.rect(x, 6, 4, 5, pal.greenDark).rect(x + 1, 3, 2, 4, pal.green).rect(x, 8, 4, 2, pal.cream);
    for (let x = 2; x < 44; x += 4) pc.rect(x, 11, 2, 2, pal.red);
  }),
  // Cocina: ollas y cucharones.
  copperRack: showcase((pc, v) => {
    pc.rect(2, 3, 42, 1, pal.steelDark);
    for (const x of [6, 17, 28, 39]) {
      const color = (x + v) % 2 ? pal.brownLight : pal.steelMid;
      pc.rect(x, 3, 1, 4, pal.steel).ellipse(x + 0.5, 8, 3.5, 3, color);
      pc.rect(x - 2, 6, 3, 1, pal.cream).set(x - 2, 7, pal.white);
    }
  }),
  // Cámara: ventiladores con hielo sobre la rejilla.
  chillerVent: showcase((pc, v) => {
    pc.rect(2, 2, 42, 9, pal.steelDark);
    for (const x of [9, 23, 37]) {
      pc.ellipse(x, 7, 5, 4, pal.ink);
      for (let i = 0; i < 4; i += 1) {
        const a = i * Math.PI / 2 + v * Math.PI / 4;
        pc.ellipse(x + Math.cos(a) * 2.5, 7 + Math.sin(a) * 2, 1.5, 1.3, pal.blueLight);
      }
      pc.rect(x - 1, 6, 2, 2, pal.white);
    }
    for (const x of [2, 13, 16, 29, 42]) pc.rect(x, 1, 2, 2 + x % 4, pal.white);
  }),
  // Panadería: hogazas y baguettes con cortes en la corteza.
  loafShelf: showcase((pc, v) => {
    for (const x of [8, 18, 28, 38]) {
      const tall = (x / 10 + v) % 2 < 1;
      pc.ellipse(x, tall ? 7 : 8, tall ? 3 : 4.5, tall ? 4 : 3, pal.orangeDark);
      pc.ellipse(x, tall ? 6 : 7, tall ? 2.5 : 4, tall ? 3 : 2, pal.orange);
      for (const i of [-1, 1]) pc.line(x + i - 1, 7, x + i, 5, pal.cream);
    }
  }),
  // Bodega: botellas acostadas, de frente se ven los corchos.
  wineRack: showcase((pc, v) => {
    for (let x = 5; x <= 41; x += 6) {
      pc.ellipse(x, 8, 3, 3, (x + v) % 4 === 1 ? pal.purpleDark : pal.greenDark);
      pc.rect(x - 1, 7, 2, 2, pal.creamDark).set(x - 2, 6, pal.white);
      if (x < 41) pc.ellipse(x + 3, 4, 2, 2, pal.redDark).set(x + 2, 3, pal.cream);
    }
  }),
  // Despensa: paquetes de pasta, ventanas transparentes y etiquetas.
  pastaShelf: showcase((pc, v) => {
    const packs = [pal.red, pal.blueDark, pal.greenDark];
    for (let i = 0; i < 7; i += 1) {
      const x = 3 + i * 6;
      const y = (i + v) % 3 === 1 ? 5 : 3;
      pc.rect(x, y, 5, 11 - y, packs[(i + v) % 3]).rect(x + 1, y + 1, 3, 1, pal.white);
      pc.rect(x + 1, y + 3, 3, 7 - y, pal.yellow).set(x + 2, 9, pal.orangeDark);
    }
  }),
  // Terraza: maceteros con hojas y flores.
  balconyBox: showcase((pc, v) => {
    pc.rect(2, 8, 42, 3, pal.brown).rect(2, 8, 42, 1, pal.brownLight);
    for (let x = 5; x < 44; x += 6) {
      const y = 3 + (x + v) % 4;
      pc.rect(x, y, 1, 8 - y, pal.greenDark).line(x - 2, 5, x + 1, 8, pal.green);
      pc.rect(x + 1, 6, 2, 1, pal.greenLight).ellipse(x, y + 1, 2, 1.6, v ? pal.pink : pal.tomato).set(x, y, pal.yellow);
    }
  }),
  // Oficina: biblioratos, cajones y placa de bronce.
  ledgerCase: showcase((pc, v) => {
    for (const x of [3, 7, 11, 31, 35, 39]) {
      pc.rect(x, 3, 3, 8, (x + v * 4) % 8 === 3 ? pal.redDark : pal.blueDark);
      pc.rect(x, 4, 3, 1, pal.cream).set(x + 1, 9, pal.creamDark);
    }
    for (const y of [3, 7]) pc.rect(16, y, 13, 3, pal.brown).rect(20, y + 1, 5, 1, pal.yellow);
  }),
};

export const decorArt = {
  ...showcases,
  // Ventana de seis paños y su proyección sobre el suelo, por debajo de los obstáculos.
  roomWindow: deco(30, 16, 3, (pc, f) => {
    const glass = [pal.yellow, pal.blueLight, pal.tomatoLight][f];
    pc.rect(1, 1, 28, 14, pal.inkSoft).rect(2, 2, 26, 12, pal.brownDark);
    for (const x of [3, 11, 19]) {
      pc.rect(x, 3, 7, 4, glass).rect(x, 8, 7, 5, glass);
      pc.rect(x, 3, 7, 1, pal.white).line(x + 1, 10, x + 3, 8, pal.cream);
    }
    pc.rect(1, 14, 28, 1, pal.creamDark);
  }),
  windowLight: { width: 64, height: 64, frames: 3, draw: (pc, f) => {
    const tint = ['255,246,184', '204,248,255', '255,188,150'][f];
    for (let y = 0; y < 64; y += 1) {
      if (y >= 24 && y <= 28) continue;
      const strength = [0.36, 0.28, 0.21, 0.12, 0.06][Math.floor(y / 13)];
      const drift = Math.floor(y / 2);
      for (const x of [3, 11, 19]) pc.rect(x + drift, y, 7, 1, 'rgba(' + tint + ',' + strength + ')');
    }
  } },
  // Paños laterales y guardas de piso. El color se toma de cada ambiente.
  wallPennant: deco(12, 30, 3, (pc, f) => {
    const cloth = [pal.redDark, pal.blueDark, pal.greenDark][f];
    pc.rect(2, 4, 8, 19, cloth).rect(3, 23, 6, 2, cloth).rect(4, 25, 4, 2, cloth);
    pc.rect(1, 2, 10, 2, pal.yellowDark).rect(1, 2, 10, 1, pal.cream);
    pc.rect(3, 5, 1, 16, pal.creamDark).rect(8, 5, 1, 16, pal.creamDark);
    pc.ellipse(6, 13, 3, 4, pal.yellowDark).ellipse(6, 13, 2, 3, cloth);
    pc.rect(5, 12, 2, 2, pal.cream).rect(5, 26, 2, 3, pal.yellow);
  }),
  // La misma guarda se puede leer como azulejos, alfombra o rejilla.
  floorInlay: { width: 48, height: 32, frames: 8, draw: (pc, frame) => {
    const ink = frame < 4 ? pal.inkSoft : pal.cream;
    const f = frame % 4;
    if (f === 0) {
      // Cubiertos cruzados dentro de un plato.
      pc.ellipse(24, 16, 17, 14, ink).ellipse(24, 16, 15, 12, 'clear');
      pc.ellipse(24, 16, 13, 10, ink).ellipse(24, 16, 12, 9, 'clear');
      pc.line(17, 10, 30, 22, ink).line(18, 10, 31, 22, ink);
      pc.line(18, 22, 28, 12, ink).line(19, 22, 29, 12, ink).ellipse(29, 12, 3, 3, ink);
      pc.line(16, 12, 19, 14, ink).line(20, 9, 22, 12, ink).line(19, 14, 22, 11, ink);
    } else if (f === 1) {
      for (let x = 0; x < 48; x += 8) {
        pc.rect(x, 1, 8, 2, ink).rect(x, 29, 8, 2, ink);
        for (let y = 5; y < 28; y += 8) pc.rect(x + 2, y, 4, 4, ink).rect(x + 3, y + 1, 2, 2, 'clear');
      }
    } else if (f === 2) {
      for (const x of [8, 24, 40]) {
        pc.line(x, 5, x + 7, 16, ink).line(x + 7, 16, x, 27, ink);
        pc.line(x, 5, x - 7, 16, ink).line(x - 7, 16, x, 27, ink);
        pc.ellipse(x, 16, 3, 4, ink).rect(x - 1, 14, 2, 4, 'clear');
      }
    } else {
      pc.rect(2, 3, 44, 26, ink).rect(3, 4, 42, 24, 'clear');
      for (let x = 6; x < 44; x += 4) pc.rect(x, 7, 1, 18, ink);
      pc.rect(5, 15, 38, 2, ink);
    }
  } },
  // 1 Salon: cuadrito con la bandera italiana y aplique con llama
  decoFlag: deco(16, 12, 2, (pc, f) => {
    pc.rect(1, 1, 14, 10, pal.yellowDark);
    pc.rect(2, 2, 4, 8, pal.green).rect(6, 2, 4, 8, pal.white).rect(10, 2, 4, 8, pal.red);
    // pliegue de la tela que se corre
    pc.rect(4 + f * 6, 2, 1, 8, f ? pal.white : pal.greenDark).rect(12 - f * 2, 2, 1, 8, pal.redDark);
  }),
  decoSconce: deco(10, 14, 2, (pc, f) => {
    pc.rect(3, 9, 4, 4, pal.yellowDark).rect(2, 12, 6, 1, pal.yellowDark);
    pc.ellipse(5, 5 - f, 2, 3, pal.orange);
    pc.rect(5, 4 - f, 1, 3, pal.yellow);
  }),
  // 2 Cocina: sartenes colgadas y barra de cuchillos
  decoPans: deco(16, 14, 1, (pc) => {
    pc.rect(0, 1, 16, 1, pal.steelDark);
    pc.rect(3, 2, 1, 4, pal.brownDark).ellipse(3.5, 9, 3, 3, pal.inkSoft).set(3, 9, pal.steelDark);
    pc.rect(11, 2, 1, 3, pal.brownDark).ellipse(11.5, 8, 3.5, 3.5, pal.steelDark).set(11, 7, pal.steel);
  }),
  decoKnives: deco(16, 12, 1, (pc) => {
    pc.rect(1, 1, 14, 2, pal.inkSoft);
    [2, 6, 10, 13].forEach((x, i) => pc.rect(x, 3, 2, 3 + (i % 2) * 2, pal.steel).rect(x, 1, 2, 2, pal.brownDark));
  }),
  // 3 Camara: estalactitas que gotean y termometro
  decoIcicles: deco(16, 12, 2, (pc, f) => {
    pc.rect(0, 0, 16, 2, pal.white);
    [[1, 6], [5, 9], [9, 5], [13, 8]].forEach(([x, h]) => pc.rect(x, 2, 2, h - 2, '#bfe6f7').set(x, 2, pal.white));
    pc.set(6, 9 + f * 2, '#8ccfee');
  }),
  decoThermo: deco(8, 14, 2, (pc, f) => {
    pc.rect(2, 1, 4, 11, pal.white).ellipse(4, 11, 2, 2, pal.blue);
    pc.rect(3, 6 + f, 2, 5 - f, pal.blue);
  }),
  // 4 Panaderia: estante con panes y pala de pizza colgada
  decoBread: deco(16, 12, 2, (pc, f) => {
    pc.rect(0, 8, 16, 2, pal.brown);
    pc.ellipse(4, 6, 3, 2, pal.orange).ellipse(11, 6, 4, 2, pal.brownLight).set(10, 5, pal.cream);
    pc.set(4 + f, 2 - f, pal.white).set(11 - f, 3 - f, pal.white); // vapor de pan recien hecho
  }),
  decoPeel: deco(10, 14, 1, (pc) => {
    pc.rect(4, 0, 2, 6, pal.brown);
    pc.rect(1, 6, 8, 7, pal.brownLight).rect(1, 6, 8, 1, pal.cream);
  }),
  // 5 Bodega: vela que titila y estante de botellas
  decoCandle: deco(8, 14, 2, (pc, f) => {
    pc.rect(2, 7, 4, 6, pal.cream).rect(1, 12, 6, 1, pal.steelDark);
    pc.ellipse(4, 4 - f, 1.5, 2.5, pal.orange).set(4, 4 - f, pal.yellow);
  }),
  decoBottles: deco(16, 12, 1, (pc) => {
    pc.rect(0, 9, 16, 2, pal.brownDark);
    [[2, '#5a2440'], [6, pal.greenDark], [10, '#5a2440'], [13, pal.greenDark]].forEach(([x, c]) => pc.rect(x, 3, 2, 6, c).rect(x, 1, 2, 2, pal.inkSoft));
  }),
  // 6 Despensa: frascos en estante y trenza de ajos
  decoJars: deco(16, 12, 1, (pc) => {
    pc.rect(0, 9, 16, 2, pal.brown);
    [[1, pal.tomato], [6, pal.yellow], [11, pal.greenLight]].forEach(([x, c]) => {
      pc.rect(x, 3, 4, 6, pal.blueLight).rect(x, 5, 4, 4, c).rect(x, 2, 4, 1, pal.red);
    });
  }),
  decoGarlic: deco(8, 14, 2, (pc, f) => {
    pc.rect(3, 0, 2, 3, pal.creamDark);
    [4, 7, 10].forEach((y, i) => pc.ellipse(3 + (i % 2) * 2 + (i === 2 ? f : 0), y, 2, 1.6, pal.white));
  }),
  // 7 Terraza: guirnalda de lamparitas que titilan y jardinera
  decoLights: deco(16, 10, 2, (pc, f) => {
    pc.line(0, 2, 8, 4, pal.inkSoft).line(8, 4, 15, 2, pal.inkSoft);
    [[3, 3], [8, 5], [12, 4]].forEach(([x, y], i) => pc.rect(x, y, 2, 2, (i + f) % 2 ? pal.yellow : pal.orange));
  }),
  decoPlanter: deco(16, 12, 2, (pc, f) => {
    pc.rect(1, 7, 14, 4, pal.brown).rect(1, 7, 14, 1, pal.brownLight);
    [[3, pal.red], [7, pal.pink], [11, pal.red]].forEach(([x, c], i) => {
      const sway = (i + f) % 2;
      pc.rect(x, 3, 2, 4, pal.greenDark).rect(x - 1 + sway, 2, 3, 2, c);
    });
  }),
  // 8 Oficina: retrato de Don Martino y reloj con pendulo
  decoPortrait: deco(12, 14, 1, (pc) => {
    pc.rect(1, 1, 10, 12, pal.yellowDark).rect(2, 2, 8, 10, '#3a3f5a');
    pc.ellipse(6, 6, 2.5, 3, pal.skin).rect(3, 9, 6, 3, '#262a3e').rect(4, 4, 4, 1, pal.inkSoft);
  }),
  decoClock: deco(10, 14, 2, (pc, f) => {
    pc.ellipse(5, 4, 4, 4, pal.cream).rect(5, 1, 1, 3, pal.ink).rect(5, 4, 2, 1, pal.ink);
    pc.rect(3, 8, 4, 5, pal.brownDark);
    pc.rect(4 + f * 2, 9, 1, 3, pal.yellowDark);
  }),
};

export const decorAnims = [
  ['decoSconce', 4], ['decoIcicles', 2], ['decoThermo', 1], ['decoCandle', 5], ['decoLights', 3], ['decoClock', 2],
  ['decoFlag', 2], ['decoBread', 2], ['decoGarlic', 1], ['decoPlanter', 2],
].map(([texture, rate]) => ({ key: `${texture}Anim`, texture, frames: [0, 1], rate, repeat: -1 }));
