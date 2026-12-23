// Interfaz sobre el juego, anclada a las esquinas de la pantalla para aprovecharla entera:
// arriba a la izquierda vida, propinas y piso; arriba a la derecha arma, opciones y minimapa.
// Los costados que sobran al lado del cuarto se tapan con "cortinas" donde van los pulgares.
import { roomWidth, fontFamily, colors } from '../config/constants.js';
import { TouchControls } from '../systems/touchControls.js';
import { MiniMap } from './miniMap.js';
import { PromptBox } from './promptBox.js';
import { BackpackPanel } from './backpackPanel.js';
import { uiBlock } from '../systems/uiBlock.js';

const textStyle = (size, color = '#fff6e8') => ({ fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: 3 });
const margin = 5;

export class UIScene extends Phaser.Scene {
  constructor() {
    super('ui');
  }

  create({ bus, game }) {
    this.bus = bus;
    this.gameScene = game;
    this.hearts = [];
    this.lastMaxHp = 0;
    this.curtains = [0, 1].map(() => this.add.rectangle(0, 0, 1, 1, colors.curtain).setOrigin(0, 0));
    this.createTopLeft();
    this.createTopRight();
    this.createBossBar();
    this.damageFlash = this.add.rectangle(0, 0, 1, 1, 0xe63946, 0).setOrigin(0, 0);
    this.touch = new TouchControls(this);
    this.createPortraitHint();
    this.prompt = new PromptBox(this, bus);
    this.bag = new BackpackPanel(this, game);
    bus.on('map:update', ({ rooms, current }) => this.miniMap.draw(rooms, current));
    bus.on('boss:hp', ({ name, pct }) => this.showBoss(name, pct));
    bus.on('boss:hide', () => this.bossBar.setVisible(false));
    bus.on('hud:toast', (toast) => this.showToast(toast));
    bus.on('hud:banner', (banner) => this.showBanner(banner));
    bus.on('player:hurt', () => this.flashDamage());
    this.input.keyboard.on('keydown-M', () => this.gameScene.sfx.toggle());
    this.input.keyboard.on('keydown-F', () => this.toggleFullscreen());
    const onResize = () => this.layout();
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      uiBlock.set('hudIcons', null);
    });
    this.layout();
    if (game.director.current) this.miniMap.draw(game.world.rooms, game.director.current);
  }

  createTopLeft() {
    this.leftPanel = this.add.rectangle(0, 0, 1, 1, 0x2b1d2e, 0.55).setOrigin(0, 0);
    this.coinIcon = this.add.sprite(0, 0, 'coin', 0);
    this.coinText = this.add.text(0, 0, '0', textStyle(8, '#ffd23f')).setOrigin(0, 0.5);
    this.floorText = this.add.text(0, 0, '', textStyle(8, '#ff9f1c')).setOrigin(0, 0.5);
    this.dashIcon = this.add.image(0, 0, 'btnDash').setScale(0.75);
    this.swingIcon = this.add.image(0, 0, 'btnPan').setScale(0.75);
  }

  createTopRight() {
    this.rightPanel = this.add.rectangle(0, 0, 1, 1, 0x2b1d2e, 0.55).setOrigin(1, 0);
    this.weaponIcon = this.add.image(0, 0, 'iconSarten');
    this.weaponText = this.add.text(0, 0, '', textStyle(8)).setOrigin(1, 0.5);
    this.soundIcon = this.add.image(0, 0, 'speakerOn').setInteractive({ useHandCursor: true });
    this.soundIcon.on('pointerdown', () => this.gameScene.sfx.toggle());
    this.fullIcon = this.add.image(0, 0, 'fullscreenOn').setInteractive({ useHandCursor: true });
    this.fullIcon.on('pointerup', () => this.toggleFullscreen());
    this.bagIcon = this.add.image(0, 0, 'bagIcon').setInteractive({ useHandCursor: true });
    this.bagIcon.on('pointerup', () => this.bag.toggle());
    this.miniMap = new MiniMap(this, 0, 0);
  }

  toggleFullscreen() {
    if (this.scale.isFullscreen) this.scale.stopFullscreen();
    else this.scale.startFullscreen();
  }

  layout() {
    const { width, height } = this.scale;
    const side = Math.max(0, Math.round((width - roomWidth) / 2));
    this.curtains[0].setPosition(0, 0).setSize(side, height);
    this.curtains[1].setPosition(width - side, 0).setSize(side, height);
    this.damageFlash.setSize(width, height);
    this.rightPanel.setPosition(width - margin + 2, margin - 2);
    this.weaponText.setPosition(width - margin - 18, margin + 7);
    this.weaponIcon.setPosition(width - margin - 8, margin + 7);
    this.fullIcon.setPosition(width - margin - 6, margin + 22);
    this.soundIcon.setPosition(width - margin - 22, margin + 22);
    this.bagIcon.setPosition(width - margin - 38, margin + 22);
    uiBlock.set('hudIcons', { x: width - margin - 47, y: margin + 14, w: 47 + margin, h: 17 });
    this.bag.close();
    this.miniMap.moveTo(width - margin, margin + 32);
    this.bossBar.setPosition(width / 2, height - 10);
    this.portrait.setPosition(width / 2, height / 2);
    this.portraitBack.setSize(width, height);
    this.touch.layout(width, height);
    this.layoutHearts();
  }

  layoutHearts() {
    const x0 = margin + 5;
    this.hearts.forEach((heart, i) => heart.setPosition(x0 + i * 11, margin + 6));
    const rowY = margin + 19;
    this.coinIcon.setPosition(x0, rowY);
    this.coinText.setPosition(x0 + 8, rowY);
    this.floorText.setPosition(x0 + Math.max(3, this.hearts.length) * 11 + 4, margin + 6);
    this.dashIcon.setPosition(x0 + 2, margin + 32);
    this.swingIcon.setPosition(x0 + 18, margin + 32);
    const touch = this.touch.visible;
    this.dashIcon.setVisible(!touch);
    this.swingIcon.setVisible(!touch);
    const panelW = Math.max(3, this.hearts.length) * 11 + 76;
    this.leftPanel.setPosition(margin - 2, margin - 2).setSize(panelW, touch ? 30 : 44);
  }

  // Corazones y, a continuacion, las tapitas de escudo (solo las que tenes: el escudo no se recupera).
  rebuildHearts(maxHp, armor) {
    this.hearts.forEach((h) => h.destroy());
    this.hearts = [];
    const lids = Math.ceil(armor / 2);
    for (let i = 0; i < Math.ceil(maxHp / 2) + lids; i += 1) this.hearts.push(this.add.image(0, 0, 'heartFull'));
    this.lastMaxHp = maxHp;
    this.lastLids = lids;
    this.layoutHearts();
  }

  drawHearts(state) {
    const heartCount = Math.ceil(state.maxHp / 2);
    this.hearts.forEach((icon, i) => {
      if (i < heartCount) {
        const value = state.hp - i * 2;
        icon.setTexture(value >= 2 ? 'heartFull' : value === 1 ? 'heartHalf' : 'heartEmpty');
      } else {
        const value = state.armor - (i - heartCount) * 2;
        icon.setTexture(value >= 2 ? 'armorFull' : 'armorHalf');
      }
    });
  }

  // Propinas: el numero salta y la monedita da una vuelta cuando sumas; tiembla cuando gastas.
  popCoins(gained) {
    this.tweens.killTweensOf(this.coinText);
    this.layoutHearts(); // vuelve el numero a su lugar antes de animarlo
    if (gained) {
      // salto de a pixel entero: 3 arriba y vuelve
      const y = this.coinText.y;
      this.coinText.setColor('#fff6e8');
      [3, 2, 1, 0].forEach((dy, i) => this.time.delayedCall(i * 45, () => this.coinText.setY(y - dy)));
      this.time.delayedCall(180, () => this.coinText.setColor('#ffd23f'));
      this.coinIcon.play('coinSpin');
      this.time.delayedCall(560, () => this.coinIcon.stop().setFrame(0));
    } else {
      const x = this.coinText.x;
      this.tweens.add({ targets: this.coinText, x: x + 2, duration: 40, yoyo: true, repeat: 2, onComplete: () => this.coinText.setX(x) });
    }
  }

  // Con un corazon o menos, el ultimo late (salta un pixel) para avisar sin tapar nada.
  beatLastHeart(state) {
    const heart = this.hearts[0];
    if (!heart) return;
    const beat = state.hp > 0 && state.hp <= 2 && Math.floor(this.time.now / 260) % 3 === 0;
    heart.setY(margin + 6 - (beat ? 1 : 0));
  }

  createBossBar() {
    this.bossBar = this.add.container(0, 0).setVisible(false);
    const back = this.add.rectangle(0, 0, 164, 8, 0x2b1d2e).setStrokeStyle(2, 0xfff6e8);
    this.bossGhost = this.add.rectangle(-80, 0, 160, 4, 0xffd23f).setOrigin(0, 0.5);
    this.bossFill = this.add.rectangle(-80, 0, 160, 4, 0xe63946).setOrigin(0, 0.5);
    this.bossName = this.add.text(0, -10, '', textStyle(8, '#ffd23f')).setOrigin(0.5);
    this.bossBar.add([back, this.bossGhost, this.bossFill, this.bossName]);
  }

  showBoss(name, pct) {
    this.bossBar.setVisible(true);
    this.bossName.setText(name);
    // la vida baja al toque, la franja amarilla marca lo perdido y se vacia con demora
    this.bossFill.setScale(pct, 1).setFillStyle(0xfff6e8);
    this.time.delayedCall(70, () => this.bossFill.setFillStyle(0xe63946));
    this.tweens.killTweensOf(this.bossGhost);
    this.tweens.add({ targets: this.bossGhost, scaleX: pct, delay: 380, duration: 300, ease: 'Quad.In' });
  }

  showToast({ title, desc, icon }) {
    if (this.toast) this.toast.destroy();
    const y = 58;
    const box = this.add.container(this.scale.width / 2, y - 40);
    // si la descripcion no entra en la pantalla, sigue en otra linea
    const width = Math.min(this.scale.width - 12, Math.max(title.length, desc.length) * 8 + 40);
    const titleText = this.add.text(-width / 2 + 26, -12, title, textStyle(8, '#ffd23f')).setOrigin(0, 0);
    const descText = this.add.text(-width / 2 + 26, 0, desc, { ...textStyle(8), wordWrap: { width: width - 34 } }).setOrigin(0, 0);
    const height = Math.max(30, descText.height + 19);
    box.add(this.add.rectangle(0, -15, width, height, 0x2b1d2e, 0.92).setOrigin(0.5, 0).setStrokeStyle(2, 0xffd23f));
    box.add([this.add.image(-width / 2 + 14, 0, icon), titleText, descText]);
    this.toast = box;
    this.tweens.add({ targets: box, y, duration: 220, ease: 'Back.Out' });
    this.tweens.add({ targets: box, alpha: 0, delay: 2600, duration: 300, onComplete: () => box.destroy() });
  }

  showBanner({ title, subtitle, danger = false }) {
    const cx = this.scale.width / 2;
    const y = 74;
    const titleText = this.add.text(cx, y, title, textStyle(16, danger ? '#ff4d4d' : '#ffd23f')).setOrigin(0.5);
    const subText = this.add.text(cx, y + 18, subtitle, textStyle(8)).setOrigin(0.5);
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
    this.portrait = this.add.container(0, 0).setVisible(false).setDepth(100);
    this.portraitBack = this.add.rectangle(0, 0, 1, 1, 0x2b1d2e, 0.94);
    this.portrait.add(this.portraitBack);
    this.portrait.add(this.add.text(0, 0, 'Girá el celular\npara jugar acostado', { ...textStyle(8), align: 'center', lineSpacing: 6 }).setOrigin(0.5));
  }

  update() {
    const state = this.gameScene.hudState();
    if (state.maxHp !== this.lastMaxHp || Math.ceil(state.armor / 2) !== this.lastLids) this.rebuildHearts(state.maxHp, state.armor);
    this.drawHearts(state);
    if (state.coins !== this.lastCoins) this.popCoins(state.coins > (this.lastCoins ?? state.coins));
    this.lastCoins = state.coins;
    this.coinText.setText(`${state.coins}`);
    this.beatLastHeart(state);
    this.floorText.setText(`PISO ${state.floor}/8`);
    this.weaponIcon.setTexture(state.weapon.icon);
    this.weaponText.setText(state.weapon.name);
    this.rightPanel.setSize(this.weaponText.width + 30, 30);
    this.dashIcon.setAlpha(state.dashPct >= 1 ? 1 : 0.2 + state.dashPct * 0.4);
    this.swingIcon.setAlpha(state.swingPct >= 1 ? 1 : 0.2 + state.swingPct * 0.4);
    this.soundIcon.setTexture(state.sound ? 'speakerOn' : 'speakerOff');
    this.fullIcon.setTexture(this.scale.isFullscreen ? 'fullscreenOff' : 'fullscreenOn');
    this.bag.update();
    this.touch.update();
    this.touch.setCooldowns(state.dashPct, state.swingPct);
    if (this.touch.visible !== this.lastTouchVisible) {
      this.lastTouchVisible = this.touch.visible;
      this.layoutHearts();
    }
    this.portrait.setVisible(this.touch.visible && window.innerHeight > window.innerWidth);
  }
}
