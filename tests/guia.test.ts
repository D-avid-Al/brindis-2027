import { test } from "node:test";
import assert from "node:assert/strict";
import { guideLayout } from "../lib/guia.ts";

test("La guía destaca el control sin taparlo, incluso al volver desde el pie de la página", () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 768], [1363, 936]]) {
    const sheet = { width: Math.min(width - 24, 394), height: width < 364 ? 238 : 218 };
    const targets = [
      { left: 18, top: 190, width: width - 36, height: 62 },
      { left: 18, top: 380, width: width - 36, height: height > 600 ? 161 : 64 },
      { left: width - 125, top: 10, width: 78, height: 44 },
    ];
    for (const scrollY of [0, 352]) {
      const view = { width, height, scrollY, scrollHeight: height + 352 };
      for (const [i, target] of targets.entries()) {
        const result = guideLayout(target, view, sheet, i === 1);
        const { spot, panel } = result;
        assert.ok(spot && panel);
        assert.ok(result.scrollY >= 0 && result.scrollY <= 352);
        assert.ok(spot.top >= 0 && spot.top + spot.height <= height);
        assert.equal(spot.top + result.scrollY + 6, target.top);
        assert.ok(panel.left >= 12 && panel.left + sheet.width <= width - 12);
        assert.ok(panel.maxHeight >= sheet.height);
        assert.ok(panel.top >= 12 && panel.top + sheet.height <= height - 12);
        assert.ok(panel.top >= spot.top + spot.height + 14 || spot.top >= panel.top + sheet.height + 14);
      }
    }
  }
});

test("Al explicar el mural se mantiene visible su contenido y se evita un salto innecesario", () => {
  const target = { left: 18, top: 352, width: 354, height: 161 };
  const view = { width: 390, height: 844, scrollHeight: 844, scrollY: 0 };
  const { panel, scrollY } = guideLayout(target, view, { width: 366, height: 204 }, true);
  assert.ok(panel && panel.top < target.top);
  assert.equal(scrollY, 0);
});

test("Con zoom extremo se priorizan los controles de la guía y se permite desplazar el texto", () => {
  const target = { left: 12, top: 14, width: 216, height: 70 };
  const view = { width: 240, height: 276, scrollHeight: 276, scrollY: 0 };
  const sheet = { width: 216, height: 345 };
  const { panel } = guideLayout(target, view, sheet, false);
  assert.ok(panel && panel.maxHeight > 116 && panel.maxHeight < sheet.height);
  assert.equal(guideLayout({ ...target, height: 218 }, view, sheet, false).spot, null);
});
