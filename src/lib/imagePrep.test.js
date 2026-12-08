import { test } from 'node:test';
import assert from 'node:assert/strict';
import { focusPosition, photoAdvice, targetSize } from './imagePrep.js';

test('scales the long edge down to 2000 px, keeping the shape', () => {
  assert.deepEqual(targetSize(3000, 4000), { width: 1500, height: 2000, scaled: true });
  assert.deepEqual(targetSize(4032, 3024), { width: 2000, height: 1500, scaled: true });
  assert.deepEqual(targetSize(1200, 1600), { width: 1200, height: 1600, scaled: false });
});

test('advises on landscape, tall and small photos', () => {
  assert.equal(photoAdvice(1500, 2000)[0].level, 'ok');
  assert.match(photoAdvice(2000, 1500).map((a) => a.text).join(' '), /Landscape/);
  assert.match(photoAdvice(1125, 2000).map((a) => a.text).join(' '), /Tall/);
  assert.match(photoAdvice(600, 800).map((a) => a.text).join(' '), /Small photo/);
});

test('crop focus maps to an object-position, centre by default', () => {
  assert.equal(focusPosition('top'), 'center 12%');
  assert.equal(focusPosition(undefined), 'center center');
});
