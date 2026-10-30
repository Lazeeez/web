// A small model of Allfather's first stages over a tiny invented repository. Every keystroke
// re-ranks each function with real BM25, so each toggle's effect on the rank can be seen.
import { Bm25 } from '../bm25';

interface Fn {
  path: string;
  name: string;
  body: string;
}

const fn = (path: string, name: string, body: string): Fn => ({ path, name, body });

const CORPUS: Fn[] = [
  fn('src/http/cookies.py', 'parse_cookie_header', 'split raw header on semicolon pairs name value cookies dict partition equals'),
  fn('src/http/cookies.py', 'serialize_cookie', 'format name value path max_age secure httponly header string'),
  fn('src/http/headers.py', 'normalize_header_name', 'lower title case header name strip whitespace'),
  fn('src/http/headers.py', 'get_content_length', 'read header int value none when missing'),
  fn('src/http/redirect.py', 'build_redirect_url', 'join base location path drop fragment url'),
  fn('src/http/redirect.py', 'should_follow_redirect', 'status code 301 302 307 location max redirects'),
  fn('src/http/query.py', 'encode_query_params', 'urlencode params list dict quote plus'),
  fn('src/http/query.py', 'parse_query_string', 'split ampersand equals decode params dict'),
  fn('src/client/session.py', 'Session.send', 'prepare request adapter retries timeout response cookies merge'),
  fn('src/client/session.py', 'Session.merge_cookies', 'jar update response cookies domain'),
  fn('src/client/retry.py', 'compute_backoff', 'exponential delay jitter attempt max seconds'),
  fn('src/client/retry.py', 'is_retryable_status', 'status 429 500 502 503 idempotent method'),
  fn('src/client/timeout.py', 'TimeoutConfig.from_value', 'connect read float tuple none validate'),
  fn('src/stream/chunked.py', 'read_chunked_body', 'read hex size crlf trailer chunk decode stream'),
  fn('src/stream/gzip.py', 'decompress_stream', 'zlib decompressobj flush chunk gzip wbits'),
  fn('src/stream/json_lines.py', 'iter_json_lines', 'buffer newline split json loads partial line'),
  fn('src/auth/token.py', 'refresh_access_token', 'expires_at clock skew refresh grant post token'),
  fn('src/auth/token.py', 'is_token_expired', 'compare now expires_at timezone utc naive datetime'),
  fn('src/auth/basic.py', 'encode_basic_auth', 'base64 user password latin1 utf8 header'),
  fn('src/pool/connection.py', 'ConnectionPool.acquire', 'lock idle deque max_size wait timeout reuse socket'),
  fn('src/pool/connection.py', 'ConnectionPool.release', 'return idle close when stale keep alive'),
  fn('src/utils/url.py', 'join_url_path', 'strip slash concat segments quote path'),
  fn('tests/test_cookies.py', 'test_parse_cookie_header', 'parse_cookie_header raw header semicolon cookies empty value assert keyerror crash'),
  fn('tests/test_redirect.py', 'test_build_redirect_url', 'build_redirect_url query string preserved location url assert redirect'),
  fn('tests/test_token.py', 'test_is_token_expired', 'is_token_expired expires_at timezone utc naive datetime assert typeerror'),
  fn('tests/test_stream.py', 'test_iter_json_lines', 'iter_json_lines partial line newline chunk buffer assert truncated'),
];

const PRESETS = [
  {
    label: 'Crash on a bare cookie',
    gold: 'parse_cookie_header',
    text: 'Cookies without a value crash the client.\n\nA response with "Set-Cookie: flag" raises an error.\n\nTraceback:\n  File "src/client/session.py", in Session.send\n  File "src/http/cookies.py", in parse_cookie_header\nValueError: not enough values to unpack',
  },
  {
    label: 'Redirect drops the query',
    gold: 'build_redirect_url',
    text: 'Query string params vanish after a redirect.\n\nThe query string and its params are fine on the first request, then the params are gone. I think buildRedirectUrl ignores the query.',
  },
  {
    label: 'Token expiry TypeError',
    gold: 'is_token_expired',
    text: 'TypeError when refreshing a token.\n\nThe refresh token grant fails after the access token expires. Traceback:\n  File "src/auth/token.py", in is_token_expired\nTypeError: cannot compare naive and aware datetime',
  },
];

const TOGGLES = [
  { key: 'code', label: 'Code-aware tokenizer', on: true },
  { key: 'tests', label: 'Exclude tests', on: true },
  { key: 'mentions', label: 'Stack-trace and name mentions', on: true },
];

export function mount(root: HTMLElement) {
  root.innerHTML = `
    <div class="lab-top">
      <div>
        <p class="lab-title">Find the bug. Type your own.</p>
        <p class="lab-note">Each stage below is a real ranking signal running on an invented ${CORPUS.length}-function repo. Switch stages off and watch the right function fall.</p>
      </div>
      <div class="lab-score" data-rank><span>#1</span><small>rank of the function to fix</small></div>
    </div>
    <div class="lab-controls" role="group" aria-label="Example bug reports" data-presets></div>
    <div class="af-grid">
      <div>
        <label class="eyebrow" for="af-report">Bug report</label>
        <textarea id="af-report" rows="8" spellcheck="false"></textarea>
        <div class="af-toggles" data-toggles></div>
      </div>
      <ol class="af-results" data-results></ol>
    </div>`;

  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const area = q<HTMLTextAreaElement>('textarea');
  const results = q('[data-results]');
  const rank = q('[data-rank]');
  const texts = CORPUS.map((f) => `${f.path.replace(/[/.]/g, ' ')} ${f.name} ${f.name} ${f.body}`);
  const indexes = { code: new Bm25(texts, true), naive: new Bm25(texts, false) };
  const state: Record<string, boolean> = Object.fromEntries(TOGGLES.map((t) => [t.key, t.on]));
  let gold: string | null = PRESETS[0].gold;

  q('[data-presets]').innerHTML = PRESETS.map((p, i) => `<button class="chip" data-preset="${i}">${p.label}</button>`).join('');
  q('[data-toggles]').innerHTML = TOGGLES.map(
    (t) => `<label><input type="checkbox" data-toggle="${t.key}" checked /> ${t.label}</label>`,
  ).join('');

  function rankAll() {
    const query = area.value;
    const index = state.code ? indexes.code : indexes.naive;
    const scores = new Map(index.search(query).map((m) => [m.id, m]));
    const names = new Set((query.match(/[A-Za-z_][A-Za-z0-9_.]+/g) ?? []).map((n) => n.toLowerCase()));
    return CORPUS.map((f, id) => {
      const match = scores.get(id);
      let score = match?.score ?? 0;
      const mentioned = state.mentions && (names.has(f.name.toLowerCase()) || names.has(f.name.replace(/_/g, '').toLowerCase()));
      if (mentioned) score += 8;
      return { f, id, score, terms: match?.terms ?? [], mentioned };
    })
      .filter((r) => r.score > 0 && !(state.tests && r.f.path.startsWith('tests/')))
      .sort((a, b) => b.score - a.score);
  }

  function render() {
    const ranked = rankAll();
    const place = gold ? ranked.findIndex((r) => r.f.name === gold) : -1;
    const value = rank.querySelector('span')!;
    rank.hidden = !gold;
    value.textContent = place >= 0 ? `#${place + 1}` : 'lost';
    rank.classList.toggle('is-bad', place !== 0);
    const top = ranked[0]?.score || 1;
    results.replaceChildren(
      ...ranked.slice(0, 6).map((r, i) => {
        const item = document.createElement('li');
        item.classList.toggle('gold', r.f.name === gold);
        const name = document.createElement('b');
        name.textContent = `${i + 1}. ${r.f.name}`;
        const path = document.createElement('span');
        path.textContent = r.f.path;
        const bar = document.createElement('i');
        bar.style.width = `${(r.score / top) * 100}%`;
        const why = document.createElement('small');
        why.textContent = [r.mentioned ? 'named in report' : '', r.terms.slice(0, 5).join(' · ')].filter(Boolean).join(' · ');
        item.append(name, path, bar, why);
        return item;
      }),
    );
    if (!ranked.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No function matches these words.';
      results.append(empty);
    }
  }

  function preset(i: number) {
    area.value = PRESETS[i].text;
    gold = PRESETS[i].gold;
    root.querySelectorAll<HTMLElement>('[data-preset]').forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    render();
  }

  area.addEventListener('input', () => {
    gold = null;
    root.querySelectorAll<HTMLElement>('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    render();
  });
  root.addEventListener('change', (event) => {
    const input = (event.target as HTMLElement).closest<HTMLInputElement>('[data-toggle]');
    if (!input) return;
    state[input.dataset.toggle!] = input.checked;
    render();
  });
  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-preset]');
    if (button) preset(Number(button.dataset.preset));
  });

  preset(0);
  return null;
}
