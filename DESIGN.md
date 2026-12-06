# DESIGN.md · Piensa en su pienso

Dirección (propuesta C): **marca de servicio**. Una marca comercial seria y segura: blanco y arena, bandas en verde muy oscuro, mostaza de la marca solo para llamadas a la acción y datos destacados. Grotesca con carácter en pesos altos, fotos grandes, botones en píldora y el hexágono como firma (gráfico de seis ejes y números de los listados).

Los valores viven en `src/estilos.css` como variables CSS (se mantienen los nombres antiguos para no tocar las páginas). El archivo tiene una base de componentes y, al final, la capa «Marca» que da el carácter.

## Color

| Variable | Valor | Papel |
|---|---|---|
| `--bosque` | #0F2E26 | Verde muy oscuro: botón principal, bandas, pie, selección |
| `--naranja` | #D9A520 | Mostaza: insignias hexagonales, relleno del hexágono, cifras sobre oscuro. Nunca como texto sobre blanco |
| `--fondo` / `--tarjeta` | #FFFFFF | Fondo y tarjetas |
| `--seccion` | #F4EFE6 | Arena: cabecera de portada, tarjetas de apoyo |
| `--crema` | #F6EBCB | Realce suave |
| `--suave` | #545C58 | Texto secundario (6,9:1) |
| `--acento` | #1E5C49 | Enlaces (8:1) |
| `--bien` / `--regular` / `--mal` | #17663A / #8A5A00 / #B3261E | Semáforo, solo para juicios de datos |

## Tipografía

- **Schibsted Grotesk** (variable 400–900) para todo: titulares en 800–900 con interletra negativa, texto en 400. Alojada con Fontsource.
- Cifras grandes en 800 con `tabular-nums`.

## Forma

- Radio 14 px en tarjetas, 8 px en avisos y campos, píldora en botones, menú y buscador.
- Sin sombras: tarjetas blancas con borde suave o arena sin borde.
- Insignia hexagonal (`--hexa`, `clip-path`) para números de paso, ranking y selección.

## Hexágono

`src/lib/hexagono.js`: seis ejes por pienso (calidad, carne declarada, proteína y grasa en materia seca, energía, precio-energía) y la mediana de su tipo en línea discontinua. Sale en cada ficha y, en la portada, sobre la banda oscura de «Lo que mejor sale».

## Lo que no se hace

Degradados, sombras difusas, morados, glassmorphism, tres tarjetas con icono, emojis como iconos, mostaza como color de texto sobre blanco.

## Portada: herramienta «¿Qué come tu perro?» (diciembre de 2026)
- Propósito de la web: que la gente entienda lo que come su perro según su actividad, el precio y la calidad.
- La portada es una herramienta en dos pasos: 1) qué hace tu perro (casa, deporte o trabajo, cachorro) y su peso; 2) qué pienso come.
- El resultado es la «etiqueta de verdad» en tres bloques: ¿Le cubre? (tipo de pienso frente a actividad, reparto de energía, ración), ¿Cuánto cuesta de verdad? (€ por 1000 kcal, € al mes, puesto en su tipo, parecidos más baratos que pasan la calidad mínima) y ¿Qué calidad tiene? (mínimos FEDIAF 2024, primer ingrediente, semáforo de reclamos, lo que la etiqueta no dice).
- Debajo, «Lo que mejor sale» para la actividad elegida: solo piensos que pasan la calidad mínima.
- Los datos por pienso vienen de /portada.json (src/pages/portada.json.js), que se descarga al empezar a usar la herramienta.
- Se probó y se descartó la portada como periódico semanal («El semanario»): no ayudaba a entender lo que come el perro.
