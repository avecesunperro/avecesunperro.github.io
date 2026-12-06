# DESIGN.md · Piensa en su pienso

Dirección (propuesta B): **panel de datos**. La web se usa como un panel de analítica: fondo gris neutro, paneles blancos con borde fino y radio pequeño, barra superior oscura, cifras en monoespaciada tabular y un único acento azul acero. En la portada, una franja de indicadores calculada de los datos.

Los valores viven en `src/estilos.css` como variables CSS (se mantienen los nombres antiguos para no tocar las páginas). El archivo tiene una base de componentes y, al final, la capa «Panel» que da el carácter.

## Color

| Variable | Valor | Papel |
|---|---|---|
| `--bosque` | #15181D | Barra superior, pie, botón principal, cabecera del resultado |
| `--naranja` | #1D5FA8 | Acento único (azul acero): selección, página actual, hexágono, marca de sección |
| `--fondo` | #F2F3F5 | Fondo |
| `--tarjeta` | #FFFFFF | Paneles |
| `--elevado` | #F7F8FA | Cabeceras de panel y de tabla |
| `--suave` | #565D6B | Texto secundario (6:1) |
| `--linea` / `--linea-fuerte` | #DADEE4 / #B9BFC9 | Bordes |
| `--bien` / `--regular` / `--mal` | #17663A / #8A5A00 / #B3261E | Semáforo, solo para juicios de datos |

## Tipografía

- **Archivo** (variable, con anchura 88 % en titulares) para todo el texto. **IBM Plex Mono** para cifras: tablas, indicadores, € y kcal, nota de calidad. Alojadas con Fontsource.
- Rótulos de panel: 11 px, mayúsculas, +0,06em.

## Forma

- Radio 6 px (paneles) y 4 px (botones, campos). Sin sombras: solo bordes de 1 px.
- Títulos de sección con una barra vertical de 4 px en el acento.
- Tablas: cabecera gris claro, filas densas alternas.

## Hexágono

`src/lib/hexagono.js`: seis ejes por pienso (calidad, carne declarada, proteína y grasa en materia seca, energía, precio-energía) y la mediana de su tipo en línea discontinua. Sale en cada ficha (panel «Perfil en seis ejes») y, en la portada, como tarjeta de perfil del n.º 1 de cada actividad.

## Lo que no se hace

Degradados, sombras difusas, morados, tarjetas con iconos, todo centrado, emojis como iconos.

## Portada: herramienta «¿Qué come tu perro?» (diciembre de 2026)
- Propósito de la web: que la gente entienda lo que come su perro según su actividad, el precio y la calidad.
- La portada es una herramienta en dos pasos: 1) qué hace tu perro (casa, deporte o trabajo, cachorro) y su peso; 2) qué pienso come.
- El resultado es la «etiqueta de verdad» en tres bloques: ¿Le cubre? (tipo de pienso frente a actividad, reparto de energía, ración), ¿Cuánto cuesta de verdad? (€ por 1000 kcal, € al mes, puesto en su tipo, parecidos más baratos que pasan la calidad mínima) y ¿Qué calidad tiene? (mínimos FEDIAF 2024, primer ingrediente, semáforo de reclamos, lo que la etiqueta no dice).
- Debajo, «Lo que mejor sale» para la actividad elegida: solo piensos que pasan la calidad mínima.
- Los datos por pienso vienen de /portada.json (src/pages/portada.json.js), que se descarga al empezar a usar la herramienta.
- Se probó y se descartó la portada como periódico semanal («El semanario»): no ayudaba a entender lo que come el perro.
