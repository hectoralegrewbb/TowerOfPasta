// Convierte las definiciones de arte en texturas y animaciones de Phaser.
import { PixelCanvas } from './pixelCanvas.js';
import { characterArt, characterAnims } from './characterArt.js';
import { propArt, propAnims } from './propArt.js';
import { iconArt } from './iconArt.js';
import { kitchenArt, kitchenAnims } from './kitchenArt.js';
import { freezerArt, freezerAnims } from './freezerArt.js';
import { drawTile } from './tileArt.js';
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

export function createAllTextures(scene) {
  Object.values(floors).forEach((floor) => registerTileset(scene, floor.tileset, floor.tiles));
  [characterArt, propArt, iconArt, kitchenArt, freezerArt].forEach((set) => {
    Object.entries(set).forEach(([key, def]) => registerSheet(scene, key, def));
  });
  registerAnims(scene, [...characterAnims, ...propAnims, ...kitchenAnims, ...freezerAnims]);
}
