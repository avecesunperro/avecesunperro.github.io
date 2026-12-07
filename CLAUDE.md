# CLAUDE.md — Contexto del proyecto

Este archivo explica a Claude Code qué es esta web, a dónde queremos llegar y las reglas que no se rompen. Léelo entero antes de proponer o escribir código.

## 1. Qué es el proyecto

Una web independiente que analiza y puntúa **alimentación para perros** (pienso y, si acaso, otras dietas), con foco en perros de trabajo y deporte (y, por extensión, cualquier perro activo). **No se analiza material** (collares, arneses, mordedores, juguetes, material de adiestramiento): queda fuera del proyecto.

- Autor: figurante y educador canino en España. La web se firma con el seudónimo «A veces un perro»: **nunca** se publica su nombre, su imagen ni sus empresas.
- Idioma principal: español de España.
- Valor diferencial: el ranking sale de un **método público y comprobable**, y **ninguna marca paga** por aparecer ni por subir.

> Si el proyecto real difiere de esta descripción, el autor lo corregirá aquí. Este archivo manda sobre cualquier suposición.

## 2. Objetivo final

**Llegar a la mayor cantidad de gente posible y ser la referencia de confianza en español para elegir qué darle y qué ponerle a tu perro.**

Esto se traduce en tres metas, por orden:

1. **Alcance:** mucho tráfico orgánico (buscadores, Instagram, boca a boca). Cada página debe poder posicionar en Google y compartirse bien.
2. **Confianza:** que cualquiera pueda ver por qué un producto tiene su nota. La transparencia es el producto.
3. **Sostenibilidad:** ingresos que vengan de los usuarios, de tiendas y de servicios propios, nunca de las marcas analizadas.

A medio plazo: España → resto de países hispanohablantes (Latinoamérica) → otros idiomas. Diseña pensando en eso desde el principio.

## 3. Reglas que no se negocian

Cualquier funcionalidad, texto o cambio de código que rompa una de estas reglas se descarta. Si una petición choca con ellas, avisa antes de hacerla.

- **Ninguna marca de alimentación ni de suplementos paga**: ni por posición, ni por menciones, ni por sellos, ni por contenido patrocinado, ni por anuncios. No existen campos, flags ni lógica de "destacado", "patrocinado" o "partner" para esas marcas.
- **Publicidad, solo de lo que no analizamos**: material, juguetes y adiestramiento. Siempre rotulada «Publicidad», nunca en el buscador, el comparador, las fichas ni las listas de piensos. El código bloquea cualquier anuncio de alimentación o suplementos y de cualquier marca que tengamos analizada (`src/lib/anuncios.js`, con su test).
- **El orden del ranking lo decide solo el algoritmo de puntuación.** La comisión de afiliado nunca entra en el cálculo ni en el orden. El código debe hacer esto imposible, no solo improbable: la puntuación no tiene acceso a datos de comisión.
- **Afiliación solo con tiendas** que venden varias marcas (Zooplus, Amazon, Tiendanimal…), nunca con marcas directamente.
- **Aviso visible** en toda página con enlaces de afiliado.
- **Producto regalado = declarado** en el propio análisis (campo obligatorio en el modelo de datos).
- **Cambios en el método = públicos**: cada versión del método queda registrada con fecha y motivo, y los productos guardan con qué versión se puntuaron.

## 4. Cómo vamos a ganar dinero (por fases)

| Fase | Plazo aprox. | Qué se construye | Condición para pasar |
| --- | --- | --- | --- |
| 0. Cimientos | Semanas 1–2 | Método de puntuación, página de política de independencia, analítica, alta en afiliados | Método y política publicados |
| 1. Tráfico | Meses 1–3 | 20–30 fichas de producto, 8–10 guías SEO, enlaces de afiliado | 1.000 visitas/mes |
| 2. Primer producto de pago | Meses 3–6 | Recomendación personalizada (formulario → 3 productos y el porqué), captación de emails, boletín | 20 ventas y 300 suscriptores |
| 3. Automatizar | Meses 6–9 | La recomendación se genera sola desde la base de productos; membresía; guías o minicursos de pago | Ingresos de usuarios > afiliación |
| 4. Escalar | Meses 9–12 | Más profundidad en alimentación (BARF, cocinado, húmedo), colaboradores (veterinario, nutricionista), licencias para clubes y escuelas, internacionalización | — |

Fuentes de ingreso permitidas: afiliación a tiendas, publicidad de material, juguetes o adiestramiento (nunca de alimentación ni suplementos), recomendación personalizada (freemium), servicios propios de el autor (asesoramiento, planes de trabajo, seminarios), productos digitales, membresía o donaciones.

## 5. Implicaciones técnicas para escalar

### Datos
- **Base de productos estructurada**, no texto suelto en páginas. Cada producto: marca, categoría, composición, análisis garantizado, precio por kg/unidad, tiendas donde comprarlo, fecha de revisión, versión del método, si fue regalado.
- **Marcas y tiendas son entidades separadas.** Las tiendas tienen enlaces de afiliado; las marcas no tienen ningún campo comercial.
- **Método de puntuación como datos versionados** (criterios, pesos, fórmula), no como números escritos a mano. Recalcular todo al cambiar de versión debe ser un comando.
- El modelo es de alimentación: pienso seco y, si se amplía, BARF, cocinado o húmedo. No se añaden categorías de material.

### Puntuación
- Función pura y testeada: entra la ficha del producto y la versión del método, sale la nota con su desglose por criterio.
- El desglose se muestra al usuario en cada ficha.
- Tests que comprueben que la puntuación no depende de nada comercial.

### Alcance y SEO
- Páginas renderizadas en servidor o estáticas, rápidas y mobile-first (la mayoría del tráfico vendrá del móvil y de Instagram).
- URLs limpias y estables, metadatos, datos estructurados (schema.org Product/Review), sitemap, Open Graph para compartir.
- Guías y comparativas generadas a partir de la base de datos cuando tenga sentido ("mejor pienso para pastor belga" = filtro + texto propio).
- Preparado para varios idiomas y países (i18n en rutas, textos fuera del código, precios y tiendas por país).
- Accesibilidad básica (contraste, textos alternativos, navegación con teclado).

### Monetización
- Enlaces de afiliado gestionados en un solo sitio (por tienda y país), con marca `rel="sponsored"` y el aviso automático en la página.
- Formulario de recomendación personalizada que, en fase 2, se pueda responder a mano y, en fase 3, genere el informe automáticamente desde la base de productos.
- Pagos y membresía con un proveedor estándar (p. ej. Stripe); no guardar datos de tarjeta.
- Captación de email con consentimiento explícito (RGPD).

### Medir
- Analítica respetuosa con la privacidad (p. ej. Plausible) o Google Analytics con banner de cookies conforme.
- Métricas mensuales: visitas, clics a tiendas, suscriptores, ventas de recomendaciones, socios, ingresos por fuente.

## 6. Cómo trabajar en este repositorio

- Si el proyecto ya tiene stack elegido, respétalo. Si no lo tiene, propón uno sencillo, barato de alojar y bueno para SEO, y explica por qué antes de montarlo.
- Prioriza lo que pide la fase actual (sección 4). No construyas cosas de fases futuras salvo que te lo pida el autor, pero no tomes decisiones que las bloqueen.
- Cambios pequeños y revisables. Explica en español qué has hecho y por qué, sin tecnicismos innecesarios: el autor no es programador.
- Antes de suponer un dato de negocio (precios, comisiones, textos legales), pregunta.
- Textos visibles para el usuario: en español, tono directo y cercano, como habla el autor; nada de lenguaje de marketing vacío.

## 7. Fase actual

**Fase 0 → 1.** Ya hay más de 1200 piensos con ficha, buscador por actividad y prioridad, comparador (también con datos metidos a mano) y método público.
Hecho en cimientos: método versionado en `data/metodo.json`, cada pienso guarda con qué versión se puntuó, campo `regalado`, política de independencia y test de que la nota no usa datos comerciales.
Siguiente: método v2 recalibrado con el curso de nutrición deportiva, analítica respetuosa y alta en afiliados de tiendas.

## 8. Cómo es hoy el repositorio

- Astro estático (GitHub Pages), tests con Vitest (`npx vitest run`), compilar con `npm run build`. Recalcular todo tras cambiar el método: `npm run recalcular`.
- Independencia: `tests/independencia.test.js` comprueba que la nota solo lee la etiqueta (`soloEtiqueta`), que las marcas no tienen campos comerciales y que solo las tiendas multimarca pueden tener afiliado (`enlaceAfiliado`/`esAfiliado` en `src/config.js`).
- Datos: `data/piensos.csv` (productos), `data/marcas.json` (marcas: sin campos comerciales), `data/tiendas.json` (tiendas: aquí van los afiliados), `data/precios.csv`, `data/metodo.json` (versiones del método), `data/cambios.json` (registro público).
- Puntuación: `src/lib/calculos.js` → `notaCalidad(p, metodo)`: función pura, sale la nota con su desglose.
- Prioridades del buscador: mejor calidad (por tramos; a igual tramo, el más barato arriba), calidad-precio (puntos de calidad por euro) y lo más económico.
- No se publica la web hasta que el autor lo diga.

_Actualiza esta sección cada vez que se cambie de fase._
