'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');

function run(args) {
  const result = spawnSync(process.execPath, [CLI].concat(args), { encoding: 'utf8' });
  return { code: result.status, out: result.stdout.trim(), err: result.stderr.trim() };
}

test('prints the requested number of words', () => {
  const { code, out } = run(['5', '--seed', 'cli']);
  assert.equal(code, 0);
  assert.equal(out.split('\n').length, 5);
});

test('filters by category', () => {
  const { code, out } = run(['6', '--category', 'verbs', '--seed', 'cli']);
  assert.equal(code, 0);
  const { QInfo } = require('../src');
  for (const word of out.split('\n')) {
    assert.ok(QInfo(word).categories.includes('verbs'), word);
  }
});

test('accepts several categories at once', () => {
  const { code, out } = run(['4', '-c', 'verbs,technology', '--seed', 'cli']);
  assert.equal(code, 0);
  assert.equal(out.split('\n').length, 4);
});

test('is deterministic with a seed', () => {
  assert.equal(run(['3', '--seed', 'abc']).out, run(['3', '--seed', 'abc']).out);
});

test('joins words with --join', () => {
  const { out } = run(['3', '--join', ', ', '--seed', 'abc']);
  assert.equal(out.split(', ').length, 3);
});

test('prints JSON with --array', () => {
  const { out } = run(['3', '--array', '--seed', 'abc']);
  const parsed = JSON.parse(out);
  assert.equal(parsed.length, 3);
});

test('lists categories', () => {
  const { out } = run(['--list-categories', '--json']);
  const parsed = JSON.parse(out);
  assert.ok(parsed.categories.nouns > 0);
  assert.ok(parsed.total > 1000);
});

test('shows word info', () => {
  const { out } = run(['--info', 'كتاب']);
  const parsed = JSON.parse(out);
  assert.equal(parsed.word, 'كتاب');
  assert.equal(parsed.length, 4);
});

test('shows help and version', () => {
  assert.match(run(['--help']).out, /Usage:/);
  assert.match(run(['--version']).out, /^\d+\.\d+\.\d+$/);
});

test('fails on unknown options and on impossible filters', () => {
  assert.equal(run(['--nope']).code, 1);
  assert.equal(run(['5', '--starts-with', 'ظظظ']).code, 1);
});
