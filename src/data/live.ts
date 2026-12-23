// Allfather's nightly accuracy. Each build reads the latest published summary; if GitHub can't be
// reached or the file has changed shape, the saved copy (allfather-live.json) is used. Every number
// is shown with its dates, so an old build is old but never wrong.
import saved from './allfather-live.json' with { type: 'json' };

const SOURCE = 'https://raw.githubusercontent.com/Lazeeez/Allfather/main/results/live/summary.json';

interface Group {
  bugs: number;
  projects: number;
  function: { 'hit@10': number };
  file: { 'hit@10': number };
  merged: string[];
}
interface Summary {
  generated: string;
  all_time: Group;
  all_time_new_projects: Group;
  all_time_trained_projects: Group;
}

const share = (x: unknown) => typeof x === 'number' && x > 0 && x <= 1;
const validGroup = (g?: Group) =>
  !!g && g.bugs > 0 && g.projects > 0 && share(g.function?.['hit@10']) && share(g.file?.['hit@10']) &&
  g.merged?.length === 2 && g.merged.every((day) => /^\d{4}-\d\d-\d\d$/.test(day));

export function usable(s?: Partial<Summary>): s is Summary {
  return (
    !!s && !Number.isNaN(Date.parse(s.generated ?? '')) &&
    validGroup(s.all_time) && validGroup(s.all_time_new_projects) && validGroup(s.all_time_trained_projects) &&
    s.all_time!.bugs >= saved.all_time.bugs // the count only grows
  );
}

async function load(): Promise<Summary> {
  try {
    const response = await fetch(SOURCE, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const latest = await response.json();
    if (!usable(latest)) throw new Error('unexpected contents');
    return latest;
  } catch (error) {
    console.warn(`[live] using the saved Allfather numbers from ${saved.generated.slice(0, 10)}: ${(error as Error).message}`);
    return saved as Summary;
  }
}

const summary = await load();
const percent = (x: number) => `${(100 * x).toFixed(1)}%`;
const count = (n: number) => n.toLocaleString('en-US');
const day = (iso: string, year: boolean) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC', ...(year && { year: 'numeric' }) });
const row = (name: string, g: Group) => [name, count(g.bugs), percent(g.function['hit@10']), percent(g.file['hit@10'])];
const all = summary.all_time;
const [first, last] = all.merged;

export const allfatherLive = {
  // For the Japanese pages, which write the dates their own way.
  raw: { first, last, hit10: percent(all.function['hit@10']) },
  bugs: count(all.bugs),
  projects: all.projects,
  through: day(last, false),
  dates: `Bugs fixed from ${day(first, first.slice(0, 4) !== last.slice(0, 4))} to ${day(last, true)}.`,
  rows: [
    row(`All, from ${all.projects} projects`, all),
    row('Projects the rankers never trained on', summary.all_time_new_projects),
    row('Projects the rankers trained on', summary.all_time_trained_projects),
  ],
  sentence: `Nightly evaluation through ${day(last, true)}, ${percent(all.function['hit@10'])} on ${count(all.bugs)} bugs from ${all.projects} projects since mid-October.`,
};
