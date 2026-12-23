// Efectos de sonido como datos. Cada uno es una lista de partes (ver src/audio/effectSynth.js):
// tono { wave, from, to }, notas { notes, step } o ruido { noise, filter }. vary = desafine al azar en
// centesimas, para que lo que se repite mucho no canse. duck = cuanto agacha la musica y por cuanto.

const voice = (from, to, extra) => ({ wave: 'sawtooth', from, to, duration: 0.45, volume: 0.42, attack: 0.03, vibrato: 90, vibratoRate: 24, filter: 1400, ...extra });

export const sfxPresets = {
  // --- cocinero ---
  shoot: [{ wave: 'p25', from: 620, to: 260, duration: 0.055, volume: 0.54, vary: 60 }, { noise: 'white', band: 'highpass', filter: 5000, duration: 0.03, volume: 0.216 }],
  shootSpread: [{ noise: 'crunch', filter: 3800, filterTo: 900, duration: 0.1, volume: 0.52, vary: 80 }, { wave: 'p50', from: 260, to: 110, duration: 0.08, volume: 0.338, vary: 40 }],
  shootHeavy: [{ wave: 'triangle', from: 210, to: 58, duration: 0.17, volume: 0.6, vary: 40 }, { noise: 'crunch', filter: 900, duration: 0.05, volume: 0.3 }],
  shootRapid: [{ wave: 'p12', from: 980, to: 640, duration: 0.03, volume: 0.823, vary: 90 }],
  shootWater: [{ noise: 'white', band: 'bandpass', filter: 3400, filterTo: 2200, q: 0.8, duration: 0.07, volume: 0.3, vary: 200 }],
  shootBlade: [{ noise: 'white', band: 'bandpass', filter: 2200, filterTo: 5200, q: 2, duration: 0.16, volume: 0.42 }, { wave: 'triangle', from: 1480, to: 1760, duration: 0.14, volume: 0.17, vary: 40 }],
  shootCream: [{ wave: 'sine', from: 210, to: 420, duration: 0.1, volume: 0.36, vary: 90 }, { noise: 'brown', filter: 800, duration: 0.07, volume: 0.3 }],
  shootFlame: [{ noise: 'white', band: 'bandpass', filter: 1100, filterTo: 700, q: 0.6, duration: 0.09, volume: 0.3, vary: 200 }],
  shootGrate: [0, 0.03, 0.06].map((delay) => ({ noise: 'crunch', band: 'bandpass', filter: 4200, q: 3, duration: 0.03, delay, volume: 0.42, vary: 300 })),
  shootMortar: [{ wave: 'triangle', from: 170, to: 60, duration: 0.2, volume: 0.6 }, { noise: 'crunch', filter: 800, duration: 0.07, volume: 0.36 }],
  shootSkewer: [{ wave: 'p25', from: 1100, to: 180, duration: 0.13, volume: 0.3 }, { noise: 'white', band: 'highpass', filter: 3000, duration: 0.09, volume: 0.24 }],
  shootBlend: [{ wave: 'sawtooth', from: 180, to: 310, duration: 0.12, volume: 0.17, filter: 1600, vibrato: 120, vibratoRate: 40 }],
  shootTong: [{ wave: 'triangle', from: 990, duration: 0.05, volume: 0.27, vary: 60 }, { wave: 'triangle', from: 740, duration: 0.06, delay: 0.05, volume: 0.24, vary: 60 }],
  shootLeaf: [{ noise: 'white', band: 'bandpass', filter: 1800, filterTo: 3000, q: 1, duration: 0.18, volume: 0.36, vary: 100 }, { wave: 'sine', from: 330, to: 494, duration: 0.16, volume: 0.2 }],
  shootEgg: [{ wave: 'sine', from: 520, to: 240, duration: 0.09, volume: 0.42, vary: 60 }],
  shootIce: [{ wave: 'triangle', from: 1760, to: 1320, duration: 0.09, volume: 0.24, vary: 90 }, { noise: 'crunch', band: 'bandpass', filter: 3600, q: 3, duration: 0.03, volume: 0.36 }],
  shootScrew: [{ wave: 'p25', from: 130, to: 210, duration: 0.24, volume: 0.24, vibrato: 200, vibratoRate: 26, filter: 1500 }],
  blast: [{ noise: 'crunch', filter: 2600, filterTo: 260, duration: 0.26, volume: 0.42 }, { wave: 'triangle', from: 170, to: 50, duration: 0.2, volume: 0.5 }],
  ding: [{ wave: 'triangle', from: 2093, duration: 0.22, volume: 0.24 }],
  napkin: [{ noise: 'white', band: 'bandpass', filter: 700, filterTo: 3600, q: 0.8, duration: 0.34, volume: 0.5 }, { wave: 'triangle', notes: [392, 587], step: 0.08, duration: 0.14, volume: 0.24 }],
  pop: [{ wave: 'sine', from: 380, to: 900, duration: 0.05, volume: 0.36, vary: 200 }],
  stretch: [{ wave: 'sine', from: 180, to: 620, duration: 0.22, volume: 0.3, vibrato: 40, vibratoRate: 14 }],
  dash: [{ noise: 'white', band: 'bandpass', filter: 700, filterTo: 4200, q: 1.2, duration: 0.17, volume: 0.966 }, { wave: 'triangle', from: 240, to: 620, duration: 0.12, volume: 0.368 }],
  swing: [{ noise: 'white', band: 'bandpass', filter: 3200, filterTo: 700, q: 1.4, duration: 0.13, volume: 1.176, vary: 80 }],
  // la sarten suena a sarten: fundamental y dos parciales que no son armonicos
  deflect: [{ wave: 'triangle', from: 740, duration: 0.3, volume: 0.48, vary: 30 }, { wave: 'sine', from: 1968, duration: 0.22, volume: 0.256, vary: 30 }, { wave: 'p12', from: 3110, duration: 0.05, volume: 0.224 }],
  hurt: [{ wave: 'p50', from: 420, to: 95, duration: 0.24, volume: 0.42, vibrato: 60, vibratoRate: 30 }, { noise: 'crunch', filter: 1600, duration: 0.08, volume: 0.34 }],
  death: [{ wave: 'p25', notes: [659, 622, 587, 554, 523, 440, 330, 220], step: 0.085, duration: 0.12, volume: 0.23 }, { wave: 'triangle', from: 110, to: 38, duration: 0.7, delay: 0.62, volume: 0.432 }, { noise: 'crunch', filter: 700, duration: 0.3, delay: 0.62, volume: 0.288 }],

  // --- pelea ---
  hit: [{ wave: 'p50', from: 300, to: 130, duration: 0.05, volume: 0.48, vary: 120 }, { noise: 'crunch', filter: 2200, duration: 0.025, volume: 0.32 }],
  enemyDie: [{ noise: 'crunch', filter: 2600, filterTo: 300, duration: 0.15, volume: 0.42, vary: 200 }, { wave: 'p25', from: 520, to: 90, duration: 0.15, volume: 0.26, vary: 200 }, { wave: 'sine', from: 180, to: 60, duration: 0.12, delay: 0.04, volume: 0.34 }],
  lunge: [{ wave: 'p25', from: 190, to: 520, duration: 0.11, volume: 0.48, vary: 90 }],
  cry: [{ wave: 'triangle', from: 760, to: 430, duration: 0.26, volume: 0.32, vibrato: 70, vibratoRate: 11, vary: 80 }],
  seedBurst: [{ wave: 'p12', from: 620, to: 1040, duration: 0.06, volume: 0.44, vary: 120 }],
  summon: [{ wave: 'triangle', notes: [294, 370, 440, 587], step: 0.045, duration: 0.09, volume: 0.28 }],
  fuse: [{ wave: 'p12', from: 820, to: 1560, duration: 0.26, volume: 0.17 }, { noise: 'white', band: 'highpass', filter: 6000, duration: 0.24, volume: 0.1, attack: 0.1 }],
  boom: [{ noise: 'crunch', filter: 2400, filterTo: 160, duration: 0.42, volume: 0.62 }, { wave: 'triangle', from: 150, to: 34, duration: 0.34, volume: 0.7 }],
  puff: [{ noise: 'white', band: 'bandpass', filter: 1800, q: 0.8, duration: 0.08, volume: 0.6, vary: 200 }],
  splat: [{ wave: 'sine', from: 420, to: 90, duration: 0.13, volume: 0.42, vary: 120 }, { noise: 'crunch', filter: 1500, filterTo: 500, duration: 0.1, delay: 0.02, volume: 0.3 }],
  steam: [{ noise: 'white', band: 'bandpass', filter: 5200, filterTo: 2600, q: 0.7, duration: 0.55, volume: 0.28, attack: 0.05 }],
  lid: [{ wave: 'triangle', from: 1320, duration: 0.16, volume: 0.24, vary: 40 }, { wave: 'sine', from: 2790, duration: 0.12, volume: 0.13 }, { wave: 'triangle', from: 1190, duration: 0.14, delay: 0.1, volume: 0.18 }],
  chill: [{ wave: 'sine', notes: [2093, 2637], step: 0.04, duration: 0.14, volume: 0.17, vary: 40 }],
  freeze: [{ wave: 'p12', notes: [2349, 1976, 1661, 1319, 1047], step: 0.035, duration: 0.1, volume: 0.2 }, { noise: 'white', band: 'highpass', filter: 7000, duration: 0.22, volume: 0.2 }],
  crack: [{ noise: 'crunch', band: 'bandpass', filter: 3600, q: 1.2, duration: 0.05, volume: 0.42, vary: 200 }, { noise: 'crunch', band: 'bandpass', filter: 2300, q: 1.4, duration: 0.09, delay: 0.05, volume: 0.36, vary: 200 }, { wave: 'p12', from: 1300, to: 380, duration: 0.09, volume: 0.14 }],
  scoop: [{ wave: 'sine', from: 260, to: 640, duration: 0.13, volume: 0.34, vary: 80 }],
  clack: [{ noise: 'crunch', band: 'bandpass', filter: 2600, q: 6, duration: 0.03, volume: 1.02, vary: 150 }, { noise: 'crunch', band: 'bandpass', filter: 1900, q: 6, duration: 0.04, delay: 0.05, volume: 0.85, vary: 150 }],
  slide: [{ noise: 'white', band: 'bandpass', filter: 4600, filterTo: 2200, q: 0.9, duration: 0.36, volume: 0.26, attack: 0.06 }],
  cluck: [{ wave: 'p25', from: 520, to: 980, duration: 0.07, volume: 0.24, vary: 90 }, { wave: 'p25', from: 760, to: 380, duration: 0.12, delay: 0.08, volume: 0.24, vary: 90 }],

  // --- jefes: cada uno entra con su propia voz (roar_ + el jefe del piso) ---
  bossRoar: [voice(95, 170)],
  roar_pomodoro: [voice(130, 72), { wave: 'sine', notes: [210, 260, 190, 240, 170], step: 0.06, duration: 0.07, volume: 0.3 }],
  roar_olla: [{ wave: 'p12', from: 900, to: 2100, duration: 0.6, volume: 0.2, attack: 0.15, vibrato: 45, vibratoRate: 13 }, { noise: 'white', band: 'highpass', filter: 4200, duration: 0.6, volume: 0.24, attack: 0.2 }, { wave: 'triangle', from: 90, to: 60, duration: 0.3, volume: 0.5 }],
  roar_pollo: [{ wave: 'p25', from: 380, to: 1150, duration: 0.14, volume: 0.28 }, { wave: 'p25', from: 1150, to: 300, duration: 0.42, delay: 0.14, volume: 0.28, vibrato: 130, vibratoRate: 17 }, { noise: 'white', band: 'highpass', filter: 6500, duration: 0.3, volume: 0.14 }],
  roar_pizza: [voice(180, 90, { duration: 0.6, vibratoRate: 9, vibrato: 160 }), { noise: 'crunch', filter: 1200, filterTo: 300, duration: 0.35, volume: 0.3 }],
  roar_barril: [voice(66, 48, { duration: 0.6 }), { wave: 'triangle', notes: [98, 87, 73], step: 0.14, duration: 0.16, volume: 0.45 }],
  roar_lasagna: [voice(84, 120, { duration: 0.5 }), { noise: 'crunch', filter: 700, duration: 0.45, volume: 0.36, attack: 0.1 }, { wave: 'sine', from: 160, to: 60, duration: 0.3, delay: 0.3, volume: 0.4 }],
  roar_chori: [voice(150, 230, { duration: 0.35 }), { noise: 'crunch', band: 'bandpass', filter: 3000, filterTo: 1200, duration: 0.5, volume: 0.36 }],
  // el acorde menor de un bandoneon con mal humor
  roar_martino: [147, 175, 220, 294].map((from) => ({ wave: 'sawtooth', from, duration: 0.75, volume: 0.17, attack: 0.05, hold: 0.25, filter: 1700, vibrato: 18, vibratoRate: 6 })),
  bossSlam: [{ noise: 'crunch', filter: 1300, filterTo: 120, duration: 0.3, volume: 0.6 }, { wave: 'triangle', from: 120, to: 32, duration: 0.32, volume: 0.8 }],
  bossDie: [{ noise: 'crunch', filter: 3000, filterTo: 100, duration: 0.95, volume: 0.48 }, { wave: 'p50', from: 460, to: 36, duration: 0.95, volume: 0.288, vibrato: 200, vibratoRate: 14 }, { wave: 'triangle', notes: [110, 82, 62], step: 0.2, duration: 0.24, volume: 0.56 }],
  bossClear: [
    { wave: 'p25', notes: [523, 659, 784], step: 0.1, duration: 0.12, volume: 0.198 }, { wave: 'p25', from: 1047, duration: 0.34, delay: 0.3, hold: 0.16, volume: 0.198 },
    { wave: 'p25', from: 880, duration: 0.14, delay: 0.62, volume: 0.198 }, { wave: 'p25', from: 1047, duration: 0.9, delay: 0.76, hold: 0.4, volume: 0.198, vibrato: 16 },
    { wave: 'p12', notes: [392, 523, 659], step: 0.1, duration: 0.12, volume: 0.124 }, { wave: 'p12', from: 784, duration: 0.34, delay: 0.3, volume: 0.124 }, { wave: 'p12', from: 698, duration: 0.14, delay: 0.62, volume: 0.124 }, { wave: 'p12', from: 784, duration: 0.9, delay: 0.76, hold: 0.4, volume: 0.124 },
    { wave: 'triangle', from: 131, duration: 0.3, volume: 0.31 }, { wave: 'triangle', from: 175, duration: 0.3, delay: 0.3, volume: 0.31 }, { wave: 'triangle', from: 131, duration: 0.9, delay: 0.76, hold: 0.3, volume: 0.31 },
  ],

  // --- premios, puertas y menus ---
  coin: [{ wave: 'p25', from: 988, duration: 0.05, volume: 0.2 }, { wave: 'p25', from: 1319, duration: 0.16, delay: 0.05, volume: 0.2 }],
  item: [{ wave: 'p25', notes: [523, 659, 784, 1047, 1319], step: 0.07, duration: 0.1, volume: 0.26 }, { wave: 'triangle', from: 1568, duration: 0.4, delay: 0.35, volume: 0.24, vibrato: 14 }],
  buy: [{ noise: 'crunch', band: 'bandpass', filter: 2400, q: 4, duration: 0.05, volume: 0.425 }, { wave: 'triangle', from: 2093, duration: 0.4, delay: 0.08, volume: 0.204 }, { wave: 'sine', from: 2637, duration: 0.45, delay: 0.12, volume: 0.145 }, { wave: 'p25', notes: [784, 988, 1175], step: 0.07, duration: 0.1, delay: 0.16, volume: 0.17 }],
  dropItem: [{ wave: 'p25', notes: [784, 587, 392], step: 0.06, duration: 0.09, volume: 0.24 }, { noise: 'crunch', filter: 1100, duration: 0.05, delay: 0.18, volume: 0.34 }],
  heal: [{ wave: 'triangle', notes: [440, 554, 659, 880], step: 0.06, duration: 0.16, volume: 0.272 }],
  denied: [{ wave: 'p50', notes: [175, 131], step: 0.1, duration: 0.09, volume: 0.24 }],
  doorClose: [{ wave: 'triangle', from: 130, to: 52, duration: 0.2, volume: 0.7 }, { noise: 'crunch', filter: 1100, duration: 0.07, volume: 0.4 }, { noise: 'crunch', band: 'bandpass', filter: 2700, q: 5, duration: 0.04, delay: 0.12, volume: 0.5 }],
  doorOpen: [{ noise: 'crunch', band: 'bandpass', filter: 2400, q: 5, duration: 0.03, volume: 0.45 }, { wave: 'p25', notes: [330, 494], step: 0.07, duration: 0.11, delay: 0.03, volume: 0.22 }],
  clear: [{ wave: 'p25', notes: [659, 784, 988], step: 0.085, duration: 0.11, volume: 0.27 }, { wave: 'p12', notes: [494, 587, 784], step: 0.085, duration: 0.13, volume: 0.16 }],
  stairs: [{ wave: 'p25', notes: [392, 523, 659, 784], step: 0.1, duration: 0.13, volume: 0.27 }],
  menuMove: [{ wave: 'p25', from: 440, duration: 0.03, volume: 0.408 }],
  menuPick: [{ wave: 'p25', notes: [659, 988], step: 0.05, duration: 0.08, volume: 0.22 }],
  typeKey: [{ noise: 'crunch', band: 'bandpass', filter: 3100, q: 5, duration: 0.02, volume: 1.092, vary: 250 }],
  paper: [0, 0.05, 0.11, 0.15, 0.22].map((delay) => ({ noise: 'white', band: 'bandpass', filter: 3400, q: 1.1, duration: 0.05, delay, volume: 0.416, vary: 500 })),
  thunder: [{ noise: 'white', band: 'highpass', filter: 2500, duration: 0.08, volume: 0.34 }, { noise: 'brown', filter: 420, filterTo: 90, duration: 2.1, attack: 0.05, volume: 0.95 }],
};

// Lo que hace lugar en la musica: [cuanto queda, segundos]
export const sfxDucks = { bossRoar: [0.35, 0.7], bossDie: [0.2, 1.1], hurt: [0.55, 0.18], thunder: [0.5, 1], freeze: [0.6, 0.25] };
