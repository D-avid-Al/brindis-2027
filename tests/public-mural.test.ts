import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import type { TopicTotal } from "../lib/temas.ts";

// Exercise the components themselves: an empty API response previously rendered
// hard-coded examples even though the server's aggregate was already empty.
test("La portada y el mural público no ofrecen controles ni datos de prueba", async () => {
  const loader = await createServer({
    configFile: false, appType: "custom", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { Context } = await loader.ssrLoadModule("/app/shared.tsx");
    const { Mural } = await loader.ssrLoadModule("/app/Temas.tsx");
    const { Portada } = await loader.ssrLoadModule("/app/Cielo.tsx");
    const wall = (totals: TopicTotal[]) => renderToStaticMarkup(createElement(
      Context.Provider, { value: { data: { totals }, busy: false, refresh() {} } },
      createElement(Mural, { hidden: false, choose() {} }),
    ));
    const empty = wall([]);
    assert.match(empty, /Todavía no hay temas compartidos/);
    assert.doesNotMatch(empty, /mural-stats|mural-topics|mural-cloud|Ejemplo visual|aportes reales/);
    const active = wall([{ id: "english", name: "Hablar inglés", count: 1 }]);
    assert.match(active, /Hablar inglés, 1 persona\. Ver tema/);
    assert.doesNotMatch(active, /mural-waiting|Ejemplo visual|2 personas/);
    // Even an obsolete caller passing the old flag cannot enable the tester.
    const cover = renderToStaticMarkup(createElement(Portada, { enter() {}, tester: true }));
    assert.equal(cover.match(/<button\b/g)?.length, 1);
    assert.match(cover, /role="timer"/);
    assert.doesNotMatch(cover, /Probar medianoche|cierre-tester/i);
  } finally {
    await loader.close();
  }
});

test("Mis deseos y conexiones son listas separadas", async () => {
  const loader = await createServer({
    configFile: false, appType: "custom", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { Context } = await loader.ssrLoadModule("/app/shared.tsx");
    const { WishList } = await loader.ssrLoadModule("/app/Home.tsx");
    const render = (connections: unknown[]) => renderToStaticMarkup(createElement(
      Context.Provider, { value: {
        data: { wishes: [{ id: "mock-wish", body: "Aprender ceramica", topic: null, safe: true }],
          topics: [], totals: [], connections }, busy: false, go() {}, show() {}, act() {},
      } }, createElement(WishList),
    ));
    const wishOnly = render([]);
    assert.match(wishOnly, /class="book-wishes"/);
    assert.doesNotMatch(wishOnly, /class="my-connections"/);
    const withGroup = render([{ topic: "english", name: "Ingles", count: 1, emails: [],
      active: true, personalOrganizerAccepted: true, muralInterestAccepted: true }]);
    assert.match(withGroup, /class="wish-list-grid"><div class="book-wishes"/);
    assert.match(withGroup, /<aside class="my-connections" aria-label="Mis conexiones"/);
    assert.ok(withGroup.indexOf("Aprender ceramica") < withGroup.indexOf('<aside class="my-connections"'));
    assert.match(withGroup, /Chat pendiente/);
  } finally {
    await loader.close();
  }
});

test("El tutorial para crear un espacio TELUS indica acceso y enlace", async () => {
  const loader = await createServer({
    configFile: false, appType: "custom", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { ChatSetupTutorial, ConnectionCard } = await loader.ssrLoadModule("/app/Connections.tsx");
    const { Context } = await loader.ssrLoadModule("/app/shared.tsx");
    const dialog = renderToStaticMarkup(createElement(ChatSetupTutorial, { name: "Ingles", finish() {} }));
    assert.match(dialog, /<dialog class="chat-tutorial"/);
    assert.match(dialog, /Create a space/);
    assert.match(dialog, /Collaboration/);
    assert.match(dialog, /TELUS Digital/);
    assert.match(dialog, /Gmail personal o acceso Private/);
    assert.match(dialog, /https:\/\/chat\.google\.com\//);
    assert.equal((dialog.match(/<li>/g)||[]).length,4);
    const group = { topic: "english", name: "Ingles", count: 1, emails: [], active: true,
      canEditLink: true, personalOrganizerAccepted: true, muralInterestAccepted: true };
    const card = renderToStaticMarkup(createElement(Context.Provider, {
      value: { data: { wishes: [], connections: [group] }, busy: false, act() {} },
    }, createElement(ConnectionCard, { topic: "english", name: "Ingles", existing: group, compact: true })));
    assert.match(card, /Ver tutorial/);
    assert.doesNotMatch(card, /<dialog/);
  } finally {
    await loader.close();
  }
});

test("Los botones secundarios no compiten con el aviso de privacidad", async () => {
  const loader = await createServer({
    configFile: false, appType: "custom", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { Context } = await loader.ssrLoadModule("/app/shared.tsx");
    const { Deseo } = await loader.ssrLoadModule("/app/Deseo.tsx");
    const render = (value: string) => renderToStaticMarkup(createElement(Context.Provider,
      {value: {data: {wishes: [],topics: [],totals: [],connections: [],circles: []},busy: false, act(){},go(){},show(){},refresh(){}}},
      createElement(Deseo,{value,guiding:false,result:"",type(){},select(){},reset(){},problem:null,aiEnabled:true})));
    const filled=render("Quiero aprender a negociar");
    assert.match(filled, /id="wish-hint"/);
    assert.match(filled, /class="composer-actions"><button[^>]*>Solo sumar al mural<\/button><button[^>]*>Guardar en privado<\/button><\/div>/);
    assert.ok(filled.indexOf('id="wish-hint"')<filled.indexOf('class="composer-actions"'));
    assert.doesNotMatch(render(""),/class="composer-actions"/);
  }finally{await loader.close()}
});
