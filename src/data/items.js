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
  ajo: {
    name: 'Diente de ajo',
    desc: 'Tus tiros atraviesan',
    icon: 'iconAjo',
    kind: 'passive',
    price: 10,
    apply: (s) => {
      s.pierce = true;
    },
  },
  aceite: {
    name: 'Aceite de oliva',
    desc: 'Tus tiros rebotan en las paredes',
    icon: 'iconAceite',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.bounces += 1;
    },
  },
  cayena: {
    name: 'Ají de cayena',
    desc: 'A veces prendés fuego',
    icon: 'iconCayena',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.burnChance = Math.max(s.burnChance, 0.25);
    },
  },
  hieloSeco: {
    name: 'Hielo seco',
    desc: 'A veces enfriás: van más lento',
    icon: 'iconHieloSeco',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.chillChance = Math.max(s.chillChance, 0.3);
    },
  },
  colador: {
    name: 'Colador',
    desc: '+2 tiros más chicos',
    icon: 'iconColador',
    kind: 'passive',
    price: 11,
    apply: (s) => {
      s.extraShots += 2;
    },
  },
  tenedor: {
    name: 'Tenedor imantado',
    desc: 'Tus tiros buscan al enemigo',
    icon: 'iconTenedor',
    kind: 'passive',
    price: 10,
    apply: (s) => {
      s.seek += 3;
    },
  },
  cuchillo: {
    name: 'Cuchillo de chef',
    desc: 'Golpes críticos de vez en cuando',
    icon: 'iconCuchillo',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.critChance += 0.15;
    },
  },
  tabla: {
    name: 'Tabla de picar',
    desc: 'Frena el primer golpe de cada cuarto',
    icon: 'iconTabla',
    kind: 'passive',
    price: 10,
    apply: (s) => {
      s.roomShield = true;
    },
  },
  mate: {
    name: 'Mate',
    desc: 'A veces curás al limpiar un cuarto',
    icon: 'iconMate',
    kind: 'passive',
    price: 7,
    apply: (s) => {
      s.clearHeal += 0.35;
    },
  },
  alcancia: {
    name: 'Alcancía chanchito',
    desc: '+5 propinas y sueltan más',
    icon: 'iconAlcancia',
    kind: 'passive',
    price: 5,
    apply: (s, player) => {
      s.coinLuck += 0.2;
      if (player) player.coins += 5;
    },
  },
  iman: {
    name: 'Imán de heladera',
    desc: 'Atraés propinas y medialunas',
    icon: 'iconIman',
    kind: 'passive',
    price: 6,
    apply: (s) => {
      s.magnet += 60;
    },
  },
  levadura: {
    name: 'Levadura',
    desc: 'Los tiros crecen y pegan más',
    icon: 'iconLevadura',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.grow += 1.4;
    },
  },
  mechero: {
    name: 'Encendedor',
    desc: 'El dash deja fuego',
    icon: 'iconMechero',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.dashFire = true;
    },
  },
  rodillo: {
    name: 'Palo de amasar',
    desc: 'Sartenazo más grande y fuerte',
    icon: 'iconRodillo',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.swingMul *= 1.5;
      s.swingRadiusMul *= 1.25;
    },
  },
  ravioliPet: {
    name: 'Ravioli mascota',
    desc: 'Te gira alrededor y frena balas',
    icon: 'iconRavioliPet',
    kind: 'passive',
    price: 11,
    apply: (s) => {
      s.pets += 1;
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

// cada item sabe su id (lo usan las sinergias y el pase de piso)
Object.entries(items).forEach(([id, item]) => {
  item.id = id;
});

// Items que pueden salir del armario o de la tienda (no repetidos en la partida)
export const itemPool = Object.keys(items).filter((id) => !items[id].noPool);
