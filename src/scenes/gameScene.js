// Escena de juego: arma el piso, conecta sistemas y corre el loop. Cada sistema hace una sola cosa.
import { roomWidth, roomHeight, colors, depths } from '../config/constants.js';
import { Random, makeSeed } from '../core/random.js';
import { generateFloor } from '../world/floorGenerator.js';
import { FloorBuilder } from '../world/floorBuilder.js';
import { RoomDirector } from '../world/roomDirector.js';
import { Player } from '../entities/player.js';
import { Combat } from '../systems/combat.js';
import { Effects } from '../systems/effects.js';
import { Pickups } from '../systems/pickups.js';
import { Sfx } from '../systems/sfx.js';
import { FloorMusic, stopSong } from '../systems/music.js';
import { haptics } from '../systems/haptics.js';
import { InputController } from '../systems/inputController.js';
import { touchState } from '../systems/touchState.js';
import { Hazards } from '../systems/hazards.js';
import { floors, lastFloor } from '../data/floors.js';
import { items } from '../data/items.js';
import { Targeting } from '../systems/targeting.js';
import { Telegraphs } from '../systems/telegraphs.js';
import { Perks } from '../systems/perks.js';
import { Backpack } from '../systems/backpack.js';
import { SecretRooms } from '../world/secretRooms.js';
import { decorateRooms } from '../world/roomDecor.js';
import { Ambient } from '../systems/ambient.js';
import { RoomLife } from '../systems/roomLife.js';
import { AskOnTouch } from '../systems/askOnTouch.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('game');
  }

  // data.floor: piso a armar (1 por defecto). data.carry: lo que el cocinero trae del piso anterior.
  create(data = {}) {
    const carry = data.carry || null;
    this.floorNumber = data.floor || 1;
    this.theme = floors[this.floorNumber];
    this.seed = carry ? carry.seed : makeSeed();
    this.rng = new Random(this.seed + (this.floorNumber - 1) * 104729); // cada piso, su propia semilla
    this.bus = new Phaser.Events.EventEmitter();
    this.ended = false;
    this.startedAt = carry ? carry.startedAt : this.time.now;

    this.cameras.main.setBackgroundColor(colors.background).setRoundPixels(true);
    this.physics.world.resume(); // por si el piso anterior termino en medio de una micro pausa

    this.asks = new AskOnTouch(this, this.bus); // preguntar antes de subir o comprar
    this.effects = new Effects(this);
    this.sfx = new Sfx(this, { boss: this.theme.boss });
    this.floorMusic = new FloorMusic(this, this.bus, this.floorNumber, this.theme.finalFloor);
    const floorPlan = generateFloor(this.rng, this.floorNumber);
    this.world = new FloorBuilder(this).build(this.rng, floorPlan, this.theme);
    this.roomLife = new RoomLife(this, this.world, this.theme);
    decorateRooms(this, this.world, this.theme, this.rng, this.roomLife);
    this.ambient = new Ambient(this, this.theme.ambient);
    this.createActors();
    this.placeFloorIce();
    if (carry) this.applyCarry(carry);
    this.perks = new Perks(this, { player: this.player, combat: this.combat, effects: this.effects, sfx: this.sfx, events: this.bus, pickups: this.pickups });
    this.createColliders();
    this.director = new RoomDirector(this, this.world, {
      player: this.player,
      combat: this.combat,
      pickups: this.pickups,
      effects: this.effects,
      sfx: this.sfx,
      haptics,
      events: this.bus,
      rng: this.rng,
      usingTouch: () => touchState.active,
      spawnStairs: (x, y) => this.spawnStairs(x, y),
      theme: this.theme,
      hazards: this.hazards,
      telegraphs: this.telegraphs,
    });
    if (carry) Object.assign(this.director.stats, carry.totals);
    this.backpack = new Backpack({ player: this.player, pickups: this.pickups, director: this.director, asks: this.asks, effects: this.effects, sfx: this.sfx, events: this.bus });
    this.secrets = new SecretRooms(this, this.world, {
      events: this.bus,
      effects: this.effects,
      sfx: this.sfx,
      haptics,
      director: () => this.director,
    });
    this.inputController = new InputController(this);
    this.targeting = new Targeting(this, this.director, this.player);
    this.inputController.targeting = this.targeting;
    this.createCrosshair();
    this.bus.on('player:dead', () => this.onPlayerDead());
    const onResize = (size) => {
      this.cameras.main.setSize(size.width, size.height);
      this.director.recenter();
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));
    this.scene.launch('ui', { bus: this.bus, game: this });
    this.director.start();
    this.cameras.main.fadeIn(300, 26, 18, 32);
  }

  createActors() {
    const start = this.world.rooms.find((r) => r.type === 'start');
    const x = start.originX + roomWidth / 2;
    const y = start.originY + roomHeight / 2 + 26;
    this.combat = new Combat(this, { effects: this.effects, sfx: this.sfx, haptics, events: this.bus });
    this.player = new Player(this, x, y, {
      combat: this.combat,
      effects: this.effects,
      sfx: this.sfx,
      haptics,
      pitLayer: this.world.pitLayer,
      events: this.bus,
    });
    this.combat.attach(this.world, this.player);
    this.hazards = new Hazards(this, this.player, { onHurt: () => this.combat.onPlayerHurt() });
    this.telegraphs = new Telegraphs(this);
    this.pickups = new Pickups(this, {
      player: this.player,
      effects: this.effects,
      sfx: this.sfx,
      haptics,
      events: this.bus,
      rng: this.rng,
      world: this.world,
      asks: this.asks,
    });
  }

  // Peligros fijos del piso en los cuartos de pelea (lejos de las puertas y del centro de entrada):
  // piso 3 charcos de hielo, piso 4 rejillas del horno.
  placeFloorIce() {
    const place = (spec, make) => {
      if (!spec) return;
      this.world.rooms.filter((r) => r.type === 'enemy' || r.type === 'boss').forEach((room) => {
        const cells = room.layout.openCells.filter(([x, y]) => x > 3 && x < 18 && y > 2 && y < 10 && !(x > 8 && x < 13 && y > 4 && y < 8));
        const count = room.type === 'boss' ? spec.max : this.rng.int(spec.min, spec.max);
        this.rng.shuffle(cells).slice(0, count).forEach(([x, y]) => make(room.originX + (x + 0.5) * 16, room.originY + (y + 0.5) * 16));
      });
    };
    place(this.theme.icePatches, (x, y) => this.hazards.ice(x, y, { permanent: true }));
    place(this.theme.heatVents, (x, y) => this.hazards.vent(x, y));
    place(this.theme.mouseTraps, (x, y) => this.hazards.trap(x, y));
  }

  createColliders() {
    const { physics } = this;
    const { solidLayer, pitLayer, doors } = this.world;
    const enemies = this.combat.enemies;
    physics.add.collider(this.player, solidLayer);
    physics.add.collider(this.player, doors);
    physics.add.collider(this.player, pitLayer, null, () => !this.player.isDashing);
    physics.add.collider(enemies, solidLayer);
    physics.add.collider(enemies, pitLayer, null, (enemy) => !enemy.def.flying); // los que vuelan cruzan pozos
    physics.add.collider(enemies, doors);
    physics.add.collider(enemies, enemies);
    this.stairs = physics.add.staticGroup();
    physics.add.overlap(this.player, this.stairs, () => this.askClimb());
  }

  createCrosshair() {
    this.crosshair = this.add.image(0, 0, 'crosshair').setDepth(depths.overlay).setVisible(false);
    this.input.setDefaultCursor('none');
  }

  spawnStairs(x, y) {
    if (this.theme.finalFloor) {
      // ultimo piso: no hay escalera, se termina el juego con el final
      this.effects.floatText(x, y - 28, '¡GANASTE!', '#ffd23f', 16);
      this.ended = true;
      this.player.body.setVelocity(0, 0);
      this.player.isDead = true; // congela controles mientras festeja
      this.time.delayedCall(2200, () => this.finish(true, 'finale'));
      return;
    }
    const stairs = this.stairs.create(x, y, 'stairs');
    stairs.body.setSize(18, 18, true); // el cuerpo estatico se calcula antes de animar la escala
    stairs.setDepth(depths.decals + 1).setScale(0);
    stairs.ready = false;
    this.tweens.add({ targets: stairs, scale: 1, duration: 500, ease: 'Back.Out', onComplete: () => {
      stairs.ready = true;
    } });
    this.effects.floatText(x, y - 28, `¡Escalera al piso ${this.floorNumber + 1}!`, '#ffd23f', 8);
  }

  // Parado en la escalera: pregunta si subir (no sube sola).
  askClimb() {
    const stairs = this.stairs.getChildren()[0];
    if (this.ended || !stairs || !stairs.ready || this.player.isDead) return;
    this.asks.touch({ id: 'stairs', title: `¿Subir al piso ${this.floorNumber + 1}?`, yes: 'SUBIR', no: 'TODAVÍA NO', onYes: () => this.climbStairs() });
  }

  climbStairs() {
    const stairs = this.stairs.getChildren()[0];
    if (this.ended || !stairs || !stairs.ready || this.player.isDead) return;
    this.ended = true;
    this.sfx.play('stairs');
    stopSong(this, 0.8);
    this.player.body.setVelocity(0, 0);
    this.player.isDead = true; // congela controles
    this.player.isClimbing = true;
    this.tweens.add({ targets: this.player, x: stairs.x, y: stairs.y + 4, scale: 0.4, alpha: 0, duration: 700 });
    this.time.delayedCall(900, () => (this.floorNumber < lastFloor ? this.nextFloor() : this.finish(true)));
  }

  // Sube de piso: se arma el siguiente con la misma partida (vida, propinas, arma e items).
  nextFloor() {
    const p = this.player;
    const carry = {
      seed: this.seed,
      startedAt: this.startedAt,
      stats: { ...p.stats },
      coins: p.coins,
      weaponId: p.weaponId,
      inventory: p.inventory.map((item) => Object.keys(items).find((id) => items[id] === item)),
      usedItems: [...this.pickups.usedItems],
      tasted: [...p.tasted],
      totals: { ...this.director.stats },
    };
    this.cameras.main.fadeOut(350, 26, 18, 32);
    this.time.delayedCall(380, () => {
      this.scene.stop('ui');
      // escena corta de la escalera hacia el piso nuevo; despues arranca el piso con lo que traes
      this.scene.start('climb', { floor: this.floorNumber + 1, carry });
    });
  }

  applyCarry(carry) {
    const p = this.player;
    Object.assign(p.stats, carry.stats);
    if (p.stats.floorHeal) p.stats.hp = p.stats.maxHp; // sinergia almuerzo de domingo
    p.coins = carry.coins;
    p.weaponId = carry.weaponId;
    p.inventory = carry.inventory.filter(Boolean).map((id) => items[id]);
    p.tasted = new Set(carry.tasted);
    this.pickups.usedItems = new Set(carry.usedItems);
  }

  onPlayerDead() {
    if (this.ended) return;
    this.ended = true;
    this.sfx.play('death');
    haptics.play('death');
    this.effects.shake(0.012, 300);
    this.effects.burst(this.player.centerX, this.player.centerY, 0xfff6e8, 20);
    this.tweens.add({ targets: this.player, angle: 360, scale: 0.6, duration: 700, ease: 'Cubic.In' });
    this.time.delayedCall(1300, () => this.finish(false));
  }

  finish(win, sceneKey = 'end') {
    const summary = {
      win,
      floor: this.floorNumber,
      seed: this.seed,
      seconds: Math.round((this.time.now - this.startedAt) / 1000),
      rooms: this.director.stats.roomsCleared,
      kills: this.director.stats.kills,
      coins: this.player.coins,
      items: this.player.inventory.map((item) => item.name),
      icons: this.player.inventory.map((item) => item.icon),
      synergies: (this.player.stats.synergies || []).length,
    };
    this.cameras.main.fadeOut(350, 26, 18, 32);
    this.time.delayedCall(380, () => {
      this.scene.stop('ui');
      this.scene.start(sceneKey, summary);
    });
  }

  hudState() {
    const p = this.player;
    return {
      hp: p.stats.hp,
      maxHp: p.stats.maxHp,
      armor: p.stats.armor || 0,
      coins: p.coins,
      weapon: p.weapon,
      dashPct: p.dashCooldownPct(this.time.now),
      swingPct: p.swingCooldownPct(this.time.now),
      floor: this.floorNumber,
      sound: this.sfx.enabled,
    };
  }

  update(time, delta) {
    this.inputController.update();
    this.player.update(this.inputController, time);
    this.director.update(time, delta);
    this.combat.update(time, delta);
    this.pickups.update();
    this.perks.update(time, delta);
    this.secrets.update(time);
    this.ambient.update(this.director.current, delta);
    this.roomLife.update(this.director.current, this.player, time);
    this.hazards.update(time);
    this.asks.update(time);
    this.targeting.update(this.inputController.autoFiring);
    const aim = this.player.isDead ? null : this.inputController.aimPoint();
    this.crosshair.setVisible(Boolean(aim));
    if (aim) this.crosshair.setPosition(Math.round(aim.x), Math.round(aim.y));
  }
}
