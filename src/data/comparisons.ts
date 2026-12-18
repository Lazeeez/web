import bugs from '../../public/data/allfather/bugs.json' with { type: 'json' };
import audits from '../../public/data/maat/runs.json' with { type: 'json' };
import type { Project } from './projects';

interface Sample {
  label: string;
  caption: string;
  values: number[];
  ceiling?: number;
}

interface Comparison {
  name: string;
  rows: string[];
  samples: Sample[];
}

// Resolve the homepage charts at build time from the case study tables and
// saved runs. Only the short sets of plotted numbers go to the browser.
export function comparison(project: Project): Comparison {
  switch (project.slug) {
    case 'epzero':
      return {
        name: 'Search dataset',
        rows: ['Epzero', 'hnswlib', 'FAISS HNSW'],
        samples: ['GIST', 'COCO', 'GooAQ'].map(label => {
          const row = project.results[0].rows.find(row => row[0] === label + ', 10')!;
          return {
            label, caption: 'Queries/s · 10 neighbors · 95% recall floor',
            values: [row[1], row[4], row[5]].map(n => Number(n.replaceAll(',', ''))),
          };
        }),
      };
    case 'allfather':
      return {
        name: 'Bug localization cutoff',
        rows: ['Reranker', 'Hybrid search', 'BM25'],
        samples: (['hit10', 'hit1'] as const).map(key => ({
          label: key === 'hit10' ? 'Top 10' : 'Top 1',
          caption: 'Bugs with a matching function out of ' + bugs.bugs.length,
          ceiling: bugs.bugs.length,
          values: ['ltr-ce-notests', 'hybrid-notests', 'bm25-naive'].map(id => bugs.stages.find(s => s.key === id)![key]),
        })),
      };
    case 'khonsu':
      return {
        name: 'Recording metric',
        rows: ['Khonsu', 'vcrpy'],
        samples: [
          { label: 'Replay', caption: 'Median replay time in ms · lower is faster', test: 'vcrpy: replay p50' },
          { label: 'Size', caption: 'Recording size in KiB · lower is smaller', test: 'vcrpy: recording size' },
          { label: 'Crash', caption: 'Calls saved after a forced stop at call 30', test: 'vcrpy: calls kept after kill -9 at call 30' },
        ].map(({ label, caption, test }) => ({
          label, caption, values: project.results[1].rows.find(row => row[0] === test)!.slice(1).map(parseFloat),
        })),
      };
    case 'maat':
      return {
        name: 'Payment fault test',
        rows: ['Correct balance', 'Wrong balance'],
        samples: [
          { label: 'Ledger crash', id: 'chaos-ledger-kill' },
          { label: 'Planted bug', id: 'planted-bug' },
        ].map(({ label, id }) => {
          const { checks } = audits.find(r => r.name === id)!;
          const ceiling = Number(checks['wallets checked']);
          const wrong = Number(checks['wallets that differ from their outcomes']);
          return {
            label, ceiling, values: [ceiling - wrong, wrong],
            caption: id === 'planted-bug' ? 'Wallets after retries bypassed duplicate checks' : 'Wallets after two ledger crashes and recovery',
          };
        }),
      };
  }
}
