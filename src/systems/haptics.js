// Vibracion (Vibration API). Anda en Android; en iOS no existe y falla en silencio.
const storageKey = 'towerOfPasta.haptics';

const patterns = {
  tap: 8,
  dash: 10,
  swing: 14,
  hurt: [40, 30, 60],
  coin: 6,
  item: [20, 30, 20],
  doorClose: 25,
  clear: [15, 40, 15],
  bossDie: [60, 40, 60, 40, 120],
  death: [80, 40, 140],
};

export const haptics = {
  enabled: (() => {
    try {
      return localStorage.getItem(storageKey) !== 'off';
    } catch (error) {
      return true;
    }
  })(),

  play(name) {
    if (!this.enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (patterns[name]) navigator.vibrate(patterns[name]);
  },

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(storageKey, this.enabled ? 'on' : 'off');
    } catch (error) {
      // sin almacenamiento
    }
    return this.enabled;
  },
};
