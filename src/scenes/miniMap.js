// Minimapa: muestra los cuartos visitados y los vecinos vistos, con iconos de tienda/armario/jefe.
const cellW = 9;
const cellH = 6;
const gap = 2;
const span = 2; // cuartos visibles hacia cada lado del actual

const typeColor = {
  shop: 0xffd23f,
  closet: 0x5bd16a,
  boss: 0xe63946,
  start: 0x8ecae6,
  secret: 0x9b5de5,
};

export class MiniMap {
  constructor(scene, rightX, topY) {
    this.scene = scene;
    this.rightX = rightX;
    this.topY = topY;
    this.graphics = scene.add.graphics();
    this.last = null;
  }

  moveTo(rightX, topY) {
    this.rightX = rightX;
    this.topY = topY;
    if (this.last) this.draw(this.last.rooms, this.last.current);
  }

  draw(rooms, current) {
    this.last = { rooms, current };
    const g = this.graphics;
    g.clear();
    const size = span * 2 + 1;
    const width = size * (cellW + gap) + gap;
    const height = size * (cellH + gap) + gap;
    const left = this.rightX - width;
    g.fillStyle(0x2b1d2e, 0.6).fillRect(left, this.topY, width, height);
    rooms.forEach((room) => {
      if (!room.visited && !room.seen) return;
      const dx = room.gx - current.gx;
      const dy = room.gy - current.gy;
      if (Math.abs(dx) > span || Math.abs(dy) > span) return;
      const x = left + gap + (dx + span) * (cellW + gap);
      const y = this.topY + gap + (dy + span) * (cellH + gap);
      const isCurrent = room === current;
      const base = room.visited ? 0xe9c98a : 0x6c7686;
      g.fillStyle(isCurrent ? 0xfff6e8 : base, room.visited ? 1 : 0.7).fillRect(x, y, cellW, cellH);
      const mark = typeColor[room.type];
      if (mark && room.type !== 'start') g.fillStyle(mark, 1).fillRect(x + 3, y + 1, 3, 4);
      if (isCurrent) g.lineStyle(1, 0xff9f1c, 1).strokeRect(x - 0.5, y - 0.5, cellW + 1, cellH + 1);
    });
  }
}
