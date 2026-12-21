import { computeGameWidth, gameHeight, colors, isDebug } from './config/constants.js';
import { BootScene } from './scenes/bootScene.js';
import { LoadingScene } from './scenes/loadingScene.js';
import { TitleScene } from './scenes/titleScene.js';
import { IntroScene } from './scenes/introScene.js';
import { GameScene } from './scenes/gameScene.js';
import { UIScene } from './scenes/uiScene.js';
import { EndScene } from './scenes/endScene.js';
import { FinaleScene } from './scenes/finaleScene.js';
import { ClimbScene } from './scenes/climbScene.js';
import { installTouchGuard } from './systems/touchGuard.js';
import { touchState } from './systems/touchState.js';

async function startGame() {
  try {
    await document.fonts.load('8px "Press Start 2P"');
  } catch (error) {
    console.warn('No se pudo cargar la fuente pixel, se usa monospace', error);
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: computeGameWidth(),
    height: gameHeight,
    backgroundColor: colors.background,
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: isDebug() } },
    scene: [BootScene, LoadingScene, TitleScene, IntroScene, GameScene, UIScene, ClimbScene, FinaleScene, EndScene],
  });
  window.game = game; // util para depurar desde la consola
  installTouchGuard(game);
  // en celular los textos de ayuda ya salen pensados para el dedo desde el primer cuarto
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) touchState.active = true;

  // Al rotar el celular o entrar en pantalla completa, el ancho logico se adapta (sin barras negras).
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => game.scale.setGameSize(computeGameWidth(), gameHeight), 150);
  });
}

startGame();
