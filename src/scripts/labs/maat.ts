// A small model of Maat's payment path: clients retry, the ledger applies postings, and a
// verifier compares what was charged with what clients actually intended to pay.

interface Intent {
  key: number;
  wallet: number;
  amount: number;
  acknowledged: boolean;
  nextTry: number;
  attempts: number;
}

const WALLETS = ['aiko', 'ren', 'mio', 'sora', 'yuki', 'kai'];
const START = 10_000;
const TICK_MS = 110;

export function mount(root: HTMLElement) {
  root.innerHTML = `
    <div class="lab-top">
      <div>
        <p class="lab-title">Try to lose a yen.</p>
        <p class="lab-note">Payments are flowing through a small model of Maat. Kill things. Then plant the bug and watch the verifier catch it.</p>
      </div>
      <div class="lab-score" data-score><span>¥0</span><small>lost or double-charged</small></div>
    </div>
    <div class="lab-controls" role="group" aria-label="Fault injection">
      <button class="chip" data-act="kill">Kill the ledger</button>
      <button class="chip" data-act="kafka" aria-pressed="false">Freeze Kafka</button>
      <button class="chip" data-act="drop" aria-pressed="false">Lose responses</button>
      <button class="chip" data-act="storm">Retry storm</button>
      <button class="chip chip-danger" data-act="bug" aria-pressed="false">Plant bug: ignore idempotency keys</button>
      <button class="chip" data-act="reset">Reset</button>
    </div>
    <div class="maat-grid">
      <div class="maat-services" data-services></div>
      <div class="maat-wallets" data-wallets></div>
      <ol class="maat-log" data-log aria-live="off"></ol>
    </div>
    <dl class="lab-stats" data-stats></dl>`;

  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const score = q('[data-score]');
  const services = q('[data-services]');
  const wallets = q('[data-wallets]');
  const log = q('[data-log]');
  const stats = q('[data-stats]');

  let balances: number[];
  let applied: Map<number, number>;
  let owners: Map<number, number>;
  let pending: Intent[];
  let outbox: number;
  let settled: number;
  let nextKey: number;
  let tick: number;
  let ledgerDownUntil: number;
  let counts: { intents: number; acked: number; retries: number; replays: number; refused: number; duplicates: number };
  let wrong: number;
  let kafkaFrozen = false;
  let dropping = false;
  let bug = false;

  function reset() {
    balances = WALLETS.map(() => START);
    applied = new Map();
    owners = new Map();
    pending = [];
    outbox = 0;
    settled = 0;
    nextKey = 1;
    tick = 0;
    ledgerDownUntil = 0;
    wrong = 0;
    counts = { intents: 0, acked: 0, retries: 0, replays: 0, refused: 0, duplicates: 0 };
    log.replaceChildren();
    say('stack up, all wallets at ¥10,000');
    render();
  }

  function say(text: string, kind = '') {
    const line = document.createElement('li');
    line.textContent = text;
    if (kind) line.className = kind;
    log.prepend(line);
    while (log.children.length > 7) log.lastElementChild?.remove();
  }

  // Returns true when the client receives an answer.
  function attempt(intent: Intent) {
    if (tick < ledgerDownUntil) return false;
    const seen = applied.has(intent.key);
    if (seen && !bug) {
      counts.replays++;
    } else {
      if (balances[intent.wallet] < intent.amount) {
        counts.refused++;
        return true;
      }
      // One conditional update: the balance can never go below zero.
      balances[intent.wallet] -= intent.amount;
      if (seen) {
        counts.duplicates++;
        wrong += intent.amount;
        say(`key ${intent.key} applied twice: ¥${intent.amount} double-charged`, 'bad');
      }
      applied.set(intent.key, intent.amount);
      owners.set(intent.key, intent.wallet);
      outbox++;
    }
    return !(dropping && Math.random() < 0.4);
  }

  function step() {
    tick++;
    if (tick % 2 === 0 && pending.length < 60) {
      pending.push({
        key: nextKey++,
        wallet: Math.floor(Math.random() * WALLETS.length),
        amount: 100 + Math.floor(Math.random() * 9) * 100,
        acknowledged: false,
        nextTry: tick,
        attempts: 0,
      });
      counts.intents++;
    }
    for (const intent of pending) {
      if (intent.nextTry > tick) continue;
      if (intent.attempts) counts.retries++;
      intent.attempts++;
      if (attempt(intent)) {
        intent.acknowledged = true;
        counts.acked++;
      } else {
        intent.nextTry = tick + 3 + Math.min(intent.attempts * 2, 12);
      }
    }
    pending = pending.filter((intent) => !intent.acknowledged);
    if (!kafkaFrozen && outbox) {
      const sent = Math.min(outbox, 3);
      outbox -= sent;
      settled += sent;
    }
    if (tick === ledgerDownUntil) say('ledger back, retries resume with the same keys', 'good');
    render();
  }

  const lights = ['Ledger', 'Kafka', 'Idempotency', 'Invariant'];
  services.innerHTML = `<ul>${lights.map((name) => `<li><span class="light"></span><span>${name}</span><b></b></li>`).join('')}</ul>`;
  const lightRows = [...services.querySelectorAll('li')];
  wallets.innerHTML = WALLETS.map(
    (name) => `<div class="wallet"><span>@${name}</span><i><b></b></i><span></span></div>`,
  ).join('');
  const walletRows = [...wallets.children].map((row) => ({
    bar: row.querySelector<HTMLElement>('b')!,
    amount: row.lastElementChild as HTMLElement,
  }));
  const statLabels = ['intents', 'in flight', 'retries', 'duplicates stopped', 'outbox lag', 'events settled'];
  stats.innerHTML = statLabels.map((label) => `<div><dt></dt><dd>${label}</dd></div>`).join('');
  const statValues = [...stats.querySelectorAll('dt')];
  const scoreValue = score.querySelector('span')!;

  function write(node: Element, text: string) {
    if (node.textContent !== text) node.textContent = text;
  }

  function render() {
    const total = balances.reduce((a, b) => a + b, 0);
    const paid = [...applied.values()].reduce((a, b) => a + b, 0);
    const balanced = total + paid + wrong === START * WALLETS.length;
    score.classList.toggle('is-bad', wrong > 0);
    write(scoreValue, `¥${wrong.toLocaleString('en-US')}`);

    const down = tick < ledgerDownUntil;
    const states: [string, boolean][] = [
      [down ? 'down' : 'up', !down],
      [kafkaFrozen ? 'frozen' : 'up', !kafkaFrozen],
      [bug ? 'ignored' : 'enforced', !bug],
      [balanced ? 'balanced' : 'broken', balanced],
    ];
    states.forEach(([state, ok], i) => {
      write(lightRows[i].querySelector('b')!, state);
      lightRows[i].querySelector('.light')!.className = `light ${ok ? 'on' : 'off'}`;
    });
    balances.forEach((balance, i) => {
      walletRows[i].bar.style.transform = `scaleX(${balance / START})`;
      write(walletRows[i].amount, `¥${balance.toLocaleString('en-US')}`);
    });
    [counts.intents, pending.length, counts.retries, bug ? 0 : counts.replays, outbox, settled].forEach((value, i) =>
      write(statValues[i], value.toLocaleString('en-US')),
    );
  }

  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
    if (!button) return;
    const press = (on: boolean) => button.setAttribute('aria-pressed', String(on));
    switch (button.dataset.act) {
      case 'kill':
        ledgerDownUntil = tick + 28;
        say('ledger killed mid-traffic', 'warn');
        break;
      case 'kafka':
        kafkaFrozen = !kafkaFrozen;
        press(kafkaFrozen);
        say(kafkaFrozen ? 'Kafka frozen: events wait in the outbox, payments continue' : 'Kafka back: outbox draining', 'warn');
        break;
      case 'drop':
        dropping = !dropping;
        press(dropping);
        say(dropping ? 'losing 40% of responses after the write' : 'responses arriving again', 'warn');
        break;
      case 'storm':
        for (const intent of [...applied.keys()].slice(-24)) {
          pending.push({ key: intent, wallet: owners.get(intent)!, amount: applied.get(intent)!, acknowledged: false, nextTry: tick, attempts: 1 });
        }
        say('retry storm: 24 settled intents sent again with their original keys', 'warn');
        break;
      case 'bug':
        bug = !bug;
        press(bug);
        say(bug ? 'keys ignored on retry. The ledger will still balance, so only the verifier can see this' : 'idempotency keys enforced', bug ? 'bad' : 'good');
        break;
      case 'reset':
        reset();
        break;
    }
    render();
  });

  reset();
  return { step, interval: TICK_MS };
}
