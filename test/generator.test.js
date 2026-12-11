'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { QGenerate, QGenerateSync, QInfo, totalWords } = require('../src');

const ARABIC = /^[\u0621-\u064A]+$/;

test('QGenerateSync returns a single Arabic word by default', () => {
  const word = QGenerateSync();
  assert.equal(typeof word, 'string');
  assert.match(word, ARABIC);
});

test('QGenerate resolves to a single word', async () => {
  const word = await QGenerate();
  assert.equal(typeof word, 'string');
  assert.match(word, ARABIC);
});

test('a number returns that many distinct words', () => {
  const words = QGenerateSync(10);
  assert.equal(words.length, 10);
  assert.equal(new Set(words).size, 10);
});

test('the async API returns the same shape as the sync one', async () => {
  const words = await QGenerate(4);
  assert.ok(Array.isArray(words));
  assert.equal(words.length, 4);
});

test('join returns one string', () => {
  const joined = QGenerateSync({ num: 3, join: ' - ' });
  assert.equal(typeof joined, 'string');
  assert.equal(joined.split(' - ').length, 3);
});

test('array: true wins over join', () => {
  const words = QGenerateSync({ num: 3, join: ' - ', array: true });
  assert.ok(Array.isArray(words));
  assert.equal(words.length, 3);
});

test('array: true with a single word returns an array', () => {
  const words = QGenerateSync({ array: true });
  assert.ok(Array.isArray(words));
  assert.equal(words.length, 1);
});

test('the default pool is the whole dataset', () => {
  assert.ok(totalWords > 1000);
  assert.equal(QGenerateSync({ num: 5, allowRepeat: true }).length, 5);
});

test('allowRepeat can produce duplicates from a tiny filtered pool', () => {
  const options = { num: 40, length: 2, allowRepeat: true };
  const words = QGenerateSync(options);
  assert.equal(words.length, 40);
});

test('asking for more unique words than the pool allows fails', () => {
  assert.throws(() => QGenerateSync({ num: 100, length: 2 }), /unique words/);
});

test('word info matches the dataset entry', () => {
  const info = QInfo('كتاب');
  assert.ok(info);
  assert.equal(info.word, 'كتاب');
  assert.equal(info.length, 4);
  assert.deepEqual(info.letters, ['ك', 'ت', 'ا', 'ب']);
  assert.ok(info.categories.includes('nouns'));
  assert.ok(info.subcategories.length > 0);
});
