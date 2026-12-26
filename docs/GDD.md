# Tower of Pasta · Diseño base (v0.1)

## Concepto

Sos el cocinero del **Fetuchinni Mamma Mia**, el gran restaurante de pasta que ocupa una torre entera. Don Martino cerró sin avisar y no te pagó el mes. Vas a reclamarle, pero adentro la comida cobró vida. Con tu sartén en la mano subís piso por piso para descubrir qué pasó.

- **Género:** roguelike de acción top-down (twin-stick), por cuartos. No es plataformas, aunque la descripción del repo todavía lo diga.
- **Partida:** 8 pisos. Sin revivir: si morís, se termina y empezás de cero.
- **Tono:** simpático, fresco, con humor argentino suave. Colores saturados, personajes redondos y expresivos.

## Loop de una partida

1. Entrás por la **entrada** (siempre la misma: el cartel del restaurante y la nota de Don Martino).
2. Recorrés el piso: cuartos generados al azar, ninguno igual.
3. En los **cuartos de enemigos** las puertas se traban hasta que no quede nadie.
4. Juntás **propinas** (la moneda), comprás en la **tienda** y abrís la **alacena** (armario de ítems).
5. Vencés al **jefe** del piso y aparece la **escalera**. Al subir no se vuelve a bajar.
6. Mientras estás en un piso, podés moverte libre por todo lo ya desbloqueado.

## Estructura de un piso

| Cuarto | Qué tiene | Regla |
|---|---|---|
| Entrada | Cartel, nota, ayuda de controles | Siempre igual |
| Enemigos | Obstáculos y pozos al azar, 2 a 6 enemigos | Puertas trabadas hasta limpiar |
| Tienda | La Nonna, 2 ítems + plato de fideos | Se paga con propinas |
| Armario (alacena) | Se abre al tocarla: 1 ítem + propinas | Una vez por piso |
| Jefe | Arena abierta | Al vencerlo aparece la escalera |

**Generación:** grilla de 9×9, expansión desde la entrada que evita bloques compactos (salen pasillos y puntas). El jefe va en la punta más lejana; tienda y armario en otras puntas. Piso 1: 9 a 11 cuartos; sube con el número de piso. Cada piso usa una semilla (`?seed=1234` en la URL repite el mismo piso, útil para reportar bugs).

**Cuartos de enemigos:** se combinan "rasgos" por cuadrante (mesadas, pozos, cajones, ollas) espejados, más un rasgo central opcional. Siempre se valida que todas las puertas queden conectadas.

## Controles

| Acción | PC | Celular |
|---|---|---|
| Mover | WASD o flechas | Stick izquierdo (aparece donde apoyás el dedo) |
| Apuntar y disparar | Mouse + click izquierdo | Botón de disparo: apunta solo al enemigo marcado o al más cercano. También podés tocar y mantener en la mitad derecha (el dedo es la mira) |
| Marcar blanco | — | Tocá un enemigo: queda con recuadro rojo hasta que muere |
| Dash (esquiva balas, cruza pozos) | Espacio o Shift | Botón de dash |
| Sartenazo (golpe que devuelve balas) | Click derecho, Q o E | Botón de sartén |
| Mochila | I o Tab | Ícono del bolso, arriba a la derecha |
| Sonido | M o el parlante de arriba | Parlante de arriba |
| Pantalla completa | F o el ícono de arriba | Se activa al tocar el título (Android) o con el ícono |

En celular cada dedo se sigue por separado: si el navegador pierde el fin de un toque (gesto del sistema, notificación), el dedo se suelta igual y el stick no queda trabado. Si tenés el pulgar apoyado al subir de piso, sigue moviendo en el piso nuevo. Los botones aceptan un toque que casi les pega, la esquina de arriba a la derecha (sonido, pantalla, mapa) no dispara, y el sartenazo apunta solo al enemigo o bala más cercana si no estás apuntando con el dedo.

El dash te hace invulnerable mientras dura y te deja cruzar pozos (pisos rotos). Si terminás encima de uno, volvés al último lugar firme.

## Armas e ítems (utensilios de cocina)

**Armas a distancia** (una a la vez; la nueva reemplaza a la anterior):

| Arma | Estilo |
|---|---|
| Sartén (inicial) | Gotas de aceite hirviendo, alcance corto |
| Pimentero | Escopeta de pimienta, 4 granos en abanico |
| Lanza-albóndigas | Lenta y pesada, atraviesa enemigos |
| Batidor eléctrico | Ráfaga rapidísima de poco daño |
| Sifón de soda | Chorro que empuja, alcance corto |
| Mezzaluna | Va, corta y vuelve a la mano |
| Manga pastelera | Crema lenta que busca al enemigo |
| Soplete | Muy corto, atraviesa y prende fuego |
| Rallador | Tres virutas que rebotan |
| Mortero de ajo | Explota y alcanza a los de al lado |
| Brocheta | Un tiro largo que ensarta a todos |
| Licuadora | Uno a la mira y cinco en remolino |
| Pinza de pasta | Dos tiros que se cruzan en zigzag |
| Centrífuga | Lechuga que te rodea y sale hacia la mira |
| Huevera | El huevo se parte en cáscaras |
| Cubetera | Dos cubitos que enfrían |
| Sacacorchos | Lento, taladra varias veces al que toca |

**Cambiar de arma:** con otra arma en la mano, el juego pregunta antes de cambiarla. La que soltás queda en el lugar.

**Mochila (soltar ítems):** se abre solo con el cuarto en calma; mientras tanto el cocinero queda quieto y a salvo. Lo que soltás pierde su efecto y corta sus sinergias (la mochila avisa cuáles), y queda en el piso hasta que subas. Para volver a agarrarlo pregunta. Los bonos de entrada (curar, escudo, propinas) se dan una sola vez por partida: soltar y volver a agarrar no cura. Un ítem que resta corazones los devuelve vacíos al soltarlo. `systems/loadout.js` recalcula las stats desde el inventario, así que un ítem nuevo no necesita saber deshacerse.

**Sartenazo:** siempre disponible, aparte del arma. Golpe en arco que pega fuerte y **devuelve las balas enemigas**.

**Pasivos:** Delantal reforzado (+1 corazón), Café cortado (cadencia), Guante de horno (recarga de dash y sartenazo), Zuecos antideslizantes (velocidad), Sal gruesa (daño). **Curas:** medialuna (½ corazón, la sueltan enemigos), plato de fideos (1 corazón, en la tienda).

**Economía:** propina = 1, billete = 5. Precios del piso 1: de 3 a 11.

### Ítems nuevos (efectos en `src/systems/perks.js`)

| Ítem | Efecto |
|---|---|
| Diente de ajo | Los tiros atraviesan |
| Aceite de oliva | Los tiros rebotan en las paredes |
| Ají de cayena | 25% de prender fuego (4 toques de daño) |
| Hielo seco | 30% de enfriar: el enemigo va a la mitad un rato |
| Colador | +2 tiros más chicos (cada tiro pega 70%) |
| Tenedor imantado | Los tiros doblan hacia el enemigo más cercano |
| Cuchillo de chef | 15% de crítico ×2,5 |
| Tabla de picar | Frena el primer golpe de cada cuarto |
| Mate | 35% de curar medio corazón al limpiar un cuarto |
| Alcancía chanchito | +5 propinas al agarrarla y los enemigos sueltan más |
| Imán de heladera | Atrae propinas y medialunas desde más lejos |
| Levadura | Los tiros crecen de a escalones y pegan más |
| Encendedor | El dash deja fuego que quema |
| Palo de amasar | Sartenazo más grande y fuerte |
| Ravioli mascota | Te gira alrededor, frena balas y muerde |

### Sinergias (cartel "¡SINERGIA!" al juntar las dos)

| Sinergia | Ítems | Bonus |
|---|---|---|
| Bruschetta | Ajo + Aceite | +2 rebotes y +20% daño |
| Asado completo | Cayena + Encendedor | 60% de quemar y fuego doble |
| Granizado | Hielo seco + Colador | +60% daño a enfriados |
| Mate con café | Café + Mate | Más cadencia y velocidad |
| Caja registradora | Imán + Alcancía | 35% de propinas dobles |
| Mise en place | Cuchillo + Tabla | +15% de crítico |
| Ñoqui del 29 | Tenedor + Levadura | Buscan y crecen más |
| Puño de la Nonna | Guante + Palo de amasar | Sartenazo enorme, devuelve doble |
| Familia unida | Ravioli mascota + Delantal | Un segundo ravioli |
| A todo o nada | Ají del diablo + Olla a presión | Al límite pegás x2,8 |
| Cocina blindada | Tapa de olla + Tabla | +1 escudo y la tabla frena 2 golpes por cuarto |
| Almuerzo de domingo | Guiso + Bife | Cada piso nuevo arrancás con la vida llena |

### Vida, escudo y riesgo

| Ítem | Efecto | Precio |
|---|---|---|
| Guiso de la abuela | +1 corazón y te cura todo | 12 |
| Bife de chorizo | +2 corazones, pero vas 12% más lento | 11 |
| Tapa de olla | +1 corazón de escudo | 9 |
| Papel aluminio | ½ escudo ya y 40% de ganar ½ al limpiar cada cuarto | 8 |
| Ají del diablo | -1 corazón, +50% de daño | 6 |
| Receta de la nonna | -2 corazones, disparás 30% más rápido y +25% de daño | 7 |
| Olla a presión | Con 1 corazón o menos pegás el doble (aviso "¡AL LÍMITE!" y chispas rojas) | 8 |

- **Escudo:** se muestra como tapitas plateadas después de los corazones. Se gasta antes que la vida, no se cura con medialunas y tiene tope de 3 tapitas.
- **Perder corazones:** nunca te deja con menos de 1 corazón de vida máxima.

### Alacena ampliada (efectos en `src/systems/kitchenPerks.js`)

| Ítem | Efecto | Precio |
|---|---|---|
| Cubito de caldo | Cada 12 enemigos vencidos, ½ corazón | 9 |
| Polvo de hornear | 35% de que un enemigo explote al morir | 10 |
| Servilleta de tela | Al recibir un golpe borra las balas y aleja a todos | 8 |
| Timer de cocina | Uno de cada 6 disparos pega el triple | 9 |
| Bandeja de plata | El dash barre las balas que toca | 9 |
| Libreta del almacén | La tienda cobra 30% menos | 5 |
| Vinagre | El que te toca recibe 3 de daño | 7 |
| Dulce de leche | Los enemigos arrancan cada cuarto a media velocidad | 8 |
| Masa madre | +4% de daño por cuarto limpio, hasta 60% | 10 |
| Frasco de propinas | +1% de daño por propina guardada, hasta 40% | 8 |

Sinergias nuevas: Mano de panadero (masa madre + levadura), Cuenta corriente (libreta + frasco), Flambeado (polvo + encendedor) y Mozo estrella (bandeja + servilleta).

### Cuartos secretos

Uno por piso, pegado a un cuarto de pelea o al inicio (prefiere el hueco que toca más cuartos). Del lado del anfitrión hay una pared rajada; con el cuarto limpio cada tanto cae polvo de la rajadura. Un sartenazo cerca la rompe (con el cuarto trabado avisa "Primero limpiá el cuarto"). Adentro: despensa secreta (ítem gratis y propinas, 50%), caja chica de Martino (billetes y propinas, 30%) o rincón de la Nonna (dos medialunas, 20%). En el minimapa aparece violeta recién al descubrirlo.

## Enemigos

Cada enemigo tiene un ataque propio que se reconoce de lejos (estilo bullet hell, siempre con aviso antes de atacar).

**Piso 1, El Salón**

| Enemigo | Ataque propio |
|---|---|
| Banana Loca | Se tira encima y revolea su cáscara, que vuelve como un boomerang |
| Cebolla Llorona | Llanto en espiral: 10 lágrimas que giran a su alrededor |
| Albóndiga Rebotona | Rebota en diagonal y en cada rebote salpica salsa en cruz |
| Tomatito | Lo llama el jefe; al morir revienta en semillas |
| Jefe: Pomodoro Furioso | Remolinos de semillas que se curvan, embestida contra la pared, llama tomatitos |

**Piso 2, La Cocina** (baldosa fría, azulejo blanco con guarda azul, hornallas y bolsas de harina)

| Enemigo | Ataque propio |
|---|---|
| Ají Picante | Corre en zigzag, se pone amarillo y explota en un anillo de fuego; si lo matás antes, no explota |
| Ñoquis | Vienen de a tres y giran en ronda alrededor tuyo; se frenan un instante al tirar harina |
| Huevo Frito | Escupe yemas que al caer dejan un charco pegajoso que te frena a la mitad |
| Jefe: La Olla a Presión | Espiral de vapor de 4 brazos (5 enojada), tapa que rebota por el cuarto, hervor de fideos, llama ajíes |

**Piso 3, La Cámara Frigorífica** (chapa celeste escarchada, bloques de hielo, cajas de pescado, rejillas)

El piso suma tres reglas de frío:
- **Hielo:** charcos que resbalan (el cocinero patina, le cuesta frenar y los pies largan escarcha). Cada cuarto de pelea trae de 2 a 4 fijos; el helado y el jefe dejan más, que se derriten a los 7 s. El dash no patina.
- **Hielo fino:** grupitos de 2 a 4 baldosas más oscuras (se ve el agua abajo). Al pisarlas se rajan y medio segundo después se rompen: si seguís encima te caés al agua ("¡GLUP!"), perdés medio corazón y volvés a donde estabas firme. El agujero se vuelve a congelar a los 6,5 s. El dash pasa sin rajarlas. Código: `systems/thinIce.js`.
- **Escarcha:** copos que no sacan vida pero suman frío (puntitos celestes sobre la cabeza). Tres seguidos te dejan dentro de un cubito 0,9 s: podés disparar pero no moverte. El frío baja solo si no te pegan más; un golpe rompe el hielo. El dash pasa a través de los copos.

| Enemigo | Ataque propio |
|---|---|
| Helado de Frutilla | Se mantiene lejos y revolea una bocha que cae donde estabas: deja hielo y suelta un anillo de 6 copos de escarcha |
| Langostino | Se enrosca (una línea de puntos marca hacia dónde sale) y sale disparado rebotando en las paredes; en cada rebote larga 3 escamas hacia vos |
| Cubito de Hielo | Patina hacia vos y se pasa de largo; al romperse se parte en dos cubitos chicos y suelta 4 esquirlas en X |
| Jefe: El Pollo Congelado | Fase 1, dentro del bloque de hielo: patina por el cuarto como un tejo dejando hielo, anillos de carámbanos con un hueco para pasar y soplido de escarcha. A la mitad de la vida se le rompe el hielo (anillo de esquirlas) y, descongelado, va más rápido y suma abanicos de plumas que se curvan y llama cubitos |

**Piso 4, La Panadería** (baldosa de barro, hornos de ladrillo, canastos de pan, tablas enharinadas)

Reglas del piso (fuego), en `systems/hazards.js`, `systems/flameJets.js` y `world/floorHazards.js`:
- **Rejillas del horno** (2 a 3 por cuarto): cada tanto se ponen rojas y parpadean (aviso) y largan una llamarada que quema si estás encima.
- **Brasas:** 2 o 3 baldosas seguidas que arden siempre. Se rodean o se cruzan con dash.
- **Lanzallamas** (1 a 2 por cuarto, amurados a las paredes): la boquilla titila al rojo y una línea de puntos naranja marca el carril; después larga un chorro que crece de a baldosa hasta el primer mueble. Quema al cocinero y también a los enemigos que se metan (sirve para llevarlos al fuego). Solo funcionan con el cuarto trabado.
- Además de harina, en el aire flotan chispas.

| Enemigo | Ataque propio |
|---|---|
| Baguette Lancera | Se inclina apuntando (línea de puntos) y se tira como una lanza; en el camino suelta migas para los costados |
| Tostadora | Baja la palanca y saltan dos tostadas que caen donde estás (marca roja en el piso); al caer largan un anillo de migas |
| Bola de Fraile | Escupe un abanico de azúcar que se frena en el aire, espera y sale de nuevo directo hacia vos |
| Jefe: La Pizza de Muzzarella | Porciones que salen girando y vuelven como boomerang, lluvia de aceitunas con marca, latigazo de muzza en abanico. Furiosa: anillos de pepperoni con hueco, latigazos cruzados y llama tostadoras |

**Piso 5, La Bodega** (piedra oscura, barricas, estantes de botellas, tarimas)

Regla del piso: **barriles rodando**. En los cuartos de pelea, cada tanto una fila sin obstáculos parpadea con una línea de puntos y después la cruza un barril rodando. No se devuelve con la sartén.

| Enemigo | Ataque propio |
|---|---|
| Corcho | Se hincha (línea de puntos), sale volando hacia vos dejando gotas de vino quietas en el camino, rebota una vez y queda mareado |
| Racimo de Uvas | Cada vez que le pegás se le cae una uva que te persigue un poco; cada tanto tira tres; al morir larga las que le quedan en ronda. Se le ven menos uvas a medida que pierde vida |
| Copa de Vino | Tira tres chorros que avanzan en zigzag cruzándose |
| Jefe: El Barril | Chorro de vino que gira alrededor, corchos que rebotan en las paredes y embestida rodando: al chocar la pared caen uvas del techo con marca. A la mitad se le saltan los aros (anillos con hueco), el chorro es doble y llama corchos |

**Piso 6, La Despensa** (baldosa beige, estanterías con frascos, pilas de latas, arpillera)

Regla del piso: **trampas para ratones**. Al pisarlas hacen "clic" y saltan un instante después: si seguís encima, duele. Con el dash pasás sin activarlas.

| Enemigo | Ataque propio |
|---|---|
| Fideos Secos | Apuntan (línea de puntos) y largan una ráfaga de 6 fideos en fila, rapidísima |
| Lata de Arvejas | La tapa le hace de escudo (arco de puntos): frena las balas de frente. Gira más lento de lo que la rodeás y se queda quieta al tirar; el sartenazo la da vuelta un rato. Tira 5 arvejas que rebotan una vez |
| Bolsa de Arroz | Junta 8 granos que giran a su alrededor y al rato los suelta todos hacia vos |
| Jefe: La Lasagna de 8 Capas | Cada octavo de vida pierde una capa (anillo de salsa) y se vuelve más rápida. Paredes de masa que cruzan el cuarto con un hueco, bechamel que cae con marca y deja charcos que frenan, lluvia de ragú. Con 4 capas o menos tira la capa de arriba, que explota, y llama fideos y arroz |

**Piso 7, La Terraza** (baldosa colorada, parrillas, macetas con malvones, deck de madera)

Regla del piso: **ráfagas de viento**. Una flecha blanca parpadea en el cuarto marcando para dónde va a soplar y después el viento empuja al cocinero un rato (se ven rayitas cruzando el cuarto).

| Enemigo | Ataque propio |
|---|---|
| Paloma Glotona | Vuela (cruza pozos), revolotea y se tira en picada. Si te toca te roba 2 propinas y se escapa; si la bajás las suelta con una de yapa. Sin propinas, te picotea |
| Chorizo Parrillero | Se infla y escupe dos gotas de grasa que caen donde estás (marca) y quedan prendidas fuego un rato |
| Morrón Asado | Se acerca, tiembla y larga un soplete de llamas corto que gira despacio hacia vos |
| Jefe: El Chori Supremo | Abanicos de chimichurri que se curvan, ristra de chorizos que gira como un molinete y después sale hacia vos, embestida de pan. Furioso: rejas de fuego que cruzan el cuarto con un hueco y llama palomas |

**Piso 8, La Oficina de Don Martino** (alfombra bordó, escritorios, archiveros, alfombra dorada)

Regla del piso: **sellos de DESPEDIDO**. Cada tanto cae del techo un sello gigante cerca del cocinero (marca roja antes); al golpear larga un anillo de gotas de tinta.

| Enemigo | Ataque propio |
|---|---|
| Avión de Papel | Vuela (cruza pozos), planea en círculos, apunta y se tira como un misil que dobla de a poco hacia vos. Si choca queda mareado |
| Ravioli Guardia | Se acerca, levanta el sello y lo estampa: anillo de 16 gotas de tinta con un hueco ("DESPEDIDO") |
| Taza de Café | Escupe 3 gotas de café que arrancan lentas y aceleran |
| Jefe final: Don Martino | Primero a pie: abanicos de contratos, pagarés que caen del techo con marca, llama raviolis y tazas. A la mitad de la vida se sube a la Máquina de Pasta: dos chorros de fideos que barren el cuarto girando, espiral de moñitos, embestida que larga contratos al chocar y más raviolis |

**Final.** Al vencerlo no hay escalera: escena final en tres partes (la máquina rota y la verdad: Martino la usaba para que la comida trabajara gratis y así no pagar sueldos; te paga el mes y te da las llaves; Fetuchinni reabre al sol con la comida trabajando con sueldo). Después el resumen dice "¡COBRASTE!".

### Comensales nuevos (dos más por piso)

| Piso | Enemigo | Ataque propio |
|---|---|---|
| 1 | Aceituna Saltarina | Se acomoda a los saltitos; se infla (se le ve el carozo en la boca) y lo escupe hacia vos. El carozo explota al chocar con una pared, un mueble o vos (también lastima a los enemigos de al lado). Después queda hueca y se aleja hasta que le crece otro: es la ventana para pegarle |
| 1 | Queso Agujereado | Se planta y tira cuatro chorros en cruz que giran |
| 2 | Papa Frita | Van de a dos, corren de costado y tiran tres dardos |
| 2 | Cabeza de Ajo | Siembra dientes que quedan de mina; al morir suelta tres que corren |
| 3 | Merluza Helada | Se alinea con vos, avisa y cruza el cuarto dejando hielo |
| 3 | Palito de Agua | Se derrite y reaparece cerca (la marca avisa) con un anillo de escarcha |
| 4 | Churro Relleno | Chorro de dulce de leche que deja un camino pegajoso |
| 4 | Tortita Negra | Rueda por el borde y tira granas hacia adentro |
| 5 | Queso Roquefort | Te sigue dejando nubes de olor que cierran el paso |
| 5 | Champán Agitado | Sale propulsado hacia vos regando espuma hacia atrás |
| 6 | Frasco de Pickles | Tres pepinitos que rebotan por el cuarto |
| 6 | Galletita de Agua | Avanza en escalera soltando migas; se parte en dos mitades |
| 7 | Provoleta | Hebra de queso que te engancha y te trae; ahí salpica |
| 7 | Choclo Pochoclero | Pochoclos que llueven alrededor, cada uno con su marca |
| 8 | Factura Vencida | Intereses que te persiguen un rato |
| 8 | Empanada Secretaria | Renglones de letras con un espacio para pasar |

Datos en `src/data/guestEnemies.js`, comportamientos en `src/entities/guestBehaviorsA.js` (pisos 1 a 4) y `guestBehaviorsB.js` (5 a 8). El ciclo caminar, avisar y atacar está en `guestSteps.js`.

Todos los ataques se telegrafían: el enemigo tiembla, cambia de cara o de color antes de tirar, y le sale un brillito arriba de la cabeza (`effects.windup`, sale solo cuando el enemigo pone su cuadro 2 de aviso).

### Lo que se rompe, se vuelca o se prende

| Enemigo | Qué deja |
|---|---|
| Ají Picante | Si llega a explotar, deja el piso prendido fuego un rato (2 llamas) |
| Copa de Vino | Al romperse vuelca el vino: charco que frena |
| Taza de Café | Se vuelca: charco que frena |
| Frasco de Pickles | Se rompe y queda la salmuera: resbala como el hielo |

Se marca con `deathSpill` en los datos del enemigo. Los proyectiles salpican del color de lo que son (salsa roja, vino violeta, harina blanca) y los líquidos dejan una gotita en el piso (`data/projectileColors.js`). Al morir, cada enemigo se parte en cuatro pedazos de su propio dibujo que saltan y caen.

### Refuerzos

En algunos cuartos de pelea, cuando queda un solo enemigo, entra una tanda chica más. Antes aparecen marcas rojas en el piso donde van a salir y el cartel "¡LLEGAN MAS!" (nunca encima tuyo). Así hay más comensales sin que haya más al mismo tiempo. Chance: 28% en el piso 1, hasta 45% en el 7 y el 8. Tamaño: 1 punto de enemigos en los pisos 1 a 3, 2 del 4 al 7 y 3 en el 8. Código: `world/reinforcements.js`.

Medido con un bot (6 semillas, 4 cuartos por piso): +0,5 enemigos por cuarto en promedio y el mismo pico de enemigos a la vez. Golpes recibidos por cuarto: el piso 3 pasa de 0,17 a 0,46 y el 4 de 0,71 a 0,96 por los peligros nuevos; en los pisos 7 y 8 la diferencia queda dentro de lo que varía entre semillas.

## Los 8 pisos (propuesta)

| Piso | Lugar | Enemigos nuevos (ideas) | Jefe (idea) |
|---|---|---|---|
| 1 | El Salón | Banana, cebolla, albóndiga (hecho) | Pomodoro Furioso (hecho) |
| 2 | La Cocina | Ají Picante, Ñoquis, Huevo Frito (hecho) | La Olla a Presión (hecho) |
| 3 | Cámara frigorífica | Helado, Langostino, Cubito de Hielo (hecho) | El Pollo Congelado (hecho) |
| 4 | Panadería y horno | Baguette, Tostadora, Bola de Fraile (hecho; la medialuna quedó como cura para no confundir) | La Pizza de Muzzarella (hecho) |
| 5 | Bodega | Corcho, Racimo de Uvas, Copa de Vino (hecho) | El Barril (hecho) |
| 6 | Despensa | Fideos Secos, Lata de Arvejas, Bolsa de Arroz (hecho) | La Lasagna de 8 Capas (hecho) |
| 7 | Terraza | Paloma Glotona, Chorizo Parrillero, Morrón Asado (hecho) | El Chori Supremo (hecho) |
| 8 | Oficina de Don Martino | Avión de Papel, Ravioli Guardia, Taza de Café (hecho) | Don Martino y la Máquina de Pasta (hecho) + final |

## Menú, carga e intro

- **Carga:** una olla hierve y una barra de fideos se llena. Sube rápido hasta ~72% y después va más lenta, con un consejo de juego; mientras tanto se dibuja de verdad todo el arte.
- **Menú:** solo el nombre del juego sobre una sartén gigante que brilla (destello cada 2,6 s y chispitas). Botones Jugar, Opciones (sonido, música, vibración, pantalla completa, ver la intro) y FAQ (6 preguntas). Teclado, mouse y dedo.
- **Intro (solo la primera partida, se puede saltar o repetir):** una mano sostiene el telegrama de despido, lo aprieta; salís en un día de tormenta a buscar respuestas; en la puerta del restaurante hay restos de comida; juntás valor y entrás.
- **Manchas:** es comida, salpica. Al morir, cada enemigo deja de 3 a 6 manchas de su color (el jefe de 7 a 11, las dos primeras al doble) en cualquier dirección hasta 24 px (jefe 46 px), más cerca que lejos, con giro de a 90° y espejado al azar, más 4 a 9 gotitas sueltas que llegan más lejos.
- **Preguntar antes de actuar:** pararse en la escalera pregunta "¿Subir al piso N?" (SUBIR / TODAVÍA NO) y pararse en un ítem a la venta pregunta "¿Comprar por N propinas?" (COMPRAR / NO). Se contesta con el dedo, el mouse o Enter/Escape. Si decís que no, no vuelve a preguntar hasta que te alejes y vuelvas. Los ítems gratis se siguen agarrando solos. La pregunta va arriba al centro, sin tapar al cocinero ni los botones táctiles; tocarla no dispara.
- **Escalera entre pisos (sin diálogo, se puede saltar, ~8 s):** el cocinero se para, sube un escalón cada medio segundo, se detiene frente a la puerta y entra. Sube una escalera con los colores del piso que viene y entra por la puerta. Cada piso le pone lo suyo: Cocina vapor y un ñoqui espía; Cámara escalones con escarcha, estalactitas, nieve, aliento helado y un temblor; Panadería harina y calor del horno; Bodega oscuridad con la luz alrededor del cocinero y un corcho; Despensa frascos, ajos y una lata; Terraza cielo en la puerta, hojas al viento y una paloma; Oficina alfombra roja, papeles y la silueta de Don Martino.
- **Premios:** propinas, medialunas e ítems nunca caen sobre sólidos ni pozos: buscan el piso libre más cercano.

## Dirección de arte

- Pixel art en todo, sin excepciones (también tipografía e interfaz). Fuente: Press Start 2P.
- Paleta única cálida y saturada, contorno ciruela (nunca negro puro). Referencias de color y expresividad: Leap Day y Super Crate Box (como inspiración, no para copiar).
- Personajes redondos con ojos grandes; enemigos con cara y pose de "comida enojada".
- Hoy el arte se dibuja por código (`src/art/`) con un pintor de píxeles y contorno automático: así iteramos rápido. Más adelante se puede pasar a hojas de sprites hechas con Pixelwright o MagicPixel sin tocar la lógica.
- Disparo: el arma se ve en la mano del cocinero y gira hacia la mira, con retroceso, fogonazo, estela de la bala y anillo de impacto; micro pausa al matar.
- Retroceso: el cocinero sale despedido al recibir un golpe y retrocede un poco con el sartenazo y el lanza-albóndigas; los enemigos vuelan hacia atrás al recibir impactos y rebotan si te tocan.
- Vida de los enemigos: mini barra que aparece con el primer golpe, destella y deja marcada en amarillo la parte perdida antes de bajar. El jefe usa la barra grande con el mismo efecto.
- Ítems: al acercarte aparece un cartel fijo con nombre, descripción y precio (en rojo si te faltan propinas).
- Jugo: destellos al golpear, partículas, manchas de salsa que quedan en el piso, sacudón de cámara, estelas del dash, textos "¡PAF!" y vibración en Android.

### Ambientación de los niveles

- **Pared de arriba decorada** según el piso (algunas cosas animadas): Salón cuadro con bandera y apliques, Cocina sartenes y cuchillos, Cámara estalactitas que gotean y termómetro, Panadería panes y pala, Bodega velas y botellas, Despensa frascos y ajos, Terraza guirnalda de lamparitas y jardinera, Oficina retrato de Martino y reloj.
- **Sombra plana** de 3 px bajo la pared de arriba y 2 px al costado (sin degradé).
- **Vida en el cuarto:** las ollas largan vapor, las hornallas (Cocina) y hornos (Panadería) chisporrotean, lo metálico y vidriado de la pared brilla de a ratos, la bandera flamea, las plantas y los ajos se mecen y el cocinero levanta polvito al caminar. Los muebles tienen sombra plana de 3 px.
- **Premios vivos:** la propina gira en 4 cuadros, el billete flamea, la medialuna tiene un brillito, todas con sombra; los ítems tienen un aura de puntitos que gira y brillos. Al juntar, la copia sube de a píxel y se deshace en un brillo. En el HUD el número de propinas salta y la monedita gira; con 1 corazón o menos el último late.
- **Partículas de ambiente** del cuarto actual, de a píxel entero: polvo (Salón, Bodega, Despensa), vapor (Cocina), nieve (Cámara), harina (Panadería), hojas con viento (Terraza), papelitos (Oficina).

## Audio

Todo el sonido se genera por código con WebAudio (sin archivos ni descargas).

**La melodía de la casa.** Una tarantela en la menor (mi fa mi do la, sol# la si mi). Suena entera en el título y vuelve disfrazada: a oscuras en la intro, furiosa con los jefes, en mayor cuando cobrás y arrastrada cuando te despiden.

| Momento | Tema | Idea |
|---|---|---|
| Título | `titulo` | Tarantela con dos mandolinas |
| Intro | `intro` | La misma melodía lenta, bajo la tormenta |
| 1 El Salón | `salon` | Tarantela a contratiempo |
| 2 La Cocina | `cocina` | Rápido, con cuchillos picando |
| 3 La Cámara | `camara` | Campanitas de hielo |
| 4 La Panadería | `panaderia` | Shuffle cálido |
| 5 La Bodega | `bodega` | Vals borracho, las notas patinan |
| 6 La Despensa | `despensa` | En puntas de pie |
| 7 La Terraza | `terraza` | Cumbia de domingo |
| 8 La Oficina | `oficina` | Tango |
| Tienda | `tienda` | Bolero de la Nonna |
| Jefes 1 a 7 | `jefe` | La tarantela al doble de velocidad |
| Don Martino | `martino` | Tango y tarantela a la vez |
| Escalera | `escalera` | Un tiempo por escalón, resuelve al abrir la puerta |
| Final / despido | `final`, `despedido` | En mayor / arrastrada |

- **Capas:** explorando suena liviano. Al trabarse las puertas entran la batería completa y la segunda voz, sin cortar el tema. Al limpiar, se vuelven a ir.
- **Efectos:** cada jefe entra con su propia voz (`roar_` + jefe), los golpes repetidos varían de altura y los importantes agachan la música.
- **Opciones:** SONIDO silencia todo; MUSICA apaga solo la música.
- **Dónde tocar:** partituras en `src/audio/songs/` (el formato está explicado arriba de `src/audio/chipSong.js`), efectos en `src/data/sfxPresets.js`, qué suena en cada momento en `src/systems/music.js`.

## Técnica

- Phaser 3.90 vendorizado, ES modules, sin build. 100% estático: corre en GitHub Pages o cualquier hosting de archivos.
- El alto lógico es siempre un cuarto (22×13 tiles de 16 px = 352×208); el ancho se estira hasta 480 según la pantalla, así no quedan barras negras. Los costados que sobran se tapan y ahí van los pulgares y la interfaz, anclada a las esquinas.
- Un solo tilemap por piso con 3 capas (piso, pozos, sólidos); la cámara se desliza de cuarto en cuarto.
- Estructura modular: `art/` (dibujo), `data/` (armas, enemigos, ítems), `world/` (generación y director de cuartos), `entities/` (jugador, enemigos y sus comportamientos), `systems/` (combate, ítems, efectos, input), `scenes/`.
- Agregar un enemigo = datos en `data/enemies.js` + un comportamiento (en `entities/`). Agregar un ítem = una entrada en `data/items.js`. Agregar un arma = una entrada en `data/weapons.js` (con `item` se ofrece sola en la torre) + su arte en `art/weaponArt.js`.
- Agregar un piso = una entrada en `data/floors.js` (nombre, colores del tileset, obstáculos, enemigos y jefe) + su arte y sus comportamientos. Al subir la escalera se arma el piso siguiente con la misma partida (vida, propinas, arma e ítems); cada piso usa su propia semilla derivada de la de la partida.
- Las balas enemigas aceptan trayectorias (`curve`, `accel`, `boomerang`, `spin`), rebotes y un efecto al terminar (ej. el charco de yema).
- `?piso=N` arranca directo en ese piso para probarlo (hoy hasta el 3).
- Los carteles en mayúscula van sin tilde: Press Start 2P dibuja las mayúsculas acentuadas achicadas y se leen como minúsculas (`core/pixelText.js`).
- Con la vida llena, la medialuna se agarra igual y vale 1 propina; los fideos de la tienda avisan "Vida llena" y no se compran.

## Próximos pasos

1. Que pruebes la torre entera y ajustemos sensación: velocidad, cadencia, dificultad.
2. Pisos 1 a 8 con su tileset, enemigos, jefe y final (hecho).
3. Música por piso, jefes y efectos nuevos (hecho).
4. Cuartos especiales (secretos, desafíos), ítems activos y sinergias.
5. Historia: escenas cortas con Don Martino entre pisos.
