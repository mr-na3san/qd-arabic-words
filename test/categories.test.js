'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { QGenerateSync, QCategories, QInfo, totalWords } = require('../src');

const NAMES = ['nouns', 'verbs', 'adjectives', 'abstract', 'technology'];

test('QCategories lists every category with a positive count', () => {
  const counts = QCategories();
  assert.deepEqual(Object.keys(counts).sort(), [...NAMES].sort());
  for (const name of NAMES) assert.ok(counts[name] > 0, name);
});

test('the detailed report includes total and subcategories', () => {
  const report = QCategories(true);
  assert.equal(report.total, totalWords);
  assert.ok(Object.keys(report.subcategories).length > 10);
});

test('filtering by one category', () => {
  for (const name of NAMES) {
    const words = QGenerateSync({ num: 5, category: name, seed: name });
    assert.equal(words.length, 5);
    for (const word of words) {
      assert.ok(QInfo(word).categories.includes(name), `${word} should be ${name}`);
    }
  }
});

test('filtering by several categories', () => {
  const words = QGenerateSync({ num: 10, categories: ['verbs', 'technology'], seed: 9 });
  for (const word of words) {
    const { categories } = QInfo(word);
    assert.ok(categories.includes('verbs') || categories.includes('technology'), word);
  }
});

test('a single category may also be passed as a string in categories', () => {
  const words = QGenerateSync({ num: 3, categories: 'nouns', seed: 4 });
  for (const word of words) assert.ok(QInfo(word).categories.includes('nouns'), word);
});

test('unknown categories are rejected', () => {
  assert.throws(() => QGenerateSync({ category: 'space' }), TypeError);
  assert.throws(() => QGenerateSync({ categories: ['nouns', 'space'] }), /Unknown category/);
});

test('category and categories cannot be combined', () => {
  assert.throws(() => QGenerateSync({ category: 'nouns', categories: ['verbs'] }), TypeError);
});
