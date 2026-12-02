// Sección "Aprende". Textos en BORRADOR: los redacta o revisa el autor antes de publicar.
// "sesiones" indica en qué sesiones del curso se basa cada página (uso interno, no se muestra hasta tener permiso).

export const PAGINAS = [
  {
    slug: 'de-donde-saca-la-energia-tu-perro',
    titulo: 'De dónde saca la energía tu perro',
    ensena: 'Sistemas energéticos y por qué el perro quema sobre todo grasa',
    sesiones: '2 y 4',
    cuerpo: `
<p>Todo lo que hace tu perro (andar, correr, rastrear, morder) funciona con energía que saca de tres fuentes: <strong>grasa</strong>, <strong>hidratos de carbono</strong> y, en menor medida, <strong>proteína</strong>.</p>
<p>El perro es un atleta de fondo por naturaleza. Su cuerpo está muy preparado para usar la grasa como combustible principal, sobre todo en esfuerzos largos y a ritmo moderado. Los hidratos ganan peso cuando el esfuerzo es corto y muy intenso. La proteína se usa sobre todo para construir y reparar músculo, no como combustible.</p>
<p>Por eso en esta web miramos <strong>de dónde sale la energía</strong> de cada pienso (el % de kcal que aporta cada nutriente) y no solo cuánta proteína o grasa lleva en peso: un gramo de grasa da más del doble de energía que uno de proteína.</p>`,
    enlaces: [['/comparador-piensos', 'Ver el reparto de energía de cada pienso']],
  },
  {
    slug: 'que-combustible-necesita-cada-trabajo',
    titulo: 'Qué combustible necesita cada trabajo',
    ensena: 'Resistencia, explosivo y mixto; proteína mínima del 24 %',
    sesiones: '4 y 9',
    cuerpo: `
<p>No todos los trabajos gastan igual. En la web agrupamos los esfuerzos en tres perfiles:</p>
<ul>
<li><strong>Resistencia</strong> (caza de jornada completa, rastreo largo, mushing): mucha energía de la grasa. Buscamos piensos con un 42 % o más de la energía procedente de la grasa.</li>
<li><strong>Explosivo</strong> (agility, mordida, sprint): esfuerzos cortos e intensos en los que los hidratos ayudan a reponer reservas. Piensos con un 30 % o más de la energía de los hidratos.</li>
<li><strong>Mixto</strong> (detección, IGP, canicross): un poco de todo.</li>
</ul>
<p>En cualquier perfil, la proteína no debería bajar de alrededor del <strong>24 % de la energía</strong>: es la que mantiene y repara el músculo que se desgasta con el trabajo.</p>`,
    enlaces: [['/pienso-perro-de-trabajo', 'Piensos por perfil de trabajo']],
  },
  {
    slug: 'como-leer-la-etiqueta-del-pienso',
    titulo: 'Cómo leer la etiqueta del pienso',
    ensena: 'CHO por diferencia, kcal y reparto de energía',
    sesiones: '7',
    cuerpo: `
<p>Busca en el saco el apartado <strong>«componentes analíticos»</strong>: proteína bruta, grasa bruta, fibra bruta, cenizas brutas (los minerales) y humedad. Con esos cinco números puedes calcular todo lo demás.</p>
<ol>
<li><strong>Hidratos (CHO)</strong> = 100 − proteína − grasa − humedad − cenizas − fibra. Casi ninguna etiqueta los declara.</li>
<li><strong>Energía</strong> (kcal por 100 g) = proteína × 3,5 + grasa × 8,5 + CHO × 3,5.</li>
<li><strong>Reparto</strong>: divide lo que aporta cada nutriente entre el total y multiplica por 100.</li>
</ol>
<p>Ejemplo: 32 % de proteína, 20 % de grasa, 10 % de humedad, 10 % de cenizas y 3 % de fibra → 25 % de hidratos → 112 + 170 + 87,5 = 369,5 kcal por 100 g. La grasa aporta el 46 % de la energía.</p>
<p>La lista de ingredientes va de mayor a menor peso <em>antes</em> de cocinar: la carne fresca lleva mucha agua y pesa menos en el pienso terminado de lo que sugiere su posición.</p>`,
    enlaces: [['/precio-real-del-pienso', 'Del dato de la etiqueta al precio real']],
  },
  {
    slug: 'cuanto-debe-comer-tu-perro',
    titulo: 'Cuánto debe comer tu perro',
    ensena: 'Peso metabólico, RER, MER y seguimiento del peso',
    sesiones: '2 y 5',
    cuerpo: `
<p>La ración se calcula en cuatro pasos:</p>
<ol>
<li><strong>Peso metabólico</strong> = peso^0,75. Si el perro tiene sobrepeso (condición corporal mayor de 5 sobre 9), se usa su peso ideal.</li>
<li><strong>RER</strong> (energía en reposo) = 70 × peso metabólico.</li>
<li><strong>MER</strong> (energía diaria) = RER × un factor según la actividad: 1,4–1,8 en mantenimiento, 2 en actividad moderada y 3–5 en trabajo intenso. Los castrados, en la parte baja del rango.</li>
<li><strong>Gramos al día</strong> = MER ÷ (kcal por 100 g del pienso ÷ 100).</li>
</ol>
<p>El resultado es un punto de partida. Pesa a tu perro cada dos o tres semanas, palpa sus costillas (deben notarse sin verse) y ajusta la ración poco a poco.</p>`,
    enlaces: [['/calculadora-racion-perro', 'Calculadora de ración']],
  },
  {
    slug: 'agua-e-hidratacion',
    titulo: 'Agua e hidratación',
    ensena: 'El pienso extrusionado deshidrata; la deshidratación puede bajar el rendimiento hasta un 30 %',
    sesiones: '8',
    cuerpo: `
<p>El pienso seco tiene alrededor de un 10 % de agua. Un perro que come solo pienso tiene que conseguir casi toda el agua bebiendo, y un perro que trabaja pierde mucha al jadear.</p>
<p>La deshidratación se nota en el rendimiento antes que en el aspecto del perro: puede bajar hasta un 30 %. Por eso conviene:</p>
<ul>
<li>Tener agua disponible siempre, también en el coche y en las pausas del trabajo.</li>
<li>Ofrecer agua antes, durante (en pequeñas cantidades) y después del esfuerzo.</li>
<li>Vigilar más en días de calor y en trabajos largos.</li>
</ul>
<p>Si notas decaimiento, encías secas o pegajosas o jadeo que no cede con el descanso, para y consulta a tu veterinario.</p>`,
    enlaces: [],
  },
  {
    slug: 'grasas-y-omega-3',
    titulo: 'Grasas y omega-3',
    ensena: 'EPA y DHA, forma triglicérido, sello IFOS',
    sesiones: '6',
    cuerpo: `
<p>No todos los omega-3 son iguales. Los que interesan en el perro son el <strong>EPA</strong> y el <strong>DHA</strong>, que vienen sobre todo del pescado y del aceite de pescado.</p>
<p>Al leer una ficha, fíjate en si declara <strong>cuánto</strong> EPA y DHA lleva. «Con aceite de pescado» o «fuente de omega-3» sin cifra no permite comparar. En el comparador mostramos el dato tal como lo declara cada ficha.</p>
<p>Si usas un suplemento de omega-3, dos cosas ayudan a elegir: la <strong>forma triglicérido</strong> (frente a la forma éster etílico) y un certificado independiente de pureza y frescura como el <strong>sello IFOS</strong>. Consulta la dosis con tu veterinario.</p>`,
    enlaces: [['/comparador-piensos', 'Omega-3 declarado de cada pienso']],
  },
  {
    slug: 'suplementos-lo-que-sirve-y-lo-que-no',
    titulo: 'Suplementos: lo que sirve y lo que no',
    ensena: 'Primero detectar la necesidad; la suplementación es un 5 % de la preparación',
    sesiones: '13',
    cuerpo: `
<p>Los suplementos son la última pieza, no la primera. En la preparación de un perro de trabajo pesan, como mucho, alrededor de un <strong>5 %</strong>: el resto es entrenamiento, descanso, una ración bien calculada y agua.</p>
<p>Antes de comprar un suplemento, pregúntate qué necesidad concreta cubre y cómo vas a saber si funciona. Si no tienes respuesta, probablemente no lo necesitas.</p>
<p>Muchos piensos deportivos ya incluyen condroprotectores u omega-3; en el comparador puedes ver lo que declara cada uno. Para cualquier suplemento con fin de salud, consulta a tu veterinario.</p>`,
    enlaces: [],
  },
  {
    slug: 'pienso-dieta-natural-o-mixta',
    titulo: 'Pienso, dieta natural o mixta',
    ensena: 'Ventajas, riesgos y cómo combinar',
    sesiones: '5 y 6 + ampliación externa',
    cuerpo: `
<p><strong>El pienso</strong> ya trae compensados las vitaminas, los minerales y la relación calcio:fósforo. Es cómodo, la ración se calcula fácil y el coste se conoce de antemano.</p>
<p><strong>La dieta natural</strong> (cruda o cocinada) puede aportar mucho con ingredientes baratos: carne, vísceras, pescado. Lo difícil es equilibrar los micronutrientes (calcio y fósforo, vitaminas D y E, yodo, zinc, omega-3) sin una formulación profesional. Pide tiempo, espacio en la nevera y un cálculo bien hecho.</p>
<p><strong>El término medio</strong>: pienso como base y alimento fresco como complemento, en una parte pequeña de la energía diaria (un criterio habitual es no pasar del 10 %), para no desequilibrar la ración.</p>
<p>Reconocemos el trabajo de quienes hacen bien la dieta natural. Aquí no la desaconsejamos: enseñamos a hacerla con cabeza. Si te planteas una dieta casera completa, pide que te la formule un profesional.</p>`,
    enlaces: [['/calculadora-racion-perro', 'Calcular la ración base de pienso']],
  },
  {
    slug: 'comer-para-entrenar-y-competir',
    titulo: 'Comer para entrenar y competir',
    ensena: 'Cuándo dar de comer, víspera y día de competición',
    sesiones: '9 y 10',
    cuerpo: `
<p>Un perro con el estómago lleno rinde peor y corre más riesgos. Como orientación general:</p>
<ul>
<li><strong>Antes del esfuerzo</strong>: deja varias horas entre la comida principal y el trabajo intenso.</li>
<li><strong>Después</strong>: agua primero; la comida, cuando el perro se haya calmado.</li>
<li><strong>Víspera de competición</strong>: no es día de probar piensos ni premios nuevos. Lo de siempre, en su horario.</li>
<li><strong>Día de competición</strong>: ración ligera o repartida según el horario de las pruebas, y agua disponible.</li>
</ul>
<p>Los tiempos exactos dependen del perro y del tipo de esfuerzo; el autor los detalla en sus libros y asesorías.</p>`,
    enlaces: [['/libros', 'Libros del autor']],
  },
];
