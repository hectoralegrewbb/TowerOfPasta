// Un tema por piso de Tower of Pasta y los dos de jefe.
// Capa 0: explorar, cuarto limpio. Capa 1: puertas trabadas, entra la bateria completa y la segunda voz.

const strum = { wave: 'p12', volume: 0.085, env: 'pluck', octave: 4, pan: -0.3 };
const bass = { wave: 'triangle', volume: 0.273, env: 'hold', octave: 2, gate: 0.75 };
const lead = { wave: 'p25', volume: 0.2, env: 'hold', vibrato: 9, echo: 0.14 };
const second = { wave: 'p12', volume: 0.12, env: 'hold', octave: 4, pan: 0.32, at: 1 };
const lightDrums = { h: 0, r: 0, a: 0, k: 1, s: 1, o: 1, t: 1, c: 1 };

export const floorSongs = {
  // Piso 1: tarantela a contratiempo, comedor lleno y todo volando.
  salon: {
    bpm: 140, gain: 0.56, mix: { lead: 1.43 }, order: ['a', 'a', 'b'], drumsAt: lightDrums, drumVolume: 0.36,
    voices: {
      lead, harm: { ...second, pattern: '5:4 3:4 5:4 8:4' },
      chord: { ...strum, pattern: '. * . * . * . *' },
      bass: { ...bass, pattern: '1 .:1 1:1 5 8 1 .:1 1:1 5 3' },
    },
    drums: { k: 'x...x...x...x...', s: '..x...x...x...x-', h: 'x.x.x.x.x.x.x.x.' },
    sections: {
      a: {
        chords: 'Dm | Dm | Gm | A7 | Dm | Bb | Gm A7 | Dm',
        lead: 'a5 bb5 a5 f5 d5:4 .:4 | c#5 d5 e5 a4 d5:4 .:4 | g5 a5 bb5 a5 g5 f5 e5 d5 | e5:4 c#5:4 a4:6 . | a5 bb5 a5 f5 d5:4 f5 a5 | bb5:4 a5 g5 f5:4 d5 f5 | g5 f5 e5 d5 c#5 d5 e5 c#5 | d5:6 a4 d5:4 .:4',
      },
      b: {
        chords: 'F | C | Dm | A7 | Bb | F | Gm | A7',
        lead: 'c6:4 a5 f5 c6:4 a5 f5 | g5:3 a5:1 g5 e5 c5:4 e5 g5 | f5:4 d5 f5 a5:4 d6:4 | c#6:4 a5 e5 c#5:6 . | d6:4 bb5 f5 d5:4 f5 bb5 | c6:4 a5 f5 c5:4 f5 a5 | bb5 a5 g5 f5 g5:4 bb5:4 | a5:4 g5 f5 e5 c#5 e5 a5',
        harm: 'a5:4 f5 c5 a5:4 f5 c5 | e5:4 e5 c5 g4:4 c5 e5 | d5:4 a4 d5 f5:4 a5:4 | e5:4 c#5 a4 a4:6 . | bb5:4 f5 d5 bb4:4 d5 f5 | a5:4 f5 c5 a4:4 c5 f5 | d5:4 bb4:4 d5:4 g5:4 | c#5:4 e5 d5 c#5 a4 c#5 e5',
      },
    },
  },

  // Piso 2: cocina a full, cuchillos picando sin parar.
  cocina: {
    bpm: 150, gain: 0.56, mix: { lead: 1.41 }, order: ['a', 'a', 'b'], drumsAt: lightDrums, drumVolume: 0.36,
    voices: {
      lead: { ...lead, env: 'hold', gate: 0.8 }, harm: { ...second, pattern: '8:4 5:4 3:4 5:4' },
      arp: { wave: 'p12', volume: 0.07, env: 'short', octave: 4, unit: 1, pan: -0.3, pattern: '8 5 3 5 8 5 3 5 8 5 3 5 8 5 3 5' },
      bass: { ...bass, unit: 1, env: 'pluck', volume: 0.31, pattern: '1 1 8 1 1 8 1 1 1 1 8 1 5 8 5 3' },
    },
    drums: { k: 'x...x...x...x...', s: '....x.......x..-', r: 'x.xx..x.x.xx.x.x' },
    sections: {
      a: {
        chords: 'Gm | Gm | Eb | D7 | Gm | Cm | D7 | Gm',
        lead: 'g5:1 g5:1 .:1 g5:1 bb5 g5 d5 f5 g5:4 | g5:1 g5:1 .:1 g5:1 bb5 c6 bb5 a5 f5:4 | eb5:1 eb5:1 .:1 eb5:1 g5 eb5 bb4 d5 eb5:4 | d5 eb5 d5 c5 a4 c5 d5 f#5 | g5:1 g5:1 .:1 g5:1 bb5 g5 d5 f5 g5:4 | c6:1 c6:1 .:1 c6:1 eb6 c6 g5 bb5 c6:4 | d6 c6 a5 f#5 d5 f#5 a5 c6 | bb5 a5 g5:4 . d5 g5:4',
      },
      b: {
        chords: 'Bb | F | Cm | Gm | Eb | Bb | Cm | D7',
        lead: 'd6:6 bb5 f5:4 bb5 d6 | c6:6 a5 f5:8 | eb6:6 c6 g5:4 c6 eb6 | d6:4 bb5:4 g5:8 | g5:6 bb5 eb6:4 d6 c6 | d6:6 bb5 f5:4 .:4 | c6 d6 eb6 d6 c6 bb5 g5 eb5 | f#5:4 a5:4 d6:4 .:4',
      },
    },
  },

  // Piso 3: campanitas de hielo y pasos con cuidado de no resbalar.
  camara: {
    bpm: 116, gain: 0.96, mix: { lead: 0.50 }, order: ['a', 'b'], drumsAt: { ...lightDrums, a: 0 }, drumVolume: 0.331, echoFeedback: 0.42,
    voices: {
      lead: { wave: 'triangle', volume: 0.34, env: 'bell', echo: 0.45, shape: { decay: 0.45 } },
      glass: { wave: 'p12', volume: 0.05, env: 'bell', octave: 5, echo: 0.4, pan: 0.35, unit: 1, pattern: '1 5 10 5 12 10 5 10 1 5 10 5 12 10 5 3' },
      harm: { ...second, env: 'pluck', pattern: '. 3 . 5 . 3 . 8' },
      bass: { ...bass, env: 'pluck', volume: 0.31, pattern: '1:3 1:1 .:4 5 . 3 .' },
    },
    drums: { k: 'x.....x.x.......', s: '....x.......x...', a: '..-...-...-...-.', h: 'x.x.x.x.x.x.x.x.' },
    sections: {
      a: {
        chords: 'Em | Cmaj7 | Am | B7 | Em | Cmaj7 | F#m7b5 | B7',
        lead: 'b5:4 g5 e5 f#5:6 . | g5:4 e5 b4 c5:6 . | a5:4 e5 c5 d5:4 e5:4 | d#5:6 f#5 b4:8 | b5:4 g5 e5 f#5:4 g5:4 | e6:4 d6 b5 g5:6 . | a5 g5 f#5 e5 c5:4 e5:4 | d#5:4 f#5:4 b5:6 .',
      },
      b: {
        chords: 'Am | Em | Am | Em | C | G | F#m7b5 | B7',
        lead: 'c6:4 b5:4 a5:8 | b5:4 a5:4 g5:8 | c6:4 b5 a5 e6:8 | d6:4 b5:4 e5:8 | g5:3 a5:1 g5 e5 c5:8 | b5:3 c6:1 b5 g5 d5:8 | a5 c6 e6 c6 a5 f#5 e5 c5 | d#5 f#5 a5 b5 d#6:4 .:4',
      },
    },
  },

  // Piso 4: pan caliente, shuffle gordito.
  panaderia: {
    bpm: 128, gain: 0.62, mix: { lead: 1.10 }, order: ['a', 'b', 'a'], drumsAt: lightDrums, drumVolume: 0.346, swing: { unit: 2, amount: 0.3 },
    voices: {
      lead: { ...lead, wave: 'p50', volume: 0.15 }, harm: { ...second, pattern: '3:4 5:4 3:4 5:4' },
      chord: { ...strum, pattern: '. * . * . * . *' },
      bass: { ...bass, pattern: '1:4 5:4 8:4 5:4' },
    },
    drums: { k: 'x.......x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    sections: {
      a: {
        chords: 'F | F | Bb | C7 | F | Dm | Gm C7 | F',
        lead: 'c5 f5 a5 f5 c6:4 a5:4 | g5 a5 g5 f5 d5:4 c5:4 | d5 f5 bb5 f5 d6:4 bb5:4 | c6 bb5 g5 e5 g5:6 . | c5 f5 a5 f5 c6:4 a5:4 | d6 c6 a5 f5 a5:4 f5:4 | g5 a5 bb5 g5 e5 g5 c6 e5 | f5:6 c5 f5:4 .:4',
      },
      b: {
        chords: 'Bb | F | Gm | F | Bb | Am | Gm | C7',
        lead: 'd6:6 c6 bb5:4 f5:4 | c6:6 a5 f5:8 | bb5:4 a5 g5 d5:4 g5:4 | a5:4 c6:4 f5:8 | d6:4 f6:4 d6 c6 bb5:4 | c6:4 e6:4 c6 g5 a5:4 | bb5 a5 g5 a5 bb5 c6 d6 bb5 | c6:4 bb5 g5 e5:4 c5:4',
      },
    },
  },

  // Piso 5: vals con unas copas de mas, las notas llegan patinando.
  bodega: {
    bpm: 144, gain: 0.89, mix: { lead: 0.63 }, meter: 12, order: ['a', 'a2', 'b'], drumsAt: lightDrums, drumVolume: 0.346, echoFeedback: 0.36,
    voices: {
      lead: { ...lead, wave: 'p50', volume: 0.15, env: 'soft', vibrato: 20, echo: 0.25 }, harm: { ...second, pattern: '5:8 3:4' },
      chord: { ...strum, pattern: '.:4 * . * .' },
      bass: { ...bass, pattern: '1:6 .:6 | -5:6 .:6' },
    },
    drums: { k: 'X...........', s: '....x...x...', r: '....-...-...', t: '..........-.' },
    sections: {
      a: {
        chords: 'Cm | G7 | Cm | Cm | Fm | Cm | D7 | G7',
        lead: 'g5:4 >ab5 >g5 eb5:4 | f5:4 >g5 >f5 d5:4 | eb5:4 d5 c5 g4:4 | c5:8 .:4 | ab5:4 >bb5 >ab5 f5:4 | g5:4 >ab5 >g5 eb5:4 | f#5:4 a5:4 >c6:4 | b5:6 g5 d5:4',
      },
      a2: {
        chords: 'Cm | G7 | Cm | C7 | Fm | Cm | G7 | Cm',
        lead: 'g5:4 >ab5 >g5 eb5:4 | f5:4 >g5 >f5 d5:4 | eb5:4 g5:4 c6:4 | >bb5:8 e5:4 | ab5:4 >bb5 >ab5 f5:4 | g5:4 >ab5 >g5 eb5:4 | ab5 g5 f5 d5 b4 d5 | c5:8 .:4',
      },
      b: {
        chords: 'Ab | Eb | Ab | Eb | Fm | Cm | D7 | G7',
        lead: 'c6:4 >eb6:4 c6:4 | bb5:4 g5:4 eb5:4 | c6:4 eb6 d6 c6 ab5 | >bb5:8 .:4 | ab5:4 >c6:4 ab5:4 | g5:4 c6:4 >eb6:4 | d6 c6 a5 f#5 a5 c6 | b5:4 >d6:4 g5:4',
      },
    },
  },

  // Piso 6: en puntas de pie entre trampas para ratones.
  despensa: {
    bpm: 126, gain: 0.86, mix: { lead: 2.11 }, order: ['a', 'a', 'b'], drumsAt: lightDrums, drumVolume: 0.346, swing: { unit: 1, amount: 0.14 },
    voices: {
      lead: { ...lead, wave: 'p12', volume: 0.22, env: 'pluck', echo: 0.22 }, harm: { ...second, pattern: '. 5 . 3 . 5 . 3', env: 'pluck' },
      chord: { ...strum, volume: 0.06, pattern: '.:4 * .:6 * .' },
      bass: { ...bass, env: 'pluck', volume: 0.322, pattern: '1 . 5 . 1 . 5 3' },
    },
    drums: { k: 'x.......x.x.....', s: '....x.......x...', r: 'x..x..x.x..x..x.' },
    sections: {
      a: {
        chords: 'Em | Em | Am | B7 | Em | C | F#m7b5 B7 | Em',
        lead: 'e5 . g5 .:1 g5:1 f#5 . d#5 . | e5 b4 .:4 e4:1 g4:1 b4:1 e5:1 g5 . | a5 . c6 .:1 c6:1 b5 . a5 . | b5 f#5 .:4 d#5:1 f#5:1 a5:1 b5:1 d#6 . | e6 . d6 .:1 d6:1 b5 . g5 . | c6 . b5 .:1 b5:1 g5 . e5 . | a5 g5 f#5 e5 d#5 f#5 b4 d#5 | e5 . b4 . e5:4 .:4',
      },
      b: {
        chords: 'G | D | Em | B7 | C | G | Am | B7',
        lead: 'b5:4 d6:4 g5:6 . | a5:4 d6:4 f#5:6 . | g5 a5 b5 g5 e5:4 g5:4 | f#5:4 d#5:4 b4:6 . | c6:4 e6:4 g5:6 . | b5:4 d6:4 g5:6 . | a5 b5 c6 a5 e5:4 a5:4 | b5 a5 f#5 d#5 b4:4 .:4',
      },
    },
  },

  // Piso 7: la parrilla en la terraza, cumbia de domingo.
  terraza: {
    bpm: 104, gain: 0.58, mix: { lead: 1.24 }, order: ['a', 'a', 'b', 'b'], drumsAt: { ...lightDrums, c: 0 }, drumVolume: 0.36,
    voices: {
      lead: { ...lead, wave: 'p50', volume: 0.15, vibrato: 14 }, harm: { ...second, volume: 0.13 },
      chord: { ...strum, volume: 0.1, pattern: '. * . * . * . *' },
      bass: { ...bass, volume: 0.298, pattern: '1:4 3 5 1:4 5 8' },
    },
    drums: { k: 'x.......x.......', s: '......x.......x-', h: 'X.xxX.xxX.xxX.xx', c: '....-.......-...' },
    sections: {
      a: {
        chords: 'Am | Am | G | G | F | F | E7 | E7',
        lead: '. e5 a5 a5 . a5 b5 c6 | b5 a5:4 e5 e5:4 .:4 | . d5 g5 g5 . g5 a5 b5 | a5 g5:4 d5 d5:4 .:4 | . c5 f5 f5 . f5 g5 a5 | g5 f5:4 c5 a5:4 .:4 | . b4 e5 e5 f5 e5 d5 b4 | e5:4 g#5:4 b5:4 .:4',
        harm: '. c5 e5 e5 . e5 g5 a5 | g5 e5:4 c5 c5:4 .:4 | . b4 d5 d5 . d5 f5 g5 | f5 d5:4 b4 b4:4 .:4 | . a4 c5 c5 . c5 e5 f5 | e5 c5:4 a4 f5:4 .:4 | . g#4 b4 b4 d5 b4 b4 g#4 | b4:4 e5:4 g#5:4 .:4',
      },
      b: {
        chords: 'Am | Dm | G | C | F | Dm | E7 | Am',
        lead: 'c6:6 b5 a5:4 e5:4 | a5 .:1 a5:1 d6:4 c6 a5 f5:4 | b5:6 a5 g5:4 d5:4 | g5 .:1 g5:1 c6:4 b5 g5 e5:4 | a5:6 g5 f5:4 c5:4 | f5 .:1 f5:1 a5:4 g5 f5 d5:4 | e5 f5 g#5 b5 d6:4 b5:4 | a5:6 . a5 e5 a5 .',
        harm: 'a5:6 g5 e5:4 c5:4 | f5 .:1 f5:1 a5:4 a5 f5 d5:4 | g5:6 f5 d5:4 b4:4 | e5 .:1 e5:1 g5:4 g5 e5 c5:4 | f5:6 e5 c5:4 a4:4 | d5 .:1 d5:1 f5:4 e5 d5 a4:4 | b4 d5 e5 g#5 b5:4 g#5:4 | e5:6 . c5 a4 c5 .',
      },
    },
  },

  // Piso 8: tango. Don Martino te espera sentado.
  oficina: {
    bpm: 120, gain: 0.84, mix: { lead: 1.00 }, order: ['a', 'a2', 'b', 'a2'], drumsAt: { ...lightDrums, r: 0 }, drumVolume: 0.331,
    voices: {
      lead: { ...lead, volume: 0.19, vibrato: 16, echo: 0.2 }, harm: { ...second, pattern: '5:6 3:2 5:4 3:4' },
      chord: { ...strum, env: 'pluck', volume: 0.1, pattern: '* . * . * . * .' },
      bass: { ...bass, env: 'pluck', volume: 0.341, pattern: '1 . 5 . 1 . 5 . | 1 . 5 . 1 . >2:1 >3:1 >5' },
    },
    drums: { k: 'x...x...x...x...', s: '......-.....x.x-', r: '....-.......-...' },
    sections: {
      a: {
        chords: 'Dm | Dm | A7 | A7 | Gm | Dm | E7 | A7',
        lead: 'd5:3 e5:1 f5:4 >a5:6 g5 | f5:3 e5:1 f5 e5 d5:6 . | c#5:3 d5:1 e5:4 >g5:6 f5 | e5:3 d5:1 e5 d5 c#5:6 . | bb5:3 a5:1 bb5:4 g5:4 d5:4 | a5:3 g#5:1 a5:4 f5:4 d5:4 | g#5 b5 d6:4 b5 g#5 e5:4 | a5:4 g5 e5 c#5:4 .:4',
      },
      a2: {
        chords: 'Dm | Dm | A7 | A7 | Gm | Dm | A7 | A7 Dm',
        lead: 'd5:3 e5:1 f5:4 >a5:6 g5 | f5:3 e5:1 f5 e5 d5:6 . | c#5:3 d5:1 e5:4 >g5:6 f5 | e5:3 d5:1 e5 d5 c#5:6 . | bb5:3 a5:1 bb5:4 d6:4 bb5:4 | a5:3 g#5:1 a5:4 d6:4 a5:4 | g5 f5 e5 d5 c#5 e5 g5 c#5 | a5! .:6 d5! .:6',
        bass: '1 . 5 . 1 . 5 . | 1 . 5 . 1 . >2:1 >3:1 >5 | 1 . 5 . 1 . 5 . | 1 . 5 . 1 . >2:1 >3:1 >5 | 1 . 5 . 1 . 5 . | 1 . 5 . 1 . 5 . | 1 . 5 . 1 . 5 . | a2! .:6 d2! .:6',
        chord: '* . * . * . * . | * . * . * . * . | * . * . * . * . | * . * . * . * . | * . * . * . * . | * . * . * . * . | * . * . * . * . | * .:6 * .:6',
      },
      b: {
        chords: 'D | D | Em | Em | A7 | A7 | D | A7',
        lead: 'f#5:6 g5 a5:4 d6:4 | c#6 b5 a5 g#5 a5:8 | g5:6 a5 b5:4 e6:4 | d6 c#6 b5 a#5 b5:8 | e5:6 f#5 g5:4 c#6:4 | b5 a5 g5 f#5 g5:4 e5:4 | f#5 a5 d6:4 f#6:4 d6:4 | c#6:4 bb5 g5 e5:4 c#5:4',
      },
    },
  },

  // Jefes de los pisos 1 a 7: la tarantela de la casa, furiosa y al doble.
  jefe: {
    bpm: 196, gain: 0.53, mix: { lead: 1.27 }, meter: 12, order: ['intro', 'a', 'a', 'b', 'a', 'c'], loopFrom: 1, drumVolume: 0.403,
    voices: {
      lead: { ...lead, volume: 0.21, echo: 0.1 }, harm: { ...second, at: 0, volume: 0.13 },
      chord: { ...strum, volume: 0.08, pattern: '. * * . * *' },
      bass: { ...bass, volume: 0.31, env: 'pluck', pattern: '1 1:1 1:1 1 1 5 1' },
    },
    drums: { k: 'X.....x..x..', s: '......X.....', h: 'x.x.x.x.x.x.' },
    sections: {
      intro: { chords: 'Em | Em | C | B7', lead: 'e5:6! .:6 | e5:6! .:6 | c5:6! e5:6! | d#5 f#5 a5 b5:6~', harm: 'e4:6! .:6 | e4:6! .:6 | c4:6! e4:6! | b4 d#5 f#5 f#5:6~', drums: { k: 'X.....X.....', t: '......x.x.x.', s: '............' } },
      a: {
        chords: 'Em | Em | Am | B7 | Em | C | F#m7b5 | B7',
        lead: 'b5 c6 b5 g5:4 e5 | d#5 e5 f#5 b4:6~ | c6 d6 c6 a5:4 e5 | d#6:4 c6 b5:6~ | b5 c6 b5 g5:4 e5 | e6 d6 c6 g5:4 e5 | a5 g5 f#5 e5 c5 a4 | b4 d#5 f#5 b5:6~',
        harm: 'g5 a5 g5 e5:4 b4 | b4 b4 d#5 f#4:6~ | a5 b5 a5 e5:4 c5 | b5:4 a5 f#5:6~ | g5 a5 g5 e5:4 b4 | c6 b5 g5 e5:4 c5 | f#5 e5 c5 c5 a4 f#4 | f#4 b4 d#5 f#5:6~',
      },
      b: {
        chords: 'Am | Em | Am | Em | C | G | F#m7b5 | B7',
        lead: 'e6:6~ c6:4 a5 | b5:6~ g5:4 e5 | e6 c6 a5 e6 c6 a5 | b5 g5 e5 b5 g5 e5 | c6:4 e6 g6:4 e6 | b5:4 d6 g6:4 d6 | f#6 e6 c6 a5 f#5 e5 | d#5 f#5 a5 b5 d#6 f#6',
        harm: 'c6:6~ a5:4 e5 | g5:6~ e5:4 b4 | a5:6 a5:6 | e5:6 e5:6 | e5:4 g5 c6:4 g5 | d5:4 g5 b5:4 g5 | a5 a5 f#5 e5 c5 c5 | b4 d#5 f#5 f#5 a5 b5',
      },
      c: {
        chords: 'Em | D | C | B7 | Em | D | C | B7',
        lead: 'e6:4 b5 g5:4 b5 | d6:4 a5 f#5:4 a5 | c6:4 g5 e5:4 g5 | b5 c6 b5 a5 f#5 d#5 | e6 e6 e6 b5 g5 b5 | d6 d6 d6 a5 f#5 a5 | c6 c6 c6 g5 e5 g5 | b5:6~ d#6:6~',
        harm: 'g5:6 e5:6 | f#5:6 d5:6 | e5:6 c5:6 | f#5:6 a4:6 | g5:6 e5:6 | f#5:6 d5:6 | e5:6 c5:6 | f#5:6~ a5:6~',
        drums: { k: 'X.....X.....', t: '....x.....x.', h: 'x...x...x...' },
      },
    },
  },

  // Jefe final: tango y tarantela a la vez.
  martino: {
    bpm: 164, gain: 0.53, mix: { lead: 1.36 }, order: ['intro', 'a', 'c', 'b', 'a'], loopFrom: 1, drumVolume: 0.389,
    voices: {
      lead: { ...lead, volume: 0.2, vibrato: 14 }, harm: { ...second, at: 0, volume: 0.12, pattern: '5:4 8:4 5:4 3:4' },
      arp: { wave: 'p12', volume: 0.06, env: 'short', octave: 5, unit: 1, pan: -0.35, pattern: '1 3 5 8 5 3 1 3 5 8 5 3 1 3 5 3' },
      bass: { ...bass, env: 'pluck', volume: 0.335, pattern: '1 1:1 1:1 5 1 1 1:1 1:1 5 8' },
    },
    drums: { k: 'x..xx...x..xx...', s: '....X.......X..-', h: 'x.x.x.x.x.x.x.x.' },
    sections: {
      intro: { chords: 'Dm | Dm | Bb | A7', lead: 'd5:3! e5:1 f5:4 >a5:8! | d5:3! e5:1 f5:4 >a5:8! | bb5:4! a5:4 g5:4 f5:4 | e5:8~ a5:8~', harm: null, arp: null, drums: { k: 'X...X...X...X...', t: '............x.xx' } },
      a: {
        chords: 'Dm | Bb | Gm | A7 | Dm | Bb | Em7b5 | A7',
        lead: 'a5 bb5 a5 f5 d5:4 a5:4 | bb5 d6 f6:4 d6 bb5 f5:4 | g5 a5 bb5 d6 g6:4 d6:4 | c#6:3 d6:1 e6:4 a5:6 . | d6:3 e6:1 f6:4 >a6:6 f6 | d6:3 c6:1 bb5:4 f5:4 d5:4 | g5 bb5 e6:4 d6 bb5 g5:4 | a5 c#6 e6 g6 e6:4 c#6:4',
      },
      c: {
        chords: 'Dm | Dm | A7 | A7 | Gm | Dm | E7 | A7',
        lead: 'd6:3 e6:1 f6:4 >a6:6 g6 | f6:3 e6:1 f6 e6 d6:6 . | c#6:3 d6:1 e6:4 >g6:6 f6 | e6:3 d6:1 e6 d6 c#6:6 . | bb5:3 a5:1 bb5:4 d6:4 g6:4 | a5:3 g#5:1 a5:4 d6:4 f6:4 | e6 d6 b5 g#5 b5:4 d6:4 | c#6:4 e6:4 a6:4 .:4',
      },
      b: {
        chords: 'Gm | Dm | Gm | Dm | Eb | Bb | A7 | A7', drums: { k: 'X.......x.x.....', s: '........X.......', h: 'x...x...x...x...', t: '..............xx' },
        lead: 'd6:8 bb5:8 | a5:8 f5:8 | d6:4 eb6:4 d6:4 bb5:4 | a5:4 bb5:4 a5:8 | g5:4 bb5:4 eb6:8 | f5:4 bb5:4 d6:8 | c#6 d6 c#6 a5 e6:4 c#6:4 | e6:8~ a6:8~',
      },
    },
  },
};
