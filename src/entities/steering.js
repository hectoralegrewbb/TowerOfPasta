// Ayudas de movimiento compartidas por los comportamientos.
export const angleTo = (from, target) => Phaser.Math.Angle.Between(from.centerX, from.centerY, target.centerX, target.centerY);
export const distTo = (from, target) => Phaser.Math.Distance.Between(from.centerX, from.centerY, target.centerX, target.centerY);
export const moveAngle = (actor, angle, speed) => actor.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
