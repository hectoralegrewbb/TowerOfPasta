// Items de cocina. kind 'weapon' cambia el arma; 'passive' modifica stats; 'heal' cura al tocarlo.
// apply recibe las stats del jugador y las modifica (sin tocar otras cosas).

export const items = {
  pimentero: {
    name: 'Pimentero',
    desc: 'Escopeta de pimienta',
    icon: 'iconPimentero',
    kind: 'weapon',
    weaponId: 'pimentero',
    price: 9,
  },
  albondigas: {
    name: 'Lanza-albóndigas',
    desc: 'Lenta, pesada, atraviesa',
    icon: 'iconAlbondigas',
    kind: 'weapon',
    weaponId: 'albondigas',
    price: 10,
  },
  batidor: {
    name: 'Batidor eléctrico',
    desc: 'Ráfaga sin parar',
    icon: 'iconBatidor',
    kind: 'weapon',
    weaponId: 'batidor',
    price: 11,
  },
  delantal: {
    name: 'Delantal reforzado',
    desc: '+1 corazón',
    icon: 'iconDelantal',
    kind: 'passive',
    price: 8,
    apply: (stats) => {
      stats.maxHp += 2;
      stats.hp += 2;
    },
  },
  cafe: {
    name: 'Café cortado',
    desc: 'Disparás más rápido',
    icon: 'iconCafe',
    kind: 'passive',
    price: 7,
    apply: (stats) => {
      stats.fireRateMul *= 0.78;
    },
  },
  guante: {
    name: 'Guante de horno',
    desc: 'Dash y sartenazo recargan antes',
    icon: 'iconGuante',
    kind: 'passive',
    price: 6,
    apply: (stats) => {
      stats.cooldownMul *= 0.65;
    },
  },
  zuecos: {
    name: 'Zuecos antideslizantes',
    desc: 'Más velocidad',
    icon: 'iconZuecos',
    kind: 'passive',
    price: 6,
    apply: (stats) => {
      stats.speedMul *= 1.15;
    },
  },
  sal: {
    name: 'Sal gruesa',
    desc: 'Más daño',
    icon: 'iconSal',
    kind: 'passive',
    price: 9,
    apply: (stats) => {
      stats.damageMul *= 1.3;
    },
  },
  fideos: {
    name: 'Plato de fideos',
    desc: 'Cura 1 corazón',
    icon: 'iconFideos',
    kind: 'heal',
    heal: 2,
    price: 3,
    noPool: true,
  },
};

// Items que pueden salir del armario o de la tienda (no repetidos en la partida)
export const itemPool = Object.keys(items).filter((id) => !items[id].noPool);
