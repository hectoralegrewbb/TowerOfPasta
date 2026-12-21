// Construye el piso en Phaser: un tilemap grande con tres capas (piso, pozos, solidos)
// y las puertas de cada cuarto como cuerpos estaticos que se abren y cierran.
import { tileSize, roomCols, roomRows, roomWidth, roomHeight, depths, tiles } from '../config/constants.js';
import { buildRoomLayout } from './roomLayout.js';
import { roomTypes } from './floorGenerator.js';

// Centro de cada puerta: entre las columnas 10-11 y en la fila 6 (ver doorCols/doorRows).
const doorPlacement = {
  up: { texture: 'doorH', x: 11 * tileSize, y: tileSize / 2, flipX: false, flipY: false },
  down: { texture: 'doorH', x: 11 * tileSize, y: roomHeight - tileSize / 2, flipX: false, flipY: true },
  left: { texture: 'doorV', x: tileSize / 2, y: 6.5 * tileSize, flipX: false, flipY: false },
  right: { texture: 'doorV', x: roomWidth - tileSize / 2, y: 6.5 * tileSize, flipX: true, flipY: false },
};

const neighborOffset = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class FloorBuilder {
  constructor(scene) {
    this.scene = scene;
  }

  build(rng, floorPlan, theme) {
    const { scene } = this;
    const widthTiles = floorPlan.cols * roomCols;
    const heightTiles = floorPlan.rows * roomRows;
    const map = scene.make.tilemap({ tileWidth: tileSize, tileHeight: tileSize, width: widthTiles, height: heightTiles });
    const tileset = map.addTilesetImage(theme.tileset, theme.tileset, tileSize, tileSize, 0, 0);
    const floorLayer = map.createBlankLayer('floor', tileset).setDepth(depths.floor);
    const pitLayer = map.createBlankLayer('pits', tileset).setDepth(depths.pits);
    const solidLayer = map.createBlankLayer('solid', tileset).setDepth(depths.solid);
    const doors = scene.physics.add.staticGroup();
    const roomAt = new Map();

    floorPlan.rooms.forEach((room) => {
      room.originX = room.gx * roomWidth;
      room.originY = room.gy * roomHeight;
      room.layout = buildRoomLayout(rng, room);
      roomAt.set(`${room.gx},${room.gy}`, room);
      this.paintRoom(room, floorLayer, pitLayer, solidLayer);
    });

    floorPlan.rooms.forEach((room) => {
      room.doorSprites = this.createDoors(room, doors, roomAt);
      room.neighbors = Object.entries(room.doors)
        .filter(([, has]) => has)
        .map(([dir]) => roomAt.get(`${room.gx + neighborOffset[dir][0]},${room.gy + neighborOffset[dir][1]}`));
    });

    solidLayer.setCollisionByExclusion([-1]);
    pitLayer.setCollisionByExclusion([-1]);
    scene.physics.world.setBounds(0, 0, widthTiles * tileSize, heightTiles * tileSize);

    return {
      map,
      floorLayer,
      pitLayer,
      solidLayer,
      doors,
      rooms: floorPlan.rooms,
      roomAt: (gx, gy) => roomAt.get(`${gx},${gy}`),
      plan: floorPlan,
    };
  }

  paintRoom(room, floorLayer, pitLayer, solidLayer) {
    const { layout } = room;
    const ox = room.gx * roomCols;
    const oy = room.gy * roomRows;
    for (let y = 0; y < roomRows; y += 1) {
      for (let x = 0; x < roomCols; x += 1) {
        floorLayer.putTileAt(layout.floor[y][x], ox + x, oy + y);
        if (layout.pit[y][x]) {
          const pitAbove = y > 0 && layout.pit[y - 1][x];
          pitLayer.putTileAt(pitAbove ? tiles.pitDeep : tiles.pit, ox + x, oy + y);
        }
        if (layout.solid[y][x] >= 0) solidLayer.putTileAt(layout.solid[y][x], ox + x, oy + y);
      }
    }
  }

  createDoors(room, doors, roomAt) {
    const sprites = [];
    if (room.type === roomTypes.secret) return sprites; // el secreto no tiene puerta: es un boquete
    Object.entries(room.doors).forEach(([dir, has]) => {
      if (!has) return;
      const place = doorPlacement[dir];
      const [dx, dy] = neighborOffset[dir];
      const other = roomAt.get(`${room.gx + dx},${room.gy + dy}`);
      const isBoss = room.type === roomTypes.boss || (other && other.type === roomTypes.boss);
      const texture = isBoss ? `${place.texture}Boss` : place.texture;
      const door = doors.create(room.originX + place.x, room.originY + place.y, texture, 1);
      door.setFlip(place.flipX, place.flipY).setDepth(depths.solid + 1);
      door.body.enable = false;
      door.refreshBody();
      sprites.push(door);
    });
    return sprites;
  }
}

export function setDoorsClosed(room, closed) {
  room.doorSprites.forEach((door) => {
    door.setFrame(closed ? 0 : 1);
    door.body.enable = closed;
    if (closed) door.refreshBody();
  });
}
