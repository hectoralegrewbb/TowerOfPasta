// Red de seguridad a nivel navegador para los toques.
// Algunos celulares se "comen" el fin de un toque (gesto del sistema, notificacion, pantalla completa).
// Phaser deja ese puntero ocupado para siempre y, con todos ocupados, los toques nuevos no llegan:
// los controles parecen trabados. Antes de que Phaser procese cada toque, liberamos los punteros
// cuyo dedo ya no esta en pantalla segun la lista real del navegador (event.touches).

const events = ['touchstart', 'touchend', 'touchcancel'];

export function installTouchGuard(game) {
  const manager = game.input;
  const purge = (event) => {
    if (!event.touches) return;
    const alive = new Set([...event.touches].map((t) => t.identifier));
    if (event.type !== 'touchstart' && event.changedTouches) {
      // en touchend/cancel el que se levanta lo procesa Phaser normalmente
      [...event.changedTouches].forEach((t) => alive.add(t.identifier));
    }
    manager.pointers.forEach((pointer, index) => {
      if (index === 0 || !pointer.active || alive.has(pointer.identifier)) return;
      pointer.isDown = false;
      pointer.primaryDown = false;
      pointer.buttons = 0;
      pointer.active = false;
      pointer.wasCanceled = true;
    });
  };
  events.forEach((type) => window.addEventListener(type, purge, { capture: true, passive: true }));
  return () => events.forEach((type) => window.removeEventListener(type, purge, { capture: true }));
}
