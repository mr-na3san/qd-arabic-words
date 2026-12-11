import test from 'node:test';
import assert from 'node:assert';
import api, { QGenerate, QGenerateSync, QCategories, QInfo } from 'qd-arabic-words';

test('ESM named imports work', async () => {
  const word = QGenerateSync({ seed: 'esm' });
  assert.equal(typeof word, 'string');
  assert.equal(await QGenerate({ seed: 'esm' }), word);
  assert.ok(QCategories().nouns > 0);
  assert.equal(QInfo(word).word, word);
});

test('the default export exposes the same API', () => {
  assert.equal(api.QGenerateSync, QGenerateSync);
  assert.ok(api.totalWords > 1000);
});
