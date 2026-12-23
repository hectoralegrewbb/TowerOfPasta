import { addArmor } from './items.js';

// Sinergias: dos items que juntos dan un bonus extra (aparece un cartel "¡SINERGIA!").
// needs son ids de items.js; apply modifica las stats del cocinero una sola vez.
export const synergies = [
  {
    id: 'bruschetta',
    name: 'Bruschetta',
    needs: ['ajo', 'aceite'],
    desc: 'Rebotan 2 veces más y pegan +20%',
    apply: (s) => {
      s.bounces += 2;
      s.damageMul *= 1.2;
    },
  },
  {
    id: 'asado',
    name: 'Asado completo',
    needs: ['cayena', 'mechero'],
    desc: 'Quemás seguro y el fuego pega doble',
    apply: (s) => {
      s.burnChance = Math.max(s.burnChance, 0.6);
      s.burnDamage *= 2;
    },
  },
  {
    id: 'granizado',
    name: 'Granizado',
    needs: ['hieloSeco', 'colador'],
    desc: 'Los enfriados reciben +60% de daño',
    apply: (s) => {
      s.chillBonus += 0.6;
    },
  },
  {
    id: 'desvelo',
    name: 'Mate con café',
    needs: ['cafe', 'mate'],
    desc: 'Más cadencia y más velocidad',
    apply: (s) => {
      s.fireRateMul *= 0.85;
      s.speedMul *= 1.1;
    },
  },
  {
    id: 'caja',
    name: 'Caja registradora',
    needs: ['iman', 'alcancia'],
    desc: 'Algunas propinas valen doble',
    apply: (s) => {
      s.coinDouble += 0.35;
    },
  },
  {
    id: 'miseEnPlace',
    name: 'Mise en place',
    needs: ['cuchillo', 'tabla'],
    desc: 'Críticos más seguidos',
    apply: (s) => {
      s.critChance += 0.15;
    },
  },
  {
    id: 'noquiDel29',
    name: 'Ñoqui del 29',
    needs: ['tenedor', 'levadura'],
    desc: 'Buscan mejor y crecen más',
    apply: (s) => {
      s.seek += 2.5;
      s.grow += 0.8;
    },
  },
  {
    id: 'punoNonna',
    name: 'Puño de la Nonna',
    needs: ['guante', 'rodillo'],
    desc: 'Sartenazo enorme y devuelve doble',
    apply: (s) => {
      s.swingMul *= 1.4;
      s.swingRadiusMul *= 1.2;
      s.deflectMul *= 2;
    },
  },
  {
    id: 'nonnaGuardiana',
    name: 'Familia unida',
    needs: ['ravioliPet', 'delantal'],
    desc: 'Un segundo ravioli te cuida',
    apply: (s) => {
      s.pets += 1;
    },
  },
  {
    id: 'todoONada',
    name: 'A todo o nada',
    needs: ['ajiDiablo', 'ollaPresion'],
    desc: 'Al límite pegás casi el triple',
    apply: (s) => {
      s.rageMul = Math.max(s.rageMul, 2.8);
    },
  },
  {
    id: 'blindada',
    name: 'Cocina blindada',
    needs: ['tapaOlla', 'tabla'],
    desc: '+1 escudo y la tabla frena 2 golpes por cuarto',
    apply: (s) => {
      addArmor(s, 2);
      s.roomShieldCharges = 2;
    },
  },
  {
    id: 'domingo',
    name: 'Almuerzo de domingo',
    needs: ['guiso', 'bife'],
    desc: 'Cada piso nuevo arrancás con la vida llena',
    apply: (s) => {
      s.floorHeal = true;
    },
  },
  {
    id: 'panadero',
    name: 'Mano de panadero',
    needs: ['masaMadre', 'levadura'],
    desc: 'La masa madre crece el doble de rápido',
    apply: (s) => {
      s.doughPerRoom += 0.04;
    },
  },
  {
    id: 'cuentaCorriente',
    name: 'Cuenta corriente',
    needs: ['libreta', 'frasco'],
    desc: 'La tienda a mitad de precio y el frasco llega a 60%',
    apply: (s) => {
      s.discount = 0.5;
      s.coinPower = 0.6;
    },
  },
  {
    id: 'flambeado',
    name: 'Flambeado',
    needs: ['polvoHornear', 'mechero'],
    desc: 'Las explosiones prenden fuego',
    apply: (s) => {
      s.blastBurns = true;
    },
  },
  {
    id: 'mozoEstrella',
    name: 'Mozo estrella',
    needs: ['bandeja', 'servilleta'],
    desc: 'El dash recarga mucho antes',
    apply: (s) => {
      s.dashCooldownMul *= 0.65;
    },
  },
];
