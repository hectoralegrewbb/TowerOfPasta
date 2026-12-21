// Iconos de los items nuevos (16x16, contorno ciruela) y marcas de estado sobre los enemigos
// (llamita de quemado y copo de enfriado), mas el ravioli mascota que gira alrededor tuyo.
import { pal } from './palette.js';

const icon = (draw) => ({ width: 16, height: 16, frames: 1, draw: (pc) => {
  draw(pc);
  pc.outline(pal.ink);
} });

export const itemIconArt = {
  iconAjo: icon((pc) => {
    pc.ellipse(8, 10, 5, 4, pal.white);
    pc.ellipse(8, 10, 5, 4, pal.cream, (x) => x > 9);
    pc.line(6, 7, 7, 13, pal.creamDark).line(10, 7, 9, 13, pal.creamDark);
    pc.rect(7, 3, 2, 4, pal.greenLight);
  }),
  iconAceite: icon((pc) => {
    pc.rect(6, 6, 5, 9, pal.green).rect(7, 2, 3, 4, pal.greenDark);
    pc.rect(6, 9, 5, 3, pal.yellow);
    pc.rect(6, 6, 1, 9, pal.greenLight);
    pc.rect(7, 1, 3, 1, pal.yellowDark);
  }),
  iconCayena: icon((pc) => {
    pc.line(4, 4, 11, 12, pal.red).line(5, 4, 12, 12, pal.red).line(4, 5, 10, 12, pal.redDark);
    pc.set(12, 13, pal.red).set(5, 5, pal.tomatoLight);
    pc.rect(2, 2, 3, 2, pal.green);
  }),
  iconHieloSeco: icon((pc) => {
    pc.rect(4, 7, 8, 7, pal.blueLight).rect(4, 7, 8, 1, pal.white).rect(11, 8, 1, 6, pal.blue);
    pc.set(6, 9, pal.white);
    pc.rect(3, 4, 2, 1, pal.steel).rect(6, 2, 3, 1, pal.steel).rect(10, 3, 2, 1, pal.steel).rect(12, 5, 2, 1, pal.steel);
  }),
  iconColador: icon((pc) => {
    pc.ellipse(7, 8, 5, 4, pal.steel);
    for (let x = 4; x <= 10; x += 2) for (let y = 6; y <= 10; y += 2) pc.set(x, y, pal.steelDark);
    pc.rect(12, 7, 3, 2, pal.red);
  }),
  iconTenedor: icon((pc) => {
    pc.rect(7, 7, 2, 8, pal.steel);
    [4, 6, 9, 11].forEach((x) => pc.rect(x, 2, 1, 4, pal.steel));
    pc.rect(4, 5, 8, 2, pal.steel);
    pc.set(2, 2, pal.red).set(13, 2, pal.blue); // imantado
  }),
  iconCuchillo: icon((pc) => {
    pc.line(3, 12, 10, 5, pal.steel).line(4, 12, 11, 5, pal.steel).line(4, 13, 11, 6, pal.steelMid);
    pc.line(11, 4, 13, 2, pal.white);
    pc.rect(2, 12, 3, 3, pal.brownDark);
  }),
  iconTabla: icon((pc) => {
    pc.rect(2, 4, 11, 9, pal.brownLight).rect(2, 4, 11, 1, pal.cream);
    pc.rect(13, 7, 2, 3, pal.brownLight);
    pc.line(4, 8, 10, 8, pal.brown).line(4, 10, 9, 10, pal.brown);
  }),
  iconMate: icon((pc) => {
    pc.ellipse(7, 10, 5, 4.5, pal.brown);
    pc.ellipse(7, 7, 4, 1.5, pal.greenDark);
    pc.rect(6, 12, 3, 1, pal.brownLight);
    pc.line(9, 7, 13, 1, pal.steel);
    pc.set(13, 1, pal.yellow);
  }),
  iconAlcancia: icon((pc) => {
    pc.ellipse(8, 9, 6, 4.5, pal.pink);
    pc.rect(4, 12, 2, 2, pal.pinkDark).rect(10, 12, 2, 2, pal.pinkDark);
    pc.rect(13, 8, 2, 2, pal.pinkDark).set(5, 7, pal.ink);
    pc.rect(7, 4, 3, 1, pal.ink);
    pc.ellipse(8, 2.5, 1.5, 1.5, pal.yellow);
  }),
  iconIman: icon((pc) => {
    pc.rect(3, 3, 3, 9, pal.red).rect(10, 3, 3, 9, pal.blue).rect(3, 10, 10, 3, pal.steelMid);
    pc.rect(3, 3, 3, 2, pal.steel).rect(10, 3, 3, 2, pal.steel);
  }),
  iconLevadura: icon((pc) => {
    pc.rect(3, 4, 10, 9, pal.yellow).rect(3, 4, 10, 2, pal.orange);
    pc.ellipse(8, 9, 2.5, 2, pal.cream);
    pc.set(6, 8, pal.white);
  }),
  iconMechero: icon((pc) => {
    pc.rect(5, 7, 6, 8, pal.blue).rect(5, 7, 1, 8, pal.blueLight);
    pc.rect(6, 5, 4, 2, pal.steel);
    pc.ellipse(8, 3, 1.5, 2.5, pal.orange).set(8, 3, pal.yellow);
  }),
  iconRodillo: icon((pc) => {
    pc.line(2, 12, 12, 2, pal.brownLight).line(3, 12, 13, 2, pal.brownLight).line(3, 13, 13, 3, pal.brown).line(4, 13, 14, 3, pal.brown);
    pc.rect(1, 13, 2, 2, pal.brownDark).rect(13, 1, 2, 2, pal.brownDark);
  }),
  iconRavioliPet: icon((pc) => {
    pc.rect(3, 4, 10, 9, pal.yellow);
    for (let x = 3; x < 13; x += 2) pc.set(x, 4, pal.yellowDark).set(x + 1, 12, pal.yellowDark);
    pc.set(6, 7, pal.ink).set(9, 7, pal.ink).rect(7, 9, 2, 1, pal.tomato);
  }),
  // mascota en juego (10x10) y marcas de estado
  ravioliPet: { width: 10, height: 10, frames: 2, draw: (pc, f) => {
    pc.rect(1, 1 + f, 8, 7, pal.yellow);
    for (let x = 1; x < 9; x += 2) pc.set(x, 1 + f, pal.yellowDark);
    pc.set(3, 3 + f, pal.ink).set(6, 3 + f, pal.ink);
    pc.outline(pal.ink);
  } },
  burnMark: { width: 6, height: 7, frames: 2, draw: (pc, f) => {
    pc.ellipse(3, 4, 2, 2.6, pal.orange);
    pc.rect(2 + f, 1, 1, 2, pal.yellow).set(3, 4, pal.yellow);
  } },
  chillMark: { width: 7, height: 7, frames: 1, draw: (pc) => {
    pc.rect(3, 0, 1, 7, pal.white).rect(0, 3, 7, 1, pal.white);
    pc.set(1, 1, pal.blueLight).set(5, 1, pal.blueLight).set(1, 5, pal.blueLight).set(5, 5, pal.blueLight);
  } },
  dashFire: { width: 8, height: 9, frames: 3, draw: (pc, f) => {
    pc.ellipse(4, 6, 3, 3 - f * 0.5, pal.orange);
    pc.ellipse(4, 6, 1.5, 1.6, pal.yellow);
    pc.set(4 - (f % 2), 1 + f, pal.orange);
    pc.outline(pal.ink);
  } },
};

export const itemIconAnims = [
  { key: 'ravioliPetBob', texture: 'ravioliPet', frames: [0, 1], rate: 4, repeat: -1 },
  { key: 'burnFlicker', texture: 'burnMark', frames: [0, 1], rate: 8, repeat: -1 },
  { key: 'dashFireBurn', texture: 'dashFire', frames: [0, 1, 2, 1], rate: 9, repeat: -1 },
];
