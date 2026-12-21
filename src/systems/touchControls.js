// Controles de celular. Lado izquierdo: stick flotante para moverse (aparece donde apoyas el pulgar).
// Lado derecho: el dedo funciona como un mouse, apuntas tocando el lugar y disparas mientras lo mantenes.
// Tocar un enemigo lo marca como blanco. Abajo a la derecha: DISPARO (auto apunta al marcado o al mas
// cercano), DASH y SARTENAZO, con la recarga dibujada alrededor del boton.
//
// Cada dedo se sigue por su identificador del navegador, no por el evento: en cada cuadro se compara
// con los punteros que Phaser tiene apretados. Asi un "soltar" perdido nunca deja el stick o el disparo
// trabados, un dedo que ya estaba apoyado al cambiar de piso sigue moviendo, y si el navegador
// reutiliza un puntero para otro dedo no se mezclan los roles.
import { touchState } from './touchState.js';
import { haptics } from './haptics.js';
import { uiBlock } from './uiBlock.js';

const stickRadius = 26;
const deadZone = 0.2;
const moveZone = 0.42; // fraccion del ancho que mueve
const buttonSlop = 12; // tolerancia de los botones: un toque que casi le pega igual cuenta
const hudZone = { w: 64, h: 58 }; // esquina de arriba a la derecha (sonido, pantalla, mapa): no dispara

export class TouchControls {
  constructor(scene) {
    this.scene = scene;
    this.fingers = new Map(); // identificador del toque -> { role, pointer }
    this.visible = false;
    this.stick = this.createStick();
    this.buttons = [
      this.createButton('fire', 'btnFire', 25),
      this.createButton('dash', 'btnDash', 17),
      this.createButton('swing', 'btnPan', 15),
    ];
    this.bind();
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (coarse) touchState.active = true;
    this.setVisible(touchState.active);
    this.width = scene.scale.width;
    this.height = scene.scale.height;
  }

  createStick() {
    const base = this.scene.add.circle(0, 0, stickRadius, 0xfff6e8, 0.1).setStrokeStyle(2, 0xfff6e8, 0.45);
    const knob = this.scene.add.circle(0, 0, 10, 0xfff6e8, 0.5);
    return { base, knob, homeX: 0, homeY: 0, x: 0, y: 0 };
  }

  createButton(key, iconKey, radius) {
    const circle = this.scene.add.circle(0, 0, radius, 0x2b1d2e, 0.45).setStrokeStyle(2, 0xfff6e8, 0.75);
    const ring = this.scene.add.graphics();
    const icon = this.scene.add.image(0, 0, iconKey);
    return { key, x: 0, y: 0, radius, circle, ring, icon, pct: 1 };
  }

  // Posiciones segun el tamano de pantalla: todo pegado a los bordes, donde caen los pulgares.
  layout(width, height) {
    this.width = width;
    this.height = height;
    const s = this.stick;
    s.homeX = 44;
    s.homeY = height - 42;
    if (!this.hasRole('move')) this.resetStick();
    const [fire, dash, swing] = this.buttons;
    Object.assign(fire, { x: width - 36, y: height - 40 });
    Object.assign(dash, { x: width - 88, y: height - 22 });
    Object.assign(swing, { x: width - 30, y: height - 100 });
    this.buttons.forEach((b) => {
      b.circle.setPosition(b.x, b.y);
      b.icon.setPosition(b.x, b.y);
      this.drawRing(b);
    });
  }

  setVisible(value) {
    this.visible = value;
    [this.stick.base, this.stick.knob].forEach((o) => o.setVisible(value));
    this.buttons.forEach((b) => [b.circle, b.icon, b.ring].forEach((o) => o.setVisible(value)));
  }

  setCooldowns(dashPct, swingPct) {
    const [, dash, swing] = this.buttons;
    [[dash, dashPct], [swing, swingPct]].forEach(([b, pct]) => {
      if (Math.abs(b.pct - pct) < 0.01) return;
      const wasReady = b.pct >= 1;
      b.pct = pct;
      this.drawRing(b);
      b.icon.setAlpha(pct >= 1 ? 1 : 0.4);
      if (!wasReady && pct >= 1 && this.visible) this.scene.tweens.add({ targets: b.icon, scale: { from: 1.4, to: 1 }, duration: 160 });
    });
  }

  drawRing(button) {
    const g = button.ring;
    g.clear();
    if (button.pct >= 1) return;
    g.lineStyle(3, 0xffd23f, 0.9);
    g.beginPath();
    g.arc(button.x, button.y, button.radius + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * button.pct, false);
    g.strokePath();
  }

  bind() {
    const input = this.scene.input;
    const down = (pointer) => {
      if (!pointer.wasTouch) return;
      this.claim(pointer, false);
    };
    const move = (pointer) => {
      const finger = this.fingers.get(pointer.identifier);
      if (finger && finger.pointer === pointer) this.track(finger.role, pointer);
    };
    const up = (pointer) => {
      const finger = this.fingers.get(pointer.identifier);
      if (finger && finger.pointer === pointer) this.drop(pointer.identifier);
    };
    const clearAll = () => [...this.fingers.keys()].forEach((id) => this.drop(id));
    const onVisibility = () => {
      if (document.hidden) clearAll();
    };
    input.on('pointerdown', down);
    input.on('pointermove', move);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    window.addEventListener('blur', clearAll);
    document.addEventListener('visibilitychange', onVisibility);
    this.scene.events.once('shutdown', () => {
      input.off('pointerdown', down);
      input.off('pointermove', move);
      input.off('pointerup', up);
      input.off('pointerupoutside', up);
      window.removeEventListener('blur', clearAll);
      document.removeEventListener('visibilitychange', onVisibility);
      touchState.reset();
    });
  }

  touchPointers() {
    return this.scene.input.manager.pointers.filter((p, i) => i > 0 && p.isDown && p.wasTouch);
  }

  hasRole(role) {
    return [...this.fingers.values()].some((f) => f.role === role);
  }

  // Que hace un dedo nuevo segun donde apoyo.
  classify(x, y) {
    if (uiBlock.contains(x, y)) return { role: 'none' }; // toque para la pregunta en pantalla
    let best = null;
    let bestDist = Infinity;
    this.buttons.forEach((b) => {
      const d = Phaser.Math.Distance.Between(x, y, b.x, b.y) - b.radius;
      if (d < bestDist) {
        best = b;
        bestDist = d;
      }
    });
    if (best && bestDist <= buttonSlop) return { role: best.key === 'fire' ? 'fire' : 'tap', button: best };
    if (x > this.width - hudZone.w && y < hudZone.h) return { role: 'none' };
    return { role: x < this.width * moveZone ? 'move' : 'aim' };
  }

  claim(pointer, adopted) {
    this.prune();
    const id = pointer.identifier;
    const known = this.fingers.get(id);
    if (known && known.pointer === pointer) return;
    if (known) this.drop(id);
    if (!touchState.active) {
      touchState.active = true;
      this.setVisible(true);
    }
    let { role, button } = this.classify(pointer.x, pointer.y);
    if (adopted && (role === 'tap' || role === 'fire')) role = 'none';
    // un solo stick y un solo dedo apuntando: un segundo dedo en la misma zona no le roba el control
    if ((role === 'move' || role === 'aim') && this.hasRole(role)) role = 'none';
    this.fingers.set(id, { role, pointer });
    if (role === 'tap' || role === 'fire') this.pressButton(button);
    if (role === 'move') {
      this.stick.x = pointer.x;
      this.stick.y = pointer.y;
      this.stick.base.setPosition(pointer.x, pointer.y);
    } else if (role === 'aim') {
      if (!adopted) touchState.lockTap = { x: pointer.x, y: pointer.y };
      touchState.aimMoved = adopted;
      this.aimDown = { x: pointer.x, y: pointer.y };
    }
    this.track(role, pointer);
  }

  pressButton(button) {
    if (button.key === 'fire') touchState.fireHeld = true;
    else touchState[`${button.key}Queued`] = true;
    haptics.play('tap');
    this.scene.tweens.add({ targets: [button.circle, button.icon], scale: { from: 0.82, to: 1 }, duration: 120 });
  }

  track(role, pointer) {
    if (role === 'aim') {
      touchState.aimScreen = { x: pointer.x, y: pointer.y };
      touchState.aiming = true;
      if (this.aimDown && Phaser.Math.Distance.Between(pointer.x, pointer.y, this.aimDown.x, this.aimDown.y) > 12) touchState.aimMoved = true;
      return;
    }
    if (role !== 'move') return;
    const s = this.stick;
    let dx = pointer.x - s.x;
    let dy = pointer.y - s.y;
    const len = Math.hypot(dx, dy);
    if (len > stickRadius) {
      // el stick "persigue" al dedo si se pasa del borde, asi nunca se traba
      s.x += (dx / len) * (len - stickRadius);
      s.y += (dy / len) * (len - stickRadius);
      s.base.setPosition(s.x, s.y);
      dx = pointer.x - s.x;
      dy = pointer.y - s.y;
    }
    s.knob.setPosition(s.x + dx, s.y + dy);
    const nx = dx / stickRadius;
    const ny = dy / stickRadius;
    touchState.move = Math.hypot(nx, ny) > deadZone ? { x: nx, y: ny } : { x: 0, y: 0 };
  }

  // Cada cuadro: los dedos se comparan con los punteros apretados de verdad. Un dedo que se levanto
  // sin avisar se suelta; un puntero que Phaser le dio a otro dedo se reasigna; un dedo nuevo que se
  // escapo del evento se toma igual (asi, al cambiar de piso, el dedo que ya estaba en el stick sigue
  // moviendo; un dedo apoyado sobre un boton no lo aprieta solo). Tambien se relee la posicion.
  update() {
    this.prune();
    this.fingers.forEach((finger) => this.track(finger.role, finger.pointer));
    this.touchPointers().forEach((p) => {
      if (!this.fingers.has(p.identifier)) this.claim(p, true);
    });
  }

  // Suelta los dedos cuyo puntero ya no esta apretado o paso a ser de otro dedo.
  prune() {
    [...this.fingers.entries()].forEach(([id, finger]) => {
      const p = finger.pointer;
      if (!p.isDown || !p.active || p.identifier !== id) this.drop(id);
    });
  }

  drop(id) {
    const finger = this.fingers.get(id);
    if (!finger) return;
    this.fingers.delete(id);
    if (finger.role === 'aim') {
      touchState.aiming = false;
      touchState.tapLocked = false;
    } else if (finger.role === 'fire') {
      touchState.fireHeld = this.hasRole('fire');
    } else if (finger.role === 'move') {
      this.resetStick();
    }
  }

  resetStick() {
    const s = this.stick;
    s.x = s.homeX;
    s.y = s.homeY;
    s.base.setPosition(s.x, s.y);
    s.knob.setPosition(s.x, s.y);
    touchState.move = { x: 0, y: 0 };
  }
}
