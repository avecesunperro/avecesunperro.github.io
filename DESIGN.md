# DESIGN.md · Piensa en su pienso

Dirección: **etiqueta de saco**. La web se lee como la etiqueta de un saco de pienso honesta: recuadros rectos con borde grueso, cifras en celdas como una tabla nutricional, rótulos en mayúsculas y separadores de puntos. Nada de tarjetas blandas genéricas. Colores del kit de marca: crema, verdes oliva y mostaza.

Los valores viven en `src/estilos.css` como variables CSS; las páginas usan los nombres, nunca valores sueltos.

## Color

| Variable | Valor | Papel |
|---|---|---|
| `--bosque` | #2B3424 | Tinta fuerte: titulares, bordes de recuadro, cabecera de tablas, pie |
| `--naranja` | #C9A227 | Acción (mostaza): botón principal, marca de página actual, foco |
| `--crema` | #EFE6C8 | Destacados: rótulos sobre verde, fondo de avisos de marca |
| `--marron` | #703A0C | Acento puntual: «En preparación», libros |
| `--fondo` | #F3EFE2 | Papel: fondo de toda la web |
| `--tarjeta` | #FDFCF8 | Interior de recuadros y tablas |
| `--seccion` | #E9E3D0 | Bandas y celdas secundarias |
| `--tinta` | #2B3424 | Texto normal |
| `--suave` | #5C6352 | Texto secundario (4,9:1 sobre `--seccion`) |
| `--acento` | #4A5A2A | Enlaces (6,5:1 sobre el fondo) |
| `--bien` / `--regular` / `--mal` | #17663A / #8A5A00 / #B3261E | Semáforo: verde, ámbar, rojo. Solo para juicios de datos |

Contraste: todo el texto ≥ 4,5:1 (comprobado con axe). La única excepción es el logotipo («piens**a** en su piens**o.**» con letras mostaza), que las normas de accesibilidad eximen. Sin modo oscuro.

Logo: símbolo de orejas con comas sobre el cuenco (`public/marca/simbolo.svg`, redibujado en vectorial del kit). Oreja izquierda #3E4A2E, derecha #6E7A4A, croquetas mostaza #C9A227.

## Tipografía

- **Outfit** (titulares, cifras grandes, rótulos). **Inter** (texto y tablas). Alojadas en la web, sin Google Fonts.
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

## Portada: herramienta «¿Qué come tu perro?» (diciembre de 2026)
- Propósito de la web: que la gente entienda lo que come su perro según su actividad, el precio y la calidad.
- La portada es una herramienta en dos pasos: 1) qué hace tu perro (casa, deporte o trabajo, cachorro) y su peso; 2) qué pienso come.
- El resultado es la «etiqueta de verdad» en tres bloques: ¿Le cubre? (tipo de pienso frente a actividad, reparto de energía, ración), ¿Cuánto cuesta de verdad? (€ por 1000 kcal, € al mes, puesto en su tipo, parecidos más baratos que pasan la calidad mínima) y ¿Qué calidad tiene? (mínimos FEDIAF 2024, primer ingrediente, semáforo de reclamos, lo que la etiqueta no dice).
- Debajo, «Lo que mejor sale» para la actividad elegida: solo piensos que pasan la calidad mínima.
- Los datos por pienso vienen de /portada.json (src/pages/portada.json.js), que se descarga al empezar a usar la herramienta.
- Se probó y se descartó la portada como periódico semanal («El semanario»): no ayudaba a entender lo que come el perro.
