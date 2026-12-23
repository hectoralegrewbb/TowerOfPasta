// Arma las stats desde cero a partir de lo que el cocinero lleva encima. Se usa al soltar un item y al
// volver a agarrarlo: asi ningun item necesita saber deshacerse.
import { baseStats } from '../data/playerStats.js';
import { synergies } from '../data/synergies.js';

export const synergyKey = (id) => `sinergia:${id}`;

// Lo que cambia jugando no se recalcula: por eso soltar y volver a agarrar no cura ni da escudo.
const liveStats = ['hp', 'armor', 'killCount', 'shotCount', 'doughBonus'];

export function buildStats(inventory, tasted) {
  const stats = baseStats();
  const owned = new Set(inventory.map((item) => item.id));
  inventory.filter((item) => item.kind === 'passive').forEach((item) => item.apply(stats));
  // una sinergia nueva la estrena Perks, con su cartel y su bono de entrada
  synergies.filter((syn) => tasted.has(synergyKey(syn.id)) && syn.needs.every((id) => owned.has(id))).forEach((syn) => {
    syn.apply(stats);
    stats.synergies.push(syn.id);
  });
  return stats;
}

export function rebuildStats(player) {
  const live = Object.fromEntries(liveStats.map((key) => [key, player.stats[key]]));
  Object.assign(player.stats, buildStats(player.inventory, player.tasted), live);
  player.stats.hp = Math.min(player.stats.hp, player.stats.maxHp);
}
