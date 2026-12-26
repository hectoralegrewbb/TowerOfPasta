# Tower of Pasta

Roguelike de acción top-down en pixel art. Sos el cocinero del Fetuchinni Mamma Mia: Don Martino cerró sin avisar, no te pagó el mes y la comida de la torre cobró vida. Subí 8 pisos con tu sartén. Sin revivir.

Diseño base: [docs/GDD.md](docs/GDD.md).

## Estado

Torre completa jugable, **pisos 1 a 8** (El Salón, La Cocina, La Cámara Frigorífica, La Panadería, La Bodega, La Despensa, La Terraza y La Oficina de Don Martino) con escena final: cuartos generados al azar, puertas que se traban, refuerzos, 5 enemigos + jefe por piso (cada uno con su ataque propio y una regla del piso: hielo fino que se rompe en la Cámara, brasas y lanzallamas en la Panadería), tienda, alacena, 17 armas, 37 pasivos, 16 sinergias, dash y sartenazo. Menú, pantalla de carga e intro. Controles de PC y de celular.

## Cómo correrlo

Es todo estático, pero los ES modules no corren desde `file://`. Cualquier servidor sirve:

```bash
python -m http.server 8000
# abrir http://localhost:8000
```

En Visual Studio Code también sirve la extensión Live Server.

Parámetros de URL:

- `?seed=1234` repite el mismo piso (la semilla aparece al terminar la partida).
- `?piso=N` (1 a 8) arranca directo en ese piso.
- `?debug` muestra las cajas de colisión.

## Controles

| Acción | PC | Celular |
|---|---|---|
| Mover | WASD o flechas | Stick izquierdo (aparece donde apoyás el pulgar) |
| Apuntar y disparar | Mouse + click izquierdo | Botón de disparo (auto apunta), o tocá y mantené en la mitad derecha |
| Marcar blanco | — | Tocá un enemigo |
| Dash | Espacio o Shift | Botón de dash |
| Sartenazo (devuelve balas) | Click derecho, Q o E | Botón de sartén |
| Mochila (ver y soltar ítems) | I o Tab. Flechas y Enter, o el mouse | El ícono del bolso, arriba a la derecha |
| Silenciar todo | M o el parlante | El parlante |
| Pantalla completa | F o el ícono | Al tocar el título, o el ícono |

## Estructura

```
src/
  audio/      motor chiptune y partituras (audio/songs)
  art/        arte por código: paleta, pintor de píxeles, personajes, tiles, íconos
  config/     medidas y valores de ajuste
  core/       RNG con semilla
  data/       armas, enemigos, ítems
  entities/   jugador, enemigos, comportamientos, jefe
  systems/    combate, ítems, efectos, sonido, vibración, input y controles táctiles
  world/      generación del piso, armado de cuartos y director de cuartos
  scenes/     boot, título, juego, interfaz, fin
```

Créditos: fuente Press Start 2P de CodeMan38 (SIL Open Font License). Motor: Phaser 3.
