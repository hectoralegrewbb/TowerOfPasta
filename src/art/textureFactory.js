// Convierte las definiciones de arte en texturas y animaciones de Phaser.
import { PixelCanvas } from './pixelCanvas.js';
import { characterArt, characterAnims } from './characterArt.js';
import { propArt, propAnims } from './propArt.js';
import { iconArt } from './iconArt.js';
import { kitchenArt, kitchenAnims } from './kitchenArt.js';
import { freezerArt, freezerAnims } from './freezerArt.js';
import { drawTile } from './tileArt.js';
import { menuArt, menuAnims } from './menuArt.js';
import { introArt, introAnims } from './introArt.js';
import { finaleArt } from './finaleArt.js';
import { itemIconArt, itemIconAnims } from './itemIconArt.js';
import { decorArt, decorAnims } from './decorArt.js';
import { fxArt } from './fxArt.js';
import { bakeryArt, bakeryAnims } from './bakeryArt.js';
import { cellarArt, cellarAnims } from './cellarArt.js';
import { pantryArt, pantryAnims } from './pantryArt.js';
import { terraceArt, terraceAnims } from './terraceArt.js';
import { officeArt, officeAnims } from './officeArt.js';
import { heartItemArt } from './heartItemArt.js';
import { weaponArt } from './weaponArt.js';
import { pantryItemArt } from './pantryItemArt.js';
import { guestArt, guestAnims } from './guestArt.js';
import { hazardArt, hazardAnims } from './hazardArt.js';

// Sets de arte de pisos y escenas nuevas (se agregan aca para que la carga los incluya).
const extraArt = [introArt, finaleArt, itemIconArt, decorArt, fxArt, bakeryArt, cellarArt, pantryArt, terraceArt, officeArt, heartItemArt, weaponArt, pantryItemArt, guestArt, hazardArt];
const extraAnims = [...introAnims, ...bakeryAnims, ...cellarAnims, ...pantryAnims, ...terraceAnims, ...officeAnims, ...itemIconAnims, ...decorAnims, ...guestAnims, ...hazardAnims];
import { tileSize, tileCount } from '../config/constants.js';
import { floors } from '../data/floors.js';

function registerSheet(scene, key, { width, height, frames, draw }) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width * frames, height);
  const ctx = texture.getContext();
  for (let frame = 0; frame < frames; frame += 1) {
    const pc = new PixelCanvas(width, height);
    draw(pc, frame);
    pc.drawTo(ctx, frame * width, 0);
    texture.add(frame, 0, frame * width, 0, width, height);
  }
  texture.refresh();
}

function registerTileset(scene, key, theme) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, tileSize * tileCount, tileSize);
  const ctx = texture.getContext();
  for (let index = 0; index < tileCount; index += 1) {
    const pc = new PixelCanvas(tileSize, tileSize);
    drawTile(pc, index, theme);
    pc.drawTo(ctx, index * tileSize, 0);
    texture.add(index, 0, index * tileSize, 0, tileSize, tileSize);
  }
  texture.refresh();
}

function registerAnims(scene, list) {
  list.forEach(({ key, texture, frames, rate, repeat }) => {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: frames.map((frame) => ({ key: texture, frame })),
      frameRate: rate,
      repeat,
    });
  });
}

// Arte que hace falta para la pantalla de carga (se dibuja antes que todo lo demas).
export function createLoadingTextures(scene) {
  Object.entries(menuArt).forEach(([key, def]) => registerSheet(scene, key, def));
  registerAnims(scene, menuAnims);
}

// Todo el resto, partido en tareas chicas: la pantalla de carga hace unas pocas por cuadro.
export function textureJobs(scene) {
  const jobs = Object.values(floors).map((floor) => () => registerTileset(scene, floor.tileset, floor.tiles));
  [characterArt, propArt, iconArt, kitchenArt, freezerArt, ...extraArt].forEach((set) => {
    Object.entries(set).forEach(([key, def]) => jobs.push(() => registerSheet(scene, key, def)));
  });
  jobs.push(() => registerAnims(scene, [...characterAnims, ...propAnims, ...kitchenAnims, ...freezerAnims, ...extraAnims]));
  return jobs;
}

export function createAllTextures(scene) {
  createLoadingTextures(scene);
  textureJobs(scene).forEach((job) => job());
}
