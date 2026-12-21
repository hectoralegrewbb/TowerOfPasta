// Medidas, tiempos y valores de ajuste del juego. Todo lo "tuneable" vive aca.

export const tileSize = 16;
export const roomCols = 22; // incluye paredes
export const roomRows = 13;
export const roomWidth = roomCols * tileSize; // 352
export const roomHeight = roomRows * tileSize; // 208

// La pantalla tiene siempre el alto de un cuarto; el ancho se estira segun el dispositivo
// para ocupar toda la pantalla (celulares apaisados ~2:1). Los costados quedan para los pulgares.
export const gameHeight = roomHeight;
export const minGameWidth = roomWidth;
export const maxGameWidth = 480;
export function computeGameWidth() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const width = Math.round((gameHeight * aspect) / 2) * 2;
  return Math.min(maxGameWidth, Math.max(minGameWidth, width));
}

export const fontFamily = '"Press Start 2P", monospace';

// Huecos de puerta (en tiles locales del cuarto)
export const doorCols = [10, 11]; // puertas de arriba/abajo
export const doorRows = [5, 6, 7]; // puertas de izquierda/derecha

// Indices del tileset generado (ver art/tileArt.js)
export const tiles = {
  floorA: 0,
  floorB: 1,
  floorStain: 2,
  floorCrack: 3,
  wallFace: 4,
  wallCap: 5,
  counter: 6,
  crate: 7,
  pot: 8,
  pit: 9,
  doorway: 10,
  rug: 11,
  pitDeep: 12,
};
export const tileCount = 13;

export const depths = {
  floor: 0,
  pits: 1,
  decals: 2,
  solid: 3,
  shadows: 4,
  actorsBase: 10, // + y del actor
  bullets: 5000,
  effects: 6000,
  overlay: 7000,
};

export const playerTuning = {
  speed: 112,
  maxHp: 6, // medios corazones
  hurtInvulnMs: 900,
  dashSpeed: 330,
  dashMs: 170,
  dashCooldownMs: 620,
  dashPitGraceMs: 420,
  swingCooldownMs: 650,
  swingRadius: 30,
  swingArc: Math.PI * 0.62,
  swingDamage: 2,
  hitbox: { w: 10, h: 8, offsetX: 3, offsetY: 8 },
  iceGrip: 2.6, // sobre hielo la velocidad se acerca a la pedida de a poco (patina)
  frostToFreeze: 3, // copos de escarcha seguidos que te congelan
  frostDecayMs: 2600,
  freezeMs: 900,
};

export const roomTuning = {
  lockMargin: 22, // px desde la pared para considerar que entraste al cuarto
  spawnMinDistance: 80,
  clearDropChance: 0.45,
  cameraPanMs: 260,
};

export const dropTuning = {
  coinChance: 0.38,
  billChance: 0.06,
  heartChance: 0.07,
};

export const colors = {
  background: '#1a1220',
  curtain: 0x1a1220,
};

export const isDebug = () => new URLSearchParams(window.location.search).has('debug');
