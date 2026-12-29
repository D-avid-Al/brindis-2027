import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { chapters, frameCount, frameAt, illustration, celebrationReady, initialPhase } from '../lib/wrapped.ts';

test('Wrapped: 36 escenas y sus respectivas composiciones horizontal y vertical existen', () => {
  assert.equal(chapters.length, 12);
  assert.equal(frameCount, 36);
  for (let i = 0; i < frameCount; i++) {
    assert.ok(frameAt(i).alt);
    for (const vertical of [false, true]) {
      const file = readFileSync(new URL('../public' + illustration(i, vertical), import.meta.url));
      assert.equal(file.toString('ascii', 0, 4), 'RIFF');
      assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('Wrapped: duración prevista y límites de capítulo', () => {
  assert.equal(frameAt(0).chapter, 0);
  assert.equal(frameAt(35).chapter, 11);
  assert.equal(frameAt(35).position, 2);
  const total = chapters.reduce((sum, c) => sum + 3*c.frameMs, 0);
  assert.ok(total > 65000 && total < 85000);
});

test('Wrapped: el tester puede probar medianoche, el modo real requiere confirmación', () => {
  assert.equal(celebrationReady(false, false), false);
  assert.equal(celebrationReady(false, true), true);
  assert.equal(celebrationReady(true, false), true);
  assert.equal(initialPhase(false, false, true), 'greeting');
  assert.equal(initialPhase(false, true, false), 'countdown');
  assert.equal(initialPhase(true, false, true), 'countdown');
});
