import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classify} from '../lib/afinidad.ts';
import {countdown,midnight} from '../lib/time.ts';
test('La cuenta termina a las 03 UTC del primer día de 2027',()=>{
 assert.equal(midnight,Date.UTC(2027,0,1,3));assert.deepEqual(countdown(midnight-1),[0,0,0,1]);
 assert.deepEqual(countdown(midnight),[0,0,0,0]);assert.deepEqual(countdown(midnight+1000),[0,0,0,0]);
});
test('Afinidades claras y temas separados',()=>{
 for(const v of ['Quiero soltarme hablando inglés','Tener más fluidez en las calls en inglés','Perder el miedo a hablar en inglés','Practicar mi speaking en English'])assert.equal(classify(v),'english',v);
 assert.equal(classify('Cultivar tomates en el balcón'),'garden');assert.equal(classify('Sembrar albahaca en macetas'),'garden');
 assert.equal(classify('Me entusiasma escribir una novela'),'writing');
});
test('No confundir coincidencia léxica, ambigüedad o datos privados',()=>{
 for(const v of ['Mejorar en el trabajo','Crecer','Correr un programa en Python y leer libros','Correr un programa','Hacer una ensalada de tomates','Leer documentos en inglés','No quiero hablar inglés','Hablar inglés y trotar','Tengo un diagnóstico y quiero hablar inglés','Practicar inglés con a@b.com','Quiero comprar una bici'])assert.equal(classify(v),null,v);
});
