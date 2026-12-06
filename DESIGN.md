# DESIGN.md · Piensa en su pienso

Dirección (propuesta A): **informe editorial**. La web se lee como un informe de consultoría: papel claro, tinta casi negra y un único acento óxido. Titulares y cifras en serif; texto, rótulos y tablas en grotesca. Filetes finos en lugar de cajas, sin sombras, rejilla asimétrica (titular ancho a la izquierda, entradilla estrecha a la derecha).

Los valores viven en `src/estilos.css` como variables CSS (se mantienen los nombres antiguos para no tocar las páginas).

## Color

| Variable | Valor | Papel |
|---|---|---|
| `--bosque` | #1A1A1A | Tinta fuerte: filetes gruesos, botón principal |
| `--naranja` | #A8401B | Acento óxido: número de paso, página actual, foco, hexágono (5,6:1 sobre el papel) |
| `--fondo` | #F7F5F0 | Papel |
| `--seccion` | #EEEBE3 | Pie y pistas de las barras |
| `--tinta` / `--fuerte` | #1F1F1F / #111111 | Texto |
| `--suave` | #5A5852 | Texto secundario (6,4:1) |
| `--linea` | #D8D4CA | Filetes finos |
| `--acento` | #8F3416 | Enlaces (7:1) |
| `--bien` / `--regular` / `--mal` | #1E6B45 / #8A5A00 / #B3261E | Semáforo, solo para juicios de datos |

## Tipografía

- **Source Serif 4** (titulares, cifras grandes, nombres de pienso) con tamaño óptico. **IBM Plex Sans** (texto, rótulos, tablas). Alojadas en la web con Fontsource.
- Rótulos: 11–12 px, mayúsculas, +0,09em. Cifras siempre con `tabular-nums lining-nums`.
- Portada: titular de hasta 96 px, peso 400.

## Forma

- Radio 0. Sin sombras. Bordes de 1 px: tinta para abrir una sección, `--linea` para separar filas.
- Tablas: filete grueso arriba, cabecera sin relleno, filas con filete fino.
- Botón principal: tinta sólida, pasa a óxido al pasar el ratón. Secundario: contorno.

## Hexágono

`src/lib/hexagono.js`: seis ejes por pienso (calidad, carne declarada, proteína y grasa en materia seca, energía, precio-energía) y la mediana de su tipo en línea discontinua. Sale en cada ficha y, en la portada, para el n.º 1 de cada actividad.

## Lo que no se hace

Degradados, sombras difusas, tarjetas con esquinas redondeadas, tres tarjetas iguales con icono, todo centrado, emojis como iconos.

## Portada: herramienta «¿Qué come tu perro?» (diciembre de 2026)
- Propósito de la web: que la gente entienda lo que come su perro según su actividad, el precio y la calidad.
- La portada es una herramienta en dos pasos: 1) qué hace tu perro (casa, deporte o trabajo, cachorro) y su peso; 2) qué pienso come.
- El resultado es la «etiqueta de verdad» en tres bloques: ¿Le cubre? (tipo de pienso frente a actividad, reparto de energía, ración), ¿Cuánto cuesta de verdad? (€ por 1000 kcal, € al mes, puesto en su tipo, parecidos más baratos que pasan la calidad mínima) y ¿Qué calidad tiene? (mínimos FEDIAF 2024, primer ingrediente, semáforo de reclamos, lo que la etiqueta no dice).
- Debajo, «Lo que mejor sale» para la actividad elegida: solo piensos que pasan la calidad mínima.
- Los datos por pienso vienen de /portada.json (src/pages/portada.json.js), que se descarga al empezar a usar la herramienta.
- Se probó y se descartó la portada como periódico semanal («El semanario»): no ayudaba a entender lo que come el perro.
