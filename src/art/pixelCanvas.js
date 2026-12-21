// Lienzo de pixeles enteros: todo el arte se dibuja con primitivas sin anti-aliasing
// y despues se le pasa un contorno automatico. Asi el estilo queda parejo en todo el juego.

// Pintar con este color borra (sirve para agujeros).
export const clearColor = 'clear';

export class PixelCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.pixels = new Array(width * height).fill(null);
  }

  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  set(x, y, color) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (!color || !this.inside(px, py)) return this;
    this.pixels[py * this.width + px] = color === clearColor ? null : color;
    return this;
  }

  get(x, y) {
    return this.inside(x, y) ? this.pixels[y * this.width + x] : null;
  }

  rect(x, y, w, h, color) {
    for (let iy = 0; iy < h; iy += 1) {
      for (let ix = 0; ix < w; ix += 1) this.set(x + ix, y + iy, color);
    }
    return this;
  }

  // Elipse rellena. cx/cy pueden ser .5 para centrar en tamanos pares.
  ellipse(cx, cy, rx, ry, color, test = null) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x += 1) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1 && (!test || test(x, y))) this.set(x, y, color);
      }
    }
    return this;
  }

  // Bola con volumen: base, sombra abajo-derecha y brillo arriba-izquierda.
  ball(cx, cy, rx, ry, { base, dark, light }) {
    this.ellipse(cx, cy, rx, ry, base);
    if (dark) {
      const inLit = (x, y) => {
        const dx = (x + 0.5 - (cx - 1)) / rx;
        const dy = (y + 0.5 - (cy - 1.5)) / ry;
        return dx * dx + dy * dy > 1;
      };
      this.ellipse(cx, cy, rx, ry, dark, inLit);
    }
    if (light) {
      this.ellipse(cx - rx * 0.4, cy - ry * 0.45, Math.max(1, rx * 0.28), Math.max(1, ry * 0.22), light);
    }
    return this;
  }

  line(x0, y0, x1, y1, color) {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const dx = Math.abs(tx - x);
    const dy = -Math.abs(ty - y);
    const sx = x < tx ? 1 : -1;
    const sy = y < ty ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x, y, color);
      if (x === tx && y === ty) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
    return this;
  }

  // Estampa un dibujo de texto: cada caracter se mapea a un color, '.' es transparente.
  stamp(rows, map, ox = 0, oy = 0) {
    rows.forEach((row, y) => {
      [...row].forEach((char, x) => {
        if (map[char]) this.set(ox + x, oy + y, map[char]);
      });
    });
    return this;
  }

  // Contorno de 1px alrededor de todo lo pintado (vecinos en cruz).
  outline(color) {
    const marks = [];
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        if (this.get(x, y)) continue;
        const touches = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1);
        if (touches) marks.push([x, y]);
      }
    }
    marks.forEach(([x, y]) => this.set(x, y, color));
    return this;
  }

  flipX() {
    const copy = new PixelCanvas(this.width, this.height);
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) copy.set(this.width - 1 - x, y, this.get(x, y));
    }
    return copy;
  }

  drawTo(ctx, ox = 0, oy = 0) {
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        const color = this.pixels[y * this.width + x];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}
