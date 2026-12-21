// Lo propio de cada piso en la escena de la escalera (sin texto): luz que sale por la puerta,
// particulas del ambiente, detalles sobre los escalones y alguien del piso nuevo que se asoma.
// Cada mood recibe la escena y los colores del piso; puede devolver onStep(i, chef) para reaccionar
// a cada escalon. Todo se mueve de a pixel entero.
import { pal, hex } from '../art/palette.js';

// Particulas de 1-2 px en un Graphics: spawn() devuelve {x, y, vx, vy, color, size}.
function particles(scene, count, spawn, depth = 30) {
  const g = scene.add.graphics().setDepth(depth);
  const w = scene.scale.width;
  let parts = Array.from({ length: count }, () => spawn(true));
  scene.time.addEvent({ delay: 60, loop: true, callback: () => {
    g.clear();
    parts = parts.map((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.t = (p.t || 0) + 1;
      if (p.wobble) p.x += Math.sin(p.t / 3) * p.wobble;
      return p.x < -4 || p.x > w + 4 || p.y < -4 || p.y > 212 ? spawn(false) : p;
    });
    parts.forEach((p) => {
      g.fillStyle(p.color, p.alpha || 1);
      g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    });
  } });
  return g;
}

const rand = (a, b) => a + Math.random() * (b - a);

function setGlow(scene, color) {
  scene.door.glow.setFillStyle(hex(color));
  scene.door.inside.setFillStyle(hex(color));
}

// Un habitante del piso nuevo se asoma por la puerta, mira y se esconde antes de que llegues.
function peek(scene, texture, anim, step = 4, flip = true) {
  const atMs = scene.beat(step);
  const { door } = scene;
  const sprite = scene.add.sprite(door.x + door.w / 2, door.y + door.h, texture).setOrigin(0.5, 1).setDepth(7).setVisible(false);
  sprite.setFlipX(flip);
  if (anim) sprite.play(anim);
  scene.time.delayedCall(atMs, () => {
    sprite.setVisible(true);
    scene.openDoor(true); // la puerta se abre y se asoma
  });
  scene.time.delayedCall(atMs + 1500, () => {
    sprite.setVisible(false);
    scene.openDoor(false);
  });
  return sprite;
}

function puff(scene, x, y, tint, rise = -1) {
  const p = scene.add.sprite(Math.round(x), Math.round(y), 'puff').setTint(tint).setDepth(25).play('puffAnim');
  scene.time.addEvent({ delay: 90, repeat: 5, callback: () => (p.y += rise) });
  p.once('animationcomplete', () => p.destroy());
}

// Algo pintado sobre la huella de cada escalon (escarcha, alfombra, harina).
function onEachStep(scene, draw) {
  const g = scene.add.graphics().setDepth(4);
  for (let i = 0; i <= 9; i += 1) {
    const { x, y } = scene.stepTop(i);
    draw(g, x, y, i);
  }
  return g;
}

function wallProps(scene, key, every = 110, y = 40) {
  for (let x = 40; x < scene.scale.width - 60; x += every) {
    const s = scene.add.sprite(x, y, key).setDepth(3);
    if (scene.anims.exists(`${key}Anim`)) s.play(`${key}Anim`);
  }
}

export const climbMoods = {
  // 2 La Cocina: vapor de las ollas y un ñoqui que espía
  2: (scene) => {
    setGlow(scene, pal.orange);
    wallProps(scene, 'decoPans', 120, 34);
    scene.time.addEvent({ delay: 260, loop: true, callback: () => puff(scene, rand(20, scene.scale.width - 20), rand(170, 200), 0xffffff) });
    peek(scene, 'noqui', 'noquiHop', 4);
    return { onStep: (i) => i === 4 && scene.sfx.play('lid') };
  },
  // 3 La Camara Frigorifica: escalones con escarcha, estalactitas, nieve y aliento helado
  3: (scene) => {
    setGlow(scene, pal.blueLight);
    onEachStep(scene, (g, x, y, i) => {
      g.fillStyle(hex(pal.white)).fillRect(x, y, 24, 1);
      g.fillStyle(0xbfe6f7);
      for (let k = (i * 5) % 7; k < 24; k += 7) g.fillRect(x + k, y + 1, 2, 1).fillRect(x + k + 1, y + 2, 1, 1);
    });
    const ice = scene.add.graphics().setDepth(31);
    for (let x = 0; x < scene.scale.width; x += 9) {
      const h = 3 + ((x * 7) % 9);
      ice.fillStyle(0xbfe6f7).fillRect(x, 10, 3, h);
      ice.fillStyle(hex(pal.white)).fillRect(x, 10, 1, h - 1);
    }
    particles(scene, 34, (any) => ({ x: rand(0, scene.scale.width), y: any ? rand(0, 208) : -2, vx: rand(-0.6, -0.2), vy: rand(0.6, 1.2), color: 0xffffff, size: Math.random() < 0.3 ? 2 : 1 }));
    peek(scene, 'helado', 'heladoBob', 4);
    return { onStep: (i, chef) => {
      if (i % 2 === 0) puff(scene, chef.x + 8, chef.y - 16, 0xbfe6f7, 0);
      if (i === 5) {
        scene.sfx.play('chill');
        [2, -2, 2, -2, 0].forEach((dx, k) => scene.time.delayedCall(k * 40, () => (chef.x += dx)));
      }
    } };
  },
  // 4 La Panaderia: calor del horno, harina en el aire y una baguette apurada
  4: (scene) => {
    setGlow(scene, pal.orangeDark);
    wallProps(scene, 'decoBread', 130, 36);
    particles(scene, 26, (any) => ({ x: rand(0, scene.scale.width), y: any ? rand(0, 208) : -2, vx: 0, vy: rand(0.3, 0.6), wobble: 0.4, color: 0xfff6e8, size: 1 }));
    // ondas de calor que salen de la puerta
    const { door } = scene;
    particles(scene, 10, () => ({ x: door.x + rand(0, door.w), y: door.y + rand(10, door.h), vx: 0, vy: -0.8, wobble: 0.6, color: 0xff9f1c, size: 1, alpha: 0.8 }), 8);
    peek(scene, 'baguette', 'baguetteHop', 4);
    return null;
  },
  // 5 La Bodega: oscuridad, una vela en la mano de la pared y un corcho que salta
  5: (scene) => {
    setGlow(scene, pal.yellowDark);
    wallProps(scene, 'decoCandle', 90, 44);
    const dark = scene.add.graphics().setDepth(28);
    const shade = (cx, cy) => {
      dark.clear();
      const w = scene.scale.width;
      for (let y = 0; y < 208; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const d = Math.hypot(x + 2 - cx, (y + 2 - cy) * 1.2);
          if (d < 44) continue;
          // borde tramado: la luz se corta en cuadritos, sin degradé
          if (d < 56 && ((x + y) / 4) % 2) continue;
          dark.fillStyle(0x1a1220, 0.62).fillRect(x, y, 4, 4);
        }
      }
    };
    shade(scene.chef.x, scene.chef.y - 12);
    particles(scene, 12, (any) => ({ x: rand(0, scene.scale.width), y: any ? rand(20, 200) : 210, vx: rand(-0.2, 0.2), vy: -0.3, color: 0xffd23f, size: 1, alpha: 0.8 }), 29);
    peek(scene, 'corcho', 'corchoHop', 4);
    return { onStep: (i, chef) => shade(chef.x, chef.y - 12) };
  },
  // 6 La Despensa: estantes con frascos, ajos colgados y una lata que vigila
  6: (scene) => {
    setGlow(scene, pal.creamDark);
    wallProps(scene, 'decoJars', 100, 34);
    wallProps(scene, 'decoGarlic', 150, 70);
    particles(scene, 16, (any) => ({ x: rand(0, scene.scale.width), y: any ? rand(0, 208) : 210, vx: rand(-0.2, 0.2), vy: -0.25, wobble: 0.3, color: 0xe9c98a, size: 1 }));
    peek(scene, 'lata', 'lataIdle', 4);
    return null;
  },
  // 7 La Terraza: arriba se ve el cielo, viento con hojas y una paloma que pasa
  7: (scene) => {
    const { door } = scene;
    setGlow(scene, pal.blueLight);
    const sky = scene.add.graphics().setDepth(5.6).setVisible(false);
    sky.fillStyle(hex(pal.blueLight)).fillRect(door.x + 3, door.y + 3, 22, 41);
    sky.fillStyle(hex(pal.white)).fillRect(door.x + 7, door.y + 12, 8, 2).fillRect(door.x + 9, door.y + 11, 4, 1);
    sky.fillStyle(hex(pal.yellow)).fillRect(door.x + 17, door.y + 7, 4, 4);
    scene.onDoor = (open) => sky.setVisible(open); // con la puerta cerrada no se ve el cielo
    scene.time.delayedCall(scene.beat(3), () => scene.openDoor(true));
    particles(scene, 14, (any) => ({ x: any ? rand(0, scene.scale.width) : scene.scale.width + 2, y: rand(20, 190), vx: rand(-2.6, -1.6), vy: rand(-0.2, 0.4), wobble: 0.5, color: [0x5bd16a, 0xff9f1c, 0x2e8f4a][Math.floor(Math.random() * 3)], size: 2 }));
    const bird = scene.add.sprite(scene.scale.width + 20, 30, 'paloma').play('palomaFlap').setDepth(32);
    scene.time.addEvent({ delay: 60, loop: true, callback: () => {
      bird.x -= 2;
      bird.y += Math.round(Math.sin(bird.x / 14));
    } });
    return null;
  },
  // 8 La Oficina de Don Martino: alfombra roja, papeles que vuelan y su sombra en la puerta
  8: (scene) => {
    setGlow(scene, pal.red);
    wallProps(scene, 'decoClock', 140, 40);
    onEachStep(scene, (g, x, y) => {
      g.fillStyle(hex(pal.red)).fillRect(x, y, 24, 3);
      g.fillStyle(hex(pal.yellowDark)).fillRect(x, y + 3, 24, 1);
    });
    particles(scene, 12, (any) => ({ x: rand(0, scene.scale.width), y: any ? rand(0, 208) : -3, vx: rand(-0.5, 0.5), vy: rand(0.5, 0.9), wobble: 0.6, color: 0xfff6e8, size: 2 }));
    const boss = peek(scene, 'martino', 'martinoWalk', 5);
    boss.setTint(0x2b1d2e); // solo la silueta
    scene.time.delayedCall(scene.beat(5), () => scene.sfx.play('bossRoar'));
    return null;
  },
  default: () => null,
};
