// Director de cuartos: detecta en que cuarto estas, mueve la camara, traba puertas,
// hace aparecer enemigos, abre todo al limpiar y reparte premios. Tambien arma tienda y armario.
import { roomWidth, roomHeight, tileSize, roomTuning, dropTuning, depths, fontFamily } from '../config/constants.js';
import { roomTypes } from './floorGenerator.js';
import { setDoorsClosed } from './floorBuilder.js';
import { enemies as enemyDefs, roomBudget } from '../data/enemies.js';
import { Enemy } from '../entities/enemy.js';
import { pixelUpper } from '../core/pixelText.js';
import { BarrelRoller } from '../systems/barrelRoller.js';
import { Wind } from '../systems/wind.js';
import { StampDrops } from '../systems/stampDrops.js';
import { items } from '../data/items.js';
import { Reinforcements } from './reinforcements.js';

export class RoomDirector {
  constructor(scene, world, services) {
    this.scene = scene;
    this.world = world;
    this.s = services;
    this.current = null;
    this.locked = false;
    this.stats = { roomsCleared: 0, kills: 0 };
    this.enemyCtx = {
      player: services.player,
      combat: services.combat,
      effects: services.effects,
      sfx: services.sfx,
      events: services.events,
      hazards: services.hazards,
      telegraphs: services.telegraphs,
      pickups: services.pickups,
      spawnMinion: (id, x, y) => this.spawnEnemy(enemyDefs[id], x, y, 150),
      countMinions: () => this.aliveEnemies().filter((e) => !e.def.isBoss).length,
      killMinions: () => this.aliveEnemies().filter((e) => !e.def.isBoss).forEach((e) => {
        e.quiet = true; // al morir el jefe sus ayudantes se van sin partirse ni largar balas
        e.die();
      }),
    };
    services.events.on('enemy:killed', (enemy) => this.onEnemyKilled(enemy));
    this.roller = new BarrelRoller(scene, { world, combat: services.combat, sfx: services.sfx, player: services.player });
    this.wind = new Wind(scene, services.player, services.sfx);
    this.stamps = new StampDrops(scene, services);
    this.backup = new Reinforcements(this, { rng: services.rng, telegraphs: services.telegraphs, effects: services.effects, sfx: services.sfx, enemyDefs });
  }

  get startRoom() {
    return this.world.rooms.find((r) => r.type === roomTypes.start);
  }

  aliveEnemies() {
    return this.current && this.current.enemies ? this.current.enemies.filter((e) => !e.isDead) : [];
  }

  roomUnderPlayer() {
    const p = this.s.player;
    return this.world.roomAt(Math.floor(p.centerX / roomWidth), Math.floor(p.centerY / roomHeight));
  }

  start() {
    this.enterRoom(this.startRoom, true);
    this.s.events.emit('hud:banner', { title: `PISO ${this.world.plan.floorNumber}`, subtitle: this.s.theme.name });
  }

  update(time, delta) {
    const room = this.roomUnderPlayer();
    if (room && room !== this.current) this.enterRoom(room, false);
    const r = this.current;
    if (!r) return;
    const combatRoom = r.type === roomTypes.enemy || r.type === roomTypes.boss;
    if (combatRoom && !r.cleared && !this.locked && this.playerInside(r)) this.lock(r);
    if (r.enemies) r.enemies.forEach((e) => e.update(time, delta));
    const rolling = this.s.theme.rollingBarrels;
    if (rolling && this.locked && r.type === roomTypes.enemy) this.roller.update(r, time, rolling.everyMs);
    const wind = this.s.theme.wind;
    if (wind && this.locked) this.wind.update(r, time, wind);
    const stamps = this.s.theme.stampDrops;
    if (stamps && this.locked && r.type === roomTypes.enemy) this.stamps.update(r, time, stamps);
    if (this.locked && r.spawned) this.backup.update(r, time);
    if (this.locked && r.spawned && this.aliveEnemies().length === 0 && !this.backup.pending(r)) this.clear(r);
  }

  playerInside(room) {
    const p = this.s.player;
    const m = roomTuning.lockMargin;
    const lx = p.centerX - room.originX;
    const ly = p.centerY - room.originY;
    return lx > m && ly > m && lx < roomWidth - m && ly < roomHeight - m;
  }

  enterRoom(room, instant) {
    this.current = room;
    const cam = this.scene.cameras.main;
    const { x, y } = this.cameraTarget(room);
    this.scene.tweens.killTweensOf(cam);
    if (instant) cam.setScroll(x, y);
    else this.scene.tweens.add({ targets: cam, scrollX: x, scrollY: y, duration: roomTuning.cameraPanMs, ease: 'Sine.Out' });
    room.visited = true;
    room.neighbors.forEach((n) => {
      n.seen = true;
    });
    if (!room.populated) this.populate(room);
    this.s.events.emit('map:update', { rooms: this.world.rooms, current: room });
    this.s.events.emit('room:entered', room);
  }

  // El cuarto va centrado; si la pantalla es mas ancha, los costados los tapa la interfaz.
  cameraTarget(room) {
    const cam = this.scene.cameras.main;
    return { x: room.originX - Math.round((cam.width - roomWidth) / 2), y: room.originY - Math.round((cam.height - roomHeight) / 2) };
  }

  recenter() {
    if (!this.current) return;
    const { x, y } = this.cameraTarget(this.current);
    this.scene.tweens.killTweensOf(this.scene.cameras.main);
    this.scene.cameras.main.setScroll(x, y);
  }

  populate(room) {
    room.populated = true;
    const cx = room.originX + roomWidth / 2;
    if (room.type === roomTypes.start) this.populateStart(room, cx);
    if (room.type === roomTypes.shop) this.populateShop(room, cx);
    if (room.type === roomTypes.closet) this.s.pickups.spawnCloset(cx, room.originY + 2.5 * tileSize + 4);
    if (room.type === roomTypes.secret) this.populateSecret(room, cx);
    if (room.type !== roomTypes.enemy && room.type !== roomTypes.boss) room.cleared = true;
    if (room.type === roomTypes.boss) {
      this.s.events.emit('hud:banner', { title: this.s.theme.bossTitle, subtitle: 'Jefe del piso', danger: true });
    }
  }

  floorText(x, y, text, color = '#a85a4a', size = 8) {
    return this.scene.add
      .text(x, y, text, { fontFamily, fontSize: `${size}px`, color, align: 'center', lineSpacing: 4 })
      .setOrigin(0.5)
      .setDepth(depths.decals);
  }

  populateStart(room, cx) {
    if (this.world.plan.floorNumber > 1) {
      this.populateArrival(room, cx);
      return;
    }
    this.scene.add
      .text(cx, room.originY + 1.9 * tileSize, 'FETUCHINNI MAMMA MIA', { fontFamily, fontSize: '8px', color: '#ffd23f', stroke: '#2b1d2e', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(depths.decals);
    const hint = this.s.usingTouch() ? 'Tocá un enemigo para marcarlo' : 'WASD: mover   Mouse: apuntar y tirar';
    const hint2 = this.s.usingTouch() ? 'Botón grande: dispara al más cercano' : 'Espacio: dash · Click der: sartenazo';
    this.floorText(cx, room.originY + 9.6 * tileSize, hint);
    this.floorText(cx, room.originY + 10.6 * tileSize, hint2);
    this.floorText(cx, room.originY + 3.6 * tileSize, 'CERRADO SIN AVISO.\nATTE: DON MARTINO', '#c2344a');
  }

  // Llegada a un piso nuevo: se ve la escalera por la que subiste y el nombre del piso.
  populateArrival(room, cx) {
    const { theme } = this.s;
    this.scene.add.image(cx, room.originY + 3 * tileSize, 'stairs').setDepth(depths.decals).setAlpha(0.85);
    this.floorText(cx, room.originY + 9.8 * tileSize, `PISO ${this.world.plan.floorNumber}: ${pixelUpper(theme.name)}`, '#2253b8');
    this.floorText(cx, room.originY + 10.8 * tileSize, 'No hay vuelta atrás', '#6c7686');
  }

  // Premio del cuarto secreto: despensa (item gratis), caja chica de Martino o rincon de la Nonna.
  populateSecret(room, cx) {
    const { pickups, rng } = this.s;
    const cy = room.originY + 6.5 * tileSize;
    const roll = rng.next();
    if (roll < 0.5) {
      this.floorText(cx, room.originY + 2.4 * tileSize, 'DESPENSA SECRETA', '#9b5de5');
      pickups.spawnItem(pickups.drawItem(), cx, cy);
      for (let i = 0; i < 3; i += 1) pickups.spawnLoot('coin', cx - 24 + i * 24, cy + 30, cx, cy);
    } else if (roll < 0.8) {
      this.floorText(cx, room.originY + 2.4 * tileSize, 'CAJA CHICA DE MARTINO', '#9b5de5');
      for (let i = 0; i < 2; i += 1) pickups.spawnLoot('bill', cx - 14 + i * 28, cy, cx, cy);
      for (let i = 0; i < 4; i += 1) pickups.spawnLoot('coin', cx - 36 + i * 24, cy + 28, cx, cy);
    } else {
      this.floorText(cx, room.originY + 2.4 * tileSize, 'RINCON DE LA NONNA', '#9b5de5');
      for (let i = 0; i < 2; i += 1) pickups.spawnLoot('heart', cx - 14 + i * 28, cy, cx, cy);
      for (let i = 0; i < 2; i += 1) pickups.spawnLoot('coin', cx - 12 + i * 24, cy + 28, cx, cy);
    }
  }

  populateShop(room, cx) {
    const nonna = this.scene.add.sprite(cx, room.originY + 3.2 * tileSize, 'nonna').setOrigin(0.5, 1).play('nonnaIdle');
    nonna.setDepth(depths.actorsBase + nonna.y);
    this.scene.add.image(cx, nonna.y, 'shadow').setDepth(depths.shadows);
    this.s.effects.floatText(cx, nonna.y - 26, '¡Mangia! ¿Qué llevás?', '#fff6e8', 8);
    const y = room.originY + 7 * tileSize;
    const offers = [this.s.pickups.drawItem(), this.s.pickups.drawItem(), 'fideos'];
    offers.forEach((id, i) => this.s.pickups.spawnItem(id, cx + (i - 1) * 4 * tileSize, y, items[id].price));
  }

  lock(room) {
    this.locked = true;
    setDoorsClosed(room, true);
    this.s.sfx.play('doorClose');
    this.s.haptics.play('doorClose');
    this.s.effects.shake(0.004, 120);
    this.spawnWave(room);
    this.s.events.emit('room:locked', room);
  }

  spawnWave(room) {
    room.enemies = [];
    const cx = room.originX + roomWidth / 2;
    const cy = room.originY + roomHeight / 2;
    if (room.type === roomTypes.boss) {
      const boss = this.spawnEnemy(enemyDefs[this.s.theme.boss], cx, cy - 10, 700);
      this.s.sfx.play('bossRoar');
      this.s.events.emit('boss:hp', { name: boss.def.name, pct: 1 });
    } else {
      const picks = this.chooseEnemies();
      this.backup.plan(room, this.world.plan.floorNumber, this.scene.time.now);
      const spots = this.spawnSpots(room, picks.length);
      picks.forEach((id, i) => {
        const def = enemyDefs[id];
        const [x, y] = spots[i];
        // los que vienen en grupo (noquis) aparecen juntitos en el mismo lugar
        const count = def.groupSize || 1;
        for (let k = 0; k < count; k += 1) this.spawnEnemy(def, x + (k - (count - 1) / 2) * 12, y + (k % 2) * 6);
      });
    }
    room.spawned = true;
  }

  // points: cuanto "cuesta" la tanda (por defecto, el presupuesto del piso).
  chooseEnemies(points = null) {
    const rng = this.s.rng;
    const budget = roomBudget(this.world.plan.floorNumber);
    if (points === null) points = rng.int(budget.min, budget.max);
    const pool = this.s.theme.enemyPool;
    const picks = [];
    while (points > 0 && picks.length < budget.maxCount) {
      const options = pool.filter((id) => enemyDefs[id].cost <= points);
      if (!options.length) break;
      const id = rng.pick(options);
      picks.push(id);
      points -= enemyDefs[id].cost;
    }
    return picks;
  }

  spawnSpots(room, count) {
    const p = this.s.player;
    const rng = this.s.rng;
    const cells = room.layout.openCells
      .map(([x, y]) => [room.originX + (x + 0.5) * tileSize, room.originY + (y + 1) * tileSize])
      .filter(([x, y]) => Phaser.Math.Distance.Between(x, y, p.centerX, p.centerY) >= roomTuning.spawnMinDistance);
    return rng.shuffle(cells).slice(0, count);
  }

  spawnEnemy(def, x, y, delay = 0) {
    const room = this.current;
    const enemy = new Enemy(this.scene, x, y, def, this.enemyCtx);
    enemy.awakeAt += delay;
    this.s.effects.poof(x, y - 6);
    room.enemies = room.enemies || [];
    room.enemies.push(enemy);
    return enemy;
  }

  onEnemyKilled(enemy) {
    this.stats.kills += 1;
    if (enemy.def.isBoss || enemy.noLoot) return;
    const rng = this.s.rng;
    const roll = rng.next();
    let kind = null;
    if (roll < dropTuning.billChance) kind = 'bill';
    else if (roll < dropTuning.billChance + dropTuning.heartChance) kind = 'heart';
    else if (roll < dropTuning.billChance + dropTuning.heartChance + dropTuning.coinChance) kind = 'coin';
    if (kind) this.s.pickups.spawnLoot(kind, enemy.x, enemy.y - 4);
  }

  clear(room) {
    this.locked = false;
    room.cleared = true;
    this.stats.roomsCleared += 1;
    setDoorsClosed(room, false);
    this.s.combat.clearEnemyBullets();
    this.s.telegraphs.clear();
    this.roller.reset();
    this.wind.reset();
    this.stamps.reset();
    this.s.sfx.play(room.type === roomTypes.boss ? 'bossClear' : 'clear');
    this.s.haptics.play('clear');
    this.s.events.emit('room:cleared', room);
    const cx = room.originX + roomWidth / 2;
    const cy = room.originY + roomHeight / 2;
    if (room.type === roomTypes.boss) {
      this.s.events.emit('boss:hide');
      this.s.haptics.play('bossDie');
      this.s.effects.shake(0.015, 400);
      for (let i = 0; i < 3; i += 1) this.s.pickups.spawnLoot('bill', cx - 20 + i * 20, cy + 30, cx, cy);
      this.s.spawnStairs(cx, cy);
    } else {
      this.s.effects.floatText(cx, cy - 20, '¡LIMPIO!', '#a6f08f', 16);
      if (this.s.rng.chance(roomTuning.clearDropChance)) {
        this.s.pickups.spawnLoot(this.s.rng.chance(0.25) ? 'heart' : 'coin', cx, cy, cx, cy);
      }
    }
    this.s.events.emit('map:update', { rooms: this.world.rooms, current: room });
  }
}
