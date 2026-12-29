import {classify,fold} from "./afinidad.ts";

type WishLike={body:string;topic?:string|null;sharedTopic?:string|null};
type TopicLike={id:string;name:string};
type Idea={text:string;theme:string;keywords:RegExp};

// Written for teammates: specific, small goals and shared learning, not corporate slogans.
const bank:Idea[]=[
 {text:"Armar un laboratorio de agentes de IA con el equipo",theme:"agents",keywords:/\b(agentes?|agentic|agents?)\b/},
 {text:"Organizar sesiones cortas de inglés para practicar dailies",theme:"english",keywords:/\b(ingles|english)\b/},
 {text:"Compartir una demo técnica al mes entre compañeros",theme:"demos",keywords:/\b(demos?|charlas? tecnicas?|tech talks?)\b/},
 {text:"Diseñar juntos benchmarks para evaluar modelos de IA",theme:"evaluation",keywords:/\b(benchmarks?|evaluacion|evaluate|evals?|metricas de modelos)\b/},
 {text:"Hacer pair programming para aprender TypeScript",theme:"typescript",keywords:/\b(typescript|javascript|js)\b/},
 {text:"Impulsar una mentoría entre compañeros",theme:"mentorship",keywords:/\b(mentoria|mentorizar|mentoring|mentores?)\b/},
 {text:"Construir un prototipo de búsqueda RAG entre compañeros",theme:"rag",keywords:/\b(rag|retrieval|busqueda semantica)\b/},
 {text:"Practicar Docker y automatizar despliegues juntos",theme:"devops",keywords:/\b(docker|devops|kubernetes|despliegues|contenedores)\b/},
 {text:"Armar un club de papers de inteligencia artificial",theme:"papers",keywords:/\b(papers?|articulos cientificos|club de investigacion)\b/},
 {text:"Hacer code reviews más útiles y constructivas",theme:"reviews",keywords:/\b(code reviews?|revisiones? de codigo|pull requests?)\b/},
 {text:"Compartir estrategias de testing para nuestros proyectos",theme:"testing",keywords:/\b(testing|tests?|pruebas unitarias)\b/},
 {text:"Practicar presentaciones técnicas con feedback del equipo",theme:"presentations",keywords:/\b(presentaciones|presentar|oratoria|hablar en publico)\b/},
 {text:"Explorar observabilidad y LLMOps en un proyecto chico",theme:"llmops",keywords:/\b(llmops|mlops|observabilidad|monitorizacion)\b/},
 {text:"Preparar una certificación técnica con un compañero",theme:"certification",keywords:/\b(certificacion|certificaciones)\b/},
 {text:"Hacer una retrospectiva de aprendizajes cada mes",theme:"retro",keywords:/\b(retrospectiva|retros|postmortem)\b/},
 {text:"Compartir automatizaciones útiles en Python",theme:"python",keywords:/\b(python)\b/},
 {text:"Organizar un mini hackathon interno",theme:"hackathon",keywords:/\b(hackathon|hackat[oó]n)\b/},
 {text:"Explorar técnicas para optimizar latencia de modelos",theme:"optimization",keywords:/\b(optimizacion|latencia|cuantizacion|inferencia)\b/},
 {text:"Compartir buenas prácticas de IA responsable",theme:"responsible",keywords:/\b(responsable|etica|sesgos|guardrails)\b/},
 {text:"Contribuir juntos a un proyecto open source",theme:"opensource",keywords:/\b(open source|codigo abierto)\b/},
 {text:"Aprender AWS en un laboratorio con compañeros",theme:"cloud",keywords:/\b(aws|azure|gcp|cloud|nube)\b/},
 {text:"Armar almuerzos de equipo para conocernos mejor",theme:"lunch",keywords:/\b(almuerzos?|comidas?|juntadas?)\b/},
 {text:"Compartir buenas prácticas de ciberseguridad",theme:"security",keywords:/\b(ciberseguridad|cybersecurity|seguridad informatica)\b/},
 {text:"Crear una biblioteca de recursos que realmente nos sirvan",theme:"resources",keywords:/\b(biblioteca|recursos|documentacion|knowledge base)\b/},
 {text:"Hacer un proyecto de datos con compañeros de distintas áreas",theme:"data",keywords:/\b(datos|data science|data engineering)\b/},
 {text:"Mejorar nuestras interfaces con feedback de diseño UX",theme:"design",keywords:/\b(ux|figma|diseno de producto)\b/},
 {text:"Probar un taller práctico de APIs REST",theme:"backend",keywords:/\b(backend|apis? rest|nodejs)\b/},
 {text:"Organizar pausas activas o salidas después del trabajo",theme:"wellbeing",keywords:/\b(pausas activas|bienestar|equilibrio|salidas despues)\b/},
 {text:"Compartir un proyecto frontend con otras personas del equipo",theme:"frontend",keywords:/\b(frontend|react|vue|angular|svelte)\b/},
 {text:"Aprender a dar y recibir feedback sin que sea incómodo",theme:"feedback",keywords:/\b(feedback|retroalimentacion)\b/}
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
