export type Category = 'nouns' | 'verbs' | 'adjectives' | 'abstract' | 'technology';

export interface GenerateOptions {
  /** Number of words to return. Omit for a single word. */
  num?: number;
  /** Filter by one category. */
  category?: Category;
  /** Filter by one or more categories. */
  categories?: Category | Category[];
  /** Exact word length in letters. */
  length?: number;
  /** Minimum word length in letters. */
  minLength?: number;
  /** Maximum word length in letters. */
  maxLength?: number;
  /** Word must start with these letters. */
  startsWith?: string;
  /** Word must end with these letters. */
  endsWith?: string;
  /** Word must contain these letters. */
  contains?: string;
  /** Words to skip (compared after normalisation). */
  exclude?: string[];
  /** Joiner used to return the words as one string. */
  join?: string;
  /** Always return an array, even when `join` is set. */
  array?: boolean;
  /** Seed for deterministic output. */
  seed?: string | number;
  /** Allow the same word to appear more than once. Defaults to false. */
  allowRepeat?: boolean;
}

export interface WordInfo {
  word: string;
  length: number;
  letters: string[];
  categories: Category[];
  subcategories: string[];
}

export interface CategoryReport {
  total: number;
  categories: Record<string, number>;
  subcategories: Record<string, number>;
}

export declare function QGenerate(options: number): Promise<string[]>;
export declare function QGenerate(
  options: { num: number; join: string; array?: false } & GenerateOptions
): Promise<string>;
export declare function QGenerate(
  options: { num: number; array?: boolean } & GenerateOptions
): Promise<string[]>;
export declare function QGenerate(options?: GenerateOptions): Promise<string | string[]>;

export declare function QGenerateSync(options: number): string[];
export declare function QGenerateSync(
  options: { num: number; join: string; array?: false } & GenerateOptions
): string;
export declare function QGenerateSync(
  options: { num: number; array?: boolean } & GenerateOptions
): string[];
export declare function QGenerateSync(options?: GenerateOptions): string | string[];

export declare function QCategories(): Record<Category, number>;
export declare function QCategories(detailed: true): CategoryReport;

export declare function QInfo(word: string): WordInfo | null;
export declare function QNormalize(word: string): string;
export declare const totalWords: number;

declare const api: {
  QGenerate: typeof QGenerate;
  QGenerateSync: typeof QGenerateSync;
  QCategories: typeof QCategories;
  QInfo: typeof QInfo;
  QNormalize: typeof QNormalize;
  totalWords: number;
};

export default api;
