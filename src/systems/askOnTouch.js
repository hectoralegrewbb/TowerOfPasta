// Preguntar antes de actuar al pisar algo (la escalera, un item a la venta).
// Mientras el cocinero lo toca, se muestra la pregunta; si dice que no o se aleja, se cierra,
// y no se vuelve a preguntar por lo mismo hasta que se aleje y vuelva.
const leaveMs = 140;

export class AskOnTouch {
  constructor(scene, bus) {
    this.scene = scene;
    this.bus = bus;
    this.touching = new Map(); // id -> { lastAt, declined, onYes }
    this.openId = null;
    this.muted = false; // con la mochila abierta no se pregunta nada
    bus.on('prompt:answer', ({ id, accepted }) => this.onAnswer(id, accepted));
  }

  // Se llama en cada cuadro en que el cocinero esta encima. ask: { id, title, yes, no, onYes }
  touch(ask) {
    const now = this.scene.time.now;
    const entry = this.touching.get(ask.id) || { declined: false };
    entry.lastAt = now;
    entry.onYes = ask.onYes;
    this.touching.set(ask.id, entry);
    if (entry.declined || this.openId || this.muted) return;
    this.openId = ask.id;
    this.bus.emit('prompt:open', ask);
  }

  // Marca algo como "ya dijo que no": no pregunta hasta que se aleje y vuelva.
  decline(id) {
    this.touching.set(id, { declined: true, lastAt: this.scene.time.now });
  }

  mute(value) {
    this.muted = value;
    if (value && this.openId) this.cancel(this.openId);
  }

  onAnswer(id, accepted) {
    if (id !== this.openId) return;
    this.openId = null;
    const entry = this.touching.get(id);
    if (!entry) return;
    if (accepted) {
      this.touching.delete(id);
      entry.onYes();
    } else entry.declined = true;
  }

  // Cierra la pregunta si se alejo; al alejarse, lo rechazado se puede volver a preguntar.
  update(time) {
    this.touching.forEach((entry, id) => {
      if (time - entry.lastAt < leaveMs) return;
      this.touching.delete(id);
      if (this.openId === id) {
        this.openId = null;
        this.bus.emit('prompt:close', id);
      }
    });
  }

  cancel(id) {
    this.touching.delete(id);
    if (this.openId === id) {
      this.openId = null;
      this.bus.emit('prompt:close', id);
    }
  }
}
