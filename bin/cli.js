#!/usr/bin/env node
'use strict';

const path = require('path');
const { QGenerateSync, QCategories, QInfo, totalWords } = require('../src');

const HELP = `qd-arabic-words - random Arabic words

Usage:
  qd-arabic-words [count] [options]

Options:
  -n, --num <count>       number of words (default 1)
  -c, --category <name>   filter by category (repeatable, comma separated allowed)
      --length <n>        exact word length
      --min-length <n>    minimum word length
      --max-length <n>    maximum word length
      --starts-with <s>   word must start with these letters
      --ends-with <s>     word must end with these letters
      --contains <s>      word must contain these letters
      --exclude <list>    comma separated words to skip
      --join <text>       join the words into one string
      --seed <value>      deterministic output for the same seed
      --array             always print a JSON array
      --repeat            allow the same word more than once
      --json              print JSON
  -l, --list-categories   list categories with counts
  -i, --info <word>       show length, letters and categories of a word
  -h, --help              show this help
  -v, --version           show the version

Examples:
  qd-arabic-words 5 --category verbs
  qd-arabic-words 3 --category nouns --min-length 4 --seed 42
  qd-arabic-words 4 --starts-with ك --join ', '
  qd-arabic-words --list-categories
`;

function fail(message) {
  process.stderr.write(message + '\n');
  process.exitCode = 1;
}

function parseArgs(argv) {
  const options = {};
  let count;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`Missing value for ${arg}`);
      return value;
    };

    switch (arg) {
      case '-h':
      case '--help':
        options.help = true;
        break;
      case '-v':
      case '--version':
        options.version = true;
        break;
      case '-l':
      case '--list-categories':
        options.list = true;
        break;
      case '-i':
      case '--info':
        options.info = next();
        break;
      case '-n':
      case '--num':
        count = Number(next());
        break;
      case '-c':
      case '--category':
        options.categories = (options.categories || []).concat(
          next().split(',').map(value => value.trim()).filter(Boolean)
        );
        break;
      case '--length':
        options.length = Number(next());
        break;
      case '--min-length':
        options.minLength = Number(next());
        break;
      case '--max-length':
        options.maxLength = Number(next());
        break;
      case '--starts-with':
        options.startsWith = next();
        break;
      case '--ends-with':
        options.endsWith = next();
        break;
      case '--contains':
        options.contains = next();
        break;
      case '--exclude':
        options.exclude = next().split(',').map(value => value.trim()).filter(Boolean);
        break;
      case '--join':
        options.join = next();
        break;
      case '--seed':
        options.seed = next();
        break;
      case '--array':
        options.array = true;
        break;
      case '--repeat':
        options.allowRepeat = true;
        break;
      case '--json':
        options.json = true;
        break;
      default:
        if (/^\d+$/.test(arg) && count === undefined) {
          count = Number(arg);
        } else {
          throw new Error(`Unknown option: ${arg}`);
        }
    }
  }

  if (count !== undefined) options.num = count;
  return options;
}

function print(value, asJson) {
  if (asJson) {
    process.stdout.write(JSON.stringify(value) + '\n');
    return;
  }
  if (Array.isArray(value)) {
    process.stdout.write(value.join('\n') + '\n');
    return;
  }
  if (value !== null && typeof value === 'object') {
    process.stdout.write(JSON.stringify(value, null, 2) + '\n');
    return;
  }
  process.stdout.write(String(value) + '\n');
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    fail(error.message);
    return;
  }

  if (options.help) {
    process.stdout.write(HELP);
    return;
  }
  if (options.version) {
    process.stdout.write(require(path.join(__dirname, '..', 'package.json')).version + '\n');
    return;
  }
  if (options.list) {
    print(QCategories(true), options.json);
    return;
  }
  if (options.info !== undefined) {
    const info = QInfo(options.info);
    if (!info) {
      fail(`Word not found: ${options.info}`);
      return;
    }
    print(info, true);
    return;
  }

  const asJson = options.json === true || options.array === true;
  delete options.json;
  delete options.help;
  delete options.version;
  delete options.list;
  delete options.info;

  try {
    const result = QGenerateSync(options);
    if (asJson && typeof result === 'string' && options.join === undefined) {
      print([result], true);
      return;
    }
    print(result, asJson);
  } catch (error) {
    fail(error.message);
  }
}

if (require.main === module) main();

module.exports = { parseArgs, main, totalWords };
