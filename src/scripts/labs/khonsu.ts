// A small model of Khonsu: a non-deterministic agent is recorded with a workspace snapshot
// and a hash chain, then replayed, forked from any call and verified.

interface Call {
  label: string;
  detail: string;
  files: Record<string, string>;
  root: string;
  chain: string;
}

const BUGGY = 'def is_palindrome(s):\n    return s == s[::-1]';
const TEST = 'assert is_palindrome("Level")\nassert is_palindrome("a man a plan")';
const PATCHES = [
  { name: 'lowercase only', code: 'def is_palindrome(s):\n    s = s.lower()\n    return s == s[::-1]', passed: 1 },
  { name: 'lower, strip spaces', code: 'def is_palindrome(s):\n    s = s.lower().replace(" ", "")\n    return s == s[::-1]', passed: 2 },
  { name: 'filter alphanumerics', code: 'def is_palindrome(s):\n    t = [c.lower() for c in s if c.isalnum()]\n    return t == t[::-1]', passed: 2 },
  { name: 'wrong comparison', code: 'def is_palindrome(s):\n    return s.lower() == s[::-1]', passed: 0 },
];

// FNV-1a. Enough to demonstrate content addressing in a page.
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

function seal(previous: string, label: string, detail: string, files: Record<string, string>): Call {
  const tree = Object.keys(files).sort().map((name) => `${name}:${hash(files[name])}`).join('|');
  const root = hash(tree);
  return { label, detail, files: { ...files }, root, chain: hash(previous + label + detail + root) };
}

// The steps after `from`, each sampled live, as a model would be.
function agent(prefix: Call[]): Call[] {
  const calls = [...prefix];
  const push = (label: string, detail: string, files: Record<string, string>) =>
    calls.push(seal(calls[calls.length - 1]?.chain ?? '0', label, detail, files));
  const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
  let files = calls[calls.length - 1]?.files ?? { 'solution.py': BUGGY, 'test_solution.py': TEST };

  const stepsDone = calls.length;
  if (stepsDone < 1) push('model', pick(['Run the tests first.', 'Check the failing test.', 'Reproduce the failure.']), files);
  if (stepsDone < 2) push('tool: run_tests', '0 passed, 2 failed', files);
  if (stepsDone < 3) push('model', pick(['The comparison is case-sensitive.', 'Input needs normalising.', 'Spaces and case both matter.']), files);
  let patch = PATCHES[0];
  if (stepsDone < 4) {
    patch = pick(PATCHES);
    files = { ...files, 'solution.py': patch.code };
    push('tool: write_file', `solution.py, patch: ${patch.name}`, files);
  } else {
    patch = PATCHES.find((p) => p.code === files['solution.py']) ?? PATCHES[0];
  }
  if (stepsDone < 5) push('tool: run_tests', `${patch.passed} passed, ${2 - patch.passed} failed`, files);
  if (stepsDone < 6) push('model', patch.passed === 2 ? 'All tests pass. Done.' : 'Still failing, but stopping here.', files);
  return calls;
}

function verify(calls: Call[]) {
  let previous = '0';
  for (let i = 0; i < calls.length; i++) {
    const c = calls[i];
    const expected = seal(previous, c.label, c.detail, c.files).chain;
    if (expected !== c.chain) return i;
    previous = c.chain;
  }
  return -1;
}

export function mount(root: HTMLElement) {
  root.innerHTML = `
    <div class="lab-top">
      <div>
        <p class="lab-title">Rewind an agent.</p>
        <p class="lab-note">A scripted agent fixes a bug, sampling a new choice each live run. Scrub to any call, re-run it live, replay it, or fork a new future.</p>
      </div>
      <div class="lab-score" data-verdict><span>recorded</span><small data-summary></small></div>
    </div>
    <div class="khonsu-track">
      <div class="khonsu-dots" data-dots aria-hidden="true"></div>
      <input type="range" min="0" value="0" step="1" data-scrub aria-label="Call number" />
    </div>
    <div class="lab-controls" role="group" aria-label="Recording actions">
      <button class="chip" data-act="live">Run live again</button>
      <button class="chip" data-act="replay">Replay, model off</button>
      <button class="chip" data-act="fork">Fork from this call</button>
      <button class="chip chip-danger" data-act="tamper">Flip a bit</button>
      <button class="chip" data-act="fresh">New recording</button>
    </div>
    <div class="khonsu-grid">
      <div>
        <p class="eyebrow" data-call></p>
        <p class="khonsu-detail" data-detail></p>
        <dl class="khonsu-hash"><div><dt>workspace root</dt><dd data-root></dd></div><div><dt>hash chain</dt><dd data-chain></dd></div></dl>
      </div>
      <pre class="khonsu-file"><code data-file></code></pre>
    </div>`;

  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const scrub = q<HTMLInputElement>('[data-scrub]');
  const verdict = q('[data-verdict]');
  const summary = q('[data-summary]');
  let recording = agent([]);
  let shadow: Call[] | null = null;
  let forkAt = -1;
  let timer = 0;

  function setVerdict(title: string, text: string, kind = '') {
    verdict.querySelector('span')!.textContent = title;
    summary.textContent = text;
    verdict.classList.toggle('is-bad', kind === 'bad');
  }

  function show(index: number) {
    scrub.max = String(recording.length - 1);
    scrub.value = String(index);
    const call = recording[index];
    q('[data-call]').textContent = `Call #${index} · ${call.label}`;
    q('[data-detail]').textContent = call.detail;
    q('[data-root]').textContent = call.root;
    q('[data-chain]').textContent = call.chain;
    q('[data-file]').textContent = call.files['solution.py'];
    const dots = q('[data-dots]');
    dots.replaceChildren(
      ...recording.map((c, i) => {
        const dot = document.createElement('i');
        const differs = shadow && shadow[i] && shadow[i].detail !== c.detail;
        dot.className = [i <= index ? 'done' : '', i === index ? 'now' : '', i >= forkAt && forkAt >= 0 ? 'forked' : '', differs ? 'differs' : ''].join(' ');
        return dot;
      }),
    );
  }

  root.addEventListener('input', () => show(Number(scrub.value)));

  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
    if (!button) return;
    clearInterval(timer);
    const index = Number(scrub.value);
    switch (button.dataset.act) {
      case 'live': {
        shadow = agent([]);
        const first = recording.findIndex((c, i) => shadow![i]?.detail !== c.detail);
        if (first < 0) setVerdict('identical', 'This run happened to match. Run it again.');
        else {
          setVerdict('diverged', `First divergence at call #${first}: same request, different output.`, 'bad');
          show(first);
          return;
        }
        break;
      }
      case 'replay': {
        shadow = null;
        let i = 0;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const finish = () => {
          const broken = verify(recording);
          if (broken >= 0) setVerdict('tampered', `Verification failed at call #${broken}.`, 'bad');
          else setVerdict(`${recording.length} / ${recording.length}`, `Replayed with 0 live calls and 0 divergences. Workspace identical.`);
          show(recording.length - 1);
        };
        if (reduced) finish();
        else
          timer = window.setInterval(() => {
            show(i++);
            if (i === recording.length) {
              clearInterval(timer);
              finish();
            }
          }, 240);
        return;
      }
      case 'fork': {
        shadow = null;
        const keep = Math.min(index + 1, recording.length - 1);
        const reused = keep;
        recording = agent(recording.slice(0, keep));
        forkAt = keep;
        setVerdict(`${reused} reused`, `Calls 0–${keep - 1} came from the recording. Only ${recording.length - keep} went live.`);
        show(keep);
        return;
      }
      case 'tamper': {
        const target = Math.min(Math.max(1, index), recording.length - 1);
        recording[target] = { ...recording[target], detail: `${recording[target].detail}!` };
        const broken = verify(recording);
        setVerdict('tampered', `One changed byte. Verification fails at call #${broken}.`, 'bad');
        show(target);
        return;
      }
      case 'fresh':
        shadow = null;
        forkAt = -1;
        recording = agent([]);
        setVerdict('recorded', `${recording.length} calls with a snapshot before each.`);
        break;
    }
    show(Number(scrub.value) < recording.length ? Number(scrub.value) : 0);
  });

  setVerdict('recorded', `${recording.length} calls with a snapshot before each.`);
  show(recording.length - 1);
  return null;
}
