// Doble stick flotante para celular: el izquierdo mueve, el derecho apunta y dispara.
// Dos botones a la derecha: DASH y SARTENAZO. Cada dedo queda "dueño" de lo que toco primero.
import { touchState } from './touchState.js';
import { haptics } from './haptics.js';

const stickRadius = 30;
const deadZone = 0.22;

export class TouchControls {
  constructor(scene) {
    this.scene = scene;
    this.owners = new Map();
    this.visible = false;
    const { width, height } = scene.scale;
    if (scene.input.manager.pointers.length < 4) scene.input.addPointer(4 - scene.input.manager.pointers.length);
    this.sticks = {
      move: this.createStick(70, height - 52),
      aim: this.createStick(width - 140, height - 52),
    };
    this.buttons = [
      this.createButton('dash', width - 40, height - 46, 'btnDash'),
      this.createButton('swing', width - 50, height - 104, 'btnPan'),
    ];
    this.bind();
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    this.setVisible(coarse || touchState.active);
    if (coarse) touchState.active = true;
  }

  createStick(x, y) {
    const base = this.scene.add.circle(x, y, stickRadius, 0xfff6e8, 0.12).setStrokeStyle(2, 0xfff6e8, 0.5);
    const knob = this.scene.add.circle(x, y, 11, 0xfff6e8, 0.45);
    return { base, knob, homeX: x, homeY: y, x, y };
  }

  createButton(key, x, y, iconKey) {
    const circle = this.scene.add.circle(x, y, 19, 0xfff6e8, 0.14).setStrokeStyle(2, 0xfff6e8, 0.7);
    const icon = this.scene.add.image(x, y, iconKey).setAlpha(0.9);
    return { key, x, y, radius: 24, circle, icon };
  }

  setVisible(value) {
    this.visible = value;
    Object.values(this.sticks).forEach((s) => {
      s.base.setVisible(value);
      s.knob.setVisible(value);
    });
    this.buttons.forEach((b) => {
      b.circle.setVisible(value);
      b.icon.setVisible(value);
    });
  }

  bind() {
    const input = this.scene.input;
    const down = (pointer) => {
      if (!pointer.wasTouch) return;
      if (!touchState.active) {
        touchState.active = true;
        this.setVisible(true);
      }
      const button = this.buttons.find((b) => Phaser.Math.Distance.Between(pointer.x, pointer.y, b.x, b.y) <= b.radius);
      if (button) {
        touchState[`${button.key}Queued`] = true;
        haptics.play('tap');
        this.scene.tweens.add({ targets: [button.circle, button.icon], scale: { from: 0.8, to: 1 }, duration: 120 });
        return;
      }
      const which = pointer.x < this.scene.scale.width * 0.45 ? 'move' : 'aim';
      if ([...this.owners.values()].includes(which)) return;
      this.owners.set(pointer.id, which);
      const stick = this.sticks[which];
      stick.x = pointer.x;
      stick.y = pointer.y;
      stick.base.setPosition(pointer.x, pointer.y);
      this.updateStick(which, pointer);
    };
    const move = (pointer) => {
      const which = this.owners.get(pointer.id);
      if (which) this.updateStick(which, pointer);
    };
    const up = (pointer) => {
      const which = this.owners.get(pointer.id);
      if (!which) return;
      this.owners.delete(pointer.id);
      this.releaseStick(which);
    };
    const clearAll = () => {
      [...this.owners.values()].forEach((which) => this.releaseStick(which));
      this.owners.clear();
    };
    input.on('pointerdown', down);
    input.on('pointermove', move);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    window.addEventListener('blur', clearAll);
    this.scene.events.once('shutdown', () => {
      input.off('pointerdown', down);
      input.off('pointermove', move);
      input.off('pointerup', up);
      input.off('pointerupoutside', up);
      window.removeEventListener('blur', clearAll);
      touchState.reset();
    });
  }

  updateStick(which, pointer) {
    const stick = this.sticks[which];
    let dx = pointer.x - stick.x;
    let dy = pointer.y - stick.y;
    const len = Math.hypot(dx, dy);
    if (len > stickRadius) {
      dx = (dx / len) * stickRadius;
      dy = (dy / len) * stickRadius;
    }
    stick.knob.setPosition(stick.x + dx, stick.y + dy);
    const nx = dx / stickRadius;
    const ny = dy / stickRadius;
    const active = Math.hypot(nx, ny) > deadZone;
    if (which === 'move') touchState.move = active ? { x: nx, y: ny } : { x: 0, y: 0 };
    else {
      touchState.aim = { x: nx, y: ny };
      touchState.aiming = active;
    }
  }

  releaseStick(which) {
    const stick = this.sticks[which];
    stick.x = stick.homeX;
    stick.y = stick.homeY;
    stick.base.setPosition(stick.homeX, stick.homeY);
    stick.knob.setPosition(stick.homeX, stick.homeY);
    if (which === 'move') touchState.move = { x: 0, y: 0 };
    else touchState.aiming = false;
  }
}
