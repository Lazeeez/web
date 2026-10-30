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
        ['Arguments', JSON.stringify(request.args, null, 1)],
        ['Returned', JSON.stringify(body.result ?? body, null, 1)],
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
      ['Model read', String(lastUser?.content ?? '').slice(0, 420)],
      ['Model decided', (choice.content || tools || '(streamed response)').slice(0, 520)],
    ],
  };
}

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const samples: Sample[] = await fetch('/data/khonsu/index.json').then((r) => r.json());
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
    pane.replaceChildren(text('p', `Call #${index} · ${view.kind}`, 'kh-kind'), text('h4', view.title));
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
        button.append(text('span', `#${i}`), text('b', view.title), text('i', view.kind));
        button.addEventListener('click', () => select(i));
        return button;
      }),
    );
    if (calls.length) select(Math.min(active, calls.length - 1));
    const ok = recording.chain_ok && !recording.recovery;
    verdict.classList.toggle('bad', !ok);
    verdict.textContent = ok
      ? `Verified: ${recording.frames} frames, hash chain intact`
      : `Rejected: ${recording.recovery}. Kept the ${calls.length} calls before it.`;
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
    say(`${next.file}: ${original.length.toLocaleString('en-US')} bytes parsed by the kernel in ${recording.parseMs.toFixed(1)} ms`);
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
      await open(bytes, `Flipped bit ${bit} of byte ${position.toLocaleString('en-US')}. Kernel says: ${recording?.recovery || 'checking'}`);
      say(`Kernel result: ${recording.recovery || 'no integrity failure'}`, Boolean(recording.recovery));
    } else if (button.dataset.act === 'restore') {
      bytes = original.slice();
      tampered = false;
      await open(bytes, 'Restored the original bytes');
    } else if (button.dataset.act === 'rerun') {
      const other = samples.find((s) => s.file === 'coding-agent-again.khn')!;
      const base = samples.find((s) => s.file === 'coding-agent.khn')!;
      if (sample !== base) await choose(base);
      const second = await ask({ op: 'load', bytes: new Uint8Array((await fetch(`/data/khonsu/${other.file}`).then((r) => r.arrayBuffer())) as ArrayBuffer) });
      const first = await ask({ op: 'load', bytes: original });
      const diff = await ask({ op: 'diff', a: first.handle, b: second.handle });
      select(Math.min(diff.first_divergence, calls.length - 1));
      say(`Same agent, same task, run twice: first divergence at call #${diff.first_divergence}. ${diff.a_calls} calls against ${diff.b_calls}.`, true);
    }
    button.blur();
    q<HTMLElement>('[data-restore]').hidden = !tampered;
  });

  await choose(samples[0]);
}
