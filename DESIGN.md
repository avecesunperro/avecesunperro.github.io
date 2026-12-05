# DESIGN.md · Piensa en su pienso

Dirección: **etiqueta de saco**. La web se lee como la etiqueta de un saco de pienso honesta: recuadros rectos con borde grueso, cifras en celdas como una tabla nutricional, rótulos en mayúsculas y separadores de puntos. Nada de tarjetas blandas genéricas. Colores sacados del logo de «A veces un perro».

Los valores viven en `src/estilos.css` como variables CSS; las páginas usan los nombres, nunca valores sueltos.

## Color

| Variable | Valor | Papel |
|---|---|---|
| `--bosque` | #123F1A | Tinta fuerte: titulares, bordes de recuadro, cabecera de tablas, pie |
| `--naranja` | #E39414 | Acción: botón principal, marca de página actual, foco |
| `--crema` | #FCE9B4 | Destacados: rótulos sobre verde, fondo de avisos de marca |
| `--marron` | #703A0C | Acento puntual: «En preparación», libros |
| `--fondo` | #FBF6EA | Papel: fondo de toda la web |
| `--tarjeta` | #FFFFFF | Interior de recuadros y tablas |
| `--seccion` | #F4ECD6 | Bandas y celdas secundarias |
| `--tinta` | #1B2A1F | Texto normal |
| `--suave` | #5A6257 | Texto secundario (5,4:1 sobre `--seccion`) |
| `--acento` | #1F6B34 | Enlaces (6:1 sobre el fondo) |
| `--bien` / `--regular` / `--mal` | #17663A / #8A5A00 / #B3261E | Semáforo: verde, ámbar, rojo. Solo para juicios de datos |

Contraste: todo el texto ≥ 4,5:1 (comprobado con axe). Sin modo oscuro.

## Tipografía

- **Space Grotesk** (titulares, cifras grandes, rótulos). **Inter** (texto y tablas). Alojadas en la web, sin Google Fonts.
- Escala: 12 (rótulos, mayúsculas +0,08em) · 14 (pequeño) · 16 (texto) · 18 (entradilla) · 22–26 (h2) · 32–44 (h1) · 44–64 (portada).
- Cifras siempre con `tabular-nums`.
- Pesos: 400, 600, 700.

## Espaciado

Base 4 px: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. Ancho de contenido 1160 px. Separación entre secciones 48 px (32 en móvil).

## Forma y profundidad

- Radio: **0** en recuadros, tablas, botones y campos. Solo es redondo lo que es un indicador: el círculo del índice y los puntos del semáforo.
- Borde: `--borde: 2px solid var(--bosque)` en recuadros; separadores internos `1px dashed`.
- Sombra: una sola, dura y desplazada: `4px 4px 0 var(--bosque)` en elementos que se pueden pulsar. Al pasar el ratón el recuadro sube 2 px y la sombra crece a 6 px.

## Componentes

- **Botón principal**: fondo naranja, texto verde bosque, borde 2 px bosque, sombra dura. **Secundario**: fondo blanco, mismo borde. **Discreto**: enlace subrayado.
- **Recuadro** (`.tarjeta`, `.tp`, `.acceso`): borde 2 px, sin radio. Las fichas de pienso dividen foto, nombre, cifras y acciones con líneas, como una etiqueta.
- **Cifras** (`.tp-datos`, `.cifras`): celdas con divisores verticales, rótulo pequeño en mayúsculas arriba y número grande abajo.
- **Tablas**: cabecera verde bosque con rótulos crema en mayúsculas, filas alternas, borde exterior 2 px.
- **Rótulos de sección (h2)**: línea gruesa encima a todo el ancho y texto debajo.
- **Etiquetas**: rectangulares, borde 1 px, mayúsculas pequeñas.
- **Campos**: rectos, borde 2 px; foco con marco naranja.
- **Navegación**: la página actual lleva un bloque naranja debajo.
- **Pie**: banda verde bosque.

## Imágenes e iconos

- Ilustraciones de perros en marcos rectos con borde 2 px.
- Sin emojis como iconos: los modos de la portada se numeran (01, 02, 03).
- Sacos dibujados cuando no hay foto con permiso.

## Lo que no se hace

Degradados por costumbre, texto con degradado, todo centrado, tres tarjetas iguales en fila, sombras difusas, esquinas redondeadas grandes.
