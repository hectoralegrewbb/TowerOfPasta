// Une teclado + mouse y los sticks tactiles en una sola lectura de "intenciones".
// El jugador no sabe de donde viene la orden: solo pregunta move, aim, fire, dash, swing.
import { touchState } from './touchState.js';
import { uiBlock } from './uiBlock.js';

const swingAssistRange = 64;

export class InputController {
  constructor(scene) {
    this.scene = scene;
    const kb = scene.input.keyboard;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,SHIFT,Q,E');
    scene.input.mouse.disableContextMenu();
    this.move = { x: 0, y: 0 };
    this.fireHeld = false;
    this.dashPressed = false;
    this.swingPressed = false;
    this.prevRight = false;
    this.targeting = null; // lo asigna la escena cuando existe el director
  }

  get usingTouch() {
    return touchState.active;
  }

  get autoFiring() {
    return this.usingTouch && touchState.fireHeld && !touchState.aiming;
  }

  update() {
    const k = this.keys;
    const JustDown = Phaser.Input.Keyboard.JustDown;
    let mx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let my = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (mx === 0 && my === 0 && this.usingTouch) {
      mx = touchState.move.x;
      my = touchState.move.y;
    }
    const len = Math.hypot(mx, my);
    this.move = len > 1 ? { x: mx / len, y: my / len } : { x: mx, y: my };

    const pointer = this.scene.input.activePointer;
    const mouse = !this.usingTouch && pointer.pointerType !== 'touch';
    const rightDown = mouse && pointer.rightButtonDown();
    const overUi = uiBlock.contains(pointer.x, pointer.y);
    this.fireHeld = (mouse && pointer.leftButtonDown() && !overUi) || (this.usingTouch && (touchState.aiming || touchState.fireHeld));
    const tap = touchState.consume('lockTap');
    if (tap && this.targeting) {
      const world = this.scene.cameras.main.getWorldPoint(tap.x, tap.y);
      touchState.tapLocked = this.targeting.tryLock(world.x, world.y);
    }
    this.dashPressed = JustDown(k.SPACE) || JustDown(k.SHIFT) || touchState.consume('dashQueued');
    this.swingPressed = JustDown(k.Q) || JustDown(k.E) || (rightDown && !this.prevRight) || touchState.consume('swingQueued');
    this.prevRight = rightDown;
  }

  bulletSpeed() {
    const player = this.targeting && this.targeting.player;
    return player ? player.weapon.speed : 230;
  }

  // Punto del mundo al que se apunta: el mouse, o el dedo que toca la mitad derecha (como un mouse).
  aimPoint() {
    if (this.usingTouch) {
      if (touchState.aiming) {
        // Si el dedo apoyo sobre un enemigo y no se movio, la mira lo sigue; si muere, salta al siguiente
        // mas cercano en vez de quedarse disparando al lugar vacio.
        if (touchState.tapLocked && !touchState.aimMoved && this.targeting) {
          const target = this.targeting.target();
          if (target) return this.targeting.leadPoint(target, this.bulletSpeed());
        }
        return this.scene.cameras.main.getWorldPoint(touchState.aimScreen.x, touchState.aimScreen.y);
      }
      if (touchState.fireHeld && this.targeting) {
        const target = this.targeting.target();
        if (target) return this.targeting.leadPoint(target, this.bulletSpeed());
      }
      return null;
    }
    const pointer = this.scene.input.activePointer;
    return this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
  }

  // Sartenazo en celular: si no estas apuntando con el dedo, el golpe va al enemigo cercano
  // (o a la bala que viene) en vez de a donde caminas.
  swingAngle(fromX, fromY, previous) {
    if (!this.usingTouch || touchState.aiming || !this.targeting) return previous;
    const target = this.targeting.nearest(swingAssistRange);
    return target ? Math.atan2(target.y - fromY, target.x - fromX) : previous;
  }

  aimAngle(fromX, fromY, previous) {
    const point = this.aimPoint();
    if (point) return Math.atan2(point.y - fromY, point.x - fromX);
    if (this.move.x || this.move.y) return Math.atan2(this.move.y, this.move.x);
    return previous;
  }
}
