import type { Category } from './index';

export interface WordEntry {
  word: string;
  categories: Category[];
  subcategories: string[];
}

declare const words: WordEntry[];
export default words;
