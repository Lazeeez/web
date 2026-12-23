// The Japanese text of the four long project pages. Section ids and table figures come from the
// English data. The build stops if an entry, a paragraph or a table row has no Japanese text.
import { deep } from '../../deep';
import { projects, type Project, type Table } from '../../projects';
import { stories, type Section } from '../../stories';
import { portfolioJa } from '../portfolio';
import { allfather } from './allfather';
import { epzero } from './epzero';
import { khonsu } from './khonsu';
import { maat } from './maat';
import type { Detail, TableWords } from './types';

function localize(project: Project, words: Detail) {
  const { slug } = project;
  const pair = <A, B>(name: string, source: A[], text: B[]): [A, B][] => {
    if (source.length !== text.length) throw new Error(`Japanese ${slug}: ${name} has ${text.length} entries, not ${source.length}`);
    return source.map((item, i) => [item, text[i]]);
  };
  const sections = (name: string, source: Section[], text: Detail['how']) => pair(name, source, text).map(([item, part]) => {
    pair(part.title, item.paragraphs, part.paragraphs);
    return { ...item, ...part };
  });
  const tables = (name: string, source: Table[], text: TableWords[]) => pair(name, source, text).map(([table, { title, note, columns, first, cells, rows }]) => {
    pair(title + ' columns', table.columns, columns);
    if (!note !== !table.note) throw new Error(`Japanese ${slug}: the note of ${title}`);
    if (rows) pair(title, table.rows, rows).forEach(([a, b]) => pair(title, a, b));
    if (first) pair(title, table.rows, first);
    return { ...table, title, note, columns, rows: rows ?? table.rows.map((row, i) => row.map((cell, j) => (j === 0 && first?.[i]) || (cells?.[cell] ?? cell))) };
  });
  const story = stories[slug];
  const more = deep[slug];
  for (const key of ['idea', 'built', 'achieved'] as const) pair<unknown, unknown>(key, story[key], words[key]);
  for (const key of ['rejected', 'broke'] as const) pair<unknown, unknown>(key, more[key], words[key]);
  pair('caveats', project.caveats, words.caveats);
  const card = portfolioJa.find((item) => item.slug === slug) as Project;
  return {
    title: words.title,
    description: words.description,
    question: words.question,
    project: { ...card, results: tables('results', project.results, words.results), caveats: words.caveats },
    story: { ...story, summary: words.summary, idea: words.idea, exhibitIntro: words.exhibitIntro, built: words.built, achieved: words.achieved, how: sections('how', story.how, words.how) },
    more: { ...more, how: sections('more', more.how, words.moreHow), tables: tables('tables', more.tables, words.tables), rejectedTitle: words.rejectedTitle, rejectedIntro: words.rejectedIntro, rejected: words.rejected, broke: words.broke },
  };
}

const texts: Record<Project['slug'], Detail> = { epzero, allfather, khonsu, maat };
export const details = Object.fromEntries(projects.map((project) => [project.slug, localize(project, texts[project.slug])])) as Record<Project['slug'], ReturnType<typeof localize>>;
