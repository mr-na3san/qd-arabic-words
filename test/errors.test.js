'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { QGenerate, QGenerateSync, QInfo } = require('../src');

test('rejects non-positive counts', () => {
  assert.throws(() => QGenerateSync(0), RangeError);
  assert.throws(() => QGenerateSync(-3), RangeError);
  assert.throws(() => QGenerateSync({ num: 0 }), RangeError);
});

test('rejects more than 100 words', () => {
  assert.throws(() => QGenerateSync(101), RangeError);
  assert.throws(() => QGenerateSync({ num: 101 }), RangeError);
});

test('rejects non integer counts', () => {
  assert.throws(() => QGenerateSync(2.5), TypeError);
  assert.throws(() => QGenerateSync({ num: '3' }), TypeError);
});

test('rejects unknown options', () => {
  assert.throws(() => QGenerateSync({ lengthMin: 3 }), /Invalid properties/);
});

test('rejects bad input types', () => {
  assert.throws(() => QGenerateSync('5'), TypeError);
  assert.throws(() => QGenerateSync([3]), TypeError);
});

test('rejects bad length values', () => {
  assert.throws(() => QGenerateSync({ minLength: 1 }), RangeError);
  assert.throws(() => QGenerateSync({ minLength: 6, maxLength: 4 }), RangeError);
  assert.throws(() => QGenerateSync({ length: 1 }), RangeError);
  assert.throws(() => QGenerateSync({ length: 21 }), RangeError);
  assert.throws(() => QGenerateSync({ maxLength: 50 }), RangeError);
});

test('rejects bad filter values', () => {
  assert.throws(() => QGenerateSync({ startsWith: '' }), TypeError);
  assert.throws(() => QGenerateSync({ endsWith: 5 }), TypeError);
  assert.throws(() => QGenerateSync({ exclude: 'كتاب' }), TypeError);
  assert.throws(() => QGenerateSync({ exclude: [1] }), TypeError);
  assert.throws(() => QGenerateSync({ join: 5 }), TypeError);
  assert.throws(() => QGenerateSync({ allowRepeat: 'yes' }), TypeError);
  assert.throws(() => QGenerateSync({ array: 'yes' }), TypeError);
  assert.throws(() => QGenerateSync({ seed: {} }), TypeError);
});

test('rejects filters that match nothing', () => {
  assert.throws(() => QGenerateSync({ length: 9, startsWith: 'ظ' }), /No words found/);
});

test('the async API rejects with the same errors', async () => {
  await assert.rejects(QGenerate(101), RangeError);
  await assert.rejects(QGenerate({ startsWith: 'ظظظ' }), /No words found/);
});

test('QInfo returns null for unknown words and rejects non-strings', () => {
  assert.equal(QInfo('zzz'), null);
  assert.equal(QInfo('كلمةغيرموجودة'), null);
  assert.throws(() => QInfo(5), TypeError);
});
