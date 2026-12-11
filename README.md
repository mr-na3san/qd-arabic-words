# qd-arabic-words

Random Arabic words for Node.js: a clean list of 2002 modern standard Arabic words with
categories, filters, deterministic seeding, a synchronous and an asynchronous API, and a CLI.

Built for the Quantum Developers community.

## Install

```bash
npm install qd-arabic-words
```

No runtime dependencies. Node.js 18 or newer.

## Quick start

```js
const { QGenerate, QGenerateSync } = require('qd-arabic-words');

// one random word
console.log(QGenerateSync()); // 'كتاب'

// three distinct words
console.log(QGenerateSync(3)); // [ 'شمس', 'بحر', 'جبل' ]

// the async API returns the same shapes
QGenerate(3).then(words => console.log(words));
```

From ESM:

```js
import { QGenerateSync } from 'qd-arabic-words';

console.log(QGenerateSync({ num: 2, category: 'verbs', seed: 42 }));
```

## API

### `QGenerate(options)` / `QGenerateSync(options)`

Both accept the same options and return the same shapes. `QGenerate` returns a promise,
`QGenerateSync` returns the value directly.

`options` is either a number (how many words) or an object:

| Option | Type | Description |
| --- | --- | --- |
| `num` | number | How many words to return. Omit for a single word. Max 100. |
| `category` | string | One category: `nouns`, `verbs`, `adjectives`, `abstract`, `technology`. |
| `categories` | string \| string[] | One or more categories. |
| `length` | number | Exact word length in letters. |
| `minLength` | number | Minimum word length (2 or more). |
| `maxLength` | number | Maximum word length. |
| `startsWith` | string | Word must start with these letters. |
| `endsWith` | string | Word must end with these letters. |
| `contains` | string | Word must contain these letters. |
| `exclude` | string[] | Words to skip, compared after normalisation. |
| `join` | string | Join the words into one string. |
| `array` | boolean | Always return an array, even when `join` is set. |
| `seed` | string \| number | Deterministic output: the same seed gives the same words. |
| `allowRepeat` | boolean | Allow the same word more than once. Off by default. |

Return shapes:

- no `num`: a single string.
- `num` given: an array of distinct words.
- `join` given: one string. Add `array: true` to get the array instead.
- `array: true` on its own: a one-element array.

```js
QGenerateSync();                                    // 'مدرسة'
QGenerateSync(4);                                   // [ 'قلم', 'باب', 'نهر', 'ضوء' ]
QGenerateSync({ num: 3, join: ' - ' });             // 'شمس - بحر - جبل'
QGenerateSync({ num: 3, join: ' - ', array: true });// [ 'شمس', 'بحر', 'جبل' ]
```

### `QCategories(detailed)`

Returns every category with its word count. With `true` it also returns the total and the
subcategory counts.

```js
QCategories();
// { nouns: 1178, verbs: 315, adjectives: 261, abstract: 187, technology: 220 }

QCategories(true);
// { total: 2002, categories: {...}, subcategories: { nature: 138, animals: 70, ... } }
```

A word can sit in more than one category, so the counts can add up to more than the total.

### `QInfo(word)`

Word details, or `null` when the word is not in the list.

```js
QInfo('كتاب');
// {
//   word: 'كتاب',
//   length: 4,
//   letters: [ 'ك', 'ت', 'ا', 'ب' ],
//   categories: [ 'nouns' ],
//   subcategories: [ 'tools' ]
// }
```

### `QNormalize(word)`

The comparison form used by dedupe and the text filters: strips diacritics and tatweel,
unifies alef variants and alef maqsura.

```js
QNormalize('أَرْض');     // 'ارض'
QNormalize('مُسْتَشْفَى'); // 'مستشفي'
```

### `totalWords`

The size of the dataset: `2002`.

## Filtering

Filters run before sampling, so every returned word matches all of them.

```js
// by category
QGenerateSync({ num: 3, category: 'verbs' });
QGenerateSync({ num: 3, categories: ['nouns', 'technology'] });

// by length
QGenerateSync({ length: 4 });                  // exactly four letters
QGenerateSync({ num: 5, minLength: 5, maxLength: 6 });

// by letters (compared after normalisation, so 'ا' matches 'أ')
QGenerateSync({ num: 5, startsWith: 'ك' });
QGenerateSync({ num: 5, endsWith: 'ة' });
QGenerateSync({ num: 5, contains: 'كت' });

// skip words you already used
const used = QGenerateSync(5);
QGenerateSync({ num: 5, exclude: used });

// everything at once
QGenerateSync({
  num: 5,
  categories: ['nouns'],
  startsWith: 'م',
  minLength: 4,
  maxLength: 6,
  seed: 'round-1'
});
```

If nothing matches, or if you ask for more distinct words than the filtered pool holds,
the call throws with the criteria in the message.

## No repeats

Words are distinct by default. Pass `allowRepeat: true` to sample with replacement.

```js
QGenerateSync({ num: 20, length: 2 });                        // 20 different words
QGenerateSync({ num: 20, length: 2, allowRepeat: true });     // repeats allowed
```

## Seeded mode

The same seed and the same options always give the same words, in both APIs. Useful for
tests, games and reproducible examples.

```js
QGenerateSync({ num: 5, seed: 12345 }); // always the same five words
QGenerateSync({ num: 5, seed: 'daily-puzzle' });
```

## CLI

```bash
npx qd-arabic-words 5 --category verbs
npx qd-arabic-words 3 --min-length 4 --seed 42
npx qd-arabic-words 4 --starts-with ك --join ', '
npx qd-arabic-words 5 --category nouns,technology --json
npx qd-arabic-words --list-categories
npx qd-arabic-words --info كتاب
npx qd-arabic-words --help
```

Flags: `-n/--num`, `-c/--category`, `--length`, `--min-length`, `--max-length`,
`--starts-with`, `--ends-with`, `--contains`, `--exclude`, `--join`, `--seed`, `--array`,
`--repeat`, `--json`, `-l/--list-categories`, `-i/--info`, `-h/--help`, `-v/--version`.

## The dataset

`src/words.js` holds 2002 words, each with a category and a subcategory:

```js
{ word: 'شمس', categories: ['nouns'], subcategories: ['nature'] }
```

| Category | Words |
| --- | --- |
| nouns | 1178 |
| verbs | 315 |
| adjectives | 261 |
| abstract | 187 |
| technology | 220 |
| **total** | **2002** |

Nouns carry subcategories: nature, animals, food, places, body, time, tools, professions,
things, feelings, science, art, sport, education, transport.

### Validation

`data/validate.js` is the quality gate. It checks that every entry is Arabic script only
(no Latin letters, no transliteration), has no diacritics or tatweel, is 2 to 20 letters
long, carries a category and a subcategory, and is unique after normalisation. It prints
the count per category and per subcategory plus the total, and exits non-zero on any
problem.

```bash
npm run validate
```

### Rebuilding the list

The raw lists live in `data/raw/*.txt`, one word per line. `data/build.js` merges them,
normalises, removes duplicates and writes `src/words.js`.

```bash
npm run build
npm run validate
```

## Tests

```bash
npm test
```

62 tests on `node:test` cover the generator, every filter, categories, seeding
determinism, no-repeat sampling, the dataset validation and the error paths. GitHub Actions
runs them on Node 18, 20 and 22, and runs the dataset validation before the tests.

## Project layout

```
src/index.js       public API
src/generator.js   filtering, sampling, seeding
src/words.js       generated dataset
src/normalize.js   normalisation used by dedupe and filters
bin/cli.js         command line interface
types/             TypeScript declarations
data/raw/          raw word lists, one word per line
data/build.js      merges and dedupes the raw lists
data/validate.js   dataset quality gate
test/              node:test suite
```

## License

MIT. See [LICENSE](LICENSE).

## Our Community

To inquire about the package and get help with every part of it, you can visit
[our server](https://discord.gg/qVyPy42uHg) on Discord.
