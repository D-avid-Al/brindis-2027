// Léxico local. Si hay señales de dos actividades no se elige una a ciegas.
export function fold(s:string){
 return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g," ").trim()
}
export const topics = [
 ["english","Inglés conversacional","practicar cómo hablar en inglés con más confianza",/\b(ingles|english|angloparlantes?|idioma de shakespeare)\b/,/\b(habl\w*|charl\w*|convers\w*|flu\w+|calls?|speaking|speak|verguenza|soltur\w*|desenvolv\w*|soltar\w*|reuniones?|pronunci\w+|oral|dialog\w+|expresar\w*|confianza|meetings?|video\w*llamadas?|animar\w*|practic\w*|comunicar\w*|miedo|timidez)\b/],
 ["garden","Huerta en casa","cultivar alimentos en casa, incluso en un balcón",/\b(huertas?|huertos?|tomates?|lechugas?|hortalizas?|verduras?|aromaticas?|albahaca|rabanitos?|cherrys?|frutillas?|morrones?)\b/,/\b(huertos?|huertas?|plant\w*|cultiv\w*|semb\w*|cosech\w*|balcon|macetas?|germin\w*|semillas?|terraza|jardin)\b/],
 ["run","Primeros kilómetros","salir a correr con un ritmo que puedan sostener",/\b(trot\w*|running|runners?|maraton\w*|5k|10k|corr(er|iendo|idas?|emos|i)|[0-9]+ ?km)\b/,/\b(trot\w*|running|runners?|maraton\w*|5k|10k|correr|corriendo|salir a correr)\b/],
 ["read","Club de lectura","leer y comentar libros en compañía",/\b(libros?|novelas?|lectura|cuentos?|leer mas|leer juntos|leer en grupo)\b/,/\b(leer\w*|lectura|lectores|coment\w*|termin\w+|intercamb\w*|club)\b/],
 ["portuguese","Portugués conversacional","conversar y ganar soltura en portugués",/\b(portugues|brasileno)\b/,/\b(habl\w*|charl\w*|convers\w*|flu\w+|calls?|practic\w*|oral)\b/],
 ["guitar","Tocar la guitarra","ensayar canciones y acordes en guitarra",/\b(guitarra\w*|guitar)\b/,/\b(aprend\w*|acordes?|tocar|practicar|retomar|clases?|canciones?|ensayar)\b/],
 ["pottery","Cerámica","modelar piezas de arcilla con las manos",/\b(ceramica|alfareria|arcilla)\b/],
 ["yoga","Yoga","incorporar una práctica de yoga",/\b(yoga|asanas?)\b/],
 ["bike","Salidas en bici","armar salidas para pedalear en compañía",/\b(bici\w*|ciclismo|pedal\w*)\b/,/\b(pedal\w*|andar|salir|salidas?|rutas?|pase\w*|hacer|recorr\w*|rodar|viajar)\b/],
 ["photo","Fotografía","aprender a sacar mejores fotos",/\b(fotografia|fotos?|camara|fotografiar)\b/,/\b(sacar|tomar|encuadre|mejor\w*|aprender|practicar|curso|taller|fotografiar)\b/],
 ["draw","Dibujo e ilustración","practicar dibujo e ilustración",/\b(dibuj\w*|ilustrar|ilustracion|acuarelas?|bocet\w+)\b/],
 ["bread","Pan casero","aprender a hacer pan en casa",/\b(masa madre|panes|pan|panaderia|amasar)\b/,/\b(hacer|panaderia|hornear|amasar|aprender|cocin\w*|casero|masa madre)\b/],
 ["walk","Caminatas","sumar paseos a pie a la rutina",/\b(caminatas?|caminar|andar a pie|dar paseos|hacer mas pasos)\b/],
 ["swim","Natación","nadar con más confianza y constancia",/\b(natacion|nadar|nadando|crawl)\b/],
 ["mountain","Senderismo","recorrer senderos en la naturaleza",/\b(trekking|senderismo|hiking|subir cerros?|senderos de montana)\b/],
 ["oratory","Hablar en público","animarse a presentar ideas frente a otras personas",/\b(oratoria|hablar en publico|hablar frente a|exponer en publico|dar charlas|miedo escenico|presentar ante)\b/],
 ["meditation","Meditación","reservar momentos para meditar",/\b(meditacion|meditar|mindfulness|atencion plena)\b/],
 ["origami","Origami","plegar figuras en papel",/\b(origami|papiroflexia|plegar figuras de papel)\b/],
 ["chess","Ajedrez","jugar y practicar ajedrez",/\b(ajedrez|chess)\b/],
 ["sign","Lengua de señas","aprender lengua de señas",/\b(lengua(je)? de senas|lsa argentina)\b/],
 ["plants","Plantas de interior","cuidar plantas de interior",/\b(plantas de interior|suculentas|potus|plantitas de casa)\b/],
 ["tango","Bailar tango","aprender y practicar pasos de tango",/\b(tango|milonga\w*)\b/,/\b(bail\w*|milong\w*|clase\w*|pasos|aprender)\b/],
 ["writing","Escritura creativa","escribir y compartir relatos propios",/\b(escri\w*|redactar)\b/,/\b(novela\w*|cuentos?|relatos?|libros?|poemas?|poesia|creativa|ficcion)\b/],
 ["python","Programar en Python","resolver proyectos pequeños en Python",/\bpython\b/],
 ["excel","Hojas de cálculo","aprender a resolver tareas con planillas",/\b(excel|hojas? de calculo|google sheets|tablas? dinamicas?)\b/],
 ["food","Cocina vegetariana","probar recetas sin carne",/\b(vegetarian\w+|vegan\w+|sin carne|a base de plantas)\b/,/\b(cocin\w*|comer|platos?|recetas?|menu\w*)\b/],
 ["sing","Canto","cantar y practicar la voz en grupo",/\b(cantar|canto|coro|vocalizar)\b/],
 ["compost","Compostaje","transformar residuos orgánicos en abono",/\b(compost\w*|lombricompost\w*|hacer abono)\b/]
] as const;
export const catalog=topics.map(([id,name,why])=>({id:id as string,name:name as string,why:why as string}));
export type Topic=typeof catalog[number];
export function privateOnly(s:string) {
 return /@|(?:\d[\s.()-]*){7}|https?:\/\/|www\./i.test(s)||/\b(dni|domicilio|diagnostico|depresion|terapia|enfermedad|ansiedad|adiccion|embarazo|tratamiento|sexual|religion|sueldo|despido|denuncia|acoso|suicidio|duelo|cancer|trauma|psiquiatra|medicacion|panico|discapacidad|deuda|salud mental|aborto|vih|identidad de genero|contraseña|contrasena)\b/.test(fold(s))
}
export function classify(s:string):string|null{
 const text=fold(s);
 if(privateOnly(s)||/\b(?:comprar|vender|regalar)\b/.test(text)||/\b(no quiero|no deseo|no me|no busco|no pienso|no planeo|no voy a|quiero evitar|preferiria no|abandonar|sin ganas|dejar de|evitar|nunca|odio|quizas|tal vez|no se si|en vez de|sin hacer)\b/.test(text))return null;
 const match=topics.filter(([id,,,a,b])=>a.test(text)&&(!b||b.test(text))
 &&!(id==="english"&&/\b(escrit\w*|gramatica|emails?|redact\w+|tradu\w*|subtitulos|leer|libros?)\b/.test(text))
 &&!(id==="run"&&/\b(programas?|riesgos?|marcos?|modelos?|experimentos?|codigo|scripts?|tests?|software|consultas?|simulaci\w*|procesos?|en bici|bicicleta|tren|computadora|aplicaci\w*|servidor)\b/.test(text))
 &&!(id==="garden"&&/\b(cocinar|receta\w*|ensalada|comprar|pedir|vender|consumir|cortar)\b/.test(text)));
 return match.length===1?match[0][0]:null;
}
export const demos=[
 {id:"cafe",topic:"english",title:"Café en inglés",goal:"Charlar 15 minutos por semana en inglés, sin corregirnos a cada rato.",suggest:"Reservar 15 minutos para una ronda de presentaciones en inglés",count:3},
 {id:"verde",topic:"garden",title:"De semilla a balcón",goal:"Cultivar nuestra primera planta comestible en una maceta.",suggest:"Elegir una semilla y buscar un rincón con buena luz",count:2},
 {id:"parque",topic:"run",title:"Kilómetro cero",goal:"Completar juntos los primeros 5 km, alternando caminata y trote.",suggest:"Acordar una primera vuelta corta a ritmo de charla",count:4},
 {id:"pagina",topic:"read",title:"Una página más",goal:"Leer una novela corta por mes y conversar sobre el final.",suggest:"Proponer tres lecturas cortas y elegir una en grupo",count:3},
];
