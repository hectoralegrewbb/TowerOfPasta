// Estado compartido entre los controles tactiles (UIScene) y el InputController (GameScene).
export const touchState = {
  active: false,
  move: { x: 0, y: 0 },
  aimScreen: { x: 0, y: 0 }, // donde esta el dedo que apunta (coordenadas de pantalla del juego)
  aiming: false,
  fireHeld: false, // boton de disparo (auto apuntado)
  lockTap: null, // toque en la zona de apuntar: si cae sobre un enemigo, lo marca
  tapLocked: false, // el dedo que apunta empezo sobre un enemigo
  aimMoved: false, // el dedo que apunta se movio desde que toco
  dashQueued: false,
  swingQueued: false,

  consume(flag) {
    const value = this[flag];
    this[flag] = false;
    return value;
  },

  reset() {
    this.move = { x: 0, y: 0 };
    this.aiming = false;
    this.fireHeld = false;
    this.lockTap = null;
    this.tapLocked = false;
    this.aimMoved = false;
    this.dashQueued = false;
    this.swingQueued = false;
  },
};
