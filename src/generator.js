'use strict';

const rawWords = require('./words');
const { normalize } = require('./normalize');

const MAX_REQUESTED_WORDS = 100;
const MIN_WORD_LENGTH = 2;
const MAX_WORD_LENGTH = rawWords.reduce((max, entry) => Math.max(max, entry.word.length), 0);

const WORDS = rawWords.map(entry => ({
  word: entry.word,
  categories: entry.categories.slice(),
  subcategories: entry.subcategories.slice(),
  length: entry.word.length,
  letters: Array.from(entry.word),
  key: normalize(entry.word)
}));

const CATEGORY_COUNTS = {};
const SUBCATEGORY_COUNTS = {};
for (const entry of WORDS) {
  for (const category of entry.categories) {
    CATEGORY_COUNTS[category] = (CATEGORY_COUNTS[category] || 0) + 1;
  }
  for (const sub of entry.subcategories) {
    SUBCATEGORY_COUNTS[sub] = (SUBCATEGORY_COUNTS[sub] || 0) + 1;
  }
}

const VALID_PROPERTIES = [
  'num', 'minLength', 'maxLength', 'length', 'join', 'array', 'seed',
  'categories', 'category', 'startsWith', 'endsWith', 'contains',
  'exclude', 'allowRepeat'
];

function typeError(message) {
  return new TypeError(message);
}

function validateInput(options) {
  if (options === null || options === undefined) return;

  if (typeof options === 'number' || Number.isInteger(options)) {
    if (!Number.isInteger(options)) throw typeError('Number of words must be an integer');
    if (options <= 0) throw new RangeError('Number of words must be positive');
    if (options > MAX_REQUESTED_WORDS) {
      throw new RangeError(`Cannot request more than ${MAX_REQUESTED_WORDS} words`);
    }
    return;
  }

  if (typeof options !== 'object' || Array.isArray(options)) {
    throw typeError('Invalid input type. Expected number or options object');
  }

  const invalidProps = Object.keys(options).filter(prop => !VALID_PROPERTIES.includes(prop));
  if (invalidProps.length > 0) throw typeError(`Invalid properties: ${invalidProps.join(', ')}`);

  if (options.num !== undefined) {
    if (!Number.isInteger(options.num)) throw typeError('num must be an integer');
    if (options.num <= 0) throw new RangeError('num must be positive');
    if (options.num > MAX_REQUESTED_WORDS) {
      throw new RangeError(`num cannot exceed ${MAX_REQUESTED_WORDS}`);
    }
  }

  if (options.length !== undefined) {
    if (!Number.isInteger(options.length)) throw typeError('length must be an integer');
    if (options.length < MIN_WORD_LENGTH) {
      throw new RangeError(`length must be at least ${MIN_WORD_LENGTH}`);
    }
    if (options.length > MAX_WORD_LENGTH) {
      throw new RangeError(`length cannot exceed ${MAX_WORD_LENGTH}`);
    }
  }

  if (options.minLength !== undefined) {
    if (!Number.isInteger(options.minLength)) throw typeError('minLength must be an integer');
    if (options.minLength < MIN_WORD_LENGTH) {
      throw new RangeError(`minLength must be at least ${MIN_WORD_LENGTH}`);
    }
  }

  if (options.maxLength !== undefined) {
    if (!Number.isInteger(options.maxLength)) throw typeError('maxLength must be an integer');
    if (options.maxLength > MAX_WORD_LENGTH) {
      throw new RangeError(`maxLength cannot exceed ${MAX_WORD_LENGTH}`);
    }
  }

  if (options.minLength !== undefined && options.maxLength !== undefined &&
      options.minLength > options.maxLength) {
    throw new RangeError('minLength cannot be greater than maxLength');
  }

  if (options.join !== undefined && typeof options.join !== 'string') {
    throw typeError('join must be a string');
  }

  for (const name of ['startsWith', 'endsWith', 'contains']) {
    const value = options[name];
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.length === 0) {
      throw typeError(`${name} must be a non-empty string`);
    }
  }

  if (options.exclude !== undefined) {
    if (!Array.isArray(options.exclude) || options.exclude.some(w => typeof w !== 'string')) {
      throw typeError('exclude must be an array of strings');
    }
  }

  if (options.category !== undefined) {
    if (typeof options.category !== 'string') throw typeError('category must be a string');
    if (!Object.prototype.hasOwnProperty.call(CATEGORY_COUNTS, options.category)) {
      throw typeError(
        `Unknown category: ${options.category}. Available: ${Object.keys(CATEGORY_COUNTS).join(', ')}`
      );
    }
  }

  if (options.categories !== undefined) {
    const list = Array.isArray(options.categories) ? options.categories : [options.categories];
    if (list.length === 0) throw typeError('categories must not be empty');
    for (const category of list) {
      if (typeof category !== 'string') throw typeError('categories must be strings');
      if (!Object.prototype.hasOwnProperty.call(CATEGORY_COUNTS, category)) {
        throw typeError(
          `Unknown category: ${category}. Available: ${Object.keys(CATEGORY_COUNTS).join(', ')}`
        );
      }
    }
  }

  if (options.category !== undefined && options.categories !== undefined) {
    throw typeError('Use either category or categories, not both');
  }

  if (options.allowRepeat !== undefined && typeof options.allowRepeat !== 'boolean') {
    throw typeError('allowRepeat must be a boolean');
  }

  if (options.array !== undefined && typeof options.array !== 'boolean') {
    throw typeError('array must be a boolean');
  }

  if (options.seed !== undefined && typeof options.seed !== 'string' && typeof options.seed !== 'number') {
    throw typeError('seed must be a string or a number');
  }
}

function hashSeed(seed) {
  const text = String(seed);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createRandom(seed) {
  if (seed === undefined) return Math.random;
  return mulberry32(hashSeed(seed));
}

function resolveOptions(options) {
  if (options === null || options === undefined) return {};
  if (typeof options === 'number') return { num: options };
  return options;
}

function categoryList(options) {
  if (options.categories !== undefined) {
    return Array.isArray(options.categories) ? options.categories : [options.categories];
  }
  if (options.category !== undefined) return [options.category];
  return null;
}

function matchesFilters(entry, options, categories, excludeSet) {
  if (categories && !entry.categories.some(category => categories.includes(category))) return false;

  if (options.length !== undefined && entry.length !== options.length) return false;
  if (options.minLength !== undefined && entry.length < options.minLength) return false;
  if (options.maxLength !== undefined && entry.length > options.maxLength) return false;

  if (options.startsWith !== undefined &&
      !entry.key.startsWith(normalize(options.startsWith))) return false;
  if (options.endsWith !== undefined &&
      !entry.key.endsWith(normalize(options.endsWith))) return false;
  if (options.contains !== undefined &&
      !entry.key.includes(normalize(options.contains))) return false;

  if (excludeSet && excludeSet.has(entry.key)) return false;

  return true;
}

function filterWords(options) {
  const categories = categoryList(options);
  const excludeSet = options.exclude && options.exclude.length > 0
    ? new Set(options.exclude.map(normalize))
    : null;
  return WORDS.filter(entry => matchesFilters(entry, options, categories, excludeSet));
}

function describeCriteria(options) {
  const parts = [];
  const categories = categoryList(options);
  if (categories) parts.push(`categories=${categories.join('|')}`);
  if (options.length !== undefined) parts.push(`length=${options.length}`);
  if (options.minLength !== undefined) parts.push(`minLength=${options.minLength}`);
  if (options.maxLength !== undefined) parts.push(`maxLength=${options.maxLength}`);
  if (options.startsWith !== undefined) parts.push(`startsWith=${options.startsWith}`);
  if (options.endsWith !== undefined) parts.push(`endsWith=${options.endsWith}`);
  if (options.contains !== undefined) parts.push(`contains=${options.contains}`);
  if (options.exclude !== undefined) parts.push(`exclude=${options.exclude.length} word(s)`);
  return parts.length > 0 ? parts.join(', ') : 'no filters';
}

function sample(pool, count, random, allowRepeat) {
  if (allowRepeat) {
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(pool[Math.floor(random() * pool.length)]);
    }
    return result;
  }

  const copy = pool.slice();
  const take = Math.min(count, copy.length);
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(random() * (copy.length - i));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, take);
}

function generate(options) {
  validateInput(options);
  const opts = resolveOptions(options);

  const pool = filterWords(opts);
  if (pool.length === 0) {
    throw new Error(`No words found matching criteria: ${describeCriteria(opts)}`);
  }

  const count = opts.num === undefined ? 1 : opts.num;
  const allowRepeat = opts.allowRepeat === true;

  if (!allowRepeat && count > pool.length) {
    throw new Error(
      `Cannot return ${count} unique words. Only ${pool.length} words match the criteria: ` +
      describeCriteria(opts)
    );
  }

  const random = createRandom(opts.seed);
  const picked = sample(pool, count, random, allowRepeat).map(entry => entry.word);

  if (count === 1 && opts.array !== true) return picked[0];
  if (opts.join !== undefined && opts.array !== true) return picked.join(opts.join);
  return picked;
}

function listCategories(detailed) {
  const categories = Object.assign({}, CATEGORY_COUNTS);
  if (!detailed) return categories;
  return {
    total: WORDS.length,
    categories,
    subcategories: Object.assign({}, SUBCATEGORY_COUNTS)
  };
}

function wordInfo(word) {
  if (typeof word !== 'string') throw typeError('word must be a string');
  const key = normalize(word);
  const entry = WORDS.find(candidate => candidate.key === key);
  if (!entry) return null;
  return {
    word: entry.word,
    length: entry.length,
    letters: entry.letters.slice(),
    categories: entry.categories.slice(),
    subcategories: entry.subcategories.slice()
  };
}

function totalWords() {
  return WORDS.length;
}

module.exports = {
  generate,
  listCategories,
  wordInfo,
  totalWords,
  normalize,
  MAX_REQUESTED_WORDS,
  MAX_WORD_LENGTH,
  MIN_WORD_LENGTH
};
