'use strict';

const generator = require('./generator');

/**
 * Generate Arabic words asynchronously.
 * @param {number|object} [options] number of words, or an options object
 * @returns {Promise<string|string[]>}
 */
const QGenerate = async (options) => generator.generate(options);

/**
 * Generate Arabic words synchronously.
 * @param {number|object} [options] number of words, or an options object
 * @returns {string|string[]}
 */
const QGenerateSync = (options) => generator.generate(options);

/**
 * List the available categories with their word counts.
 * @param {boolean} [detailed=false] include total and subcategory counts
 * @returns {object}
 */
const QCategories = (detailed) => generator.listCategories(detailed === true);

/**
 * Look up a word: length, letters and categories.
 * @param {string} word
 * @returns {object|null}
 */
const QInfo = (word) => generator.wordInfo(word);

/**
 * Normalise an Arabic word for comparison.
 * @param {string} word
 * @returns {string}
 */
const QNormalize = (word) => generator.normalize(word);

module.exports = {
  QGenerate,
  QGenerateSync,
  QCategories,
  QInfo,
  QNormalize,
  totalWords: generator.totalWords()
};
