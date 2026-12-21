// Preferencias que quedan guardadas en el navegador (si no hay almacenamiento, duran la sesion).
const prefix = 'towerOfPasta.';
const memory = {};

export const settings = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : value;
    } catch (error) {
      return key in memory ? memory[key] : fallback;
    }
  },

  set(key, value) {
    memory[key] = value;
    try {
      localStorage.setItem(prefix + key, value);
    } catch (error) {
      // sin almacenamiento: queda en memoria
    }
  },

  get introSeen() {
    return this.get('introSeen', 'no') === 'yes';
  },

  set introSeen(seen) {
    this.set('introSeen', seen ? 'yes' : 'no');
  },
};
