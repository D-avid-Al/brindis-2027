// Léxico local sin servicios externos.
// Si hay señales de dos actividades o coincidencia superficial por una sola palabra, no se agrupa a ciegas.
export function fold(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type TopicRule = readonly [
  id: string,
  name: string,
  why: string,
  subject: RegExp,
  context?: RegExp,
  exclude?: RegExp,
];

export const topics: readonly TopicRule[] = [
  [
    "english",
    "Inglés conversacional",
    "practicar cómo hablar en inglés con más confianza",
    /\b(ingles|english|angloparlantes?|idioma de shakespeare)\b/,
    /\b(habl\w*|charl\w*|convers\w*|flu\w+|calls?|dailys?|dailies|standups?|reus?|speaking|speak|verguenza|soltur\w*|desenvolv\w*|soltar\w*|reuniones?|pronunci\w+|oral|dialog\w*|expresar\w*|confianza|meetings?|video\w*llamadas?|animar\w*|practic\w*|comunicar\w*|miedo|timidez|trabar\w*|chamuy\w*|remar|defender\w*|corrido)\b/,
    /\b(escri\w*|gramatica|emails?|mails?|correos?|redact\w*|tradu\w*|subtitulos?|leer|libros?|series?|peliculas?|pelis?|mirar|budin|te ingles|llave inglesa|salsa inglesa|desayuno ingles|cuerno ingles|futbol|premier|examen|first|ielts|toefl)\b/,
  ],
  [
    "garden",
    "Huerta en casa",
    "cultivar alimentos en casa, incluso en un balcón",
    /\b(huert\w*|quintit\w*|tomat\w*|lechugas?|hortalizas?|verduras?|aromaticas?|albahaca|rabanitos?|cherrys?|frutillas?|morron\w*|rucula|perejil|ciboulette|romero|oregano|verdeo|zapallit\w*|espinaca|acelga|plantines?|almacigos?)\b/,
    /\b(huert\w*|quintit\w*|plant\w*|cultiv\w*|semb\w*|cosech\w*|balcon|macet\w*|germin\w*|semillas?|terraza|jardin|patio|canter\w*|cajon\w*|esquejes?|almacigos?|tierra|brot\w*)\b/,
    /\b(cocinar|receta\w*|ensalada|salsa|pesto|tarta|guiso|sopa|comer|almorzar|cenar|comprar|verduleria|pedir|vender|consumir|cortar|picar|licuado)\b/,
  ],
  [
    "run",
    "Correr",
    "salir a correr con un ritmo que puedan sostener",
    /\b(trot\w*|running|runners?|maraton\w*|5k|10k|21k|corr(er|iendo|idas?|emos|i)|[0-9]+\s?km)\b/,
    /\b(trot\w*|running|runners?|maraton\w*|5k|10k|21k|^correr$|(?:quiero|quisiera|deseo|me gustaria|voy a|poder) correr$|salir a correr|empezar a correr|volver a correr|arrancar a correr|animar\w* a correr|entrenar para correr|correr\s+(?:(?:una carrera de )?(?:[0-9]+|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte)\s?(?:kms?|k|kilometros?)|mis primeros|unos|mas|mejor|en el|en la|por el|por la|sin ahogarme|media hora|todos los|a la|de cero)|kilometros? corriendo|corriendo\s+(?:en|por|[0-9]+))\b/,
    /\b(series|pelis|peliculas?|streaming|programas?|riesgos?|marcos?|modelos?|experimentos?|codigo|scripts?|tests?|software|consultas?|simulaci\w*|procesos?|pipelines?|deploys?|plazos?|informes?|query|queries|reportes?|archivos?|sillas?|horarios?|rumores?|pruebas?|lotes?|versiones?|peligros?|vista|ecos?|hojas? de calculo|un poco mas tarde|en bici|bicicleta|tren|auto\w*|moto\w*|karting|f1|computadora|aplicaci\w*|servidor|mueble\w*|sillon\w*|mesa\w*|cama\w*|cortina\w*|fecha\w*|turno\w*|reunion\w*|voz|suerte|reloj|rutina|pendiente\w*|todo el dia|atras de|detras de|menos|viaj\w*|manej\w*|ruta|micro|avion)\b/,
  ],
  [
    "read",
    "Club de lectura",
    "leer y comentar libros en compañía",
    /\b(libros?|novelas?|lectura|cuentos?|literatura|poesia|ficcion|leer mas|leer juntos|leer en grupo|leer un libro|leer antes de dormir|mesa de luz)\b/,
    /\b(leer\w*|lectura|lectores|coment\w*|termin\w+|intercamb\w*|club|retomar|volver a leer|agarrar|paginas?)\b/,
    /\b(mails?|emails?|correos?|mensajes?|noticias?|diario|document\w*|papers?|contratos?|planos?|partituras?|tarot|cartas|labios|borra|codigo|escrib\w*)\b/,
  ],
  [
    "portuguese",
    "Portugués conversacional",
    "conversar y ganar soltura en portugués",
    /\b(portugues|brasileno|portunol)\b/,
    /\b(habl\w*|charl\w*|convers\w*|flu\w+|calls?|practic\w*|oral|soltar\w*|animar\w*|aprender|mejorar|portunol)\b/,
  ],
  [
    "guitar",
    "Tocar la guitarra",
    "ensayar canciones y acordes en guitarra",
    /\b(guitarra\w*|guitar|viola|criolla)\b/,
    /\b(aprend\w*|acordes?|tocar|practicar|retomar|clases?|canciones?|temas?|ensayar|rasgue\w*|sacar temas|punte\w*)\b/,
    /\b(guitarre\w*|empanada\w*|salsa criolla|torta|asado)\b/,
  ],
  [
    "pottery",
    "Cerámica",
    "modelar piezas de arcilla con las manos",
    /\b(ceramica|alfareria|arcilla|torno alfarero)\b/,
    /\b(taller|clases?|aprender|modelar|hacer|torno|arcilla|alfareria|piezas?|tazas?|mates?|hornear|esmaltar|retomar|empezar|arrancar|curso)\b/,
    /\b(bano|piso\w*|pared\w*|cocina|revestimiento|albanil\w*|colocar|pegar|cambiar|arreglar|reparar|rot[ao]s?|levantad[ao]s?)\b/,
  ],
  ["yoga", "Yoga", "incorporar una práctica de yoga", /\b(yoga|asanas?)\b/],
  [
    "bike",
    "Salidas en bici",
    "armar salidas para pedalear en compañía",
    /\b(bici\w*|ciclismo|pedal\w*|bicicleteada\w*)\b/,
    /\b(pedal\w*|andar|salir|salidas?|rutas?|pase\w*|hacer|recorr\w*|rodar|viajar|ciclovia|costanera|tigre|bicicleteada\w*|bicicletear|retomar|arrancar)\b/,
    /\b(fija|estatica|spinning|arregl\w*|repar\w*|pintar|pinch\w*|cadena|freno\w*|repuesto\w*|estacionar)\b/,
  ],
  [
    "photo",
    "Fotografía",
    "aprender a sacar mejores fotos",
    /\b(fotografia|fotos?|camara|fotografiar)\b/,
    /\b(sacar|tomar|encuadre|mejor\w*|aprender|practicar|curso|taller|fotografiar|analogica|reflex|retratos?|salidas? fotograficas?)\b/,
    /\b(ordenar|borrar|imprimir|respaldar|backup|nube|galeria|album|carnet|dni|pasaporte|subir|viejas)\b/,
  ],
  [
    "draw",
    "Dibujo e ilustración",
    "practicar dibujo e ilustración",
    /\b(dibuj\w*|ilustrar|ilustracion|acuarelas?|bocet\w+|croquis|urban sketching)\b/,
    undefined,
    /\b(numeros?|balances?|planillas?|estadisticas?|sonrisa)\b/,
  ],
  [
    "bread",
    "Pan casero",
    "aprender a hacer pan en casa",
    /\b(masa madre|panes|pan|panaderia|amasar|focaccia)\b/,
    /\b(hacer|panaderia|hornear|amasar|aprender|cocin\w*|casero|masa madre|focaccia|pan de campo|ferment\w*)\b/,
    /\b(ganarme el pan|pan comido|pan caliente|comer menos|dejar el pan|sin pan|tostadora|pan rallado)\b/,
  ],
  [
    "walk",
    "Caminatas",
    "sumar paseos a pie a la rutina",
    /\b(caminatas?|caminar|andar a pie|dar paseos|hacer mas pasos|meter pasos|salir a caminar)\b/,
    undefined,
    /\b(por las paredes|sobre brasas|cuerda floja|en la luna|hacia atras)\b/,
  ],
  [
    "swim",
    "Natación",
    "nadar con más confianza y constancia",
    /\b(natacion|nadar|nadando|crawl)\b/,
    undefined,
    /\b(en abundancia|en plata|contra la corriente|en dudas)\b/,
  ],
  [
    "mountain",
    "Senderismo",
    "recorrer senderos en la naturaleza",
    /\b(trekking|senderismo|hiking|subir cerros?|senderos de montana|caminar por las sierras)\b/,
  ],
  [
    "oratory",
    "Hablar en público",
    "animarse a presentar ideas frente a otras personas",
    /\b(oratoria|hablar en publico|hablar frente a|exponer en publico|exponer frente|dar (una )?charlas?|miedo escenico|presentar ante|presentar frente|pitchear)\b/,
  ],
  [
    "meditation",
    "Meditación",
    "reservar momentos para meditar",
    /\b(meditacion|meditar|mindfulness|atencion plena|respiracion consciente)\b/,
  ],
  ["origami", "Origami", "plegar figuras en papel", /\b(origami|papiroflexia|plegar figuras de papel)\b/],
  ["chess", "Ajedrez", "jugar y practicar ajedrez", /\b(ajedrez|chess)\b/],
  [
    "sign",
    "Lengua de señas",
    "aprender lengua de señas",
    /\b(lengua(je)? de senas|lsa argentina|aprender lsa)\b/,
  ],
  [
    "plants",
    "Plantas de interior",
    "cuidar plantas de interior",
    /\b(plantas de interior|suculentas|potus|monstera|plantitas de casa|plantas en el depto)\b/,
  ],
  [
    "tango",
    "Bailar tango",
    "aprender y practicar pasos de tango",
    /\b(tango|milonga\w*)\b/,
    /\b(bail\w*|milong\w*|clase\w*|pasos|aprender|sacar viruta)\b/,
    /\b(escuchar|discos?|vinilos?|musica de fondo)\b/,
  ],
  [
    "writing",
    "Escritura creativa",
    "escribir y compartir relatos propios",
    /\b(escri\w*|redactar)\b/,
    /\b(novela\w*|cuentos?|relatos?|libros?|poemas?|poesia|creativa|ficcion|cronicas?)\b/,
    /\b(mails?|emails?|correos?|informes?|reportes?|documentacion|codigo|tests?)\b/,
  ],
  ["communication", "Comunicación efectiva", "comunicar ideas con claridad y escuchar activamente", /\b(comunicacion(?: efectiva| clara| asertiva)?|comunicar (?:mis|nuestras|mejor las) ideas|comunicarme mejor|escucha activa|expresarme con claridad)\b/, undefined, /\b(ingles|english|portugues|oratoria|hablar en publico)\b/],
  ["collaboration", "Trabajo en equipo", "mejorar la colaboración entre compañeros", /\b(trabajo en equipo|trabajar en equipo|colaboracion|colaborar mejor|colaboramos|trabajar juntos|colaborar con (?:mis|otros) companeros)\b/, undefined, /\b(codigo abierto|open source)\b/],
  ["knowledge", "Compartir conocimiento", "compartir conocimientos y aprendizajes con el equipo", /\b(compartir conocimientos?|compartir aprendizajes|intercambiar conocimientos?|compartir lo que se|knowledge sharing)\b/, undefined, /\b(mentoria|mentorizar|mentoring)\b/],
  ["continuous", "Aprendizaje continuo", "desarrollar habilidades y aprender de manera sostenida", /\b(aprendizaje continuo|cultura de aprendizaje|seguir aprendiendo|nuevas habilidades tecnicas|desarrollar habilidades tecnicas|aprender constantemente)\b/, undefined, /\b(ingles|english|portugues)\b/],
  ["career", "Crecimiento profesional", "avanzar en el desarrollo profesional", /\b(crecimiento profesional|crecer profesionalmente|desarrollo profesional|nuevos desafios profesionales|avanzar en mi carrera)\b/, undefined, /\b(mentoria|mentorizar|mentoring|liderazgo)\b/],
  ["leadership", "Liderazgo", "desarrollar habilidades de liderazgo y acompañamiento", /\b(liderazgo|liderar (?:un|el|mi|al) equipo|ser (?:un )?mejor lider)\b/],
  ["feedback", "Feedback constructivo", "dar y recibir devoluciones para crecer", /\b(feedback|retroalimentacion|devoluciones constructivas)\b/],
  ["innovation", "Innovación", "explorar soluciones y formas de innovar", /\b(innovacion|innovar|proponer nuevas ideas|experimentar con nuevas ideas)\b/],
  ["wellbeing", "Equilibrio personal y laboral", "buscar un equilibrio sostenible entre trabajo y vida personal", /\b(equilibrio entre (?:el )?trabajo|equilibrio personal y laboral|equilibrio laboral|vida personal y laboral|work life balance)\b/],
  ["planning", "Organización y objetivos", "organizar tiempos y objetivos a lo largo del año", /\b(organizacion personal|gestion del tiempo|planificacion de objetivos|organizar mejor nuestros objetivos|organizar mejor mi tiempo)\b/],
  ["problem-solving", "Resolución de problemas", "aprender a resolver problemas en equipo", /\b(resolucion de problemas|resolver problemas|pensamiento critico)\b/],
  ["connection", "Vínculos de equipo", "conocer mejor a los compañeros", /\b(fortalecer nuestros vinculos|conocer mejor a mis companeros|companerismo|conocernos mejor)\b/],
  ["typescript", "JavaScript y TypeScript", "aprender y practicar JavaScript y TypeScript", /\b(typescript|javascript|java script|ecmascript|js)\b/],
  ["frontend", "Desarrollo frontend", "crear mejores interfaces web", /\b(frontend|front end|react|vue|angular|svelte|html|css|desarrollo web)\b/],
  ["backend", "Desarrollo backend", "construir servicios y APIs", /\b(backend|back end|nodejs|node js|api rest|apis rest|desarrollar apis|crear apis|construir apis|servidores web)\b/],
  ["devops", "DevOps", "automatizar despliegues y aprender infraestructura", /\b(devops|docker|kubernetes|contenedores|ci cd|pipelines de despliegue)\b/],
  ["design", "Diseño de producto", "mejorar experiencias digitales", /\b(diseno ux|diseno ui|ux ui|user experience|figma|diseno de producto)\b/],
  ["testing", "Pruebas de software", "mejorar la calidad del código con pruebas", /\b(pruebas unitarias|testing|unit tests?|tests? unitarios|automatizar pruebas)\b/],
  ["cloud", "Computación en la nube", "aprender tecnologías cloud", /\b(aws|azure|gcp|google cloud|computacion en la nube|cloud computing)\b/],
  ["security", "Ciberseguridad", "aprender buenas prácticas de seguridad", /\b(ciberseguridad|cybersecurity|seguridad informatica)\b/],
  ["mentorship", "Mentoría", "compartir conocimientos y aprender con otras personas", /\b(mentoria|mentoring|mentorizar|ser mentor)\b/],
  ["certification", "Certificaciones técnicas", "preparar certificaciones y compartir métodos de estudio", /\b(certificacion tecnica|certificaciones tecnicas|certificacion profesional)\b/],
  ["opensource", "Código abierto", "colaborar en proyectos de código abierto", /\b(open source|codigo abierto)\b/],
  ["ai", "Inteligencia artificial", "experimentar y aprender sobre inteligencia artificial", /\b(inteligencia artificial|machine learning|aprendizaje automatico|modelos de ia|agentes de ia)\b/],
  ["python", "Programar en Python", "resolver proyectos pequeños en Python", /\bpython\b/],
  [
    "excel",
    "Hojas de cálculo",
    "aprender a resolver tareas con planillas",
    /\b(excel|hojas? de calculo|google sheets|tablas? dinamicas?|planillas? de calculo)\b/,
  ],
  [
    "food",
    "Cocina vegetariana",
    "probar recetas sin carne",
    /\b(vegetarian\w+|vegan\w+|veggie|sin carne|a base de plantas)\b/,
    /\b(cocin\w*|comer|platos?|recetas?|menu\w*|milanesas?|viandas?)\b/,
  ],
  [
    "sing",
    "Canto",
    "cantar y practicar la voz en grupo",
    /\b(cantar|canto|coro|vocalizar)\b/,
    /\b(cantar|clases? de canto|taller de canto|coro|vocalizar|voz|afinar|canciones?|animar\w* a cantar|practicar canto|estudiar canto)\b/,
    /\b(rodado|poner de canto|caer de canto|quedar de canto|entrar de canto|al canto|pajaros?|aves?|gallo|mesa|puerta|moneda|esquina)\b/,
  ],
  [
    "compost",
    "Compostaje",
    "transformar residuos orgánicos en abono",
    /\b(compost\w*|lombricompost\w*|hacer abono)\b/,
  ],
] as const;

export const catalog = [...topics.map(([id, name, why]) => ({
  id: id as string,
  name: name as string,
  why: why as string,
})), { id: "programming", name: "Programación", why: "aprender a programar con proyectos pequeños" }];
export type Topic = (typeof catalog)[number];

export function privateOnly(s: string) {
  return (
    /\b(?:matar|asesinar|lastimar|herir|atacar|agredir)\s+(?:a\s+)?(?:gente|personas?|alguien|mis? companer[oa]s?|otros|otras)\b/.test(fold(s)) ||
    /@|(?:\d[\s.()-]*){7}|https?:\/\/|www\./i.test(s) ||
    /\b(dni|domicilio|diagnostico|depresion|terapia|enfermedad|clinica|diabetes|dolor|lesion|psicolog\w*|hospital|salud|medic\w*|peso|adelgazar|kilos|presion arterial|salario|politica|sindicato|telefono|whatsapp|contactame|correo|instagram|telegram|direccion|celular|mail|cp|pasaporte|afiliacion|identidad|sexualidad|adicciones|ansiedad|adiccion|embarazo|tratamiento|sexual|religion|sueldo|despido|denuncia|acoso|suicidio|duelo|cancer|trauma|psiquiatra|medicacion|panico|discapacidad|deuda|salud mental|aborto|vih|identidad de genero|contraseña|contrasena)\b/.test(
      fold(s),
    )
  );
}

const overcomingBarrier =
  /\bdejar de (?:trabar\w*|tener miedo|sentir verguenza|darme verguenza|avergonzar\w*|quedarme callad\w*|ponerme nervios\w*|paralizar\w*)\b/g;

export function classify(s: string): string | null {
  const text = fold(s);
  const intentCheck = text.replace(overcomingBarrier, "superar");
  if (
    privateOnly(s) ||
    /\b(?:comprar|vender|regalar)\b/.test(intentCheck) ||
    /\b(no|dejar (?:el running|la natacion|la lectura)|abandonar|sin ganas|dejar de|evitar|nunca|odio|quizas|tal vez|en vez de|sin hacer)\b/.test(
      intentCheck,
    )
  ) {
    return null;
  }

  const match = topics.filter(
    ([, , , subject, context, exclude]) =>
      subject.test(text) && (!context || context.test(text)) && (!exclude || !exclude.test(text)),
  );
  const genericCode = /\b(programacion|desarrollo de software|aprender a (?:programar|codear)|programar mejor|programar desde cero)\b/;
  if (!match.length && genericCode.test(text)) return "programming";
  if (match.length !== 1) return null;
  const [id, , , main] = match[0];
  if (genericCode.test(text) && !["typescript", "frontend", "backend", "devops", "design", "testing", "cloud", "security", "opensource", "ai", "python"].includes(id)) return null;
  // Una segunda intención puede no alcanzar por sí sola para recomendar un círculo.
  // Si aparece en otra parte de la frase, no elijamos solo la más fácil de reconocer.
  const parts = text.split(/ (?:y|o|e|u) /);
  if (
    parts.length > 1 &&
    parts.some(
      (part) =>
        !main.test(part) &&
        topics.some(([, , , subject, , exclude]) => subject.test(part) && !exclude?.test(text)),
    )
  ) {
    return null;
  }
  return id;
}

export function topicEvidence(id:string,wish:string):boolean {
  const text=fold(wish);
  const rule=topics.find(t=>t[0]===id);
  return !!rule&&rule[3].test(text)&&(!rule[4]||rule[4].test(text))&&(!rule[5]||!rule[5].test(text));
}

export const demos = [
  {
    id: "cafe",
    topic: "english",
    title: "Café en inglés",
    goal: "Charlar 15 minutos por semana en inglés, sin corregirnos a cada rato.",
    suggest: "Reservar 15 minutos para una ronda de presentaciones en inglés",
  },
  {
    id: "verde",
    topic: "garden",
    title: "De semilla a balcón",
    goal: "Cultivar nuestra primera planta comestible en una maceta.",
    suggest: "Elegir una semilla y buscar un rincón con buena luz",
  },
  {
    id: "parque",
    topic: "run",
    title: "Kilómetro cero",
    goal: "Completar juntos los primeros 5 km, alternando caminata y trote.",
    suggest: "Acordar una primera vuelta corta a ritmo de charla",
  },
  {
    id: "pagina",
    topic: "read",
    title: "Una página más",
    goal: "Leer una novela corta por mes y conversar sobre el final.",
    suggest: "Proponer tres lecturas cortas y elegir una en grupo",
  },
];
