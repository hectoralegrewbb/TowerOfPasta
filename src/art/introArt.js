// Arte de la intro (primera partida): el telegrama de despido, la calle con tormenta y la puerta
// del restaurante con restos de comida.
import { pal } from './palette.js';

const paper = '#fbf1d9';
const paperDark = '#e3d2ad';
const paperFold = '#cbb58a';
const sleeve = '#f4f7fa';
const sleeveDark = '#c9d2de';

// Mano de costado agarrando el borde: puño, pulgar encima y manga de cocinero.
function hand(pc, x, y, side) {
  const s = side;
  const sx = s > 0 ? x - 14 : x;
  pc.rect(sx, y + 12, 14, 20, sleeve).rect(sx, y + 12, 14, 3, sleeveDark);
  pc.ellipse(x - 1 * s, y + 6, 9, 9, pal.skin);
  [0, 4, 8].forEach((d) => pc.line(x - 6 * s, y + 2 + d, x + 2 * s, y + 2 + d, pal.skinDark));
  pc.ellipse(x + 6 * s, y - 2, 5, 3, pal.skin); // pulgar sobre el papel
  pc.line(x + 4 * s, y - 3, x + 9 * s, y - 3, pal.white);
}

function drawTelegram(pc, frame) {
  if (frame === 0) {
    pc.rect(13, 6, 150, 92, paper);
    pc.rect(13, 6, 150, 14, pal.blue).rect(13, 20, 150, 1, pal.blueDark);
    pc.rect(13, 96, 150, 2, paperDark);
    for (let y = 34; y < 92; y += 12) pc.rect(20, y + 8, 136, 1, paperDark);
    pc.rect(128, 74, 24, 18, pal.red).rect(130, 76, 20, 14, pal.tomatoLight).rect(134, 80, 12, 6, pal.red); // sello
    pc.outline(pal.ink);
    hand(pc, 16, 74, 1);
    hand(pc, 160, 74, -1);
  } else if (frame === 1) {
    // arrugado: mas angosto, con pliegues y bordes quebrados
    const pts = [[40, 14], [70, 8], [98, 16], [128, 10], [140, 40], [132, 70], [138, 96], [104, 90], [72, 98], [44, 92], [36, 64], [42, 40]];
    for (let y = 6; y < 100; y += 1) {
      for (let x = 30; x < 146; x += 1) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) pc.set(x, y, paper);
      }
    }
    [[52, 20, 70, 60], [70, 60, 60, 92], [70, 60, 112, 52], [112, 52, 126, 22], [112, 52, 120, 88], [88, 14, 96, 40]].forEach(([a, b, c, d]) => {
      pc.line(a, b, c, d, paperFold).line(a + 1, b, c + 1, d, paperDark);
    });
    pc.rect(46, 14, 40, 6, pal.blue);
    pc.outline(pal.ink);
    hand(pc, 44, 72, 1);
    hand(pc, 132, 72, -1);
  } else {
    // puño cerrado de frente con el papel hecho un bollo: asoman puntas por los costados
    [[60, 44, 70, 52, 64, 58], [116, 42, 106, 50, 112, 58], [84, 30, 92, 40, 80, 40]].forEach(([ax, ay, bx, by, cx, cy]) => {
      for (let t = 0; t <= 1; t += 0.05) pc.line(ax + (bx - ax) * t, ay + (by - ay) * t, cx, cy, paper);
    });
    pc.outline(pal.ink);
    pc.rect(72, 76, 32, 30, sleeve).rect(72, 76, 32, 4, sleeveDark);
    pc.ellipse(88, 58, 26, 20, pal.skin);
    // nudillos arriba y dedos doblados de frente
    [70, 80, 90, 100].forEach((x) => pc.ellipse(x + 3, 44, 5, 4, pal.skin).line(x + 3, 50, x + 3, 66, pal.skinDark));
    pc.ellipse(72, 64, 10, 6, pal.skinDark).ellipse(73, 63, 9, 5, pal.skin); // pulgar cruzado
    pc.rect(92, 56, 8, 3, paper).set(95, 57, paperFold);
    pc.outline(pal.ink);
  }
}

// Calle en un dia de tormenta: cielo plomizo, nubes, edificios y la torre del restaurante.
function drawStreet(pc) {
  const bands = ['#3e4a5e', '#4b586e', '#58667e', '#66748c'];
  for (let y = 0; y < 150; y += 1) {
    const b = Math.min(bands.length - 1, Math.floor(y / 38));
    const next = Math.min(bands.length - 1, b + 1);
    for (let x = 0; x < 480; x += 1) {
      const dither = y % 38 > 32 && (x + y) % 2 === 0; // tramado entre bandas (sin degrade suave)
      pc.set(x, y, dither ? bands[next] : bands[b]);
    }
  }
  [[60, 14, 46, 10], [150, 22, 60, 12], [300, 10, 70, 12], [420, 24, 50, 10], [230, 34, 40, 8]].forEach(([x, y, rx, ry]) => {
    pc.ellipse(x, y, rx, ry, '#2f394a').ellipse(x - 6, y - 3, rx - 10, ry - 4, '#37425a');
  });
  // edificios del fondo
  [[0, 84, 52], [50, 70, 40], [88, 96, 46], [150, 78, 30], [420, 80, 60]].forEach(([x, top, w]) => {
    pc.rect(x, top, w, 160 - top, '#2a3140');
    for (let wy = top + 8; wy < 150; wy += 14) {
      for (let wx = x + 6; wx < x + w - 6; wx += 12) pc.rect(wx, wy, 5, 6, (wx + wy) % 3 ? '#3b4558' : '#8a7a4a');
    }
  });
  // la torre del restaurante (Fetuchinni Mamma Mia)
  const tx = 250;
  pc.rect(tx, 18, 120, 142, pal.wallDark);
  for (let by = 22; by < 160; by += 6) {
    const shift = (by / 6) % 2 ? 0 : 6;
    for (let bx = tx + shift; bx < tx + 120; bx += 12) pc.rect(bx, by, 1, 5, '#6e1a2b');
    pc.rect(tx, by + 5, 120, 1, '#6e1a2b');
  }
  for (let wy = 30; wy < 120; wy += 22) {
    for (let wx = tx + 14; wx < tx + 110; wx += 26) pc.rect(wx, wy, 12, 14, '#1f1626').rect(wx, wy, 12, 1, '#4a3150');
  }
  pc.rect(tx + 10, 124, 100, 12, pal.ink).rect(tx + 12, 126, 96, 8, '#3a2a14'); // cartel (el texto va encima)
  pc.rect(tx + 46, 138, 28, 22, '#4a2a18').rect(tx + 59, 138, 2, 22, '#2b1d2e'); // puerta
  pc.rect(tx - 4, 14, 128, 4, '#5a1626');
  // vereda mojada
  pc.rect(0, 160, 480, 48, '#4f5666');
  pc.rect(0, 160, 480, 2, '#7e8ba0');
  for (let x = 0; x < 480; x += 32) pc.rect(x, 162, 1, 46, '#454b59');
  [[60, 182, 26, 3], [200, 192, 34, 3], [380, 178, 22, 2], [300, 198, 18, 2]].forEach(([x, y, rx, ry]) => {
    pc.ellipse(x, y, rx, ry, '#6c7a92').ellipse(x - 4, y, rx - 10, 1, '#93a3bc');
  });
}

// Frente del restaurante: ladrillo, cartel, puerta doble cerrada con candado roto.
function drawFacade(pc) {
  pc.rect(0, 0, 480, 176, pal.wallDark);
  for (let by = 0; by < 176; by += 8) {
    const shift = (by / 8) % 2 ? 0 : 8;
    for (let bx = shift; bx < 480; bx += 16) pc.rect(bx, by, 1, 7, '#6e1a2b');
    pc.rect(0, by + 7, 480, 1, '#6e1a2b');
  }
  // ventanas con la persiana baja
  [[110, 70], [330, 70]].forEach(([x, y]) => {
    pc.rect(x - 2, y - 2, 44, 52, pal.ink).rect(x, y, 40, 48, '#5c6270');
    for (let ly = y + 3; ly < y + 48; ly += 4) pc.rect(x, ly, 40, 1, '#454b59');
  });
  pc.rect(170, 26, 140, 26, pal.ink).rect(172, 28, 136, 22, '#3a2a14'); // cartel
  pc.rect(196, 56, 88, 2, pal.ink);
  pc.rect(196, 58, 88, 120, '#2b1d2e'); // marco de la puerta
  pc.rect(0, 176, 480, 32, '#59606e').rect(0, 176, 480, 2, '#8a93a6');
  for (let x = 0; x < 480; x += 32) pc.rect(x, 178, 1, 30, '#4b5160');
}

// Puerta doble: 0 cerrada, 1 entreabierta, 2 abierta (se ve el salon oscuro con luz tibia).
function drawDoors(pc, frame) {
  pc.rect(0, 0, 84, 118, '#1a1220');
  if (frame > 0) {
    pc.rect(8, 10, 68, 108, '#3a2436');
    pc.ellipse(42, 70, 20, 30, '#5a3a3a');
  }
  const open = [0, 10, 30][frame];
  [[0, 1], [42, -1]].forEach(([x0, side]) => {
    const w = 42 - open;
    const x = side > 0 ? x0 : x0 + open;
    pc.rect(x, 0, w, 118, pal.brown);
    pc.rect(x + 4, 6, w - 8, 48, pal.brownDark).rect(x + 4, 62, w - 8, 50, pal.brownDark);
    pc.rect(x + 6, 8, w - 12, 44, pal.brown).rect(x + 6, 64, w - 12, 46, pal.brown);
    pc.rect(x, 0, 1, 118, pal.brownLight);
    const knob = side > 0 ? x + w - 6 : x + 4;
    if (w > 8) pc.rect(knob, 58, 2, 6, pal.yellow);
  });
  pc.outline(pal.ink);
}

export const introArt = {
  telegram: { width: 176, height: 106, frames: 3, draw: drawTelegram },
  streetBg: { width: 480, height: 208, frames: 1, draw: drawStreet },
  facadeBg: { width: 480, height: 208, frames: 1, draw: drawFacade },
  restaurantDoors: { width: 84, height: 118, frames: 3, draw: drawDoors },
};

export const introAnims = [];
