// Interfaz: barra superior (vida, propinas, arma, dash, piso), minimapa, barra del jefe,
// avisos de items, carteles y controles tactiles.
import { gameWidth, gameHeight, hudHeight, fontFamily } from '../config/constants.js';
import { TouchControls } from '../systems/touchControls.js';
import { MiniMap } from './miniMap.js';

const textStyle = (size, color = '#fff6e8') => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: 3 });

export class UIScene extends Phaser.Scene {
  constructor() {
    super('ui');
  }

  create({ bus, game }) {
    this.bus = bus;
    this.gameScene = game;
    this.hearts = [];
    this.lastMaxHp = 0;
    this.add.rectangle(0, 0, gameWidth, hudHeight, 0x2b1d2e).setOrigin(0, 0);
    this.add.rectangle(0, hudHeight - 2, gameWidth, 2, 0xc2344a).setOrigin(0, 0);
    this.coinIcon = this.add.image(112, 11, 'coin', 0);
    this.coinText = this.add.text(121, 11, '0', textStyle(8, '#ffd23f')).setOrigin(0, 0.5);
    this.weaponIcon = this.add.image(150, 11, 'iconSarten');
    this.weaponText = this.add.text(161, 11, '', textStyle(8)).setOrigin(0, 0.5);
    this.dashIcon = this.add.image(gameWidth - 104, 11, 'btnDash').setScale(0.75);
    this.floorText = this.add.text(gameWidth - 6, 11, '', textStyle(8, '#ff9f1c')).setOrigin(1, 0.5);
    this.soundIcon = this.add.image(gameWidth - 84, 11, 'speakerOn').setInteractive({ useHandCursor: true });
    this.soundIcon.on('pointerdown', () => this.toggleSound());
    this.input.keyboard.on('keydown-M', () => this.toggleSound());
    this.miniMap = new MiniMap(this, gameWidth - 4, hudHeight + 4);
    this.createBossBar();
    this.touch = new TouchControls(this);
    this.createPortraitHint();
    bus.on('map:update', ({ rooms, current }) => this.miniMap.draw(rooms, current));
    bus.on('boss:hp', ({ name, pct }) => this.showBoss(name, pct));
    bus.on('boss:hide', () => this.bossBar.setVisible(false));
    bus.on('hud:toast', (toast) => this.showToast(toast));
    bus.on('hud:banner', (banner) => this.showBanner(banner));
    bus.on('player:hurt', () => this.flashDamage());
    this.damageFlash = this.add.rectangle(0, 0, gameWidth, gameHeight, 0xe63946, 0).setOrigin(0, 0);
    if (game.director.current) this.miniMap.draw(game.world.rooms, game.director.current);
  }

  toggleSound() {
    this.gameScene.sfx.toggle();
  }

  rebuildHearts(maxHp) {
    this.hearts.forEach((h) => h.destroy());
    this.hearts = [];
    for (let i = 0; i < Math.ceil(maxHp / 2); i += 1) this.hearts.push(this.add.image(10 + i * 11, 11, 'heartFull'));
    this.lastMaxHp = maxHp;
  }

  createBossBar() {
    const y = gameHeight - 14;
    this.bossBar = this.add.container(gameWidth / 2, y).setVisible(false);
    const back = this.add.rectangle(0, 0, 164, 8, 0x2b1d2e).setStrokeStyle(2, 0xfff6e8);
    this.bossFill = this.add.rectangle(-80, 0, 160, 4, 0xe63946).setOrigin(0, 0.5);
    this.bossName = this.add.text(0, -10, '', textStyle(8, '#ffd23f')).setOrigin(0.5);
    this.bossBar.add([back, this.bossFill, this.bossName]);
  }

  showBoss(name, pct) {
    this.bossBar.setVisible(true);
    this.bossName.setText(name);
    this.tweens.add({ targets: this.bossFill, width: 160 * pct, duration: 120 });
  }

  showToast({ title, desc, icon }) {
    if (this.toast) this.toast.destroy();
    const y = hudHeight + 22;
    const box = this.add.container(gameWidth / 2, y - 40);
    const width = Math.max(title.length, desc.length) * 8 + 40;
    box.add(this.add.rectangle(0, 0, width, 30, 0x2b1d2e, 0.92).setStrokeStyle(2, 0xffd23f));
    box.add(this.add.image(-width / 2 + 14, 0, icon));
    box.add(this.add.text(-width / 2 + 26, -6, title, textStyle(8, '#ffd23f')).setOrigin(0, 0.5));
    box.add(this.add.text(-width / 2 + 26, 6, desc, textStyle(8)).setOrigin(0, 0.5));
    this.toast = box;
    this.tweens.add({ targets: box, y, duration: 220, ease: 'Back.Out' });
    this.tweens.add({ targets: box, alpha: 0, delay: 2600, duration: 300, onComplete: () => box.destroy() });
  }

  showBanner({ title, subtitle, danger = false }) {
    const y = hudHeight + 60;
    const titleText = this.add.text(gameWidth / 2, y, title, textStyle(16, danger ? '#ff4d4d' : '#ffd23f')).setOrigin(0.5);
    const subText = this.add.text(gameWidth / 2, y + 18, subtitle, textStyle(8)).setOrigin(0.5);
    [titleText, subText].forEach((t) => {
      t.setScale(0.3).setAlpha(0);
      this.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
      this.tweens.add({ targets: t, alpha: 0, delay: 1700, duration: 400, onComplete: () => t.destroy() });
    });
  }

  flashDamage() {
    this.damageFlash.setAlpha(0.28);
    this.tweens.add({ targets: this.damageFlash, alpha: 0, duration: 260 });
  }

  createPortraitHint() {
    this.portrait = this.add.container(gameWidth / 2, gameHeight / 2).setVisible(false).setDepth(100);
    this.portrait.add(this.add.rectangle(0, 0, gameWidth, gameHeight, 0x2b1d2e, 0.92));
    this.portrait.add(this.add.text(0, 0, 'Girá el celular\npara jugar acostado', { ...textStyle(8), align: 'center', lineSpacing: 6 }).setOrigin(0.5));
  }

  update() {
    const state = this.gameScene.hudState();
    if (state.maxHp !== this.lastMaxHp) this.rebuildHearts(state.maxHp);
    this.hearts.forEach((heart, i) => {
      const value = state.hp - i * 2;
      heart.setTexture(value >= 2 ? 'heartFull' : value === 1 ? 'heartHalf' : 'heartEmpty');
    });
    this.coinIcon.x = 14 + this.hearts.length * 11 + 6;
    this.coinText.x = this.coinIcon.x + 8;
    this.coinText.setText(`${state.coins}`);
    this.weaponIcon.setTexture(state.weapon.icon);
    this.weaponText.setText(state.weapon.name);
    this.dashIcon.setAlpha(state.dashPct >= 1 ? 1 : 0.25 + state.dashPct * 0.35);
    this.floorText.setText(`PISO ${state.floor}/8`);
    this.soundIcon.setTexture(state.sound ? 'speakerOn' : 'speakerOff');
    const portrait = this.touch.visible && window.innerHeight > window.innerWidth;
    this.portrait.setVisible(portrait);
  }
}
