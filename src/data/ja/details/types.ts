import type { Item, Section } from '../../stories';

export interface TableWords {
  title: string;
  note?: string;
  columns: string[];
  // The first column in Japanese. Left out when the names stay as they are.
  first?: string[];
  // Whole cells that need Japanese, for example Pass. Other cells keep the English figures.
  cells?: Record<string, string>;
  // For tables made of sentences.
  rows?: string[][];
}

type Part = Pick<Section, 'title' | 'paragraphs'>;

export interface Detail {
  title: string;
  description: string;
  question: string;
  summary: string;
  idea: string[];
  exhibitIntro: string;
  built: Item[];
  how: Part[];
  achieved: string[];
  moreHow: Part[];
  results: TableWords[];
  tables: TableWords[];
  rejectedTitle: string;
  rejectedIntro: string;
  rejected: { idea: string; result: string; why: string }[];
  broke: Item[];
  caveats: string[];
}
