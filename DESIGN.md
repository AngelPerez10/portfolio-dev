---
name: Adolfo Angel · Portafolio
description: Portafolio de un ingeniero full-stack de Colima, México, dibujado como el plano de estiba de un buque portacontenedores.
colors:
  water: "#0f4f57"
  water-deep: "#0a3a41"
  cream: "#f3f1ea"
  cream-2: "#d3e6e0"
  ink: "#10272b"
  ink-2: "#3b5256"
  steel: "#59636e"
  red: "#a63a2b"
  blue: "#1f4ea3"
  yellow: "#f2c230"
  yellow-hi: "#ffd54a"
  green: "#2f7d4a"
  ok: "#8fd8a6"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3.25rem, 1rem + 5.6vw, 6rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 1rem + 5vw, 5rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "0.01em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.5rem, 1rem + 1.6vw, 2.3rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "0.05em"
  lead:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.18rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
  code:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "0.8rem"
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "tnum"
rounded:
  none: "0"
  stamp: "50%"
spacing:
  pad: "clamp(1.25rem, 0.5rem + 3.5vw, 4rem)"
  section-y: "clamp(4rem, 2rem + 6vw, 8rem)"
  gap: "1rem"
  gap-lg: "2rem"
  title-gap: "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "1rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.yellow-hi}"
  button-outline:
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "1rem 1.5rem"
  chip-stack:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.5rem"
  chip-plate:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.55rem"
  field:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0"
  nav-header:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    padding: "0.5rem 1.25rem"
    height: "3.6rem"
  nav-stamp:
    textColor: "{colors.red}"
    rounded: "{rounded.stamp}"
    size: "4.2rem"
  lang-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    padding: "0.55rem 0.75rem"
  manifest-strip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    padding: "0.55rem 1.25rem"
  cargo-cell:
    textColor: "{colors.cream}"
    rounded: "{rounded.none}"
    padding: "0.55rem 0.7rem"
    height: "6.6rem"
  cargo-sheet:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.2rem 1.3rem"
---

# Design System: Adolfo Angel · Portafolio

## Overview

**Creative North Star: "El plano de estiba"**

El sistema es el documento de carga de un buque que sale de un puerto de Colima. Hay dos materiales y nada más: el agua de la dársena, donde va la carga (portada, bay plan, clases de carga, sobre mí, pie), y el papel de manifiesto, donde va lo que se firma (experiencia, servicios, contacto). Cada sección es una de las dos regiones a pantalla completa; el color llega por superficies enteras, no como acentos sueltos. Los proyectos son contenedores con su código, su tamaño (todos de 40', igual que en la escena 3D) y su posición bahía-fila-nivel, pintados del color de su clase.

La densidad es de documento operativo: retículas visibles, bordes duros de 2–3px en tinta, rótulos en mayúsculas con tracking amplio, coordenadas y fechas en monoespaciada tabular. La tipografía de display es una grotesca condensada de rotulación industrial (Barlow Condensed), como la señalética de un patio de contenedores. La profundidad no viene de sombras sino de la pila 3D (Three.js) de la portada y del corrugado vertical pintado sobre cada contenedor.

El movimiento tiene un solo momento orquestado: al cargar, la grúa pórtico baja el último contenedor a su sitio. Después, solo responde a la persona (un contenedor se eleva al pasar o tocar) y, con el scroll, la regla de bahías del encabezado se llena de amarillo. Todo el contenido existe sin 3D ni JavaScript; la pila tiene un SVG estático de respaldo y el bay plan muestra todas las fichas en lista.

**Key Characteristics:**
- Dos regiones de material a pantalla completa: agua (`water`) y papel (`cream`), alternadas.
- Contenedores a plena saturación como único lugar del color fuerte, con significado fijo por clase.
- Esquinas rectas en todo; el único círculo es el sello de "Menú".
- Bordes de tinta de 2–3px como estructura; sombras solo en superficies flotantes.
- Barlow Condensed para nombres, títulos y rótulos; Barlow para leer; mono solo para códigos, fechas y coordenadas.
- Un único momento de movimiento al cargar; el resto es respuesta a la interacción.

## Colors

Paleta portuaria a escala de región: agua y papel cubren la superficie, la tinta estructura y los colores de contenedor codifican la carga.

### Primary
- **Amarillo Seguridad** (`yellow`): la acción primaria ("Escríbeme", "Enviar"), el rol bajo el nombre, el anillo de foco, la selección de texto, el progreso de la regla de bahías y los contenedores de empresa propia (Jamxora). Sobre amarillo el texto siempre es tinta.
- **Amarillo Grúa** (`yellow-hi`): solo el hover del botón primario.

### Secondary
- **Rojo Óxido** (`red`): contenedor de cliente (zontec, wibo). Fuera de la carga marca lo vigente: el sello de "Menú", el enlace de sección activo, las fechas del puesto actual, el error del formulario y el foco de los campos.
- **Ultramar** (`blue`): contenedor personal (DolfTerm, AATrack, MathPou, bun-ai-api) y enlaces de ficha ("Ver código", "Ver sitio") sobre papel.

### Tertiary
- **Verde Casco** (`green`): cuarto color de contenedor en servicios y fondo del estado "enviado" del formulario.
- **Verde Señal** (`ok`): el texto y la baliza del indicador "Disponible" en la franja de manifiesto, sobre tinta.

### Neutral
- **Agua de Dársena** (`water`): fondo de las regiones de cubierta, con un rayado horizontal tenue cada 34px.
- **Agua Profunda** (`water-deep`): fondo del bay plan (al 60%), pista de la barra de scroll y sombra de la hoja inferior móvil.
- **Papel de Manifiesto** (`cream`): fondo de las regiones de documento, del encabezado, de fichas, placas y formularios; texto principal sobre agua.
- **Espuma** (`cream-2`): texto secundario sobre agua (intros, coordenadas, rótulos del bay plan) y la línea de la marea en el pie.
- **Casco** (`ink`): texto sobre papel, todos los bordes estructurales, la franja de manifiesto, el marco del formulario de contacto y los chips sólidos.
- **Casco Gris** (`ink-2`): texto secundario sobre papel (etiquetas de campo, encabezados de tabla, notas).
- **Acero** (`steel`): retícula y estructura fina: líneas de tabla, subrayado de campos, remaches de placa, color de contenedor por defecto.

### Named Rules
**The Cargo Code Rule.** El color de contenedor significa clase de carga y no cambia: azul = personal, rojo = cliente, amarillo = empresa propia. La leyenda de la portada lo declara; la pila 3D, el bay plan y las fichas lo respetan. No se reutilizan estos colores para decorar.

**The Whole Region Rule.** El color de fondo llega por secciones completas de agua o papel, nunca como tarjetas de color sueltas sobre un fondo neutro. Las superficies de color fuerte son siempre contenedores corrugados.

**The Yellow Carries Ink Rule.** Cualquier superficie amarilla lleva texto y bordes en tinta (`.on-yellow`); el crema sobre amarillo no se usa.

## Typography

**Display Font:** Barlow Condensed (con Arial Narrow, sans-serif)
**Label Font:** Barlow Condensed (con Arial Narrow, sans-serif)
**Body Font:** Barlow (con system-ui, sans-serif)
**Mono Font:** Red Hat Mono (con ui-monospace, monospace)

Las tres familias llegan por la Fonts API de Astro (`--font-title`, `--font-body`, `--font-mono`), con los pesos cargados: Barlow Condensed 600/700/800, Barlow 400/500/600, mono 400/500. Los títulos usan `font-size-adjust: cap-height from-font` para que el respaldo no salte al cargar la fuente.

**Character:** Rotulado industrial de costado de contenedor para nombrar, una grotesca condensada de señalética para rotular y una sans humanista y sobria para leer. La monoespaciada es el lenguaje del sistema de puerto: códigos, posiciones y fechas.

### Hierarchy
- **Display** (Barlow Condensed 800, fluida de 3.25rem a 6rem, interlínea 0.9): solo el nombre en la portada, en dos líneas y en mayúsculas.
- **Headline** (Barlow Condensed 800, fluida de 2.5rem a 5rem, 0.95): títulos de sección, en mayúsculas. Debajo, 2.5rem de aire.
- **Títulos de contenedor** (Barlow Condensed 800, entre 1.15rem y 3.6rem según el contenedor): nombre en celdas del bay plan, fichas, placas de stack, tarjetas de servicio, empresas del manifiesto y cabecera del formulario. Siempre en mayúsculas, tracking 0.02–0.04em.
- **Title** (Barlow Condensed 700, fluida de 1.5rem a 2.3rem, 1.05, tracking 0.05em): el rol bajo el nombre, en amarillo; en tabla, el puesto a 1.3rem.
- **Lead** (Barlow 400, 1.18rem): la frase de la portada; máximo 34rem.
- **Body** (Barlow 400, 1.0625rem, 1.6): todo el texto corrido; líneas de 34–44rem. Párrafos con `text-wrap: pretty`, títulos con `balance`.
- **Label** (Barlow Condensed 700, 0.92–1.25rem, tracking 0.07–0.1em, mayúsculas): navegación, botones, chips, etiquetas de campo, encabezados de tabla, leyenda y enlaces de contacto.
- **Code** (Red Hat Mono 400/500, 0.72–0.95rem, cifras tabulares): códigos de contenedor, posición bahía-fila-nivel, tamaños, fechas, notas legales y el pie.

### Named Rules
**The Condensed Names Things Rule.** La condensada en 800 se usa solo para nombres propios y títulos (persona, secciones, proyectos, empresas, grupos de stack, servicios). Nunca para texto corrido ni para rótulos pequeños.

**The Mono Is Data Rule.** La monoespaciada se reserva para lo que en un puerto sería un dato de sistema: códigos, coordenadas, fechas y notas. No se usa como estilo de adorno.

## Layout

Página única de secciones apiladas que alternan agua y papel: franja de manifiesto, encabezado fijo en papel con regla de bahías, portada en agua, carga (bay plan) en agua, experiencia en papel, clases de carga en agua, servicios en papel, sobre mí en agua, contacto en papel y pie en agua con línea de marea.

- **Márgenes y ritmo:** margen lateral fluido `pad` y relleno vertical de sección `section-y`. Separaciones internas de 1rem y 2rem; 2.5rem bajo cada título de sección.
- **Portada:** rejilla de dos columnas (texto en el 46%, ensanchado al 52% por debajo de 1100px); la escena 3D se posa a la derecha en el 56% del ancho y desborda 150px hacia la sección siguiente. Por debajo de 860px, la escena pasa a ser una bahía compacta a sangre bajo el nombre (13–24rem de alto) dentro del primer pantallazo.
- **Bay plan:** rejilla con columna de niveles de 3.2rem, 6 columnas (3 bahías; cada contenedor de 40' ocupa las dos columnas de su bahía) y 3 niveles de 6.6rem, separación de 6px, huecos vacíos punteados. Al lado, la ficha del contenedor seleccionado (mínimo 300px). Por debajo de 1100px van apilados; por debajo de 760px el plano se vuelve una lista de contenedores, todos del mismo ancho y la ficha sube como hoja inferior.
- **Experiencia:** tabla de manifiesto de cuatro columnas; por debajo de 760px cada fila es un documento enmarcado.
- **Stack:** costado corrugado con rejilla de 12 columnas de placas atornilladas (remaches en las cuatro esquinas); el ancho de cada placa sigue cuántas herramientas lleva. Dentro, una rejilla de teclas: cada herramienta es una tecla cuadrada de tinta con su ícono sólido de marca (Simple Icons, SVG en línea y decorativo, `fill: currentColor`) o un monograma en Barlow Condensed cuando no hay marca, con el nombre debajo. 6 columnas por placa en 1100px y una columna en 760px, con teclas a 3 por fila.
- **Servicios:** 4 columnas, 2 en 1100px, 1 en 760px.
- **Puntos de corte observados:** 1100px, 860px, 760px y ajustes finos en 400px y 360px.
- **Navegación:** un script decide si los enlaces caben en línea; si no (y sin JS), un sello abre un popover anclado.

## Elevation & Depth

El sistema es plano y la profundidad la da el material: el corrugado vertical de los contenedores (gradiente repetido de 10px con sombra al 22% y brillo al 11%), el rayado del agua, las esquinas de tinta y los remaches pintados con gradientes. La única profundidad real es la pila 3D de la portada. Las sombras solo aparecen en lo que flota sobre la página.

### Shadow Vocabulary
- **Popover de menú** (`box-shadow: 0 12px 30px rgb(16 39 43 / 0.25)`): el menú desplegable bajo el sello.
- **Hoja inferior** (`box-shadow: 0 -16px 40px rgb(10 58 65 / 0.55)`): la ficha de contenedor en móvil.
- **Anillo de foco** (`outline: 3px solid yellow; outline-offset: 3px; box-shadow: 0 0 0 6px ink`): foco visible en todo el sitio, legible sobre agua, papel y amarillo.
- **Marco interior de foto** (`box-shadow: inset 0 0 0 6px water`): solo el retrato de "Sobre mí".

### Named Rules
**The Flat Deck Rule.** Nada que esté apoyado en la página lleva sombra. Las tarjetas, placas, fichas y celdas se separan por bordes de tinta y por color de región; la sombra es exclusiva de popovers y hojas que flotan.

**The Lift Is The Interaction Rule.** La respuesta a pasar o tocar un contenedor es elevarlo: 3px en las celdas del bay plan y 2px en los botones, con `ease` (`cubic-bezier(0.16, 1, 0.3, 1)`), y un ascenso amortiguado en la pila 3D con su etiqueta. Con `prefers-reduced-motion` no hay elevación ni animación de grúa.

## Shapes

Esquinas rectas en todo: botones, celdas, fichas, chips, campos y placas tienen radio cero, como el acero. La forma de contenedor se refuerza con detalles constructivos: esquineros de tinta en los costados (cuadros de 26px en el costado de stack, 16px en las tarjetas de servicio), remaches circulares de acero en las placas y una marca cuadrada de 7px en la esquina de cada celda. Los bordes son el lenguaje estructural: 2px para piezas, 3px para marcos y acción, doble de 3px en rojo para el sello y el popover, punteado para huecos vacíos y separadores de notas. La única forma redonda es el sello de "Menú", girado -8°, como un timbre de aduana. El pie remata con una línea de marea ondulada en SVG.

## Components

### Buttons
Rótulo de muelle: macizo, rectangular, en mayúsculas.
- **Shape:** esquinas rectas (0), borde de 3px.
- **Primary:** fondo amarillo seguridad, borde amarillo y texto en tinta, Barlow Condensed 700 a 1.2rem con tracking 0.08em, relleno 1rem × 1.5rem, icono SVG de 1.2rem con trazo de 2.2 y remate cuadrado.
- **Hover / Focus:** sube 2px y el primario pasa a amarillo grúa; foco con el anillo global amarillo y tinta.
- **Outline:** mismo rótulo con fondo transparente y borde del color del texto (crema sobre agua, tinta sobre papel).
- **Móvil:** por debajo de 760px los botones de la portada se reparten el ancho, con relleno de 0.9rem × 1.2rem.

### Chips
- **Chip de stack en ficha:** rótulo Barlow Condensed 700 con borde de tinta de 2px sobre papel.
- **Tecla de herramienta:** cuadro de 3.5rem en tinta con canto sólido inferior de 4px (pieza troquelada, no sombra difusa), ícono crema de 1.75rem y nombre en Barlow Condensed 700 debajo; nunca íconos de contorno.
- **Bandera de cliente:** bloque de tinta con rótulo crema que marca los proyectos para cliente.

### Cards / Containers
- **Ficha de contenedor:** papel con borde de 2px; cabecera corrugada del color de la clase con el nombre en Barlow Condensed, el código en mono y una placa de tamaño (40') con borde; el cuerpo lleva resumen, tipo y posición, chips, enlaces en ultramar y una nota legal en mono separada por una línea punteada.
- **Placa de stack:** papel con borde de tinta de 2px y remaches de acero, dentro de un costado corrugado con borde de 3px y esquineros.
- **Tarjeta de servicio:** contenedor corrugado de color con borde de tinta de 3px, esquineros, título en Barlow Condensed y una placa de papel con el texto.
- **Esquinas:** rectas. **Sombras:** ninguna (ver Elevation & Depth).

### Inputs / Fields
- **Style:** el formulario de contacto es una hoja clara (`#fbfaf6`) con marco de tinta de 3px y título «Escríbeme» en Barlow Condensed; nombre y correo van en dos columnas y el mensaje a todo el ancho (una columna bajo 560px). Cada campo es una caja en papel con borde de 2px en casco gris y texto Barlow 500 a 1.08rem; la etiqueta es un rótulo Barlow Condensed 700 en tinta, siempre visible.
- **Focus:** contorno amarillo de 3px, borde de tinta y fondo blanco; cursor de texto en rojo óxido.
- **Error:** borde rojo de 3px, solo después de interactuar (`:user-invalid`) o al enviar, sincronizado con `aria-invalid`. El estado del envío ocupa una caja con borde; en verde con texto crema si salió bien, en rojo si falló.

### Contacto
- **Canal directo primero:** una línea de invitación, el correo como enlace grande en Barlow Condensed 800 subrayado en amarillo y un botón «Copiar» (solo si hay portapapeles). Debajo, renglones separados por filetes de tinta de 2px para LinkedIn, GitHub y el CV: tecla de tinta como en Stack (ícono de GitHub, monogramas «in» y «CV»), nombre en Barlow Condensed y el usuario en mono.
- **Formulario a la derecha** (debajo en móvil). En 900px las dos columnas pasan a una.

### Navigation
- **Franja de manifiesto:** banda de tinta sobre el encabezado, escrita como lista de datos (`<dl>`): estado con baliza verde (pulso lento solo si se permite el movimiento), puerto de origen, destino y, al extremo derecho, la hora local de Colima (UTC−6) que se actualiza cada minuto; sin JS queda solo «UTC−6». Celdas separadas por filetes crema al 14%, etiqueta en Barlow 500 y valor en Barlow Condensed 700. En móvil, rejilla de dos columnas (estado y hora arriba, origen y destino abajo). El nombre no va en la franja: ya está en el encabezado y en la portada.
- **Encabezado:** fijo, en papel, con borde inferior de tinta de 2px; marca en Barlow Condensed a 1.6rem a la izquierda.
- **Enlaces:** rótulos Barlow Condensed 700 en mayúsculas; al pasar, subrayado de acero de 3px; la sección activa en rojo con subrayado rojo.
- **Estrecho / sin JS:** sello circular de 4.2rem con borde doble rojo y rótulo "Menú" en Barlow Condensed, que abre un popover anclado en papel con borde doble rojo y enlaces a 1.5rem.
- **Idioma:** caja de tinta de 2px con dos casillas; la actual en tinta sólida, la otra se tiñe de amarillo al pasar.
- **Regla de bahías:** banda de 10px con marcas de tinta cada 3.125% (32 bahías) que se llena de amarillo con el scroll, rematada por un borde rojo de 3px; solo con `animation-timeline` y sin movimiento reducido.

### Bay Plan (componente firma)
Plano de carga real con rótulos de bahía ("Bahía 01–03") y de nivel (82, 84, 86) en mono, huecos punteados y contenedores como botones. Cada celda es un contenedor corrugado del color de su clase, con tamaño y posición en mono, nombre en Barlow Condensed y stack abreviado. La celda seleccionada lleva un contorno amarillo de 4px (crema si el contenedor es amarillo) y su ficha aparece al lado.

### Pila 3D de la portada (componente firma)
Escena Three.js de una terminal real, iluminada con luz hemisférica del color del agua: el buque atraca de costado al muelle (casco rojo con franja de flotación, puente de mando a popa más alto que la carga, chimenea y castillo de proa), la grúa STS crema y amarilla corre sobre los rieles del muelle con la pluma cruzando sobre el buque, y un tractocamión con remolque de 3 ejes espera en el carril bajo el pórtico. Todos los contenedores 3D son de 40′; los de los proyectos van en la fila junto al muelle y detrás hay carga lisa de relleno en tonos apagados. Los contenedores usan los mismos hex de clase que el CSS. Al cargar, la grúa baja el último contenedor (DolfTerm) y después sigue trabajando: el pórtico se desplaza a la bahía, el carro recorre la pluma, toma el tope, lo deja sobre el remolque y lo regresa, a una altura de paso que libra todas las pilas, con balanceo amortiguado de la carga; con movimiento reducido la escena queda quieta. Las medidas viven en `port-layout.ts` y sus pruebas verifican que nada se atraviese. La grúa tiene patas sobre carros, pluma de celosía, caballete con tirantes, cabina y cuarto de máquinas. Los contenedores llevan marco de acero con esquineros, corrugado en relieve, desgaste y el dígito de control enmarcado; al pasar o tocar, un contenedor se eleva y muestra una etiqueta de papel con el nombre en Barlow Condensed y el código en mono. Elegir uno abre su ficha. Se monta en tiempo libre tras la carga; mientras tanto, o sin WebGL, se ve un SVG estático de la pila.

## Do's and Don'ts

### Do:
- **Do** construir cada sección nueva como una región completa de agua (`water`) o de papel (`cream`), alternando con sus vecinas.
- **Do** usar azul, rojo y amarillo de contenedor solo con su significado de clase (personal, cliente, empresa propia), siempre con corrugado.
- **Do** poner texto y bordes en tinta sobre cualquier superficie amarilla.
- **Do** separar piezas con bordes de tinta de 2–3px y esquinas rectas.
- **Do** escribir nombres y títulos en Barlow Condensed en mayúsculas, rótulos en Barlow Condensed con tracking 0.07–0.1em, y códigos, posiciones y fechas en Red Hat Mono con cifras tabulares.
- **Do** responder a la interacción elevando la pieza (2–3px) con `cubic-bezier(0.16, 1, 0.3, 1)`, y anular el movimiento con `prefers-reduced-motion`.
- **Do** usar el anillo de foco global (3px amarillo más halo de tinta de 6px) en todo elemento interactivo.
- **Do** dar a cada pieza visual una versión sin 3D ni JavaScript (SVG de respaldo, lista de fichas, sello con popover).

### Don't:
- **Don't** usar fondos oscuros con neón ni rejillas tipo bento: el sistema es agua y papel.
- **Don't** redondear esquinas; el único círculo es el sello de "Menú".
- **Don't** poner sombras en tarjetas, placas o celdas apoyadas en la página; solo popovers y hojas flotantes las llevan.
- **Don't** usar la condensada para texto corrido ni la monoespaciada como adorno.
- **Don't** añadir un segundo momento de movimiento automático: la grúa al cargar es el único; en scroll solo avanza la regla de bahías.
- **Don't** introducir colores fuera de la paleta ni usar los colores de contenedor como acentos decorativos.
