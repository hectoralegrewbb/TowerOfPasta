// Temas de cada piso: nombre, colores del tileset, que obstaculos usa, que enemigos aparecen y el jefe.
// Agregar un piso = agregar una entrada aca (+ su arte y sus enemigos).

export const floors = {
  1: {
    name: 'El Salón',
    tileset: 'tiles1',
    tiles: {
      floorA: '#f6e6c4',
      floorB: '#eebc8e',
      floorLine: '#dba77a',
      stain: ['#ff9a8a', '#ff4d4d'],
      wall: '#c2344a',
      wallDark: '#8e2238',
      wallLight: '#ff9a8a',
      wallTrim: '#fff0d6',
      island: 'counter',
      crate: 'crate',
      rug: 'rug',
    },
    enemyPool: ['banana', 'onion', 'meatball'],
    boss: 'pomodoro',
    bossTitle: 'POMODORO FURIOSO',
  },
  2: {
    name: 'La Cocina',
    tileset: 'tiles2',
    tiles: {
      floorA: '#e8eef4',
      floorB: '#c3d1e0',
      floorLine: '#a3b4c8',
      stain: ['#ffe7b3', '#ffd23f'],
      wall: '#f4f7fa',
      wallDark: '#6c7686',
      wallLight: '#ffffff',
      wallTrim: '#3a86ff',
      island: 'stove',
      crate: 'sacks',
      rug: 'mat',
    },
    enemyPool: ['aji', 'noqui', 'huevo'],
    boss: 'olla',
    bossTitle: 'LA OLLA A PRESIÓN',
  },
};

// Ultimo piso construido hasta ahora (al vencer su jefe termina la partida del prototipo).
export const lastFloor = 2;
