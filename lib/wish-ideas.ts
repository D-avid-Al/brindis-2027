import {classify,fold} from "./afinidad.ts";

type WishLike={body:string;topic?:string|null;sharedTopic?:string|null};
type TopicLike={id:string;name:string};
type Idea={text:string;theme:string;keywords:RegExp};

// Long-term aspirations for teammates, not a list of specific tools or activities.
const bank:Idea[]=[
 {text:"Aprender más sobre inteligencia artificial y aplicarla en nuestros proyectos",theme:"ai",keywords:/\b(inteligencia artificial|ia|ai|modelos? de ia)\b/},
 {text:"Hablar inglés con más confianza en las reuniones",theme:"english",keywords:/\b(ingles|english)\b/},
 {text:"Compartir conocimientos y aprendizajes con el equipo",theme:"knowledge",keywords:/\b(conocimientos?|aprendizajes compartidos|compartir lo que se|knowledge sharing)\b/},
 {text:"Conocer mejor a mis compañeros y fortalecer nuestros vínculos",theme:"connection",keywords:/\b(vinculos?|conocernos|conocer mejor|companerismo)\b/},
 {text:"Desarrollar nuevas habilidades técnicas durante el año",theme:"learning",keywords:/\b(habilidades tecnicas|skills|formacion tecnica)\b/},
 {text:"Mejorar la forma en que colaboramos como equipo",theme:"collaboration",keywords:/\b(colaboracion|colaboramos|trabajar juntos|trabajo en equipo)\b/},
 {text:"Acompañar el crecimiento profesional de otros compañeros",theme:"mentorship",keywords:/\b(mentoria|mentorizar|mentoring|mentores?|acompanar el crecimiento)\b/},
 {text:"Participar en proyectos que nos desafíen y nos hagan crecer",theme:"projects",keywords:/\b(proyectos? desafiantes?|desafien|desafios? profesionales)\b/},
 {text:"Aprender a comunicar mis ideas con claridad",theme:"communication",keywords:/\b(comunicacion|comunicar|expresar mis ideas)\b/},
 {text:"Encontrar nuevas formas de innovar en el trabajo",theme:"innovation",keywords:/\b(innovar|innovacion|nuevas soluciones)\b/},
 {text:"Mejorar la calidad de lo que construimos juntos",theme:"testing",keywords:/\b(calidad|testing|tests?|pruebas)\b/},
 {text:"Aprender de personas de otras áreas y equipos",theme:"cross-team",keywords:/\b(otras areas|otros equipos|interdisciplinar)\b/},
 {text:"Ganar confianza para presentar ideas frente al equipo",theme:"oratory",keywords:/\b(presentaciones|presentar|oratoria|hablar en publico)\b/},
 {text:"Hacer del feedback una oportunidad para crecer",theme:"feedback",keywords:/\b(feedback|retroalimentacion|devoluciones)\b/},
 {text:"Desarrollar habilidades de liderazgo y acompañamiento",theme:"leadership",keywords:/\b(liderazgo|liderar|lideres?)\b/},
 {text:"Aprovechar mejor la tecnología para simplificar nuestro trabajo",theme:"automation",keywords:/\b(automatizacion|automatizar|simplificar|optimizar procesos)\b/},
 {text:"Aprender y compartir buenas prácticas de desarrollo de software",theme:"programming",keywords:/\b(programacion|programar|software|desarrollo|codigo|typescript|javascript)\b/},
 {text:"Explorar nuevas tecnologías con curiosidad y criterio",theme:"technology",keywords:/\b(nuevas tecnologias|curiosidad tecnologica|explorar tecnologia)\b/},
 {text:"Crecer en el uso responsable de la inteligencia artificial",theme:"responsible",keywords:/\b(responsable|etica|sesgos|guardrails|inteligencia artificial|ia|ai)\b/},
 {text:"Construir una cultura de aprendizaje continuo",theme:"continuous",keywords:/\b(aprendizaje continuo|cultura de aprendizaje|seguir aprendiendo)\b/},
 {text:"Prepararme para asumir nuevos desafíos profesionales",theme:"career",keywords:/\b(carrera|crecimiento profesional|desarrollo profesional|nuevos desafios)\b/},
 {text:"Lograr un mejor equilibrio entre el trabajo y la vida personal",theme:"wellbeing",keywords:/\b(bienestar|equilibrio|descanso|vida personal)\b/},
 {text:"Compartir recursos que ayuden a otros a aprender",theme:"resources",keywords:/\b(recursos|biblioteca|documentacion|material de estudio)\b/},
 {text:"Mejorar nuestra capacidad de resolver problemas juntos",theme:"problem-solving",keywords:/\b(resolver problemas|solucionar problemas|pensamiento critico)\b/},
 {text:"Animarme a proponer nuevas ideas y experimentar",theme:"creativity",keywords:/\b(creatividad|experimentar|proponer ideas)\b/},
 {text:"Fortalecer nuestras buenas prácticas de seguridad digital",theme:"security",keywords:/\b(ciberseguridad|cybersecurity|seguridad digital|seguridad informatica)\b/},
 {text:"Contribuir a proyectos con impacto más allá del equipo",theme:"opensource",keywords:/\b(open source|codigo abierto|impacto|contribuir)\b/},
 {text:"Crear espacios para celebrar los logros y avances del equipo",theme:"celebration",keywords:/\b(celebrar|reconocer logros|logros del equipo)\b/},
 {text:"Ayudar a que los nuevos compañeros se sientan parte del equipo",theme:"onboarding",keywords:/\b(nuevos companeros|integracion|onboarding)\b/},
 {text:"Aprender a organizar mejor nuestros objetivos a lo largo del año",theme:"planning",keywords:/\b(organizacion|planificacion|organizar mejor|objetivos)\b/}
];

export function availableIdeas(wishes:WishLike[],topics:TopicLike[]=[]):string[]{
 const bodies=wishes.map(w=>fold(w.body));
 const saved=new Set(wishes.flatMap(w=>[w.topic,w.sharedTopic,classify(w.body)].filter((t):t is string=>!!t)));
 const labels=topics.filter(t=>saved.has(t.id)).map(t=>fold(t.name));
 return bank.filter(idea=>{
  const text=fold(idea.text),category=classify(idea.text);
  return !bodies.includes(text)&&!saved.has(idea.theme)&&!(category&&category!=="ai"&&saved.has(category))&&
    ![...bodies,...labels].some(value=>idea.keywords.test(value));
 }).map(idea=>idea.text)
}
