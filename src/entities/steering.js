// Ayudas de movimiento compartidas por los comportamientos.
export const angleTo = (from, target) => Phaser.Math.Angle.Between(from.centerX, from.centerY, target.centerX, target.centerY);
export const distTo = (from, target) => Phaser.Math.Distance.Between(from.centerX, from.centerY, target.centerX, target.centerY);
export const moveAngle = (actor, angle, speed) => actor.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

// Centro del cuarto donde esta el actor (para no quedarse pegado a las paredes).
const roomW = 22 * 16;
const roomH = 13 * 16;
export const roomCenter = (actor) => ({
  centerX: Math.floor(actor.centerX / roomW) * roomW + roomW / 2,
  centerY: Math.floor(actor.centerY / roomH) * roomH + roomH / 2,
});

// Los que se alejan o rodean: si chocan con algo o quedan muy cerca del borde, vuelven hacia
// el centro del cuarto. Asi no se esconden en una esquina donde no se les puede pegar.
export function keepInside(actor, angle) {
  const b = actor.body.blocked;
  const c = roomCenter(actor);
  const nearEdge = Math.abs(actor.centerX - c.centerX) > roomW / 2 - 52 || Math.abs(actor.centerY - c.centerY) > roomH / 2 - 44;
  if (b.left || b.right || b.up || b.down || nearEdge) return angleTo(actor, c) + (Math.random() - 0.5) * 0.6;
  return angle;
}
