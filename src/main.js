import { gameWidth, gameHeight, colors, isDebug } from './config/constants.js';
import { BootScene } from './scenes/bootScene.js';
import { TitleScene } from './scenes/titleScene.js';
import { GameScene } from './scenes/gameScene.js';
import { UIScene } from './scenes/uiScene.js';
import { EndScene } from './scenes/endScene.js';

async function startGame() {
  try {
    await document.fonts.load('8px "Press Start 2P"');
  } catch (error) {
    console.warn('No se pudo cargar la fuente pixel, se usa monospace', error);
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: gameWidth,
    height: gameHeight,
    backgroundColor: colors.background,
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: isDebug() } },
    scene: [BootScene, TitleScene, GameScene, UIScene, EndScene],
  });
  window.game = game; // util para depurar desde la consola
}

startGame();
