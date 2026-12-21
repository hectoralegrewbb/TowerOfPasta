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
    bossTitle: 'LA OLLA A PRESION',
  },
  3: {
    name: 'La Cámara Frigorífica',
    tileset: 'tiles3',
    tiles: {
      floorA: '#cfe6f2',
      floorB: '#b6d4e6',
      floorLine: '#8fb2c9',
      stain: ['#c3dded', '#dcedf6'], // escarcha apenas marcada: que no parezca una bala
      wall: '#9fc7e6',
      wallDark: '#4f7fa8',
      wallLight: '#e8f8ff',
      wallTrim: '#ffffff',
      doorLine: '#e8f8ff',
      island: 'iceBlock',
      crate: 'fishBox',
      rug: 'grate',
    },
    enemyPool: ['helado', 'langostino', 'cubito'],
    boss: 'pollo',
    bossTitle: 'EL POLLO CONGELADO',
    // charcos de hielo fijos por cuarto de pelea: resbalan (el cocinero patina)
    icePatches: { min: 1, max: 3 },
  },
};

// Ultimo piso construido hasta ahora (al vencer su jefe termina la partida del prototipo).
export const lastFloor = 3;
