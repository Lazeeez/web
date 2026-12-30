import { ja, t } from '../text';

// Exhibit D: prints the audit receipt of any run, from the reports the load tool generated.

interface Run {
  name: string;
  verdict: 'PASS' | 'FAIL';
  stamp: string | null;
  scenario: Record<string, string>;
  load: Record<string, string>;
  checks: Record<string, string>;
  payment: { p50: string; p99: string } | null;
}

const JAPANESE: Record<string, [string, string]> = {
  steady: ['通常の負荷', '障害なし'],
  peak: ['限界を超える負荷', '障害なし'],
  'hot-merchant': ['1店舗に集中', '障害なし'],
  'retry-storm': ['再送が集中', '障害なし'],
  'chaos-ledger-kill': ['台帳を2回停止', '15秒後と40秒後に台帳を強制終了し、5秒後に再開'],
  'chaos-payment-kill': ['決済サービスを停止', '15秒後と40秒後に決済サービスを強制終了し、5秒後に再開'],
  'chaos-merchant-kill': ['加盟店サービスを停止', '15秒後に加盟店サービスを強制終了し、15秒後に再開'],
  'chaos-kafka-pause': ['Kafkaを停止', '15秒後から25秒間、Kafkaを停止'],
  'chaos-dynamodb-pause': ['DynamoDBを停止', '15秒後から12秒間、DynamoDBを停止'],
  'chaos-redis-pause': ['Redisを停止', '15秒後から12秒間、Redisを停止'],
  'chaos-bank-pause': ['銀行を停止', '15秒後から12秒間、銀行を停止'],
  'chaos-tidb-pause': ['データベースを停止', '15秒後から8秒間、TiDBを停止'],
  'chaos-everything': ['6つの障害が続発', '約80秒の間に、台帳、決済サービス、Kafka、銀行、Redisを順に停止'],
  'planted-bug': ['わざと入れた不具合', '再送時に、重複を防ぐ番号を無視する不具合を30秒間試験'],
};
const title = (run: { name: string }) => (ja && JAPANESE[run.name]?.[0]) || TITLES[run.name] || run.name;

const TITLES: Record<string, string> = {
  steady: 'Steady load',
  peak: 'Past saturation',
  'hot-merchant': 'One hot merchant',
  'retry-storm': 'Retry storm',
  'chaos-ledger-kill': 'Ledger killed twice',
  'chaos-payment-kill': 'Payment service killed',
  'chaos-merchant-kill': 'Merchant service killed',
  'chaos-kafka-pause': 'Kafka frozen',
  'chaos-dynamodb-pause': 'DynamoDB frozen',
  'chaos-redis-pause': 'Redis frozen',
  'chaos-bank-pause': 'Bank frozen',
  'chaos-tidb-pause': 'Database frozen',
  'chaos-everything': 'Six faults at once',
  'planted-bug': 'Bug planted on purpose',
};

const CHECKS: [string, string, boolean][] = [
  ['intents issued', t('Payments attempted', '処理を試みた取引'), false],
  ['intents with no known outcome when the load ended', t('Outcome unknown at end of load', '試験直後に結果が不明'), false],
  ['replays that returned a different outcome', t('Replays with a different outcome', '再送で結果が変わった'), true],
  ['wallets checked', t('Wallets audited', '監査した利用者'), false],
  ['wallets that differ from their outcomes', t('Wallets that are wrong', '残高が誤った利用者'), true],
  ['yen left held', t('Yen left held', '確保したままの金額（円）'), true],
  ['ledger invariant violations', t('Ledger invariant violations', '台帳の規則違反'), true],
  ['merchants paid something other than their net', t('Merchants paid wrongly', '支払額が誤った店'), true],
  ['reconciliation mismatches', t('Reconciliation mismatches', '照合の不一致'), true],
  ['yen paid out', t('Yen paid out', '店への支払額（円）'), false],
];

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const list = q<HTMLElement>('[data-runs]');
  const receipt = q<HTMLElement>('[data-receipt]');
  let runs: Run[];
  try {
    const response = await fetch('/data/maat/runs.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    runs = await response.json();
  } catch (error) {
    root.classList.add('failed');
    receipt.classList.add('failed');
    const message = document.createElement('p');
    message.className = 'exhibit-error';
    message.textContent = t('Could not load the audit receipts. Reload to retry.', '監査レシートを読み込めませんでした。再読み込みしてもう一度お試しください。');
    receipt.replaceChildren(message);
    throw error;
  }

  function print(run: Run) {
    list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.name === run.name)));
    receipt.classList.remove('printing');
    void receipt.offsetWidth;
    receipt.classList.add('printing');
    receipt.classList.toggle('failed', run.verdict === 'FAIL');
    const row = (label: string, value: string, bad = false) => {
      const line = document.createElement('div');
      line.className = bad ? 'bad' : '';
      const l = document.createElement('dt');
      l.textContent = label;
      const v = document.createElement('dd');
      v.textContent = value;
      line.append(l, v);
      return line;
    };
    const head = document.createElement('header');
    const brand = document.createElement('p');
    brand.textContent = t('MAAT · AUDIT RECEIPT', 'MAAT・監査レシート');
    const heading = document.createElement('h4');
    heading.textContent = title(run);
    const fault = document.createElement('p');
    fault.textContent = (ja && JAPANESE[run.name]?.[1]) || (run.scenario.Faults ?? 'No faults injected');
    head.append(brand, heading, fault);

    const load = document.createElement('dl');
    if (run.load['Money-moving intents']) load.append(row(t('Achieved rate', '処理の速さ'), run.load['Achieved rate'].replace(' intents/s', t(' intents/s', '件／秒'))));
    if (run.load['HTTP requests']) load.append(row(t('HTTP requests', '通信の回数'), run.load['HTTP requests'].split(' (')[0]));
    const failed = run.load['Requests with no response or a 5xx'];
    if (failed) load.append(row(t('Failed requests', '失敗した通信'), failed.split(' ').slice(1).join(' ').replace(/[()]/g, '') || failed));
    if (run.payment) load.append(row(t('Payment p50 / p99', '応答時間（中央値／99%）'), `${run.payment.p50} / ${run.payment.p99} ms`));

    const checks = document.createElement('dl');
    for (const [key, label, mustBeZero] of CHECKS) {
      const value = run.checks[key];
      if (value === undefined) continue;
      const number = Number(value);
      checks.append(row(label, Number.isFinite(number) ? number.toLocaleString('en-US') : value, mustBeZero && number !== 0));
    }

    const stamp = document.createElement('p');
    stamp.className = 'stamp';
    stamp.textContent = run.verdict === 'PASS' ? t('VERIFIED', '合格') : t('CAUGHT', '検出');
    const foot = document.createElement('p');
    foot.className = 'foot';
    foot.textContent = run.stamp ? t(`Generated by tools/loadtest · ${run.stamp}`, `試験ツールによる自動生成・${run.stamp}`) : t('Verifier check · bug planted to prove the audit can fail', '検証ツールの確認・誤りを見つけられることを証明するための試験');
    receipt.replaceChildren(head, load, checks, stamp, foot);
  }

  runs.forEach((run) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.name = run.name;
    const name = document.createElement('span');
    name.textContent = title(run);
    const state = document.createElement('b');
    state.textContent = run.verdict === 'PASS' ? t('Pass', '合格') : t('Caught', '検出');
    button.append(name, state);
    button.addEventListener('click', () => print(run));
    list.append(button);
  });

  print(runs.find((run) => run.name === 'chaos-ledger-kill')!);
}
