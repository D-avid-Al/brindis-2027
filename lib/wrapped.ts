/** Public editorial copy. Evidence and scope are kept in docs/wrapped-2026.md. */
type Chapter = {
  place: string;
  title: string;
  description: string;
  frameMs: number;
  images: readonly [string, string, string];
};

export const chapters: readonly Chapter[] = [
  {
    place: "Buenos Aires",
    title: "Antes del brindis",
    description: "De todo lo que pasó en 2026, ¿qué momento te gustaría volver a vivir?",
    frameMs: 1650,
    images: [
      "El Obelisco entre jacarandás al amanecer",
      "Un mate y una medialuna frente a la ventana",
      "El Puente de la Mujer sobre el agua",
    ],
  },
  {
    place: "Argentina",
    title: "Lo que nos llevamos",
    description: "Al despedirse de la oficina, el equipo recordó las charlas que le dieron vida a ese lugar.",
    frameMs: 2000,
    images: [
      "Las llaves sobre un cuaderno violeta",
      "Una caja de mudanza con libros, una planta y auriculares",
      "Una camioneta entre jacarandás",
    ],
  },
  {
    place: "Argentina",
    title: "Se abre otra puerta",
    description: "La nueva oficina tiene salas para pensar en equipo y cabinas para hablar en privado.",
    frameMs: 1900,
    images: [
      "Una puerta verde se abre a la ciudad",
      "Una sala de reuniones bañada por el sol",
      "Una cabina para llamadas",
    ],
  },
  {
    place: "Argentina",
    title: "¿Hacemos una pausa?",
    description: "Ahora hay un espacio para charlar entre reuniones y una sala de juegos para cortar un rato.",
    frameMs: 2000,
    images: [
      "Un sillón con almohadones junto a una mesa de café",
      "Un metegol con una pelota dorada",
      "Un control de juego lila",
    ],
  },
  {
    place: "Argentina · 13 sep",
    title: "¿Por qué programás?",
    description: "En el Día de la Programación, el equipo contó qué es lo que más disfruta de escribir código.",
    frameMs: 2000,
    images: [
      "Tres teclas con símbolos de programación",
      "Una computadora retro con líneas de colores",
      "Engranajes detrás de un símbolo de código",
    ],
  },
  {
    place: "Argentina",
    title: "De charla en Nerdearla",
    description: "El equipo de Selección visitó el encuentro para escuchar a la comunidad tecnológica.",
    frameMs: 1900,
    images: [
      "Tres credenciales con formas abstractas",
      "Un micrófono frente a un telón",
      "Globos de conversación en un escenario",
    ],
  },
  {
    place: "Global · 6 may",
    title: "De acá al mundo",
    description: "TELUS Digital anunció su expansión en Argentina y Asia-Pacífico en IA, experiencia del cliente y seguridad digital.",
    frameMs: 2400,
    images: [
      "Un avión de papel entre nubes",
      "Un globo con conexiones ilustrativas",
      "Auriculares sobre un fondo de ondas sonoras",
    ],
  },
  {
    place: "Global · 25 jun",
    title: "IA a prueba",
    description: "Fuel iX Fortify ganó el AI Safety Innovation Award por automatizar pruebas de seguridad en IA generativa.",
    frameMs: 2300,
    images: [
      "Una red de puntos sobre un chip",
      "Un escudo con una cerradura dorada",
      "Tres cristales en un pedestal",
    ],
  },
  {
    place: "Global",
    title: "Hacer lugar a otros",
    description: "Los Luminary Awards distinguieron a 17 personas por impulsar la inclusión. Hubo 3.550 nominaciones en todo el mundo.",
    frameMs: 2450,
    images: [
      "Luces de colores suspendidas",
      "Diecisiete figuras alrededor de una estrella",
      "Una estrella dorada bajo una lluvia de papelitos",
    ],
  },
  {
    place: "Global",
    title: "Primeros proyectos",
    description: "55 pasantes de 27 universidades participaron en el programa en cinco países, entre ellos Argentina.",
    frameMs: 2150,
    images: [
      "Una escalera de libros hacia un arco de luz",
      "Un lápiz que despega como un cohete",
      "Un escritorio con notas de colores",
    ],
  },
  {
    place: "Argentina",
    title: "Un puente con la UBA",
    description: "Gracias al convenio, en 2027 estudiantes de la UBA podrán participar de la selección de pasantías.",
    frameMs: 2200,
    images: [
      "Un edificio universitario imaginario entre árboles",
      "Un microscopio junto a un modelo de átomo",
      "Un brote nace de una página junto a una pluma",
    ],
  },
  {
    place: "Buenos Aires",
    title: "Y vos, ¿qué deseás?",
    description: "Pensá en algo que te gustaría hacer en 2027. Podés empezar con una sola frase.",
    frameMs: 1950,
    images: [
      "Un sobre sellado con una estrella",
      "Dos copas brindan frente a la ciudad",
      "El Obelisco y las cúpulas bajo la luna",
    ],
  },
];

export const framesPerChapter = 3;
export const frameCount = chapters.length * framesPerChapter;

export function illustration(index: number, vertical: boolean) {
  return `/wrapped/${String(index + 1).padStart(2, "0")}${vertical ? "-v" : ""}.webp`;
}

/** Story time never authorizes the transition through midnight. */
export function celebrationReady(test: boolean, started: boolean) {
  return test || started;
}

/** A second visit after New Year should not repeat a fictitious countdown. */
export function initialPhase(test: boolean, early: boolean, started: boolean) {
  return !test && !early && started ? "greeting" : "countdown";
}

export function chapterAt(index: number) {
  return Math.floor(index / framesPerChapter);
}

export function frameAt(index: number) {
  const chapter = chapterAt(index);
  const position = index % framesPerChapter;
  return {
    chapter,
    position,
    story: chapters[chapter],
    alt: chapters[chapter].images[position],
  };
}
