# A veces un perro piensa en su pienso

Comparador de piensos para perros activos y de trabajo: cuánto cuesta de verdad cada pienso por la energía que da (€ por cada 1000 kcal) y de dónde sale esa energía (proteína / grasa / hidratos).

Web estática hecha con [Astro](https://astro.build). Todo se calcula a partir de `data/piensos.csv` al construir el sitio; nada se escribe a mano.

## Uso

```bash
npm install
npm run dev      # servidor local en http://localhost:4321
npm test         # pruebas de los cálculos
npm run build    # genera la web en dist/
```

## Actualizar datos

| Archivo | Qué contiene |
|---|---|
| `data/piensos.csv` | Una fila por pienso (571 a 3/12/2026). `tipo`: deportivo, mantenimiento o cachorro. La URL de cada ficha se genera con la marca y el nombre; si el producto repite la marca al principio, se quita. Las entidades HTML (`&Uacute;`) se convierten al cargar (campos en la sección 5 del brief). Vacío = no declarado / precio no encontrado. Columnas opcionales admitidas: `url_tienda` (enlace de compra; si es de Amazon se le añade el identificador de afiliado), `precio_pack_eur`, `pack_sacos`, `envio_eur`, `primeros_ingredientes`. |
| `data/precios.csv` | Precios del mismo pienso en otras tiendas (`id,tienda,url,afiliado,formato_kg,precio_eur,envio,fecha`; `afiliado` = `si` si el enlace es de afiliado). La web muestra todas en «Dónde comprar» y usa la más barata. Empieza vacío: añade solo precios comprobados. |
| `data/ofertas.json` | Descuentos por número de sacos y gastos de envío por marca. |
| `data/cambios.json` | Registro de cambios que se publica en /metodo. Añade una línea cada vez que corrijas un dato. |
| `src/config.js` | Correo, identificador de Amazon, libros, relaciones comerciales, criterio deporte → perfil y páginas de alternativas. |
| `src/lib/aprende.js` | Textos de la sección «Aprende» (borradores para revisar). |

Después de cambiar datos: `npm test && npm run build`.

## Desplegar

**GitHub Pages (sin cuentas nuevas).** El archivo `.github/workflows/pages.yml` construye y publica la web en cada cambio. Para activarlo, una sola vez:

1. Si la cuenta de GitHub es gratuita, el repositorio tiene que ser público: Settings → General → Danger Zone → Change visibility → Public.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Pestaña Actions → «Publicar web» → Run workflow (o sube cualquier cambio).

La web queda en `https://javierlucasgutierrez.github.io/App-All-dogs/`. Como va en una subcarpeta, `npm run build:pages` añade el prefijo a los enlaces (`scripts/aplicar-base.mjs`). Con dominio propio (Settings → Pages → Custom domain) el prefijo desaparece solo.

**Netlify o Vercel** también valen: comando `npm run build`, carpeta `dist`, variable `SITE_URL` con el dominio.

## Publicidad

Los anuncios se añaden en `ANUNCIOS` (`src/config.js`) con marca, texto, enlace, ubicación (`portada`, `aprende` o `calculadora`) y fecha de fin. Siempre salen rotulados como «Publicidad» y nunca dentro del comparador ni de las fichas. Las condiciones para marcas están en `/anunciate`.

## Pendiente del autor antes de publicar

- Dominio y `SITE_URL`.
- Identificador de afiliado de Amazon y enlaces de compra (`url_tienda`).
- Libros: títulos, descripciones y enlaces.
- Correo de contacto y datos del titular en el aviso legal; política de privacidad y cookies.
- Relación comercial con cada marca (si la hay).
- Texto de presentación de «A veces un perro».
- Permiso escrito del autor del curso para la sección «Aprende»; revisar y reescribir sus textos.
- Revisión del criterio deporte → perfil (`src/config.js`).
- Capturas fechadas de cada ficha y precio.
- Revisión legal de los textos.

## Fotos de los piensos

Las fichas y tarjetas muestran la foto del envase si está en `data/imagenes.csv`; si no, un saco dibujado con la marca.

1. Guarda la foto en `public/img/piensos/` (mejor `.webp` o `.jpg`, fondo blanco, unos 400 px de alto). Nombre: el `id` del pienso, p. ej. `kanain-elite-sport.webp`.
2. Añade una línea en `data/imagenes.csv`: `id,archivo,fuente,url_fuente,permiso,fecha`
   - `fuente`: quién la hizo o la cedió (se muestra bajo la foto de la ficha).
   - `permiso`: cómo se obtuvo (`propia`, `cedida por la marca por correo 2026-12-10`, `Amazon PA-API`…). **Sin permiso la foto no se muestra**: la foto de un envase es de su marca o de quien la hizo.

Las 24 primeras fotos vienen de Open Pet Food Facts (licencia CC BY-SA 3.0, se cita y enlaza en la ficha y en /metodo#fotos). Antes de añadir más de ahí, comprueba a ojo que la foto es exactamente esa variedad (adulto/cachorro, tamaño, sabor).

### Ilustración del saco
Si un pienso no tiene foto, se dibuja un saco con el color de la marca, su nombre, la variedad y los kilos (`src/lib/saco.js`). Los colores de cada marca se cambian en `COLORES_MARCA`. Es una ilustración propia: no copia el diseño del envase.

### Fotos de Amazon
Cuando haya cuenta de afiliado, la foto puede ser la URL de la imagen que da Amazon a sus afiliados (columna `archivo` con `https://…`, `permiso` = `Amazon afiliados`). Debe enlazar a Amazon con el código de afiliado y no se descarga ni se guarda en la web.
