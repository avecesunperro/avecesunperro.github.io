# Plan de posicionamiento y dominio

## 1. Dominio y publicación (lo primero)

**Nombres:** la marca es **A veces un perro** (libros, redes, futura web de la marca). Esta web se llama **A veces un perro piensa en su pienso**.

**Comprados el 3 de diciembre de 2026 en DonDominio:** `piensaensupienso.es` (esta web) y `avecesunperro.es` (la marca).

**Qué comprar (comprobar si están libres al comprarlo):**

1. `piensaensupienso.es` para esta web (recomendado: corto, se recuerda y es el juego de palabras del nombre).
2. `avecesunperro.es` para la marca: guárdalo ya aunque aún no tenga web, para que nadie lo use. Más adelante será la web de la marca y enlazará a esta.
3. Opcional: las versiones `.com` de los dos, si están libres.

Evita `avecesunperropiensaensupienso.es`: es demasiado largo para decirlo o escribirlo.

**Dónde comprarlo:** cualquier registrador vale. Precio orientativo: un `.es` cuesta unos 8–15 € al año y un `.com`, unos 10–15 € al año. Algunos registradores conocidos son Dinahosting, Cloudflare y Namecheap. Elige uno que no te obligue a contratar alojamiento: **no necesitas hosting**, la web se sirve gratis desde GitHub Pages.

**Coste total previsto:** solo el dominio, unos 10–30 € al año (uno o dos dominios). El alojamiento cuesta 0 €.

**Pasos para publicar con tu dominio:**
1. Repositorio público + GitHub Pages activado (Settings → Pages → Source: GitHub Actions). Así es gratis.
2. Compras el dominio y me dices cuál es.
3. Yo cambio la web para que use ese dominio (dirección canónica, mapa del sitio y archivo `CNAME`).
4. En el panel del registrador pones los registros DNS que indica GitHub: cuatro registros `A` para `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) y un `CNAME` para `www` → `avecesunperro.github.io`.
5. En Settings → Pages escribes el dominio y marcas «Enforce HTTPS». Tarda entre unos minutos y 24 h.

## 2. A quién queremos atraer y con qué búsquedas

Tres tipos de búsqueda, de más fácil a más difícil:

| Tipo | Ejemplos | Página que responde | Dificultad |
|---|---|---|---|
| Comparación concreta | «kanain elite sport vs royal canin trail», «energy dog alta energía opiniones» | 1005 comparaciones «A vs B» y 571 fichas | Baja |
| Problema o duda | «cuánto pienso darle a mi perro», «pienso para perro de caza», «pienso para canicross», «cuánto cuesta la dieta barf» | Calculadora, páginas de deporte, comparador BARF, Aprende | Media |
| Genérica | «mejor pienso para perros», «comparador de piensos» | Portada y comparador | Alta |

**Estrategia:** empezar por las búsquedas largas y concretas (comparaciones, fichas, deportes). Tienen poca competencia y quien las hace ya está a punto de comprar, así que son las que antes dan clics de afiliado. Las genéricas llegan solas cuando la web gana autoridad (normalmente 6–12 meses).

## 3. Lo que ya tiene la web a favor

- Unas 1600 páginas útiles: fichas, comparaciones, rankings, calculadora, BARF.
- Datos propios que nadie más publica (€ por 1000 kcal, reparto de la energía). Eso da motivos para que te enlacen.
- Mapa del sitio, direcciones canónicas, títulos y descripciones propios en cada página, carga muy rápida (web estática) y diseño adaptado a móvil.

## 4. Calendario de las primeras 12 semanas

**Semana 1 (lanzamiento)**
- Dar de alta la web en Google Search Console y enviar el mapa del sitio (`/sitemap-index.xml`). Hazlo tú con tu cuenta de Google; si quieres, te guío paso a paso.
- Dar de alta en Bing Webmaster Tools (importa directamente desde Search Console).
- Rellenar lo PENDIENTE: correo, libros, datos del titular. Sin eso Google y los lectores confían menos.

**Semanas 2–4 (confianza)**
- Página «Quién soy»: tu experiencia como preparador, fotos reales con perros, libros. Google valora mucho la experiencia real en temas de salud y animales.
- Comprobar con la etiqueta los datos BARF y los 20 piensos más vistos.
- Un artículo por semana en Aprende, cada uno enlazando al comparador y a fichas concretas.

**Semanas 5–8 (enlaces y comunidad)**
- Escribir a clubes de IGP, caza, canicross y agility: ofrecerles la calculadora y el comparador gratis para sus socios a cambio de un enlace en su web.
- Escribir a las marcas BARF y de pienso pequeñas: «ya apareces en el comparador; si quieres, mándanos tu etiqueta para que tus datos estén verificados». Muchas enlazarán a su ficha.
- Responder en foros y grupos (con cuidado de no hacer spam) enlazando a una comparación concreta cuando alguien pregunte.

**Semanas 9–12 (medir y ajustar)**
- En Search Console, buscar páginas con muchas impresiones y pocos clics y mejorar su título y descripción.
- Ampliar lo que funciona: si entran visitas por «pienso para caza», crear más páginas de ese tipo (razas, trabajos, temporadas).
- Publicar «el ranking del mes»: piensos que han cambiado de precio. Así hay contenido nuevo y un motivo para volver.

## 5. Contenido que conviene crear después

- Páginas por raza de trabajo: malinois, pastor alemán, braco, setter, border collie («pienso para malinois de trabajo»).
- «Mejor pienso deportivo por menos de X € al mes».
- BARF frente a pienso: coste real por tamaño de perro.
- Temporada de caza: cuánto subir la ración.
- Vídeos cortos o reels explicando el € por 1000 kcal, enlazando a la web.

## 6. Cuándo empieza a dar dinero (expectativa realista)

| Momento | Visitas al mes (orientativo) | Ingresos esperables |
|---|---|---|
| Meses 1–3 | 0–500 | Casi nada: Google aún está conociendo la web |
| Meses 4–6 | 500–3000 | Primeros clics de afiliado; primer patrocinador «socio fundador» |
| Meses 7–12 | 3000–15 000 | Afiliación regular + 1–3 patrocinios + ventas de libros y asesorías |

Estas cifras son orientativas: dependen sobre todo de los enlaces que consigas y de publicar con constancia.

## 7. Qué medir cada mes

- Clics e impresiones en Search Console (total y por página).
- Las 20 búsquedas que más visitas traen.
- Clics en «Ver precios» (afiliación).
- Cuántas webs enlazan a la tuya.

## 8. Competencia de referencia

- **droolings.es** (https://droolings.es/mascotas/): presenta Orijen como el mejor pienso. Es el tipo de lista de «mejores piensos» frente a la que nos diferenciamos: nosotros comparamos con datos (€ por 1000 kcal, reparto de la energía) y publicamos el método.
- Respuesta ya publicada: página `/es-orijen-el-mejor-pienso` (búsquedas «orijen opiniones», «es orijen el mejor pienso», «alternativas a orijen»).
- Regla: nunca nombrar ni acusar a otra web en nuestras páginas. Comparamos productos con datos; que el lector saque sus conclusiones.
- Siguientes páginas del mismo estilo: una por cada pienso que estas listas ponen arriba (Acana, Taste of the Wild, Royal Canin…).
