// Zonas de la pantalla que ocupa la interfaz (por ejemplo, la pregunta de subir o comprar).
// Un toque o click ahi es para la interfaz: no mueve, no apunta y no dispara.
export const uiBlock = {
  rects: new Map(), // nombre -> { x, y, w, h } en coordenadas de pantalla del juego

  set(name, rect) {
    if (rect) this.rects.set(name, rect);
    else this.rects.delete(name);
  },

  contains(x, y) {
    for (const r of this.rects.values()) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return true;
    }
    return false;
  },
};
