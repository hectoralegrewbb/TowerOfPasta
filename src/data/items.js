// Items de cocina. kind 'weapon' cambia el arma; 'passive' modifica stats; 'heal' cura al tocarlo.
// apply recibe las stats del jugador y las modifica (sin tocar otras cosas).

import { weapons } from './weapons.js';

// La vida nunca baja de 1 corazon por un item; si estabas lleno, quedas lleno con el nuevo tope.
function loseHearts(s, hearts) {
  s.maxHp = Math.max(2, s.maxHp - hearts * 2);
  s.hp = Math.min(s.hp, s.maxHp);
}

// El escudo (en medios, como la vida) tiene tope de 3 tapitas.
export const maxArmor = 6;
export function addArmor(s, halves) {
  s.armor = Math.min(maxArmor, (s.armor || 0) + halves);
}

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
  // ---------- vida, escudo y riesgo ----------
  guiso: {
    name: 'Guiso de la abuela',
    desc: '+1 corazón y te cura todo',
    icon: 'iconGuiso',
    kind: 'passive',
    price: 12,
    apply: (s) => {
      s.maxHp += 2;
      s.hp = s.maxHp;
    },
  },
  bife: {
    name: 'Bife de chorizo',
    desc: '+2 corazones, pero vas más lento',
    icon: 'iconBife',
    kind: 'passive',
    price: 11,
    apply: (s) => {
      s.maxHp += 4;
      s.hp += 4;
      s.speedMul *= 0.88;
    },
  },
  tapaOlla: {
    name: 'Tapa de olla',
    desc: '+1 corazón de escudo: se gasta antes que la vida',
    icon: 'iconTapaOlla',
    kind: 'passive',
    price: 9,
    apply: (s) => addArmor(s, 2),
  },
  aluminio: {
    name: 'Papel aluminio',
    desc: 'Al limpiar un cuarto, a veces ganás ½ escudo',
    icon: 'iconAluminio',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.armorRegen += 0.4;
      addArmor(s, 1);
    },
  },
  ajiDiablo: {
    name: 'Ají del diablo',
    desc: '-1 corazón, pero +50% de daño',
    icon: 'iconAjiDiablo',
    kind: 'passive',
    price: 6,
    apply: (s) => {
      loseHearts(s, 1);
      s.damageMul *= 1.5;
    },
  },
  recetario: {
    name: 'Receta de la nonna',
    desc: '-2 corazones, disparás más rápido y más fuerte',
    icon: 'iconRecetario',
    kind: 'passive',
    price: 7,
    apply: (s) => {
      loseHearts(s, 2);
      s.fireRateMul *= 0.7;
      s.damageMul *= 1.25;
    },
  },
  ollaPresion: {
    name: 'Olla a presión',
    desc: 'Con 1 corazón o menos pegás el doble',
    icon: 'iconOllaPresion',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.rageMul = Math.max(s.rageMul, 2);
    },
  },
  // ---------- alacena ampliada (efectos en systems/kitchenPerks.js) ----------
  caldo: {
    name: 'Cubito de caldo',
    desc: 'Cada 12 enemigos vencidos curás medio corazón',
    icon: 'iconCaldo',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.healEveryKills = 12;
    },
  },
  polvoHornear: {
    name: 'Polvo de hornear',
    desc: 'A veces los enemigos explotan al morir',
    icon: 'iconPolvoHornear',
    kind: 'passive',
    price: 10,
    apply: (s) => {
      s.deathBlast += 0.35;
    },
  },
  servilleta: {
    name: 'Servilleta de tela',
    desc: 'Si te pegan, borra las balas y aleja a todos',
    icon: 'iconServilleta',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.napkin = true;
    },
  },
  timer: {
    name: 'Timer de cocina',
    desc: 'Cada 6 disparos, uno pega el triple',
    icon: 'iconTimer',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.timerShots = 6;
    },
  },
  bandeja: {
    name: 'Bandeja de plata',
    desc: 'El dash barre las balas que toca',
    icon: 'iconBandeja',
    kind: 'passive',
    price: 9,
    apply: (s) => {
      s.dashSweep = true;
    },
  },
  libreta: {
    name: 'Libreta del almacén',
    desc: 'Te fían: la tienda cobra 30% menos',
    icon: 'iconLibreta',
    kind: 'passive',
    price: 5,
    apply: (s) => {
      s.discount = Math.max(s.discount, 0.3);
    },
  },
  vinagre: {
    name: 'Vinagre',
    desc: 'El que te toca recibe 3 de daño',
    icon: 'iconVinagre',
    kind: 'passive',
    price: 7,
    apply: (s) => {
      s.thorns += 3;
    },
  },
  dulceLeche: {
    name: 'Dulce de leche',
    desc: 'Los enemigos arrancan pegoteados',
    icon: 'iconDulceLeche',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.stickyStart = true;
    },
  },
  masaMadre: {
    name: 'Masa madre',
    desc: '+4% de daño por cuarto limpio, hasta 60%',
    icon: 'iconMasaMadre',
    kind: 'passive',
    price: 10,
    apply: (s) => {
      s.doughPerRoom += 0.04;
    },
  },
  frasco: {
    name: 'Frasco de propinas',
    desc: '+1% de daño por propina guardada, hasta 40%',
    icon: 'iconFrasco',
    kind: 'passive',
    price: 8,
    apply: (s) => {
      s.coinPower = Math.max(s.coinPower, 0.4);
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

// Las armas con "item" en weapons.js se ofrecen solas, con el mismo id.
Object.entries(weapons).forEach(([id, weapon]) => {
  if (weapon.item) items[id] = { name: weapon.name, desc: weapon.item.desc, icon: weapon.icon, kind: 'weapon', weaponId: id, price: weapon.item.price };
});

// cada item sabe su id (lo usan las sinergias y el pase de piso)
Object.entries(items).forEach(([id, item]) => {
  item.id = id;
});

// Items que pueden salir del armario o de la tienda (no repetidos en la partida)
export const itemPool = Object.keys(items).filter((id) => !items[id].noPool);
