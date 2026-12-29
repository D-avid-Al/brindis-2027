import { test } from "node:test";
import assert from "node:assert/strict";
import { classify } from "../lib/afinidad.ts";
import { partition } from "../lib/partition.ts";
import { countdown, midnight } from "../lib/time.ts";

test("La cuenta termina a las 03 UTC del primer día de 2027", () => {
  assert.equal(midnight, Date.UTC(2027, 0, 1, 3));
  assert.deepEqual(countdown(midnight - 1), [0, 0, 0, 1]);
  assert.deepEqual(countdown(midnight), [0, 0, 0, 0]);
  assert.deepEqual(countdown(midnight + 1000), [0, 0, 0, 0]);
});

test("Afinidades claras y temas separados", () => {
  for (const v of [
    "Quiero soltarme hablando inglés",
    "Tener más fluidez en las calls en inglés",
    "Perder el miedo a hablar en inglés",
    "Practicar mi speaking en English",
  ]) {
    assert.equal(classify(v), "english", v);
  }
  assert.equal(classify("Cultivar tomates en el balcón"), "garden");
  assert.equal(classify("Sembrar albahaca en macetas"), "garden");
  assert.equal(classify("Me entusiasma escribir una novela"), "writing");
});

test("Variantes rioplatenses y sinónimos reconocen la intención real", () => {
  for (const v of [
    "Dejar de trabarme cuando hablo en inglés",
    "Animarme a remar las dailys en inglés",
    "Sacarme la vergüenza en las reus en inglés",
    "Poder defenderme charlando en inglés en el laburo",
  ]) {
    assert.equal(classify(v), "english", v);
  }

  for (const v of [
    "Armar una huertita con morrones y rúcula en el patio",
    "Plantar plantines de perejil y ciboulette en el balcón",
    "Cultivar tomatitos cherrys en macetas en la terraza",
  ]) {
    assert.equal(classify(v), "garden", v);
  }

  for (const v of [
    "Salir a trotar por los bosques de Palermo",
    "Arrancar a correr de cero por la costanera",
    "Correr mis primeros 5k sin ahogarme",
  ]) {
    assert.equal(classify(v), "run", v);
  }

  for (const v of [
    "Agarrar más libros y menos celu antes de dormir",
    "Terminar los libros que junté en la mesa de luz",
    "Volver a leer cuentos y novelas en grupo",
  ]) {
    assert.equal(classify(v), "read", v);
  }

  assert.equal(classify("Aprender a tocar la viola con amigos"), "guitar");
  assert.equal(classify("Sacar temas en la criolla"), "guitar");
  assert.equal(classify("Ir a un taller de cerámica para hacer mates"), "pottery");
  assert.equal(classify("Armar una bicicleteada por la costanera"), "bike");
  assert.equal(classify("Dejar el portuñol y hablar bien portugués"), "portuguese");
  assert.equal(classify("Probar recetas veggie y milanesas sin carne"), "food");
  assert.equal(classify("Tomar clases de canto para afinar la voz"), "sing");
});

test("No confundir coincidencia léxica, falsos positivos, ambigüedad o datos privados", () => {
  for (const v of [
    // Casos base
    "Mejorar en el trabajo",
    "Crecer",
    "Correr un programa en Python y leer libros",
    "Correr un programa",
    "Hacer una ensalada de tomates",
    "Leer documentos en inglés",
    "No quiero hablar inglés",
    "Hablar inglés y trotar",
    "Tengo un diagnóstico y quiero hablar inglés",
    "Practicar inglés con a@b.com",
    "Quiero comprar una bici",
    // Falsos positivos por una sola palabra compartida o usos figurados rioplatenses
    "Hacer un budín inglés con confianza",
    "Ver series en inglés sin subtítulos",
    "Rendir el First de inglés",
    "Correr el sillón del living",
    "Correr la fecha del lanzamiento",
    "Vivir sin correr atrás del reloj todo el día",
    "Viajar 500 km a la costa",
    "Cambiar la cerámica rota del baño",
    "Arreglar la cerámica del piso de la cocina",
    "Dejar de guitarrear en las reuniones",
    "Hacer salsa criolla para el asado",
    "Ordenar las fotos viejas del celular",
    "Escuchar el canto de los pájaros",
    "Poner piedras de canto rodado en el patio",
    "Leer las cartas del tarot",
    "Arreglar la bici que tengo en el balcón",
    "Hacer bici fija en el depto",
    "Ganarme el pan de cada día",
    "Dejar de correr",
    "Quiero volar un barrilete en la costanera",
  ]) {
    assert.equal(classify(v), null, v);
  }
});

test("Deseos emergentes distintos no se agrupan solo por compartir una palabra", () => {
  const { wishes } = partition(
    [
      { id: "1", body: "Hacer velas de soja", preference: null },
      { id: "2", body: "Hacer velas de barco", preference: null },
      { id: "3", body: "Armar muebles de madera", preference: null },
      { id: "4", body: "Armar barcos de madera", preference: null },
    ],
    [],
    () => false,
  );
  assert.ok(
    wishes.every((w) => w.topic === null),
    "Ningún par con una sola palabra en común debe agruparse",
  );
});

test("Sinónimos rioplatenses emergentes sí se agrupan con dos conceptos en común", () => {
  const { wishes } = partition(
    [
      { id: "1", body: "Preparar birra artesanal rubia", preference: null },
      { id: "2", body: "Elaborar cerveza artesanal rubia", preference: null },
    ],
    [],
    () => false,
  );
  assert.ok(wishes[0].topic?.startsWith("private-"));
  assert.equal(wishes[0].topic, wishes[1].topic);
});

test("Sugerencias técnicas y nuevas afinidades respetan la privacidad y la ambigüedad", () => {
  const topics = [
    ["Aprender TypeScript","typescript"],
    ["Escribir mejores pruebas unitarias","testing"],
    ["Aprender computación en la nube","cloud"],
    ["Contribuir a un proyecto open source","opensource"],
    ["Obtener una certificación técnica","certification"],
    ["Compartir una mentoría","mentorship"],
    ["Aprender sobre inteligencia artificial","ai"],
    ["Dar una charla","oratory"],
  ];
  for(const [text, id] of topics) assert.equal(classify(text),id,text);
  assert.equal(classify("Dar una charla o correr 5 km"),null);
  assert.equal(classify("Aprender TypeScript y Python"),null);
  assert.equal(classify("Aprender TypeScript con a@b.com"),null);
});

test("JavaScript y TypeScript comparten un tema; otros objetivos técnicos siguen separados", () => {
  for(const text of ["Aprender Javascript", "Mejorar TypeScript", "Aprender JavaScript y TypeScript"]) assert.equal(classify(text),"typescript",text);
  assert.equal(classify("Aprender React"),"frontend");
  assert.equal(classify("Aprender Docker y Kubernetes"),"devops");
  assert.equal(classify("Aprender a programar"),"programming");
  assert.equal(classify("Aprender a programar en Python"),"python");
  assert.equal(classify("Aprender TypeScript y Python"),null);
  assert.equal(classify("No quiero estudiar JavaScript"),null);
  assert.equal(classify("Programar un viaje"),null);
  const p=partition([{id:"a",body:"Mejorar JavaScript",preference:null},{id:"b",body:"Aprender TypeScript",preference:null}],[],()=>false);
  assert.equal(p.wishes[0].topic,p.wishes[1].topic);
});
