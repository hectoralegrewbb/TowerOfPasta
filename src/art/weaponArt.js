// Cajon de utensilios: las 13 armas nuevas. De cada una, el icono (16x16), como se ve en la mano
// (mira a la derecha) y su bala. Las balas propias van claras y con contorno, para no confundirlas
// con las enemigas.
import { pal } from './palette.js';
import { clearColor } from './pixelCanvas.js';

const sprite = (width, height, draw, line = pal.ink) => ({ width, height, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(line);
} });
const icon = (draw) => sprite(16, 16, draw);
const held = (draw) => sprite(20, 12, draw);
const bullet = (size, draw, line = pal.ink) => sprite(size, size, draw, line);

const garlic = { base: pal.white, dark: pal.creamDark, light: '#ffffff' };
const egg = { base: '#ffe3cf', dark: '#e0b090', light: '#ffffff' };
const soda = { base: pal.blueLight, dark: pal.blue, light: pal.white };
const leaf = { base: pal.green, dark: pal.greenDark, light: pal.greenLight };

export const weaponArt = {
  // sifon de soda: vidrio celeste con malla y pico
  iconSifon: icon((pc) => {
    pc.rect(5, 6, 7, 9, pal.blueLight).rect(5, 6, 1, 9, pal.white).rect(11, 6, 1, 9, pal.blue);
    pc.rect(5, 9, 7, 1, pal.steelMid).rect(5, 12, 7, 1, pal.steelMid);
    pc.rect(6, 3, 5, 3, pal.steel).rect(2, 3, 4, 1, pal.steel).rect(2, 4, 1, 1, pal.steelMid).rect(10, 1, 3, 2, pal.red);
  }),
  heldSifon: held((pc) => {
    pc.rect(1, 3, 10, 6, pal.blueLight).rect(1, 3, 10, 1, pal.white).rect(4, 3, 1, 6, pal.steelMid).rect(8, 3, 1, 6, pal.steelMid);
    pc.rect(11, 4, 3, 4, pal.steel).rect(14, 5, 4, 2, pal.steelMid).rect(12, 2, 3, 2, pal.red);
  }),
  sodaDrop: bullet(8, (pc) => pc.ball(4, 4, 2.6, 2.4, soda), pal.blueDark),

  // mezzaluna: media luna de acero con dos mangos
  iconMezzaluna: icon((pc) => {
    pc.ellipse(8, 7, 6.5, 6, pal.steel).ellipse(8, 5, 6.5, 5, clearColor).rect(1, 1, 14, 3, clearColor);
    pc.line(4, 12, 11, 12, pal.white);
    pc.rect(1, 2, 2, 5, pal.brown).rect(13, 2, 2, 5, pal.brown).rect(1, 2, 1, 5, pal.brownLight).rect(13, 2, 1, 5, pal.brownLight);
  }),
  heldMezzaluna: held((pc) => {
    pc.rect(1, 5, 6, 2, pal.brown).rect(1, 5, 6, 1, pal.brownLight);
    pc.ellipse(11, 6, 7, 5, pal.steel).ellipse(8.5, 6, 6, 4.2, clearColor).rect(1, 5, 6, 2, pal.brown).rect(1, 5, 6, 1, pal.brownLight).rect(7, 5, 5, 2, pal.steelMid);
  }),
  blade: bullet(14, (pc) => {
    pc.ellipse(7, 7, 6, 6, pal.steel).ellipse(7, 4.5, 6, 4.8, clearColor);
    pc.line(3, 11, 10, 11, pal.white).rect(1, 5, 2, 2, pal.brown).rect(11, 5, 2, 2, pal.brown);
  }),

  // manga pastelera
  iconManga: icon((pc) => {
    for (let i = 0; i < 9; i += 1) pc.rect(3 + Math.floor(i / 2), 3 + i, 10 - i, 1, i % 3 === 2 ? pal.pink : pal.white);
    pc.rect(7, 12, 2, 2, pal.steel).rect(5, 1, 6, 2, pal.pinkDark);
  }),
  heldManga: held((pc) => {
    for (let i = 0; i < 11; i += 1) pc.rect(2 + i, 2 + Math.floor(i / 3), 1, 8 - Math.floor(i / 3) * 2, i % 4 === 3 ? pal.pink : pal.white);
    pc.rect(0, 4, 2, 4, pal.pinkDark).rect(13, 5, 4, 2, pal.steel);
  }),
  cream: bullet(10, (pc) => pc.ball(5, 5.5, 3.6, 3, { base: pal.white, dark: pal.pink, light: '#ffffff' }).rect(4, 1, 2, 2, pal.white), pal.pinkDark),

  // soplete de cocina: llama azul
  iconSoplete: icon((pc) => {
    pc.rect(3, 6, 5, 9, pal.steelMid).rect(3, 6, 1, 9, pal.steel).rect(3, 10, 5, 2, pal.red);
    pc.rect(5, 3, 5, 3, pal.inkSoft).rect(10, 3, 1, 2, pal.steel);
    pc.ellipse(13, 4, 2, 1.6, pal.blueLight).set(12, 4, pal.white);
  }),
  heldSoplete: held((pc) => {
    pc.rect(1, 4, 8, 5, pal.steelMid).rect(1, 4, 8, 1, pal.steel).rect(4, 4, 2, 5, pal.red);
    pc.rect(9, 5, 4, 3, pal.inkSoft).rect(13, 5, 3, 2, pal.steel);
  }),
  torchFlame: bullet(10, (pc) => pc.ellipse(5, 5, 3.8, 3, pal.blueLight).ellipse(5.5, 5, 2, 1.6, pal.white), pal.blue),

  // rallador de queso
  iconRallador: icon((pc) => {
    pc.rect(4, 5, 8, 10, pal.steel).rect(4, 5, 1, 10, pal.white).rect(11, 5, 1, 10, pal.steelMid);
    for (let y = 7; y < 14; y += 2) for (let x = 6; x < 11; x += 2) pc.set(x + (y % 4 === 3 ? 1 : 0), y, pal.steelDark);
    pc.rect(6, 1, 4, 1, pal.yellowDark).rect(5, 2, 1, 3, pal.yellowDark).rect(10, 2, 1, 3, pal.yellowDark);
  }),
  heldRallador: held((pc) => {
    pc.rect(1, 5, 5, 2, pal.yellowDark);
    pc.rect(6, 2, 11, 8, pal.steel).rect(6, 2, 11, 1, pal.white).rect(6, 9, 11, 1, pal.steelMid);
    for (let x = 8; x < 16; x += 2) for (let y = 4; y < 9; y += 2) pc.set(x, y, pal.steelDark);
  }),
  shaving: bullet(9, (pc) => pc.rect(2, 3, 5, 2, pal.yellow).rect(2, 3, 5, 1, pal.cream).set(1, 4, pal.yellow).set(7, 5, pal.yellowDark), pal.brownDark),

  // mortero con el ajo asomando
  iconMortero: icon((pc) => {
    pc.ellipse(7, 10, 5.5, 4.5, pal.steelMid).rect(1, 5, 13, 4, clearColor).rect(2, 8, 11, 2, pal.steel).rect(4, 14, 7, 1, pal.steelDark);
    pc.line(9, 7, 13, 1, pal.brown).line(10, 7, 14, 1, pal.brownLight).ball(6, 6, 2.4, 2.2, garlic);
  }),
  heldMortero: held((pc) => {
    pc.rect(1, 5, 5, 2, pal.brown);
    pc.rect(6, 1, 10, 10, pal.steelMid).rect(6, 1, 10, 2, pal.steel).rect(6, 9, 10, 2, pal.steelDark).rect(15, 2, 2, 8, pal.steel).rect(16, 4, 1, 4, pal.ink);
  }),
  garlicBomb: bullet(12, (pc) => pc.ball(6, 7, 4, 3.6, garlic).rect(5, 2, 2, 2, pal.greenLight).set(4, 9, pal.creamDark).set(8, 9, pal.creamDark)),

  // brocheta con tomate, morron y carne
  iconBrocheta: icon((pc) => {
    pc.line(1, 14, 14, 1, pal.brownLight);
    pc.ellipse(4.5, 11.5, 2.2, 2.2, pal.tomato).ellipse(8, 8, 2.2, 2.2, pal.green).ellipse(11.5, 4.5, 2.2, 2.2, pal.brown);
  }),
  heldBrocheta: held((pc) => {
    pc.rect(1, 5, 17, 1, pal.brownLight);
    pc.ellipse(7, 5.5, 2, 2.4, pal.tomato).ellipse(11, 5.5, 2, 2.4, pal.green).ellipse(15, 5.5, 2, 2.4, pal.brown);
  }),
  skewer: bullet(16, (pc) => pc.rect(1, 7, 14, 2, pal.brownLight).rect(1, 7, 14, 1, pal.cream).rect(13, 7, 2, 1, pal.white).rect(4, 6, 3, 4, pal.tomato).rect(8, 6, 3, 4, pal.green)),

  // licuadora de vaso con batido rosa
  iconLicuadora: icon((pc) => {
    pc.rect(4, 2, 8, 8, pal.steel).rect(5, 4, 6, 6, pal.pink).rect(5, 4, 6, 1, pal.white).rect(12, 3, 2, 5, pal.steelMid);
    pc.rect(3, 10, 10, 5, pal.red).rect(3, 10, 10, 1, pal.tomatoLight).set(6, 12, pal.yellow).set(9, 12, pal.white).rect(4, 1, 8, 1, pal.inkSoft);
  }),
  heldLicuadora: held((pc) => {
    pc.rect(1, 2, 6, 8, pal.red).rect(1, 2, 6, 1, pal.tomatoLight).set(3, 5, pal.yellow);
    pc.rect(7, 2, 9, 8, pal.steel).rect(8, 3, 7, 6, pal.pink).rect(8, 3, 7, 1, pal.white).rect(16, 2, 1, 8, pal.inkSoft);
  }),
  smoothie: bullet(9, (pc) => pc.ball(4.5, 4.5, 3.2, 3, { base: pal.pink, dark: pal.pinkDark, light: pal.white }), pal.purpleDark),

  // pinza de pasta
  iconPinza: icon((pc) => {
    pc.line(3, 13, 6, 3, pal.steel).line(4, 13, 7, 3, pal.steelMid).line(12, 13, 9, 3, pal.steel).line(11, 13, 8, 3, pal.steelMid);
    pc.rect(6, 1, 4, 2, pal.steelDark).line(5, 14, 10, 14, pal.yellow).line(5, 12, 10, 13, pal.yellow);
  }),
  heldPinza: held((pc) => {
    pc.rect(1, 5, 4, 2, pal.steelDark);
    pc.line(5, 5, 16, 2, pal.steel).line(5, 6, 16, 9, pal.steelMid).rect(15, 2, 2, 2, pal.steel).rect(15, 8, 2, 2, pal.steel);
  }),
  noodleShot: bullet(10, (pc) => pc.ellipse(5, 5, 3.6, 3, pal.yellow).ellipse(5, 5, 1.6, 1.2, pal.brownDark).line(2, 4, 4, 2, pal.cream), pal.brownDark),

  // centrifuga de lechuga
  iconCentrifuga: icon((pc) => {
    pc.ellipse(8, 10, 6, 4.5, pal.greenLight).rect(2, 6, 12, 3, pal.white).rect(7, 2, 2, 4, pal.steelMid).ellipse(8, 2.5, 3, 1.4, pal.red);
    pc.line(4, 11, 6, 13, pal.green).line(9, 11, 12, 11, pal.green);
  }),
  heldCentrifuga: held((pc) => {
    pc.rect(1, 5, 4, 2, pal.red);
    pc.ellipse(11, 6, 6, 5, pal.white).ellipse(11, 6, 4.6, 3.8, pal.greenLight).line(8, 5, 13, 7, pal.green).line(9, 8, 13, 4, pal.greenDark);
  }),
  lettuce: bullet(12, (pc) => pc.ball(6, 6, 4.4, 3.8, leaf).line(3, 8, 9, 4, pal.white).set(2, 4, pal.greenLight).set(9, 9, pal.greenDark), pal.greenDark),

  // huevera de carton
  iconHuevera: icon((pc) => {
    pc.ball(4.5, 6, 2.4, 3, egg).ball(11, 6, 2.4, 3, egg).ball(8, 5, 2.4, 3, egg);
    pc.rect(1, 8, 14, 5, pal.brownLight).rect(1, 8, 14, 1, pal.cream).rect(5, 10, 1, 3, pal.brown).rect(10, 10, 1, 3, pal.brown);
  }),
  heldHuevera: held((pc) => {
    pc.rect(1, 5, 14, 5, pal.brownLight).rect(1, 9, 14, 1, pal.brown);
    [4, 8, 12].forEach((x) => pc.ball(x, 4.5, 2, 2.6, egg));
    pc.rect(15, 6, 2, 3, pal.brown);
  }),
  eggShot: bullet(11, (pc) => pc.ball(5.5, 5.5, 3.4, 4, egg)),
  eggShell: bullet(7, (pc) => pc.rect(2, 2, 3, 2, pal.white).set(2, 4, pal.white).set(4, 4, egg.dark), pal.brownDark),

  // cubetera
  iconCubetera: icon((pc) => {
    pc.rect(1, 5, 14, 9, pal.blue).rect(1, 5, 14, 1, pal.blueLight);
    [2, 7, 12].forEach((x, i) => [7, 11].forEach((y) => pc.rect(x - (i === 2 ? 1 : 0), y, 3, 2, '#dff4ff').set(x - (i === 2 ? 1 : 0), y, pal.white)));
  }),
  heldCubetera: held((pc) => {
    pc.rect(1, 3, 15, 6, pal.blue).rect(1, 3, 15, 1, pal.blueLight);
    [3, 7, 11].forEach((x) => pc.rect(x, 5, 3, 3, '#dff4ff').set(x, 5, pal.white));
  }),
  iceCube: bullet(9, (pc) => pc.rect(2, 2, 5, 5, '#bfe8ff').rect(2, 2, 5, 1, pal.white).rect(2, 2, 1, 5, pal.white).set(5, 5, pal.blue), pal.blueDark),

  // sacacorchos
  iconSacacorchos: icon((pc) => {
    pc.rect(3, 1, 10, 3, pal.brown).rect(3, 1, 10, 1, pal.brownLight).rect(7, 4, 2, 2, pal.steelMid);
    for (let i = 0; i < 9; i += 1) pc.rect(6 + (i % 4 < 2 ? 0 : 2), 6 + i, 2, 1, i % 2 ? pal.steel : pal.steelMid);
  }),
  heldSacacorchos: held((pc) => {
    pc.rect(1, 1, 3, 10, pal.brown).rect(1, 1, 1, 10, pal.brownLight).rect(4, 5, 3, 2, pal.steelMid);
    for (let i = 0; i < 11; i += 1) pc.rect(7 + i, 4 + (i % 4 < 2 ? 0 : 2), 1, 2, i % 2 ? pal.steel : pal.steelMid);
  }),
  corkscrew: bullet(14, (pc) => {
    for (let i = 0; i < 11; i += 1) pc.rect(1 + i, 4 + (i % 4 < 2 ? 0 : 3), 1, 3, i % 2 ? pal.white : pal.steelMid);
    pc.rect(12, 6, 1, 2, pal.white);
  }),
};
