'use strict';

const words = require('../src/words');
const { normalize } = require('../src/normalize');

const ARABIC_ONLY = /^[\u0621-\u064A]+$/;
const DIACRITICS = /[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/;
const MIN_LENGTH = 2;
const MAX_LENGTH = 20;

function validate(list) {
  const errors = [];
  const seen = new Map();

  list.forEach((entry, index) => {
    const where = `entry ${index} (${entry && entry.word})`;
    if (!entry || typeof entry.word !== 'string') {
      errors.push(`${where}: word must be a string`);
      return;
    }
    const word = entry.word;

    if (!ARABIC_ONLY.test(word)) errors.push(`${where}: not Arabic-script letters only`);
    if (DIACRITICS.test(word)) errors.push(`${where}: contains diacritics or tatweel`);
    if (word.length < MIN_LENGTH || word.length > MAX_LENGTH) {
      errors.push(`${where}: length ${word.length} outside ${MIN_LENGTH}-${MAX_LENGTH}`);
    }
    if (!Array.isArray(entry.categories) || entry.categories.length === 0) {
      errors.push(`${where}: missing category`);
    }
    if (!Array.isArray(entry.subcategories) || entry.subcategories.length === 0) {
      errors.push(`${where}: missing subcategory`);
    }

    const key = normalize(word);
    if (seen.has(key)) errors.push(`${where}: duplicate of ${seen.get(key)}`);
    else seen.set(key, word);
  });

  return { errors, total: list.length };
}

function report() {
  const { errors, total } = validate(words);

  const byCategory = new Map();
  const bySubcategory = new Map();
  for (const entry of words) {
    for (const category of entry.categories) {
      byCategory.set(category, (byCategory.get(category) || 0) + 1);
    }
    for (const sub of entry.subcategories) {
      bySubcategory.set(sub, (bySubcategory.get(sub) || 0) + 1);
    }
  }

  console.log('Arabic words validation');
  console.log('=======================');
  console.log('total words: ' + total);
  console.log('');
  console.log('per category:');
  for (const name of [...byCategory.keys()].sort()) {
    console.log(`  ${name.padEnd(12)} ${byCategory.get(name)}`);
  }
  console.log('');
  console.log('per subcategory:');
  for (const name of [...bySubcategory.keys()].sort()) {
    console.log(`  ${name.padEnd(12)} ${bySubcategory.get(name)}`);
  }
  console.log('');

  if (errors.length > 0) {
    console.log('FAILED with ' + errors.length + ' problem(s):');
    for (const error of errors.slice(0, 20)) console.log('  - ' + error);
    process.exitCode = 1;
    return;
  }
  console.log('OK: every word is Arabic script, 2-20 letters, undiacritised, categorised and unique.');
}

if (require.main === module) report();

module.exports = { validate, report };
