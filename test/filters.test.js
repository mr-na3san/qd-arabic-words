'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { QGenerateSync, QNormalize } = require('../src');

function each(options, check) {
  const words = QGenerateSync(Object.assign({ num: 25, seed: 'filters' }, options));
  assert.equal(words.length, 25);
  for (const word of words) check(word);
}

test('startsWith', () => {
  each({ startsWith: 'ك' }, word => assert.ok(word.startsWith('ك'), word));
});

test('startsWith ignores alef variants in the query', () => {
  each({ startsWith: 'ا', length: 4 }, word => {
    assert.match(QNormalize(word), /^ا/);
  });
});

test('endsWith', () => {
  each({ endsWith: 'ة' }, word => assert.ok(word.endsWith('ة'), word));
});

test('contains', () => {
  const words = QGenerateSync({ num: 8, contains: 'كت', seed: 'filters' });
  assert.equal(words.length, 8);
  for (const word of words) assert.ok(QNormalize(word).includes('كت'), word);
});

test('exact length', () => {
  each({ length: 4 }, word => assert.equal(Array.from(word).length, 4));
});

test('minLength and maxLength', () => {
  each({ minLength: 5, maxLength: 6 }, word => {
    const length = Array.from(word).length;
    assert.ok(length >= 5 && length <= 6, word);
  });
});

test('exclude removes the given words', () => {
  const first = QGenerateSync({ num: 5, seed: 1 });
  const excluded = QGenerateSync({ num: 20, exclude: first, seed: 2 });
  for (const word of first) assert.ok(!excluded.includes(word));
});

test('filters combine', () => {
  const words = QGenerateSync({
    num: 5,
    categories: ['nouns'],
    startsWith: 'م',
    minLength: 4,
    maxLength: 6,
    seed: 3
  });
  assert.equal(words.length, 5);
  for (const word of words) {
    assert.ok(word.startsWith('م'), word);
    const length = Array.from(word).length;
    assert.ok(length >= 4 && length <= 6, word);
  }
});

test('a filter that matches nothing throws', () => {
  assert.throws(() => QGenerateSync({ startsWith: 'ظظظ' }), /No words found/);
});
