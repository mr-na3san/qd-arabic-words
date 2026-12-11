'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { QGenerate, QGenerateSync } = require('../src');

test('the same seed returns the same words', () => {
  const a = QGenerateSync({ num: 8, seed: 12345 });
  const b = QGenerateSync({ num: 8, seed: 12345 });
  assert.deepEqual(a, b);
});

test('the same string seed returns the same words', () => {
  assert.deepEqual(
    QGenerateSync({ num: 5, seed: 'quantum' }),
    QGenerateSync({ num: 5, seed: 'quantum' })
  );
});

test('different seeds return different words', () => {
  const a = QGenerateSync({ num: 6, seed: 1 });
  const b = QGenerateSync({ num: 6, seed: 2 });
  assert.notDeepEqual(a, b);
});

test('seeds work together with filters', () => {
  const options = { num: 5, category: 'verbs', minLength: 4, seed: 77 };
  assert.deepEqual(QGenerateSync(options), QGenerateSync(options));
});

test('sync and async agree on a seed', async () => {
  const options = { num: 4, seed: 'same' };
  assert.deepEqual(await QGenerate(options), QGenerateSync(options));
});

test('an unseeded call is not pinned to a fixed order', () => {
  const runs = new Set();
  for (let i = 0; i < 5; i++) runs.add(QGenerateSync(5).join('|'));
  assert.ok(runs.size > 1);
});
