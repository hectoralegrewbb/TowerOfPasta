# Tower of Pasta

Roguelike de acción top-down en pixel art. Sos el cocinero del Fetuchinni Mamma Mia: Don Martino cerró sin avisar, no te pagó el mes y la comida de la torre cobró vida. Subí 8 pisos con tu sartén. Sin revivir.

Diseño base: [docs/GDD.md](docs/GDD.md).

## Estado

Prototipo jugable de los **pisos 1 (El Salón), 2 (La Cocina) y 3 (La Cámara Frigorífica)**: cuartos generados al azar, puertas que se traban, 3 enemigos + jefe por piso (cada uno con su ataque propio), tienda, alacena, 4 armas, 5 pasivos, dash y sartenazo. Controles de PC y de celular.

## Cómo correrlo

Es todo estático, pero los ES modules no corren desde `file://`. Cualquier servidor sirve:

```bash
python -m http.server 8000
# abrir http://localhost:8000
```

En Visual Studio Code también sirve la extensión Live Server.

Parámetros de URL:

- `?seed=1234` repite el mismo piso (la semilla aparece al terminar la partida).
- `?piso=2` o `?piso=3` arranca directo en ese piso.
- `?debug` muestra las cajas de colisión.

## Controles

| Acción | PC | Celular |
|---|---|---|
| Mover | WASD o flechas | Stick izquierdo (aparece donde apoyás el pulgar) |
| Apuntar y disparar | Mouse + click izquierdo | Botón de disparo (auto apunta), o tocá y mantené en la mitad derecha |
| Marcar blanco | — | Tocá un enemigo |
| Dash | Espacio o Shift | Botón de dash |
| Sartenazo (devuelve balas) | Click derecho, Q o E | Botón de sartén |
| Sonido | M o el parlante | El parlante |
| Pantalla completa | F o el ícono | Al tocar el título, o el ícono |

## Estructura

```
src/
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
