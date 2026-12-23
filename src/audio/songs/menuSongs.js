// Musica de Tower of Pasta fuera de la pelea: titulo, intro, escalera, tienda y finales.
// El tema de la casa es una tarantela en la menor: mi fa mi do la / sol# la si mi.
// Vuelve disfrazado en casi todos los temas (en mayor cuando cobras, arrastrado cuando te despiden).

const tarantellaBass = '1:4 .:2 -5:4 .:2';
const oomPahPah = '. * * . * *';
const mandolin = { wave: 'p25', volume: 0.2, env: 'hold', vibrato: 9, echo: 0.16 };
const secondMandolin = { wave: 'p12', volume: 0.12, env: 'hold', pan: 0.35 };
const accordion = { wave: 'p25', volume: 0.075, env: 'pluck', octave: 4, pan: -0.3 };
const bass = { wave: 'triangle', volume: 0.26, env: 'hold', octave: 2, gate: 0.7 };

export const menuSongs = {
  titulo: {
    bpm: 150, gain: 0.87, mix: { lead: 0.90 }, meter: 12, order: ['intro', 'a', 'a2', 'b', 'a2'], loopFrom: 1, drumVolume: 0.302,
    voices: { lead: mandolin, harm: secondMandolin, chord: { ...accordion, pattern: oomPahPah }, bass: { ...bass, pattern: tarantellaBass } },
    drums: { k: 'x.....-.....', h: 'x.-.-.x.-.-.', a: '........-...' },
    sections: {
      intro: { chords: 'Am | E7', lead: '.:12 | .:6 b4 c5 d5' },
      a: {
        chords: 'Am | E7 | Am | E7 | Dm | Am | E7 | Am',
        lead: 'e5 f5 e5 c5:4 a4 | g#4 a4 b4 e4:6~ | a4 b4 c5 e5:4 a5 | g#5:4 f5 e5:6~ | f5 g5 f5 d5:4 a4 | e5 f5 e5 c5:4 a4 | b4 c5 d5 c5 b4 g#4 | a4:6 .:6',
      },
      a2: {
        from: 'a',
        lead: 'e5 f5 e5 c5:4 a4 | g#4 a4 b4 e4:6~ | a4 b4 c5 e5:4 a5 | g#5:4 f5 e5:6~ | f5 g5 f5 d5:4 a5 | e5 f5 e5 c5:4 a4 | b4 c5 d5 e5 d5 g#4 | a4:4 e5 a5:4 .',
        harm: 'c5 d5 c5 a4:4 e4 | e4 e4 g#4 b3:6~ | e4 g4 a4 c5:4 e5 | e5:4 d5 b4:6~ | d5 e5 d5 a4:4 f5 | c5 d5 c5 a4:4 e4 | g#4 a4 b4 c5 b4 e4 | e4:4 c5 e5:4 .',
      },
      b: {
        chords: 'C | G7 | G7 | C | F | C | Dm | E7',
        lead: 'g5:4 e5 c5 d5 e5 | f5:4 d5 b4:6~ | d5 e5 f5 g5 f5 d5 | e5:4 g5 c6:6~ | a5:4 g5 f5:4 a5 | g5:4 e5 c5:6~ | d5 e5 f5 a5:4 f5 | e5:4 d5 c5 b4 g#4',
        harm: 'e5:4 c5 g4 b4 c5 | d5:4 b4 g4:6~ | b4 c5 d5 e5 d5 b4 | c5:4 e5 e5:6~ | f5:4 e5 c5:4 f5 | e5:4 c5 g4:6~ | a4 c5 d5 f5:4 d5 | b4:4 b4 a4 g#4 e4',
      },
    },
  },

  // Telegrama, tormenta y la puerta: la tarantela a oscuras, casi sin fuerza.
  intro: {
    bpm: 84, gain: 0.68, mix: { lead: 1.76 }, meter: 12, order: ['a', 'b'], loopFrom: 0, drumVolume: 0.288, echoFeedback: 0.4,
    voices: {
      lead: { wave: 'p12', volume: 0.17, env: 'soft', vibrato: 12, echo: 0.45 },
      arp: { wave: 'triangle', volume: 0.14, env: 'bell', octave: 4, echo: 0.3, pan: 0.25, pattern: '1 5 8 10 8 5' },
      bass: { wave: 'triangle', volume: 0.248, env: 'soft', octave: 2, pattern: '1:12' },
    },
    drums: { t: 'x.........-.' },
    sections: {
      a: { chords: 'Am | Am | F | E7', lead: 'e5:6 f5 e5:4 | c5:6 . a4:4 | a4:4 c5:4 f5:4 | e5:8 .:4' },
      b: { chords: 'Am | Dm | E7 | E7', lead: 'e5:6 f5 e5:4 | d5:6 . a4:4 | g#4:4 b4:4 d5:4 | b4:8 .:4' },
    },
  },

  // Un tiempo por escalon (0,52 s): la melodia sube con el cocinero y resuelve justo al abrir la puerta.
  escalera: {
    bpm: 115.385, gain: 1.19, mix: { lead: 1.15 }, once: true, order: ['subida'], drumVolume: 0.288,
    voices: {
      lead: { wave: 'p25', volume: 0.18, env: 'pluck', echo: 0.2 },
      chord: { wave: 'p12', volume: 0.08, env: 'pluck', octave: 4, pan: -0.3 },
      bass: { wave: 'triangle', volume: 0.26, env: 'pluck', octave: 2 },
    },
    sections: {
      subida: {
        chords: 'C | Em F | G7 | C',
        lead: 'c5 e5 d5 f5 e5 g5 f5 a5 | g5 b5 a5 c6 b5 d6 c6 e6 | d6 f6 e6 g6 f6? e6? d6? b5? | c6:1 e6:1 g6:1 c7:5 .:8',
        chord: '. * . * . * . * | . * . * . * . * | . * . * .:8 | *:8 .:8',
        bass: 'c3 . d3 . e3 . f3 . | g3 . a3 . b3 . c4 . | b3 . g3 . g2:8 | c3 . g2 . c2:4 .:4',
        drums: { k: 'x...x...x...x... x...x...x...x... x...x....... .... X...............', h: '..x...x...x...x. ..x...x...x...x. ..x...x......... o...............' },
      },
    },
  },

  // La Nonna: bolero tranquilo, el unico lugar de la torre donde nadie te pega.
  tienda: {
    bpm: 100, gain: 0.51, mix: { lead: 0.92 }, order: ['a', 'b'], drumVolume: 0.216, swing: { unit: 2, amount: 0.12 },
    voices: {
      lead: { wave: 'triangle', volume: 0.3, env: 'soft', vibrato: 14, echo: 0.2 },
      chord: { wave: 'p12', volume: 0.075, env: 'pluck', octave: 4, pan: -0.25, pattern: '. * . * . * . *' },
      bass: { wave: 'triangle', volume: 0.36, env: 'hold', octave: 2, pattern: '1:6 5:2 8:4 5:4' },
    },
    drums: { r: 'x..x..x...x.x...', h: '-.-.-.-.-.-.-.-.' },
    sections: {
      a: { chords: 'G | Em | Am | D7', lead: 'b4:3 d5:1 g5:4 f#5 e5 d5:4 | e5:6 . b4:4 e5:4 | c5:3 e5:1 a5:4 g5 f#5 e5:4 | d5:8 .:4 a4:2 d5:2' },
      b: { chords: 'G | E7 | Am D7 | G', lead: 'b4:3 d5:1 g5:4 a5 b5 d6:4 | b5:4 g#5:4 e5:8 | c6 b5 a5 e5 f#5 a5 c6 f#5 | g5:8 .:8' },
    },
  },

  // El final feliz: la misma tarantela, en mayor y con sol.
  final: {
    bpm: 156, gain: 0.69, mix: { lead: 1.11 }, meter: 12, order: ['a', 'b', 'a2'], drumVolume: 0.346,
    voices: { lead: mandolin, harm: secondMandolin, chord: { ...accordion, pattern: oomPahPah }, bass: { ...bass, pattern: tarantellaBass } },
    drums: { k: 'X.....x.....', s: '..-.x...-.x.', h: 'x.x.x.x.x.x.', a: '......x.....' },
    sections: {
      a: {
        chords: 'A | E7 | A | E7 | D | A | E7 | A',
        lead: 'e5 f#5 e5 c#5:4 a4 | g#4 a4 b4 e5:6~ | a4 b4 c#5 e5:4 a5 | g#5:4 f#5 e5:6~ | f#5 g#5 a5 f#5:4 d5 | e5 f#5 e5 c#5:4 a4 | b4 c#5 d5 c#5 b4 g#4 | a4:4 e5 a5:6~',
        harm: 'c#5 d5 c#5 a4:4 e4 | e4 e4 g#4 b4:6~ | e4 g#4 a4 c#5:4 e5 | e5:4 d5 b4:6~ | d5 e5 f#5 d5:4 a4 | c#5 d5 c#5 a4:4 e4 | g#4 a4 b4 a4 g#4 e4 | e4:4 c#5 e5:6~',
      },
      a2: { from: 'a' },
      b: {
        chords: 'D | A | E7 | A | D | A | B7 | E7',
        lead: 'a5:4 f#5 d5 e5 f#5 | e5:4 c#5 a4:6~ | b4:4 d5 g#5:4 b5 | a5:4 e5 c#5:6~ | a5:4 f#5 d6:4 a5 | c#6:4 a5 e5:6~ | d#5 f#5 a5 b5 a5 f#5 | e5:4 g#5 b5:6~',
        harm: 'f#5:4 d5 a4 c#5 d5 | c#5:4 a4 e4:6~ | g#4:4 b4 d5:4 g#5 | e5:4 c#5 a4:6~ | f#5:4 d5 a5:4 f#5 | e5:4 c#5 a4:6~ | b4 d#5 f#5 f#5 d#5 b4 | b4:4 e5 g#5:6~',
      },
    },
  },

  // Despedido: arrastrado y comico, con las notas que se caen.
  despedido: {
    bpm: 80, gain: 0.53, mix: { lead: 1.20 }, order: ['a', 'b'], drumVolume: 0.245, swing: { unit: 2, amount: 0.24 },
    voices: {
      lead: { wave: 'p50', volume: 0.15, env: 'soft', vibrato: 22, echo: 0.22 },
      chord: { wave: 'p12', volume: 0.07, env: 'pluck', octave: 4, pan: -0.25, pattern: '. * . * . * . *' },
      bass: { wave: 'triangle', volume: 0.42, env: 'hold', octave: 2, pattern: '1:6 . 5:6 .' },
    },
    drums: { k: 'x.......-.......', h: '..x...x...x...x.' },
    sections: {
      a: { chords: 'Am | E7 | Am | E7', lead: 'e5:3 f5:1 e5:4 >c5:2 >a4:6 | g#4:3 a4:1 b4:4 >e4:8 | a4:3 b4:1 c5:4 >e5:8 | >d5:4 >c5:4 >b4:8' },
      b: { chords: 'F | C | Dm E7 | Am', lead: 'a5:4 g5 f5 >c5:8 | g5:4 f5 e5 >c5:8 | d5 e5 f5:4 e5 d5 >b4:4 | >a4:8 .:8' },
    },
  },
};
