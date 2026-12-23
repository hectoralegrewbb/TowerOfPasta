// Cosas para agarrar: propinas, billetes, medialunas (curan), items en pedestal (gratis o a la venta)
// y la alacena del cuarto armario.
import { depths, fontFamily, roomHeight, roomWidth } from '../config/constants.js';
import { items, itemPool } from '../data/items.js';
import { PickupFx } from './pickupFx.js';

export class Pickups {
  constructor(scene, { player, effects, sfx, haptics, events, rng, world, asks }) {
    this.scene = scene;
    this.world = world;
    this.player = player;
    this.effects = effects;
    this.sfx = sfx;
    this.haptics = haptics;
    this.events = events;
    this.rng = rng;
    this.asks = asks;
    this.group = scene.physics.add.group();
    this.closets = scene.physics.add.staticGroup();
    this.usedItems = new Set();
    this.nextDeniedAt = 0;
    this.fx = new PickupFx(scene);
    scene.physics.add.overlap(player, this.group, (p, pickup) => this.collect(pickup));
    scene.physics.add.collider(player, this.closets, (p, closet) => this.openCloset(closet));
  }

  drawItem() {
    const free = itemPool.filter((id) => !this.usedItems.has(id));
    const id = free.length ? this.rng.pick(free) : 'fideos';
    if (id !== 'fideos') this.usedItems.add(id);
    return id;
  }

  pop(sprite, fromX, fromY) {
    const tx = sprite.x;
    const ty = sprite.y;
    sprite.setPosition(fromX, fromY);
    this.scene.tweens.add({ targets: sprite, x: tx, duration: 380, ease: 'Quad.Out' });
    this.scene.tweens.add({ targets: sprite, y: ty - 18, duration: 190, ease: 'Quad.Out', yoyo: false, onComplete: () => {
      this.scene.tweens.add({ targets: sprite, y: ty, duration: 190, ease: 'Bounce.Out' });
    } });
  }

  blockedTile(tx, ty) {
    const { solidLayer, pitLayer } = this.world;
    return Boolean(solidLayer.getTileAt(tx, ty) || pitLayer.getTileAt(tx, ty));
  }

  // Lugar libre mas cercano (sin mesada, cajon, pared ni pozo) para que nada caiga donde no se agarra.
  freeSpot(x, y) {
    const tx = Math.floor(x / 16);
    const ty = Math.floor(y / 16);
    if (!this.blockedTile(tx, ty)) return { x, y };
    for (let r = 1; r <= 5; r += 1) {
      let best = null;
      for (let dy = -r; dy <= r; dy += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || this.blockedTile(tx + dx, ty + dy)) continue;
          const cx = (tx + dx + 0.5) * 16;
          const cy = (ty + dy + 0.5) * 16;
          const d = Math.hypot(cx - x, cy - y);
          if (!best || d < best.d) best = { x: cx, y: cy, d };
        }
      }
      if (best) return best;
    }
    return { x, y };
  }

  spawnLoot(kind, rawX, rawY, fromX = rawX, fromY = rawY) {
    const { x, y } = this.freeSpot(rawX, rawY);
    const texture = { coin: 'coin', bill: 'bill', heart: 'croissant' }[kind];
    const sprite = this.group.create(x, y, texture);
    sprite.kind = kind;
    sprite.readyAt = this.scene.time.now + 350;
    sprite.setDepth(depths.actorsBase + y);
    sprite.body.setSize(sprite.width + 4, sprite.height + 4);
    if (kind === 'coin') {
      sprite.play('coinSpin');
      sprite.anims.setProgress(Math.random()); // que no giren todas sincronizadas
    }
    this.pop(sprite, fromX, fromY);
    this.fx.attach(sprite);
    return sprite;
  }

  // La libreta del almacen baja los precios, tambien los de lo que ya esta exhibido.
  discounted(price) {
    return price > 0 ? Math.max(1, Math.round(price * (1 - this.player.stats.discount))) : 0;
  }

  refreshPrices() {
    this.group.getChildren().forEach((pickup) => {
      if (!pickup.active || !pickup.basePrice) return;
      pickup.price = this.discounted(pickup.basePrice);
      if (pickup.priceLabel) pickup.priceLabel.setText(`${pickup.price}`);
    });
  }

  // dropped: lo solto el cocinero. No lleva pedestal y para volver a agarrarlo siempre pregunta.
  spawnItem(itemId, rawX, rawY, price = 0, { dropped = false } = {}) {
    const { x, y } = this.freeSpot(rawX, rawY);
    const item = items[itemId];
    if (!dropped) this.scene.add.sprite(x, y + 8, 'pedestal').play('pedestalShine').setDepth(depths.actorsBase + y);
    const sprite = this.group.create(x, y, item.icon);
    sprite.kind = 'item';
    sprite.itemId = itemId;
    sprite.dropped = dropped;
    sprite.basePrice = price;
    sprite.price = this.discounted(price);
    sprite.readyAt = this.scene.time.now + 400;
    sprite.setDepth(depths.actorsBase + y + 1);
    sprite.restY = y;
    this.fx.attach(sprite);
    this.scene.tweens.add({ targets: sprite, y: y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    if (price > 0) {
      sprite.priceLabel = this.scene.add
        .text(x, y + 16, `${sprite.price}`, { fontFamily, fontSize: '8px', color: '#ffd23f', stroke: '#2b1d2e', strokeThickness: 3 })
        .setOrigin(0.5)
        .setDepth(depths.overlay);
    }
    return sprite;
  }

  spawnCloset(x, y) {
    const closet = this.closets.create(x, y, 'closet', 0);
    closet.setDepth(depths.actorsBase + y + 16);
    closet.opened = false;
    return closet;
  }

  openCloset(closet) {
    if (closet.opened) return;
    closet.opened = true;
    closet.setFrame(1);
    this.scene.tweens.add({ targets: closet, scaleX: { from: 1.15, to: 1 }, scaleY: { from: 0.9, to: 1 }, duration: 260, ease: 'Back.Out' });
    this.sfx.play('doorOpen');
    this.haptics.play('item');
    const bx = closet.x;
    const by = closet.y + 34;
    this.spawnItem(this.drawItem(), bx, by);
    const coins = this.rng.int(2, 4);
    for (let i = 0; i < coins; i += 1) this.spawnLoot('coin', bx - 30 + i * 18, by + 18, bx, closet.y);
    this.effects.floatText(bx, closet.y - 20, '¡La alacena!', '#ffd23f');
  }

  collect(pickup) {
    if (!pickup.active || this.scene.time.now < pickup.readyAt || this.player.isDead) return;
    if (pickup.kind === 'coin' || pickup.kind === 'bill') {
      let value = pickup.kind === 'coin' ? 1 : 5;
      if (this.player.stats.coinDouble && Math.random() < this.player.stats.coinDouble) value *= 2;
      this.player.coins += value;
      this.sfx.play('coin');
      this.haptics.play('coin');
      this.effects.floatText(pickup.x, pickup.y - 8, `+${value}`, '#ffd23f', 8);
      this.fx.collected(pickup);
      pickup.destroy();
    } else if (pickup.kind === 'heart') {
      if (this.player.heal(1)) {
        this.sfx.play('heal');
        this.effects.floatText(pickup.x, pickup.y - 8, '¡Rico!', '#ff7eb6', 8);
      } else {
        // con la vida llena la medialuna se vende: vale una propina
        this.player.coins += 1;
        this.sfx.play('coin');
        this.haptics.play('coin');
        this.effects.floatText(pickup.x, pickup.y - 8, 'Vida llena: +1', '#ffd23f', 8);
      }
      this.fx.collected(pickup);
      pickup.destroy();
    } else if (pickup.kind === 'item') {
      this.collectItem(pickup);
    }
  }

  collectItem(pickup) {
    const item = items[pickup.itemId];
    if (item.kind === 'heal' && this.player.stats.hp >= this.player.stats.maxHp) {
      this.denyFull(pickup);
      return;
    }
    if (pickup.price > 0) {
      if (this.player.coins < pickup.price) {
        if (this.scene.time.now > this.nextDeniedAt) {
          this.nextDeniedAt = this.scene.time.now + 1400;
          this.sfx.play('denied');
          if (this.label) this.scene.tweens.add({ targets: this.label, x: this.label.x + 3, duration: 50, yoyo: true, repeat: 2 });
        }
        return;
      }
      if (!pickup.confirmed) {
        // comprar se confirma: pararse encima pregunta, no gasta solo
        this.asks.touch({
          id: `buy-${pickup.itemId}`,
          title: `¿Comprar por ${pickup.price} propinas?`,
          yes: 'COMPRAR',
          no: 'NO',
          onYes: () => {
            if (!pickup.active) return;
            pickup.confirmed = true;
            this.collectItem(pickup);
          },
        });
        return;
      }
      this.player.coins -= pickup.price;
    } else if (this.needsConfirm(pickup, item)) {
      this.asks.touch({
        id: `take-${pickup.itemId}`,
        title: `¿${item.kind === 'weapon' ? 'Usar' : 'Agarrar'} ${item.name}?`,
        yes: item.kind === 'weapon' ? 'USAR' : 'AGARRAR',
        no: 'NO',
        onYes: () => {
          if (!pickup.active) return;
          pickup.confirmed = true;
          this.collectItem(pickup);
        },
      });
      return;
    }
    const oldWeapon = this.player.weaponId;
    this.player.applyItem(item);
    this.events.emit('item:taken', item);
    this.refreshPrices();
    if (item.kind === 'weapon' && oldWeapon !== 'sarten' && oldWeapon !== item.weaponId) this.dropWeapon(oldWeapon, pickup);
    if (pickup.price > 0) this.sfx.play('buy');
    else this.sfx.play(item.kind === 'heal' ? 'heal' : 'item');
    this.haptics.play('item');
    this.events.emit('hud:toast', { title: item.name, desc: item.desc, icon: item.icon });
    if (pickup.priceLabel) pickup.priceLabel.destroy();
    this.effects.burst(pickup.x, pickup.y, 0xffd23f, 10);
    this.fx.collected(pickup);
    pickup.destroy();
  }

  // Con otra arma en la mano, cambiarla se confirma: no se pierde por pasar caminando. Lo que soltaste
  // a proposito tampoco vuelve solo.
  needsConfirm(pickup, item) {
    if (pickup.confirmed) return false;
    return pickup.dropped || (item.kind === 'weapon' && this.player.weaponId !== 'sarten');
  }

  // Al cambiar de arma, la vieja queda en el lugar, por si te arrepentis.
  dropWeapon(weaponId, pickup) {
    this.placeDropped(weaponId, pickup.x, pickup.restY || pickup.y);
  }

  placeDropped(itemId, x, y) {
    const sprite = this.spawnItem(itemId, x, y, 0, { dropped: true });
    sprite.readyAt = 0;
    this.asks.decline(`take-${itemId}`);
    return sprite;
  }

  // Lugar al lado del cocinero, dentro del cuarto y sin otro item encima.
  dropSpot(room) {
    const { x: px, y: py } = this.player;
    const inside = (x, y) => x > room.originX + 24 && x < room.originX + roomWidth - 24 && y > room.originY + 32 && y < room.originY + roomHeight - 28;
    const taken = (x, y) => this.group.getChildren().some((p) => p.active && p.kind === 'item' && Phaser.Math.Distance.Between(p.x, p.restY, x, y) < 22);
    for (let radius = 26; radius <= 98; radius += 24) {
      const steps = Math.round(radius / 4);
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const x = px + Math.cos(a) * radius;
        const y = py - 6 + Math.sin(a) * radius;
        if (inside(x, y) && !this.blockedTile(Math.floor(x / 16), Math.floor(y / 16)) && !taken(x, y)) return { x: Math.round(x), y: Math.round(y) };
      }
    }
    return { x: px, y: py - 6 };
  }

  // Con la vida llena los fideos de la tienda no se compran: se avisa y se sacuden.
  denyFull(pickup) {
    if (this.scene.time.now < this.nextDeniedAt) return;
    this.nextDeniedAt = this.scene.time.now + 1600;
    this.effects.floatText(pickup.x, pickup.y - 12, 'Vida llena', '#ff9a8a', 8);
    this.sfx.play('denied');
    this.scene.tweens.add({ targets: pickup, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => pickup.setAngle(0) });
  }

  // Cartel con nombre, descripcion y precio del item mas cercano. Queda fijo mientras estes cerca,
  // asi se lee tranquilo antes de agarrarlo.
  updateLabel() {
    const p = this.player;
    let nearest = null;
    let best = 50;
    this.group.getChildren().forEach((pickup) => {
      if (pickup.kind !== 'item' || !pickup.active) return;
      const dist = Phaser.Math.Distance.Between(pickup.x, pickup.y, p.centerX, p.centerY);
      if (dist < best) {
        best = dist;
        nearest = pickup;
      }
    });
    if (nearest === this.labelFor) {
      if (!nearest) return;
      const changed = nearest.price > 0 && this.paintPrice(nearest);
      if (changed || this.label.viewWidth !== this.scene.scale.width) this.fitLabel(this.label, nearest);
      return;
    }
    if (this.label) {
      const old = this.label;
      this.scene.tweens.add({ targets: old, alpha: 0, duration: 120, onComplete: () => old.destroy() });
      this.label = null;
    }
    this.labelFor = nearest;
    if (nearest) this.label = this.buildLabel(nearest);
  }

  buildLabel(pickup) {
    const item = items[pickup.itemId];
    const style = (color) => ({ fontFamily, fontSize: '8px', color, stroke: '#2b1d2e', strokeThickness: 3 });
    const title = this.scene.add.text(0, 0, item.name, style('#ffd23f')).setOrigin(0.5, 0);
    const desc = this.scene.add.text(0, Math.max(11, title.height), item.desc, {
      ...style('#fff6e8'), align: 'center', wordWrap: { width: 256, useAdvancedWrap: true },
    }).setOrigin(0.5, 0);
    const lines = [title, desc];
    if (pickup.price > 0) {
      this.priceText = this.scene.add.text(0, desc.y + Math.max(11, desc.height), '', style('#ffd23f')).setOrigin(0.5, 0);
      this.paintPrice(pickup);
      lines.push(this.priceText);
    }
    const last = lines[lines.length - 1];
    const height = last.y + last.height + 5;
    const y = pickup.restY ?? pickup.y;
    const hudBottom = Math.floor(y / roomHeight) * roomHeight + 49;
    // Si el pedestal esta muy arriba (alacena), mostrar el cartel debajo.
    const top = y - height - 14 < hudBottom ? y + 20 : Math.max(hudBottom, y - 24 - height);
    const box = this.scene.add.container(pickup.x, top + 6);
    box.add(this.scene.add.rectangle(0, -3, 1, height, 0x2b1d2e, 0.88).setStrokeStyle(1, 0xffd23f));
    box.add(lines);
    this.fitLabel(box, pickup);
    box.setDepth(depths.overlay).setAlpha(0);
    this.scene.tweens.add({ targets: box, alpha: 1, y: box.y - 3, duration: 140 });
    return box;
  }

  fitLabel(box, pickup) {
    const [background, ...lines] = box.list;
    const width = Math.max(...lines.map((line) => line.width)) + 10;
    background.setSize(width, background.height).setOrigin(0.5, 0);
    box.viewWidth = this.scene.scale.width;
    const left = Math.floor(pickup.x / roomWidth) * roomWidth;
    const side = Math.max(0, (box.viewWidth - roomWidth) / 2);
    // El minimapa ocupa 62 px desde la derecha de la pantalla. Dejar margen para la sacudida.
    const right = left + roomWidth - Math.max(8, 68 - side);
    const half = Math.ceil(width / 2);
    box.x = Phaser.Math.Clamp(pickup.x, left + 8 + half, right - half);
  }

  paintPrice(pickup) {
    if (!this.priceText || !this.priceText.active) return false;
    const enough = this.player.coins >= pickup.price;
    const text = enough ? `${pickup.price} propinas` : `${pickup.price} propinas (te faltan ${pickup.price - this.player.coins})`;
    if (this.priceText.text === text) return false;
    this.priceText.setText(text);
    this.priceText.setColor(enough ? '#a6f08f' : '#ff9a8a');
    return true;
  }

  // Las propinas se acercan solas cuando estas cerca (menos caminata, mas accion).
  update() {
    this.updateLabel();
    this.fx.update(this.scene.time.now);
    const p = this.player;
    this.group.getChildren().forEach((pickup) => {
      const magnet = p.stats.magnet || 0; // el iman tambien trae medialunas y llega mas lejos
      if (pickup.kind !== 'coin' && pickup.kind !== 'bill' && !(magnet && pickup.kind === 'heart')) return;
      if (this.scene.time.now < pickup.readyAt) return;
      const dist = Phaser.Math.Distance.Between(pickup.x, pickup.y, p.centerX, p.centerY);
      if (dist > 1 && dist < 34 + magnet) {
        pickup.x += ((p.centerX - pickup.x) / dist) * 2.4;
        pickup.y += ((p.centerY - pickup.y) / dist) * 2.4;
      }
    });
  }
}
