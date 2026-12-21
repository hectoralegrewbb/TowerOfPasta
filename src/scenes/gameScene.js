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
import { haptics } from '../systems/haptics.js';
import { InputController } from '../systems/inputController.js';
import { touchState } from '../systems/touchState.js';
import { Targeting } from '../systems/targeting.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('game');
  }

  create() {
    this.seed = makeSeed();
    this.rng = new Random(this.seed);
    this.bus = new Phaser.Events.EventEmitter();
    this.floorNumber = 1;
    this.ended = false;
    this.startedAt = this.time.now;

    this.cameras.main.setBackgroundColor(colors.background).setRoundPixels(true);

    this.effects = new Effects(this);
    this.sfx = new Sfx(this);
    const floorPlan = generateFloor(this.rng, this.floorNumber);
    this.world = new FloorBuilder(this).build(this.rng, floorPlan);
    this.createActors();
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
    this.pickups = new Pickups(this, {
      player: this.player,
      effects: this.effects,
      sfx: this.sfx,
      haptics,
      events: this.bus,
      rng: this.rng,
    });
  }

  createColliders() {
    const { physics } = this;
    const { solidLayer, pitLayer, doors } = this.world;
    const enemies = this.combat.enemies;
    physics.add.collider(this.player, solidLayer);
    physics.add.collider(this.player, doors);
    physics.add.collider(this.player, pitLayer, null, () => !this.player.isDashing);
    physics.add.collider(enemies, solidLayer);
    physics.add.collider(enemies, pitLayer);
    physics.add.collider(enemies, doors);
    physics.add.collider(enemies, enemies);
    this.stairs = physics.add.staticGroup();
    physics.add.overlap(this.player, this.stairs, () => this.climbStairs());
  }

  createCrosshair() {
    this.crosshair = this.add.image(0, 0, 'crosshair').setDepth(depths.overlay).setVisible(false);
    this.input.setDefaultCursor('none');
  }

  spawnStairs(x, y) {
    const stairs = this.stairs.create(x, y, 'stairs');
    stairs.body.setSize(18, 18, true); // el cuerpo estatico se calcula antes de animar la escala
    stairs.setDepth(depths.decals + 1).setScale(0);
    stairs.ready = false;
    this.tweens.add({ targets: stairs, scale: 1, duration: 500, ease: 'Back.Out', onComplete: () => {
      stairs.ready = true;
    } });
    this.effects.floatText(x, y - 28, '¡Escalera al piso 2!', '#ffd23f', 8);
  }

  climbStairs() {
    const stairs = this.stairs.getChildren()[0];
    if (this.ended || !stairs || !stairs.ready || this.player.isDead) return;
    this.ended = true;
    this.sfx.play('stairs');
    this.player.body.setVelocity(0, 0);
    this.player.isDead = true; // congela controles
    this.tweens.add({ targets: this.player, x: stairs.x, y: stairs.y + 4, scale: 0.4, alpha: 0, duration: 700 });
    this.time.delayedCall(900, () => this.finish(true));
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

  finish(win) {
    const summary = {
      win,
      floor: this.floorNumber,
      seed: this.seed,
      seconds: Math.round((this.time.now - this.startedAt) / 1000),
      rooms: this.director.stats.roomsCleared,
      kills: this.director.stats.kills,
      coins: this.player.coins,
      items: this.player.inventory.map((item) => item.name),
    };
    this.cameras.main.fadeOut(350, 26, 18, 32);
    this.time.delayedCall(380, () => {
      this.scene.stop('ui');
      this.scene.start('end', summary);
    });
  }

  hudState() {
    const p = this.player;
    return {
      hp: p.stats.hp,
      maxHp: p.stats.maxHp,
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
    this.combat.update(time);
    this.pickups.update();
    this.targeting.update(this.inputController.autoFiring);
    const aim = this.player.isDead ? null : this.inputController.aimPoint();
    this.crosshair.setVisible(Boolean(aim));
    if (aim) this.crosshair.setPosition(Math.round(aim.x), Math.round(aim.y));
  }
}
