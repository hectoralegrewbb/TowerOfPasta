// Estado compartido entre los controles tactiles (UIScene) y el InputController (GameScene).
export const touchState = {
  active: false,
  move: { x: 0, y: 0 },
  aimScreen: { x: 0, y: 0 }, // donde esta el dedo que apunta (coordenadas de pantalla del juego)
  aiming: false,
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
    this.dashQueued = false;
    this.swingQueued = false;
  },
};
