// Decoracion de pared por piso (va sobre la cara de la pared de arriba) y algunas animadas.
// Todo 16x14 o menos, contorno ciruela, a pixeles enteros.
import { pal } from './palette.js';

const deco = (width, height, frames, draw) => ({ width, height, frames, draw: (pc, f) => {
  draw(pc, f);
  pc.outline(pal.ink);
} });

export const decorArt = {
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
