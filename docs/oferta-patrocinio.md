# Oferta de patrocinio para marcas

Tres piezas: un correo de primer contacto, un dosier de una página para adjuntar y unas notas internas (no se envían). Lo que va entre [corchetes] lo rellenas tú antes de enviar. **No pongas cifras de visitas que no puedas enseñar**: si aún no hay datos, usa la versión de lanzamiento.

---

## 1. Correo de primer contacto

**Asunto:** Tu marca delante de dueños de perros activos que comparan antes de comprar

Hola, [nombre]:

Soy [tu nombre], educador y preparador canino, autor de [título del libro] y responsable de **A veces un perro piensa en su pienso** ([dirección de la web]).

Es un comparador independiente de piensos: analiza [571] piensos por lo que cuesta de verdad su energía (€ por cada 1000 kcal) y por el reparto de proteína, grasa e hidratos. Lo usan dueños de perros de trabajo y deporte (IGP, caza, detección, canicross, agility) y dueños de perros muy activos que quieren decidir con datos.

Tenemos espacios de patrocinio para marcas de [alimentación natural y BARF / alimentación / material para perros], siempre rotulados como publicidad y fuera del comparador. Encajaría especialmente en nuestra sección **Aprende**, junto a la página «Pienso, dieta natural o mixta», que explica a los dueños cómo combinar alimentación con cabeza.

Te adjunto una página con los formatos y las condiciones. Si te interesa, te cuento disponibilidad y precios de lanzamiento.

Un saludo,
[tu nombre]
[teléfono] · [correo]

---

## 2. Dosier (una página para adjuntar)

### A veces un perro piensa en su pienso
**Comparador independiente de piensos para perros activos, de trabajo y de casa**

**Qué es**
- [571] piensos comparados por € por cada 1000 kcal, reparto de energía y datos de etiqueta, con fuente y fecha.
- Calculadora de ración, comparaciones lado a lado y una sección de formación sobre nutrición del perro activo.
- Detrás: [tu nombre], educador y preparador canino, autor de [libros].

**Público**
- Dueños y guías de perros de trabajo y deporte: IGP, mordida, detección, rastreo, caza, agility, canicross.
- Dueños de perros activos que comparan antes de comprar.
- [Visitas al mes: X · Páginas vistas: X · Suscriptores del boletín: X] ← *solo cuando tengas datos reales*
- *Versión de lanzamiento (sin datos todavía):* «Web en lanzamiento. Ofrecemos condiciones de socio fundador a las primeras marcas.»

**Formatos**

| Formato | Dónde | Duración | Precio |
|---|---|---|---|
| Bloque patrocinado (marca, dos frases y enlace) | Sección «Aprende» (p. ej. «Pienso, dieta natural o mixta») | Mensual | [__ €/mes] |
| Bloque patrocinado | Portada | Mensual | [__ €/mes] |
| Bloque patrocinado | Calculadora de ración, debajo del resultado | Mensual | [__ €/mes] |
| Mención en el boletín | Bloque separado y rotulado | Por envío | [__ €] |
| Pack fundador (Aprende + boletín) | — | 3 meses | [__ €] |

**Reglas (las mismas para todos)**
- Todo anuncio va rotulado como **«Publicidad»** y con diseño distinto al contenido.
- **No hay publicidad dentro del comparador ni de las fichas.** Pagar no cambia el orden, el índice ni ningún dato.
- Las marcas de pienso que se anuncian siguen en el comparador con sus datos, como las demás.
- El anuncio no puede atribuir propiedades de prevención, tratamiento o curación de enfermedades, ni afirmaciones que no se puedan comprobar.
- Ninguna marca puede presentar sus textos como si fueran de la web.

**Por qué anunciarse aquí**
- Público muy concreto que ya está decidiendo qué comprar.
- Una web que no vende nota ni posición: eso da credibilidad a quien se anuncia en ella.
- Trato directo con un profesional del sector.

**Contacto:** [tu nombre] · [correo] · [teléfono] · [dirección de la web]/anunciate

---

## 3. Notas internas (no enviar)

**A quién escribir primero**
- Marcas de BARF y comida cocinada españolas (su encaje natural es la sección «Aprende»).
- Marcas de material de deporte canino: arneses de tiro, cinturones de canicross, collares GPS, mochilas.
- Marcas de pienso pequeñas con buen precio por energía en el comparador: son las que más ganan si se las ve. Recuérdales que anunciarse no cambia sus datos.
- Clubes, competiciones y escuelas de deporte canino (patrocinio cruzado o intercambio).

**Cómo poner precio**
- Sin tráfico demostrable: precio bajo de «socio fundador» a cambio de 3 meses y de poder citar la marca como patrocinadora. Sube el precio cuando tengas datos.
- Con datos: calcula por cada mil visitas de la página donde va el anuncio y compara con lo que pide la competencia del sector. Revisa precios cada trimestre.
- Cobra por adelantado y con factura (pregunta a tu gestor cómo darte de alta y qué IVA aplicar).

**Antes de aceptar un anuncio**
- Lee el texto: nada de «cura», «previene», «elimina alergias» ni comparaciones con otras marcas.
- Fecha de fin en `src/config.js` (`hasta`): el anuncio desaparece solo.
- Si la marca es de pienso y aparece en el comparador, comprueba que sus datos están al día, para que nadie pueda decir que se trató distinto a un anunciante.

**Para activarlo en la web**, añade en `ANUNCIOS` de `src/config.js`:

```js
{ marca: 'Nombre', texto: 'Una o dos frases.', url: 'https://…', ubicacion: 'aprende', hasta: '2027-03-31' }
```

`ubicacion`: `portada`, `aprende` o `calculadora`.
