// Live .calidiff.json diff-inspector with real WebCrypto SHA-256 verification.
import { t } from '../text';
import { canonicalStringify, NumberLexeme, parseLossless, type LosslessNode } from './lossless-json';

async function sha256Hex(payload: string): Promise<string> {
  const bytes = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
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

export async function mount(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-cali-tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-cali-panel]')];
  const badge = root.querySelector<HTMLElement>('[data-sha-badge]')!;
  const label = root.querySelector<HTMLElement>('[data-sha-label]')!;
  const digestEl = root.querySelector<HTMLElement>('[data-sha-digest]')!;
  const detail = root.querySelector<HTMLElement>('[data-sha-detail]')!;
  const tamperBtn = root.querySelector<HTMLButtonElement>('[data-act="tamper"]')!;
  const restoreBtn = root.querySelector<HTMLButtonElement>('[data-act="restore"]')!;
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

  async function verify(tampered: boolean) {
    const canonical = canonicalStringify(parsed, ['certificate_sha256', 'signature']);
    const computed = await sha256Hex(canonical);
    const intact = typeof expected === 'string' && expected.length === 64 && computed === expected;

    badge.dataset.shaState = intact ? 'verified' : 'tampered';
    digestEl.textContent = computed.slice(0, 16);

    if (intact) {
      label.textContent = t('SHA-256 verified', 'SHA-256一致');
      detail.textContent = t(
        'Canonical JSON matches embedded certificate_sha256 (WebCrypto SHA-256).',
        '正規化JSONが内蔵の certificate_sha256 と一致しました（WebCrypto SHA-256）。',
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
  }

  tamperBtn.addEventListener('click', async () => {
    if (!failing) return;
    failing.set('confirmed_regression_count', new NumberLexeme('0'));
    await verify(true);
    restoreBtn.focus({ preventScroll: true });
  });

  restoreBtn.addEventListener('click', async () => {
    if (!failing || originalCount === undefined) return;
    failing.set('confirmed_regression_count', originalCount);
    await verify(false);
    tamperBtn.focus({ preventScroll: true });
  });

  await verify(false);
}
