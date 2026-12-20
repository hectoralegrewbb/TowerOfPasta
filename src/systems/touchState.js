// Estado compartido entre los controles tactiles (UIScene) y el InputController (GameScene).
export const touchState = {
  active: false,
  move: { x: 0, y: 0 },
  aim: { x: 0, y: 0 },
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
    this.aim = { x: 0, y: 0 };
    this.aiming = false;
    this.dashQueued = false;
    this.swingQueued = false;
  },
};
