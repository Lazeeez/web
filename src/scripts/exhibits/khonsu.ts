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
  const verdict = q<HTMLElement>('[data-verdict]');
  async function download(file: string) {
    const response = await fetch(`/data/khonsu/${file}`, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Recording request failed (${response.status})`);
    return response;
  }
  const samples: Sample[] = await download('index.json').then((r) => r.json()).catch((error) => {
    root.classList.add('failed');
    verdict.classList.add('bad');
    verdict.textContent = t('Could not load recordings. Reload to retry.', '記録を読み込めません。再読み込みしてください。');
    root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) => (b.disabled = true));
    throw error;
  });
  if (ja) for (const s of samples) {
    const jp = JAPANESE[s.file];
    if (jp) Object.assign(s, { title: jp.title, summary: jp.summary, story: Object.entries(jp.story).map(([call, text]) => ({ call: Number(call), text })) });
  }
  let worker: Worker | undefined;
  let seq = 0;
  // Only one operation runs at a time, so a reply always belongs to the active recording.
  const ask = (message: object) =>
    new Promise<any>((resolve, reject) => {
      worker ??= new Worker(new URL('./khonsu.worker.ts', import.meta.url), { type: 'module' });
      const id = ++seq;
      const timer = window.setTimeout(() => reject(new Error('Kernel timed out')), 30000);
      worker.onerror = worker.onmessageerror = () => {
        clearTimeout(timer);
        reject(new Error('Kernel failed'));
      };
      worker.onmessage = ({ data }) => {
        if (data.seq !== id) return;
        clearTimeout(timer);
        if (data.error) reject(new Error(data.error));
        else resolve(data.value);
      };
      worker.postMessage({ seq: id, ...message });
    });

  const list = q<HTMLElement>('[data-calls]');
  const pane = q<HTMLElement>('[data-pane]');
  const story = q<HTMLElement>('[data-story]');
  const tabs = q<HTMLElement>('[data-tabs]');
  const log = q<HTMLElement>('[data-log]');

  let sample = samples[0];
  let original = new Uint8Array();
  let bytes = new Uint8Array();
  let recording: Recording;
  let openHandle: number | null = null;
  let calls: Call[] = [];
  let active = 0;
  let tampered = false;
  let busy = false;

  async function run(action: () => Promise<void>) {
    if (busy) return;
    busy = true;
    const prevFocus = root.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    root.setAttribute('aria-busy', 'true');
    const controls = [...root.querySelectorAll<HTMLButtonElement>('[data-act], [data-tabs] button')];
    controls.forEach((b) => (b.disabled = true));
    try {
      await action();
      root.classList.remove('failed');
    } catch {
      worker?.terminate();
      worker = undefined;
      openHandle = null;
      root.classList.add('failed');
      verdict.classList.add('bad');
      verdict.textContent = t('Could not open the recording. Select a tab to retry.', '記録を開けません。タブを選んで再試行してください。');
      list.replaceChildren();
      pane.replaceChildren();
      story.textContent = '';
    } finally {
      busy = false;
      root.removeAttribute('aria-busy');
      const failed = root.classList.contains('failed');
      q<HTMLElement>('[data-restore]').hidden = !tampered;
      root.querySelectorAll<HTMLButtonElement>('[data-tabs] button').forEach((b) => (b.disabled = false));
      root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) => (b.disabled = failed));
      if (prevFocus && root.contains(prevFocus)) {
        const disabled = 'disabled' in prevFocus && Boolean((prevFocus as HTMLButtonElement).disabled);
        if (!prevFocus.hidden && !disabled) prevFocus.focus({ preventScroll: true });
        else {
          const fallback = root.querySelector<HTMLButtonElement>('[data-act="flip"]:not(:disabled), [data-tabs] button:not(:disabled)');
          fallback?.focus({ preventScroll: true });
        }
      }
    }
  }

  function say(line: string, hot = false) {
    const row = text('li', line, hot ? 'hot' : '');
    log.prepend(row);
    while (log.children.length > 5) log.lastElementChild?.remove();
  }

  function select(index: number) {
    if (!calls.length) return;
    const clamped = Math.max(0, Math.min(index, calls.length - 1));
    active = clamped;
    [...list.children].forEach((row, i) => row.setAttribute('aria-current', String(i === clamped)));
    const call = calls[clamped];
    const view = explain(call);
    pane.replaceChildren(text('p', t(`Call #${clamped} · ${view.kind}`, `${clamped}番目の呼び出し・${view.kind === 'tool' ? 'ツール' : 'AIモデル'}`), 'kh-kind'), text('h4', view.title));
    for (const [label, value] of view.lines) pane.append(text('p', label, 'kh-label'), text('pre', value));
    const note = sample.story.filter((s) => s.call <= clamped).at(-1);
    story.textContent = note?.text ?? sample.summary;
  }

  async function open(bytesToLoad: Uint8Array, note?: string) {
    const prev = openHandle;
    recording = await ask({ op: 'load', bytes: bytesToLoad });
    openHandle = recording.handle;
    if (prev !== null && prev !== openHandle) {
      await ask({ op: 'close', handle: prev }).catch(() => {});
    }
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
    else {
      pane.replaceChildren();
      story.textContent = '';
    }
    const ok = recording.chain_ok && !recording.recovery;
    verdict.classList.toggle('bad', !ok);
    verdict.textContent = ok
      ? t(`Verified: ${recording.frames} frames, hash chain intact`, `検証済み：${recording.frames}個の記録に改ざんなし`)
      : t(`Rejected: ${recording.recovery}. Kept the ${calls.length} calls before it.`, `破損を検出：それより前の${calls.length}件だけを使用（${recording.recovery}）`);
    if (note) say(note, !ok);
  }

  async function choose(next: Sample) {
    sample = next;
    original = new Uint8Array(await (await download(next.file)).arrayBuffer());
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
    tab.addEventListener('click', () => run(() => choose(s)));
    tabs.append(tab);
  }

  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (button) void run(() => act(button));
  });

  async function act(button: HTMLElement) {
    if (button.dataset.act === 'flip') {
      bytes = original.slice();
      const position = Math.floor(bytes.length * (0.15 + Math.random() * 0.7));
      const bit = Math.floor(Math.random() * 8);
      bytes[position] ^= 1 << bit;
      tampered = true;
      await open(bytes);
      say(
        t(
          `Flipped bit ${bit} of byte ${position.toLocaleString('en-US')}. Kernel result: ${recording.recovery || 'no integrity failure'}`,
          `${position.toLocaleString('en-US')}バイト目のビット${bit}を変更しました。判定：${recording.recovery ? `破損を検出（${recording.recovery}）` : '問題なし'}`,
        ),
        Boolean(recording.recovery),
      );
    } else if (button.dataset.act === 'restore') {
      bytes = original.slice();
      tampered = false;
      await open(bytes, t('Restored the original bytes', '元の記録に戻しました'));
    } else if (button.dataset.act === 'rerun') {
      const other = samples.find((s) => s.file === 'coding-agent-again.khn')!;
      const base = samples.find((s) => s.file === 'coding-agent.khn')!;
      if (sample !== base || tampered) await choose(base);
      const second = await ask({ op: 'load', bytes: new Uint8Array(await (await download(other.file)).arrayBuffer()) });
      try {
        const diff = await ask({ op: 'diff', a: recording.handle, b: second.handle });
        select(diff.first_divergence);
        say(t(`Same agent, same task, run twice: first divergence at call #${diff.first_divergence}. ${diff.a_calls} calls against ${diff.b_calls}.`, `同じAIに同じ作業を2回させた比較：${diff.first_divergence}番目の呼び出しから違う動きになりました（${diff.a_calls}回と${diff.b_calls}回）`), true);
      } finally {
        await ask({ op: 'close', handle: second.handle }).catch(() => {});
      }
    }
  }

  await run(() => choose(samples[0]));
}
