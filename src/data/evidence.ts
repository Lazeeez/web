// Read the same checked-in reports as the demos, only when building the site or résumés.
import bugs from '../../public/data/allfather/bugs.json' with { type: 'json' };
import runsData from '../../public/data/maat/runs.json' with { type: 'json' };

type Evaluation = {
  stages: { key: string; hit10: number }[];
  bugs: { ranks: (number | null)[] }[];
};

const evaluation: Evaluation = bugs;
function hits(key: string) {
  const index = evaluation.stages.findIndex(stage => stage.key === key);
  const count = evaluation.bugs.filter(({ ranks }) => {
    const rank = ranks[index];
    return rank != null && rank > 0 && rank <= 10;
  }).length;
  if (evaluation.stages[index]?.hit10 !== count) throw new Error(`Check Allfather results for ${key}`);
  return count;
}

export const lite = {
  total: evaluation.bugs.length,
  baseline: hits('bm25-naive'),
  final: hits('ltr-ce-notests'),
};

const reports = runsData;
// The deliberately broken verifier control is separate. Count original requests to
// move funds, excluding setup operations and repeated HTTP attempts.
const runs = reports.filter(run => run.name !== 'planted-bug');
let attempts = 0;
for (const run of runs) {
  const count = Number(run.load['Money-moving intents']);
  if (!Number.isSafeInteger(count) || count <= 0 || run.verdict !== 'PASS'
    || run.checks['wallets that differ from their outcomes'] !== '0'
    || run.checks['reconciliation mismatches'] !== '0') {
    throw new Error(`Check Maat audit for ${run.name}`);
  }
  attempts += count;
}
if (!runs.length) throw new Error('Missing Maat load tests');
export const audit = { runs: runs.length, attempts: attempts.toLocaleString('en-US') };
