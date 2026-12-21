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

// Angulo para salir de lo que lo frena (pared, escritorio, estante): el contrario al lado bloqueado.
function awayFromBlock(b) {
  const x = (b.left ? 1 : 0) - (b.right ? 1 : 0);
  const y = (b.up ? 1 : 0) - (b.down ? 1 : 0);
  return x || y ? Math.atan2(y, x) : null;
}

// Los que se alejan o rodean: si chocan con algo salen para el otro lado, y si quedan muy cerca
// del borde vuelven hacia el centro. Asi no se esconden en una esquina ni se pegan a un mueble.
export function keepInside(actor, angle) {
  const b = actor.body.blocked;
  const c = roomCenter(actor);
  const away = awayFromBlock(b);
  if (away !== null) return away + (Math.random() - 0.5) * 1.2;
  const nearEdge = Math.abs(actor.centerX - c.centerX) > roomW / 2 - 52 || Math.abs(actor.centerY - c.centerY) > roomH / 2 - 44;
  if (nearEdge) return angleTo(actor, c) + (Math.random() - 0.5) * 0.6;
  return angle;
}

// Los que te persiguen caminando: si un mueble los frena, lo bordean de costado un rato
// (para el lado que queda mas cerca de vos) en vez de empujar contra el.
export function chaseAngle(actor, target, time) {
  const direct = angleTo(actor, target);
  if (actor.detourUntil && time < actor.detourUntil) return actor.detourAngle;
  const b = actor.body.blocked;
  const away = awayFromBlock(b);
  if (away === null) return direct;
  const side = Math.sin(direct - away) >= 0 ? 1 : -1;
  actor.detourAngle = away + side * Math.PI / 2;
  actor.detourUntil = time + 600;
  return actor.detourAngle;
}
