'use strict';

const TATWEEL = /\u0640/g;
const DIACRITICS = /[\u064B-\u0652\u0670\u06D6-\u06ED]/g;
const ALEF_VARIANTS = /[\u0622\u0623\u0625\u0671]/g;
const ALEF_MAQSURA = /\u0649/g;

/**
 * Normalise an Arabic word for comparison: strips tatweel and diacritics,
 * unifies alef variants to bare alef and alef maqsura to ya.
 * @param {string} word
 * @returns {string}
 */
function normalize(word) {
  return String(word)
    .replace(TATWEEL, '')
    .replace(DIACRITICS, '')
    .replace(ALEF_VARIANTS, '\u0627')
    .replace(ALEF_MAQSURA, '\u064A')
    .trim();
}

module.exports = { normalize };
