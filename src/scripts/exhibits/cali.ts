// Live .calidiff.json diff-inspector with real WebCrypto SHA-256 + Ed25519 verification
// and 100% client-side custom certificate inspection (zero network upload).
import { t } from '../text';
import { canonicalStringify, NumberLexeme, parseLossless, type LosslessNode } from './lossless-json';

async function sha256Hex(payload: string): Promise<string> {
  const bytes = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const raw = atob(normalized + pad);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

type SigResult = 'none' | 'verified' | 'invalid' | 'unsupported';

async function verifyEd25519(canonical: string, root: LosslessNode): Promise<SigResult> {
  if (!(root instanceof Map)) return 'none';
  const sig = root.get('signature');
  if (!(sig instanceof Map)) return 'none';
  const alg = sig.get('algorithm');
  const pubB64 = sig.get('public_key_b64');
  const sigB64 = sig.get('value') ?? sig.get('sig_b64');
  if (alg !== 'ed25519' || typeof pubB64 !== 'string' || typeof sigB64 !== 'string') return 'invalid';

  try {
    const pubBytes = base64ToBytes(pubB64);
    const sigBytes = base64ToBytes(sigB64);
    const key = await crypto.subtle.importKey('raw', pubBytes, 'Ed25519', false, ['verify']);
    const payload = new TextEncoder().encode(canonical);
    const ok = await crypto.subtle.verify('Ed25519', key, sigBytes, payload);
    return ok ? 'verified' : 'invalid';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'NotSupportedError') return 'unsupported';
    return 'invalid';
  }
}

function findFailingCandidate(root: LosslessNode): Map<string, LosslessNode> | null {
  if (!(root instanceof Map)) return null;
  const candidates = root.get('candidates');
  if (!Array.isArray(candidates)) return null;
  for (const item of candidates) {
    if (item instanceof Map && item.get('verdict') === 'REGRESSIONS_DETECTED') return item;
  }
  return null;
}

function summarizeCustom(root: LosslessNode): string {
  if (!(root instanceof Map)) return '';
  const schema = typeof root.get('schema_version') === 'string' ? (root.get('schema_version') as string) : 'calidiff';
  const base = root.get('base_model');
  const baseName = base instanceof Map && typeof base.get('name') === 'string' ? (base.get('name') as string) : 'unknown';
  const candidates = Array.isArray(root.get('candidates')) ? (root.get('candidates') as LosslessNode[]) : [];
  let regressions = 0;
  for (const c of candidates) {
    if (c instanceof Map) {
      const n = c.get('confirmed_regression_count');
      if (n instanceof NumberLexeme) regressions += Number(n.raw) || 0;
    }
  }
  return t(
    `${schema} · base ${baseName} · ${candidates.length} candidate(s) · ${regressions} confirmed regression(s)`,
    `${schema} · 基準 ${baseName} · 候補${candidates.length}件 · 確定不具合${regressions}件`,
  );
}

export async function mount(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-cali-tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-cali-panel]')];
  const badge = root.querySelector<HTMLElement>('[data-sha-badge]')!;
  const label = root.querySelector<HTMLElement>('[data-sha-label]')!;
  const digestEl = root.querySelector<HTMLElement>('[data-sha-digest]')!;
  const detail = root.querySelector<HTMLElement>('[data-sha-detail]')!;
  const tamperBtn = root.querySelector<HTMLButtonElement>('[data-act="tamper"]')!;
  const restoreBtn = root.querySelector<HTMLButtonElement>('[data-act="restore"]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-act="reset-sample"]');
  const fileInput = root.querySelector<HTMLInputElement>('[data-cali-file]');
  const tamperField = root.querySelector<HTMLElement>('[data-tamper-field="count"]');

  function selectTab(id: string) {
    for (const tab of tabs) {
      const active = tab.dataset.caliTab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    for (const panel of panels) {
      const active = panel.dataset.caliPanel === id;
      panel.setAttribute('aria-hidden', String(!active));
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.caliTab!));
    tab.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      selectTab(next.dataset.caliTab!);
      next.focus();
    });
  });

  const url = root.dataset.certUrl || '/data/cali/sample.calidiff.json';
  let parsed: LosslessNode;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    parsed = parseLossless(await response.text());
  } catch {
    badge.dataset.shaState = 'tampered';
    label.textContent = t('Could not verify certificate', '証明書を検証できません');
    detail.textContent = t('Failed to fetch sample.calidiff.json.', 'sample.calidiff.json の読み込みに失敗しました。');
    return;
  }

  const expected = parsed instanceof Map ? parsed.get('certificate_sha256') : undefined;
  const failing = findFailingCandidate(parsed);
  const originalCount = failing?.get('confirmed_regression_count');
  const originalText = originalCount instanceof NumberLexeme ? originalCount.raw : (tamperField?.textContent?.trim() ?? '3');

  async function verifySample(tampered: boolean) {
    const canonical = canonicalStringify(parsed, ['certificate_sha256', 'signature']);
    const computed = await sha256Hex(canonical);
    const sigState = await verifyEd25519(canonical, parsed);
    const intact = typeof expected === 'string' && expected.length === 64 && computed === expected && sigState !== 'invalid';

    badge.dataset.shaState = intact ? 'verified' : 'tampered';
    badge.dataset.sigState = sigState;
    digestEl.textContent = computed.slice(0, 16);

    if (intact) {
      label.textContent = sigState === 'verified'
        ? t('SHA-256 + Ed25519 verified', 'SHA-256＋Ed25519検証済')
        : t('SHA-256 verified', 'SHA-256一致');
      detail.textContent = t(
        'Canonical JSON matches embedded certificate_sha256 (WebCrypto SHA-256). Drop any .calidiff.json here to verify locally.',
        '正規化JSONが内蔵の certificate_sha256 と一致しました（WebCrypto SHA-256）。任意の .calidiff.json をドロップしてローカル検証できます。',
      );
    } else {
      label.textContent = t('Tampered — hash mismatch', '改ざん検出・ハッシュ不一致');
      const expShort = typeof expected === 'string' ? expected.slice(0, 12) : 'missing';
      detail.textContent = t(
        `Mutated confirmed_regression_count (${originalText} → 0): expected ${expShort}… ≠ computed ${computed.slice(0, 12)}….`,
        `confirmed_regression_count を改ざん（${originalText} → 0）：期待値 ${expShort}… ≠ 計算値 ${computed.slice(0, 12)}…。`,
      );
    }

    if (tamperField) {
      tamperField.textContent = tampered ? '0' : originalText;
      tamperField.classList.toggle('is-tampered', tampered);
    }
    tamperBtn.disabled = tampered;
    restoreBtn.disabled = !tampered;
    if (resetBtn) resetBtn.hidden = true;
  }

  async function inspectCustomFile(file: File) {
    try {
      const text = await file.text();
      const custom = parseLossless(text);
      const customExpected = custom instanceof Map ? custom.get('certificate_sha256') : undefined;
      const canonical = canonicalStringify(custom, ['certificate_sha256', 'signature']);
      const computed = await sha256Hex(canonical);
      const sigState = await verifyEd25519(canonical, custom);
      const hashOk = typeof customExpected === 'string' && customExpected.length === 64 && computed === customExpected;
      const intact = hashOk && sigState !== 'invalid';

      badge.dataset.shaState = intact ? 'verified' : 'tampered';
      badge.dataset.sigState = sigState;
      digestEl.textContent = computed.slice(0, 16);

      const summary = summarizeCustom(custom);
      const sigNote = sigState === 'verified'
        ? t('Ed25519 signature valid', 'Ed25519署名有効')
        : sigState === 'invalid'
          ? t('Ed25519 signature INVALID', 'Ed25519署名不一致')
          : t('unsigned', '署名なし');

      if (intact) {
        label.textContent = sigState === 'verified'
          ? t('Custom: SHA-256 + Ed25519 verified', '読込済：SHA-256＋Ed25519検証済')
          : t('Custom: SHA-256 verified', '読込済：SHA-256一致');
      } else {
        label.textContent = t('Custom: verification failed', '読込済：検証失敗');
      }

      detail.textContent = t(
        `Local file ${file.name} (${sigNote}): ${summary}.`,
        `ローカルファイル ${file.name}（${sigNote}）：${summary}。`,
      );
      tamperBtn.disabled = true;
      restoreBtn.disabled = true;
      if (resetBtn) resetBtn.hidden = false;
    } catch {
      badge.dataset.shaState = 'tampered';
      badge.dataset.sigState = 'none';
      label.textContent = t('Invalid JSON file', '無効なJSONファイル');
      detail.textContent = t(
        `Could not parse ${file.name} as a .calidiff.json certificate.`,
        `${file.name} を .calidiff.json 証明書として解析できませんでした。`,
      );
      if (resetBtn) resetBtn.hidden = false;
    }
  }

  tamperBtn.addEventListener('click', async () => {
    if (!failing) return;
    failing.set('confirmed_regression_count', new NumberLexeme('0'));
    await verifySample(true);
    restoreBtn.focus({ preventScroll: true });
  });

  restoreBtn.addEventListener('click', async () => {
    if (!failing || originalCount === undefined) return;
    failing.set('confirmed_regression_count', originalCount);
    await verifySample(false);
    tamperBtn.focus({ preventScroll: true });
  });

  resetBtn?.addEventListener('click', async () => {
    if (failing && originalCount !== undefined) {
      failing.set('confirmed_regression_count', originalCount);
    }
    if (fileInput) fileInput.value = '';
    await verifySample(false);
  });

  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (file) await inspectCustomFile(file);
  });

  root.addEventListener('dragover', (event) => {
    event.preventDefault();
    root.classList.add('is-dragover');
  });
  root.addEventListener('dragleave', () => root.classList.remove('is-dragover'));
  root.addEventListener('drop', async (event) => {
    event.preventDefault();
    root.classList.remove('is-dragover');
    const file = event.dataTransfer?.files?.[0];
    if (file) await inspectCustomFile(file);
  });

  await verifySample(false);
}
