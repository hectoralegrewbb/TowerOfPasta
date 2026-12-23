// La mochila: que lleva el cocinero y soltarlo. Solo se abre con el cuarto en calma, asi que el juego
// no necesita pausarse: el cocinero se queda quieto y a salvo mientras elegis.
import { items } from '../data/items.js';
import { synergies } from '../data/synergies.js';

export class Backpack {
  constructor({ player, pickups, director, asks, effects, sfx, events }) {
    Object.assign(this, { player, pickups, director, asks, effects, sfx, events });
  }

  // El arma en la mano primero. La sarten no se suelta: siempre esta.
  list() {
    const weapon = items[this.player.weaponId];
    const passives = this.player.inventory.filter((item) => item.kind === 'passive');
    return weapon ? [weapon, ...passives] : passives;
  }

  // Sinergias prendidas que se cortan si soltas este item.
  synergiesOf(item) {
    return synergies.filter((syn) => this.player.stats.synergies.includes(syn.id) && syn.needs.includes(item.id));
  }

  get calm() {
    const { current, locked } = this.director;
    return Boolean(current && current.cleared && !locked && !this.director.aliveEnemies().length);
  }

  open() {
    const p = this.player;
    if (p.isDead || p.isDashing) return false;
    if (!this.calm) {
      this.effects.floatText(p.centerX, p.centerY - 24, 'Primero limpiá el cuarto', '#ff9a8a', 8);
      this.sfx.play('denied');
      return false;
    }
    p.busy = true;
    this.asks.mute(true);
    return true;
  }

  close() {
    this.player.busy = false;
    this.asks.mute(false);
  }

  drop(item) {
    if (!this.list().includes(item)) return;
    const spot = this.pickups.dropSpot(this.director.current);
    this.player.removeItem(item);
    this.pickups.placeDropped(item.id, spot.x, spot.y);
    this.pickups.refreshPrices();
    this.events.emit('item:dropped', item);
    this.effects.poof(spot.x, spot.y);
    this.sfx.play('dropItem');
  }
}
