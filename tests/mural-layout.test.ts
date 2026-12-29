import {test} from "node:test";
import assert from "node:assert/strict";
import {cloudFont} from "../lib/mural-layout.ts";
for(const width of [290,420,690,1000])test(`Escala de nube conserva popularidad a ${width}px`,()=>{
 assert.ok(cloudFont(9,9,width)>cloudFont(5,9,width));
 assert.ok(cloudFont(5,9,width)>cloudFont(3,9,width));
 assert.ok(cloudFont(1,90,width)>=14);
 assert.equal(cloudFont(8,9,width),cloudFont(8,9,width));
});
