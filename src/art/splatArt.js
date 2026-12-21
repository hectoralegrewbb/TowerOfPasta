// Manchas que quedan en el piso al morir un enemigo: seis formas que se pintan con el color
// del enemigo (tono base, uno mas oscuro y otro mas claro). Se generan al vuelo por color.
const shade = (hex, f) => {
  const ch = [16, 8, 0].map((s) => Math.max(0, Math.min(255, Math.round(((hex >> s) & 255) * f))));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
export const splatColors = (hex) => ({ light: shade(hex, 1), mid: shade(hex, 0.82), dark: shade(hex, 0.65) });

let light;
let mid;
let dark;
const blob = (pc, parts) => parts.forEach(([x, y, rx, ry, c = light]) => pc.ellipse(x, y, rx, ry, c));
const withColors = (draw) => (pc, colors) => {
  ({ light, mid, dark } = colors);
  draw(pc);
};

export const splatArt = {
  // charco redondo con gotitas
  splat0: { width: 16, height: 12, frames: 1, draw: (pc) => {
    blob(pc, [[8, 6, 5.5, 4], [8.5, 6.5, 3.5, 2.5, mid], [2, 3, 1.2, 1.2], [14, 9, 1.4, 1.2], [13, 2, 1, 1]]);
  } },
  // salpicon alargado
  splat1: { width: 18, height: 10, frames: 1, draw: (pc) => {
    blob(pc, [[7, 5, 5, 3], [12, 5.5, 3.5, 2.2], [9, 5.5, 2.5, 1.5, mid], [16, 4, 1, 1], [1.5, 7, 1.2, 1]]);
  } },
  // estrella de salpicadura
  splat2: { width: 14, height: 14, frames: 1, draw: (pc) => {
    blob(pc, [[7, 7, 3.5, 3.5], [7, 7, 2, 2, mid]]);
    [[7, 1], [13, 7], [7, 13], [1, 7]].forEach(([x, y]) => pc.line(7, 7, x, y, light));
    pc.set(2, 2, light).set(12, 11, light);
  } },
  // gotas sueltas
  splat3: { width: 12, height: 10, frames: 1, draw: (pc) => {
    blob(pc, [[3, 3, 2, 1.6], [8, 5, 2.4, 2], [5, 8, 1.6, 1.2], [10, 2, 1, 1], [8, 5, 1, 1, mid]]);
  } },
  // manchon con borde oscuro
  splat4: { width: 16, height: 12, frames: 1, draw: (pc) => {
    blob(pc, [[8, 6, 6, 4.5, dark], [8, 5.5, 5, 3.6], [6, 4.5, 1.6, 1, mid], [15, 2, 1, 1, dark]]);
  } },
  // chorreado en forma de rinon
  splat5: { width: 16, height: 10, frames: 1, draw: (pc) => {
    blob(pc, [[5, 5, 4, 3], [11, 4, 3.5, 2.5], [9, 6.5, 3, 2], [10, 5, 1.5, 1, mid], [1, 1, 1, 1], [15, 8, 1, 1]]);
  } },
};

Object.values(splatArt).forEach((def) => {
  def.draw = withColors(def.draw);
});

export const splatKeys = Object.keys(splatArt);
