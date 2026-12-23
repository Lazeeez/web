import { ja, t } from '../text';

// Exhibit C: a real agent recording opened by the real kernel, with real integrity checks.

interface Story {
  call: number;
  text: string;
}

interface Sample {
  file: string;
  title: string;
  summary: string;
  story: Story[];
}

interface Recording {
  handle: number;
  chain_ok: boolean;
  complete: boolean;
  recovery: string;
  frames: number;
  digest: string;
  parseMs: number;
  calls?: unknown[];
  [key: string]: unknown;
}

type Call = Record<string, any>;

const JAPANESE: Record<string, { title: string; summary: string; story: Record<number, string> }> = {
  'support-agent.khn': {
    title: '返金の問い合わせ対応',
    summary: '届いたランプが壊れていた、というお客様の問い合わせに、AIが4つのツールを使って対応した記録です。返金とメール送信は、実際に外部へ影響する処理です。',
    story: {
      0: 'AIがお客様の連絡を読み、最初に注文A1042を調べると決めました。',
      1: '注文の情報が返りました。89ドルのランプで、9月18日に配達済みです。',
      3: '返金の規則を確認しています。配達から30日以内、または破損の場合は全額返金です。',
      5: '注文と規則を照らし合わせ、返金できると判断しました。',
      6: '決済サービスに89ドルの返金を依頼しました。再生するときは記録した結果を返すだけなので、返金が繰り返されることはありません。',
      8: 'お客様に確認のメールを送りました。これも、再生時には送信されません。',
      10: '最後の返事です。文字が届いた時刻も記録しています。',
    },
  },
  'coding-agent.khn': {
    title: 'コードの作成と修正',
    summary: '数字をローマ数字に変える関数を、AIが作った記録です。テストに失敗し、原因を読んで直すまでの過程が残っています。',
    story: {
      0: '計画を説明しただけで、ツールを使いませんでした。',
      1: '存在しない項目を指定したため、ファイルの作成に失敗しました。',
      3: 'ファイルを作りましたが、中身のない仮の関数です。',
      5: 'テストを実行し、失敗しました。期待した「III」ではなく、空の値が返っています。',
      6: '失敗の内容を読み、正しい処理を書き始めました。ここが転換点です。',
      7: 'コードが修正されました。',
      8: '3つのテストすべてに合格しました。',
      11: '最後に、変更の記録を1行書きました。',
    },
  },
};

function text(tag: string, value: string, className = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

// Turns one recorded exchange into what actually happened, in plain terms.
function explain(call: Call) {
  const request = call.request ?? {};
  const body = call.response?.body ?? {};
  if (request.name) {
    const name = String(request.name).split('.').pop();
    return {
      kind: 'tool',
      title: `${name}()`,
      lines: [
        [t('Arguments', '渡した値'), JSON.stringify(request.args, null, 1)],
        [t('Returned', '返った値'), JSON.stringify(body.result ?? body, null, 1)],
      ],
    };
  }
  const messages = request.messages ?? [];
  const lastUser = [...messages].reverse().find((m: any) => m.role === 'user' || m.role === 'tool');
  const choice = body.choices?.[0]?.message ?? {};
  const tools = (choice.tool_calls ?? []).map((t: any) => `${t.function?.name}(${t.function?.arguments})`).join('\n');
  return {
    kind: 'model',
    title: request.model ?? 'model',
    lines: [
      [t('Model read', 'AIが読んだ内容'), String(lastUser?.content ?? '').slice(0, 420)],
      [t('Model decided', 'AIの判断'), (choice.content || tools || t('(streamed response)', '（順次受信した応答）')).slice(0, 520)],
    ],
  };
}

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const samples: Sample[] = await fetch('/data/khonsu/index.json').then((r) => r.json());
  if (ja) for (const s of samples) {
    const jp = JAPANESE[s.file];
    if (jp) Object.assign(s, { title: jp.title, summary: jp.summary, story: Object.entries(jp.story).map(([call, text]) => ({ call: Number(call), text })) });
  }
  const worker = new Worker(new URL('./khonsu.worker.ts', import.meta.url), { type: 'module' });
  let seq = 0;
  const waiting = new Map<number, (value: any) => void>();
  worker.onmessage = (event) => {
    waiting.get(event.data.seq)?.(event.data.value);
    waiting.delete(event.data.seq);
  };
  const ask = (message: object) =>
    new Promise<any>((resolve) => {
      seq++;
      waiting.set(seq, resolve);
      worker.postMessage({ seq, ...message });
    });

  const list = q<HTMLElement>('[data-calls]');
  const pane = q<HTMLElement>('[data-pane]');
  const story = q<HTMLElement>('[data-story]');
  const verdict = q<HTMLElement>('[data-verdict]');
  const tabs = q<HTMLElement>('[data-tabs]');
  const log = q<HTMLElement>('[data-log]');

  let sample = samples[0];
  let original = new Uint8Array();
  let bytes = new Uint8Array();
  let recording: Recording;
  let calls: Call[] = [];
  let active = 0;
  let tampered = false;

  function say(line: string, hot = false) {
    const row = text('li', line, hot ? 'hot' : '');
    log.prepend(row);
    while (log.children.length > 5) log.lastElementChild?.remove();
  }

  function select(index: number) {
    active = index;
    [...list.children].forEach((row, i) => row.setAttribute('aria-current', String(i === index)));
    const call = calls[index];
    const view = explain(call);
    pane.replaceChildren(text('p', t(`Call #${index} · ${view.kind}`, `${index}番目の呼び出し・${view.kind === 'tool' ? 'ツール' : 'AIモデル'}`), 'kh-kind'), text('h4', view.title));
    for (const [label, value] of view.lines) pane.append(text('p', label, 'kh-label'), text('pre', value));
    const note = sample.story.filter((s) => s.call <= index).at(-1);
    story.textContent = note?.text ?? sample.summary;
  }

  async function open(bytesToLoad: Uint8Array, note?: string) {
    recording = await ask({ op: 'load', bytes: bytesToLoad });
    calls = [];
    for (let i = 0; ; i++) {
      const call: Call = await ask({ op: 'call', handle: recording.handle, index: i });
      if (!call || call.error) break;
      calls.push(call);
    }
    list.replaceChildren(
      ...calls.map((call, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        const view = explain(call);
        button.append(text('span', `#${i}`), text('b', view.title), text('i', t(view.kind, view.kind === 'tool' ? 'ツール' : 'AI')));
        button.addEventListener('click', () => select(i));
        return button;
      }),
    );
    if (calls.length) select(Math.min(active, calls.length - 1));
    const ok = recording.chain_ok && !recording.recovery;
    verdict.classList.toggle('bad', !ok);
    verdict.textContent = ok
      ? t(`Verified: ${recording.frames} frames, hash chain intact`, `検証済み：${recording.frames}個の記録に改ざんなし`)
      : t(`Rejected: ${recording.recovery}. Kept the ${calls.length} calls before it.`, `破損を検出：それより前の${calls.length}件だけを使用（${recording.recovery}）`);
    if (note) say(note, !ok);
  }

  async function choose(next: Sample) {
    sample = next;
    original = new Uint8Array((await fetch(`/data/khonsu/${next.file}`).then((r) => r.arrayBuffer())) as ArrayBuffer);
    bytes = original.slice();
    tampered = false;
    active = 0;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.file === next.file)));
    await open(bytes);
    say(t(`${next.file}: ${original.length.toLocaleString('en-US')} bytes parsed by the kernel in ${recording.parseMs.toFixed(1)} ms`, `${next.file}：${original.length.toLocaleString('en-US')}バイトを${recording.parseMs.toFixed(1)}ミリ秒で解析`));
  }

  for (const s of samples.slice(0, 2)) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'chip';
    tab.dataset.file = s.file;
    tab.textContent = s.title;
    tab.addEventListener('click', () => choose(s));
    tabs.append(tab);
  }

  root.addEventListener('click', async (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!button) return;
    if (button.dataset.act === 'flip') {
      bytes = original.slice();
      const position = Math.floor(bytes.length * (0.15 + Math.random() * 0.7));
      const bit = Math.floor(Math.random() * 8);
      bytes[position] ^= 1 << bit;
      tampered = true;
      await open(bytes, t(`Flipped bit ${bit} of byte ${position.toLocaleString('en-US')}. Kernel says: ${recording?.recovery || 'checking'}`, `${position.toLocaleString('en-US')}バイト目を1bitだけ変更しました`));
      say(t(`Kernel result: ${recording.recovery || 'no integrity failure'}`, `判定：${recording.recovery ? `破損を検出（${recording.recovery}）` : '問題なし'}`), Boolean(recording.recovery));
    } else if (button.dataset.act === 'restore') {
      bytes = original.slice();
      tampered = false;
      await open(bytes, t('Restored the original bytes', '元の記録に戻しました'));
    } else if (button.dataset.act === 'rerun') {
      const other = samples.find((s) => s.file === 'coding-agent-again.khn')!;
      const base = samples.find((s) => s.file === 'coding-agent.khn')!;
      if (sample !== base) await choose(base);
      const second = await ask({ op: 'load', bytes: new Uint8Array((await fetch(`/data/khonsu/${other.file}`).then((r) => r.arrayBuffer())) as ArrayBuffer) });
      const first = await ask({ op: 'load', bytes: original });
      const diff = await ask({ op: 'diff', a: first.handle, b: second.handle });
      select(Math.min(diff.first_divergence, calls.length - 1));
      say(t(`Same agent, same task, run twice: first divergence at call #${diff.first_divergence}. ${diff.a_calls} calls against ${diff.b_calls}.`, `同じAIに同じ作業を2回させた比較：${diff.first_divergence}番目の呼び出しから違う動きになりました（${diff.a_calls}回と${diff.b_calls}回）`), true);
    }
    button.blur();
    q<HTMLElement>('[data-restore]').hidden = !tampered;
  });

  await choose(samples[0]);
}
