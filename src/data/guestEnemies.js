// Comensales nuevos: dos por piso (mas los que salen al partirse). Mismo formato que enemies.js.
// windupMs: cuanto avisa antes de atacar. shotEveryMs: descanso entre ataques.

const guest = (texture, name, data) => ({ name, texture, anim: `${texture}Walk`, contactDamage: 1, windupMs: 500, shotEveryMs: 2300, cost: 2, ...data });

export const guestEnemies = {
  // piso 1
  aceituna: guest('aceituna', 'Aceituna Saltarina', {
    behavior: 'pitSpitter', hp: 3, speed: 0, jumpSpeed: 150, jumpMs: 460, hopEveryMs: 1200, windupMs: 700, shotEveryMs: 1600, shotSpeed: 125, hollowMs: 1900, cost: 1,
    body: { w: 10, h: 8, offsetX: 2, offsetY: 6 }, color: 0x7fae3a,
  }),
  gruyere: guest('gruyere', 'Queso Agujereado', {
    behavior: 'sprinkler', hp: 5, speed: 30, sprayMs: 1500, windupMs: 600, shotEveryMs: 2100, shotSpeed: 66,
    body: { w: 14, h: 9, offsetX: 3, offsetY: 8 }, color: 0xffd86a,
  }),
  // piso 2
  papa: guest('papa', 'Papa Frita', {
    behavior: 'dartThrower', hp: 2, speed: 62, windupMs: 380, shotEveryMs: 1900, shotSpeed: 135, groupSize: 2, cost: 2,
    body: { w: 7, h: 8, offsetX: 2, offsetY: 11 }, color: 0xffcf5a,
  }),
  ajo: guest('ajo', 'Cabeza de Ajo', {
    behavior: 'cloveSower', hp: 5, speed: 32, windupMs: 450, shotEveryMs: 2400, cost: 3,
    body: { w: 13, h: 8, offsetX: 3, offsetY: 11 }, color: 0xfff6e8,
  }),
  dienteAjo: guest('dienteAjo', 'Diente de Ajo', {
    behavior: 'chaser', hp: 1, speed: 74, lungeSpeed: 150, cost: 0,
    body: { w: 7, h: 6, offsetX: 1, offsetY: 4 }, color: 0xfff6e8,
  }),
  // piso 3
  merluza: guest('merluza', 'Merluza Helada', {
    behavior: 'sweeper', hp: 5, speed: 48, dashSpeed: 230, windupMs: 620, shotEveryMs: 1300,
    body: { w: 16, h: 8, offsetX: 4, offsetY: 4 }, color: 0x8ab8d8,
  }),
  palito: guest('palito', 'Palito de Agua', {
    behavior: 'melter', hp: 4, speed: 34, hiddenMs: 900, windupMs: 450, shotEveryMs: 2000, shotSpeed: 95, flakes: 7,
    body: { w: 9, h: 8, offsetX: 2, offsetY: 12 }, color: 0xff5a7a,
  }),
  // piso 4
  churro: guest('churro', 'Churro Relleno', {
    behavior: 'syrupLine', hp: 5, speed: 40, windupMs: 480, shotEveryMs: 2300, shotSpeed: 150,
    body: { w: 7, h: 8, offsetX: 3, offsetY: 14 }, color: 0xb5652a,
  }),
  tortita: guest('tortita', 'Tortita Negra', {
    behavior: 'perimeter', hp: 5, speed: 82, windupMs: 340, shotEveryMs: 1500, shotSpeed: 92,
    body: { w: 13, h: 8, offsetX: 2, offsetY: 7 }, color: 0x4a2a20,
  }),
  // piso 5
  roquefort: guest('roquefort', 'Queso Roquefort', {
    behavior: 'stinker', hp: 7, speed: 30, cloudEveryMs: 520, windupMs: 520, shotEveryMs: 2900, shotSpeed: 48, cost: 3,
    body: { w: 14, h: 8, offsetX: 3, offsetY: 8 }, color: 0x8ac060,
  }),
  champan: guest('champan', 'Champán Agitado', {
    behavior: 'rocketBottle', hp: 4, speed: 38, flySpeed: 165, flyMs: 1300, windupMs: 700, shotEveryMs: 2000,
    body: { w: 8, h: 8, offsetX: 2, offsetY: 16 }, color: 0x2e6a3a,
  }),
  // piso 6
  pickles: guest('pickles', 'Frasco de Pickles', {
    behavior: 'pickleTosser', deathSpill: 'brine', hp: 5, speed: 36, windupMs: 460, shotEveryMs: 2700, shotSpeed: 105,
    body: { w: 12, h: 8, offsetX: 2, offsetY: 12 }, color: 0x4e9a3a,
  }),
  galletita: guest('galletita', 'Galletita de Agua', {
    behavior: 'marcher', hp: 5, speed: 58, turnMs: 850, crumbs: true, shotSpeed: 80, splitInto: 'galletitaMini',
    body: { w: 12, h: 9, offsetX: 3, offsetY: 10 }, color: 0xf0d8a0,
  }),
  galletitaMini: guest('galletitaMini', 'Media Galletita', {
    behavior: 'marcher', hp: 2, speed: 80, turnMs: 520, cost: 0,
    body: { w: 8, h: 7, offsetX: 2, offsetY: 5 }, color: 0xf0d8a0,
  }),
  // piso 7
  provoleta: guest('provoleta', 'Provoleta', {
    behavior: 'cheeseHook', hp: 6, speed: 34, hookSpeed: 210, windupMs: 620, shotEveryMs: 2500, shotSpeed: 85,
    body: { w: 14, h: 8, offsetX: 3, offsetY: 6 }, color: 0xffd86a,
  }),
  choclo: guest('choclo', 'Choclo Pochoclero', {
    behavior: 'popcorn', hp: 5, speed: 36, kernels: 5, windupMs: 600, shotEveryMs: 2800,
    body: { w: 9, h: 8, offsetX: 2, offsetY: 14 }, color: 0xffd23f,
  }),
  // piso 8
  factura: guest('factura', 'Factura Vencida', {
    behavior: 'homingMail', hp: 5, speed: 46, windupMs: 420, shotEveryMs: 2500, shotSpeed: 82,
    body: { w: 11, h: 8, offsetX: 4, offsetY: 11 }, color: 0xfbf1d9,
  }),
  empanada: guest('empanada', 'Empanada Secretaria', {
    behavior: 'typist', hp: 6, speed: 40, letters: 9, windupMs: 480, shotEveryMs: 2300, shotSpeed: 86,
    body: { w: 15, h: 8, offsetX: 3, offsetY: 8 }, color: 0xe0a24a,
  }),
};
