'use strict';

const test = require('node:test');
const assert = require('node:assert');
const words = require('../src/words');
const { validate } = require('../data/validate');
const { QNormalize, totalWords, QCategories } = require('../src');

test('the dataset passes the validation script', () => {
  const { errors, total } = validate(words);
  assert.deepEqual(errors, []);
  assert.equal(total, words.length);
});

test('every word is Arabic script only, 2 to 20 letters', () => {
  for (const entry of words) {
    assert.match(entry.word, /^[\u0621-\u064A]+$/);
    assert.ok(entry.word.length >= 2 && entry.word.length <= 20, entry.word);
  }
});

test('no word carries diacritics or tatweel', () => {
  for (const entry of words) {
    assert.doesNotMatch(entry.word, /[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/, entry.word);
  }
});

test('normalised words are unique', () => {
  const keys = words.map(entry => QNormalize(entry.word));
  assert.equal(new Set(keys).size, keys.length);
});

test('every word has a category and a subcategory', () => {
  for (const entry of words) {
    assert.ok(entry.categories.length > 0, entry.word);
    assert.ok(entry.subcategories.length > 0, entry.word);
  }
});

test('the reported total matches the dataset length', () => {
  assert.equal(totalWords, words.length);
  const counts = QCategories();
  const sum = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.ok(sum >= words.length);
});

test('normalisation strips diacritics, tatweel and unifies letters', () => {
  assert.equal(QNormalize('أَرْض'), 'ارض');
  assert.equal(QNormalize('إنسان'), 'انسان');
  assert.equal(QNormalize('مُسْتَشْفَى'), 'مستشفي');
  assert.equal(QNormalize('كــــتاب'), 'كتاب');
  assert.equal(QNormalize(' كتاب '), 'كتاب');
});
