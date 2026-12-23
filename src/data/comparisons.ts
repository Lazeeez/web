import bugs from '../../public/data/allfather/bugs.json' with { type: 'json' };
import audits from '../../public/data/maat/runs.json' with { type: 'json' };
import { benchmark, projects, type Project } from './projects';
import type { pro } from './portfolio';

function series(project: Project, key: string, rowName: string, columns: string[]) {
  const table = benchmark(project, key, ...columns);
  const row = table.rows.find(r => r[0] === rowName);
  if (!row) throw Error(`Missing ${project.name} row for ${rowName}`);
  return columns.map(c => parseFloat(row[table.columns.indexOf(c)].replaceAll(',', '')));
}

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
type Pick = (en: string, ja: string) => string;
export function comparison(project: Project | typeof pro, t: Pick): Comparison {
  switch (project.slug) {
    case 'epzero-pro': {
      const source = projects.find(p => p.slug === 'epzero')!;
      return {
        name: t('Compare datasets', 'データを選ぶ'),
        rows: ['Pro 1.4 4-bit', t('OSS 1.3 auto', 'OSS 1.3'), 'Glass'],
        samples: ['GIST', 'COCO', 'GooAQ'].map(label => ({
          label, caption: t('Queries/s · 100 neighbors · 95% recall floor', '1秒間の検索件数・上位100件・再現率95%以上'),
          values: series(source, 'Dataset, k', label + ', 100', ['Pro 4-bit', 'OSS auto', 'Glass']),
        })),
      };
    }
    case 'epzero':
      return {
        name: t('Search dataset', 'データを選ぶ'),
        rows: ['Epzero', 'hnswlib', 'FAISS HNSW'],
        samples: ['GIST', 'COCO', 'GooAQ'].map(label => {
          return {
            label, caption: t('OSS 1.3 · queries/s · 10 neighbors · 95% recall floor', 'OSS 1.3・1秒間の検索件数・上位10件・再現率95%以上'),
            values: series(project, 'Dataset, k', label + ', 10', ['OSS auto', 'hnswlib', 'FAISS HNSW']),
          };
        }),
      };
    case 'allfather':
      return {
        name: t('Bug localization cutoff', '順位を選ぶ'),
        rows: [t('Reranker', 'Allfather'), t('Hybrid search', '意味＋語句'), t('BM25', '語句だけ')],
        samples: (['hit10', 'hit1'] as const).map(key => ({
          label: key === 'hit10' ? t('Top 10', '10位以内') : t('Top 1', '1位'),
          caption: t('Bugs with a matching function out of ' + bugs.bugs.length, `正しい関数を示せたバグの数（全${bugs.bugs.length}件）`),
          ceiling: bugs.bugs.length,
          values: ['ltr-ce-notests', 'hybrid-notests', 'bm25-naive'].map(id => bugs.stages.find(s => s.key === id)![key]),
        })),
      };
    case 'khonsu':
      return {
        name: t('Recording metric', '項目を選ぶ'),
        rows: ['Khonsu', 'vcrpy'],
        samples: [
          { label: t('Replay', '再生時間'), caption: t('Median replay time in ms · lower is faster', '1回の再生にかかる時間（ミリ秒）・短いほど速い'), test: 'vcrpy: replay p50' },
          { label: t('Size', '容量'), caption: t('Recording size in KiB · lower is smaller', '記録ファイルの大きさ（KiB）・小さいほど良い'), test: 'vcrpy: recording size' },
          { label: t('Crash', '強制終了'), caption: t('Calls saved after a forced stop at call 30', '30回目で強制終了した後に残る記録の数'), test: 'vcrpy: calls kept after kill -9 at call 30' },
        ].map(({ label, caption, test }) => ({
          label, caption, values: series(project, 'Comparison', test, ['Khonsu', 'Other']),
        })),
      };
    case 'maat':
      return {
        name: t('Payment fault test', '試験を選ぶ'),
        rows: [t('Correct balance', '正しい残高'), t('Wrong balance', '誤った残高')],
        samples: [
          { label: t('Ledger crash', '台帳を停止'), id: 'chaos-ledger-kill' },
          { label: t('Planted bug', 'わざと不具合'), id: 'planted-bug' },
        ].map(({ label, id }) => {
          const { checks } = audits.find(r => r.name === id)!;
          const ceiling = Number(checks['wallets checked']);
          const wrong = Number(checks['wallets that differ from their outcomes']);
          return {
            label, ceiling, values: [ceiling - wrong, wrong],
            caption: id === 'planted-bug' ? t('Wallets after retries bypassed duplicate checks', '重複の確認を無効にした後の、利用者の残高') : t('Wallets after two ledger crashes and recovery', '台帳を2回止めて復旧した後の、利用者の残高'),
          };
        }),
      };
  }
}
