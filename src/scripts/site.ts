// Each exhibit loads only as it nears the viewport, so the first paint carries none of its code.
import { t } from './text';

// A saved light theme is applied before paint and the browser's own bar follows it here.
if (document.documentElement.dataset.theme === 'light') {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#f3efe6');
}

// Macs use Command for the palette shortcut, so show that.
if (/Mac|iPhone|iPad/.test(navigator.userAgent)) {
  document.querySelectorAll('kbd').forEach((key) => {
    if (key.textContent !== 'Ctrl K') return;
    key.textContent = '⌘ K';
    key.closest('button')?.setAttribute('aria-label', t('⌘ K, open the command palette', '⌘ K、サイト内を検索'));
  });
}

const loaders: Record<string, () => Promise<{ mount: (root: HTMLElement) => Promise<void> }>> = {
  epzero: () => import('./exhibits/epzero'),
  'epzero-pro': () => import('./exhibits/epzero-pro'),
  allfather: () => import('./exhibits/allfather'),
  kairo: () => import('./exhibits/kairo'),
  khonsu: () => import('./exhibits/khonsu'),
  maat: () => import('./exhibits/maat'),
  cali: () => import('./exhibits/cali'),
  research: () => import('./exhibits/research'),
  flow: () => import('./exhibits/flow'),
};

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const root = entry.target as HTMLElement;
      loaders[root.dataset.exhibit!]()
        .then((module) => module.mount(root))
        .catch(() => root.classList.add('failed'));
    }
  },
  { rootMargin: '400px 0px' },
);

document.querySelectorAll<HTMLElement>('[data-exhibit]').forEach((root) => observer.observe(root));

// Hide what is still below the screen, then let each part settle in once as it arrives.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const arrivals = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
      if (!isIntersecting && boundingClientRect.top > (rootBounds?.bottom ?? innerHeight)) target.classList.add('wait');
      else {
        target.classList.remove('wait');
        arrivals.unobserve(target);
      }
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach((item) => arrivals.observe(item));
}

// Observe a narrow band of the viewport, without work on every scroll event.
if (document.querySelector('.hello')) {
  const nav = document.querySelector('.site-header nav')!;
  const chapters = document.querySelectorAll<HTMLElement>('main > section');
  let tracking: IntersectionObserver | undefined;
  const track = () => {
    tracking?.disconnect();
    const line = Math.round(innerHeight * .32);
    tracking = new IntersectionObserver(entries => {
      const active = entries.findLast(entry => entry.isIntersecting);
      if (!active) return;
      const id = active.target.id;
      const key = id === 'also' || id === 'skills' ? 'about' : id;
      const link = id === 'work' ? nav.querySelector('[data-menu-button]')
        : nav.querySelector(`a[href$="#${key}"]`);
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      link?.setAttribute('aria-current', 'location');
    }, { rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px` });
    chapters.forEach(chapter => tracking!.observe(chapter));
  };
  // Avoid forcing layout while HTML, fonts and chart controls are still settling.
  if (document.readyState === 'complete') track();
  else addEventListener('load', track, { once: true });
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(track, 150);
  });
}

// Marks the section being read in a project page's contents.
const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')];
if (links.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((link) => {
          const current = link.hash === `#${entry.target.id}`;
          link.setAttribute('aria-current', String(current));
          const bar = link.parentElement!;
          if (current && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: link.offsetLeft - 24, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        });
      }
    },
    { rootMargin: '-20% 0px -70% 0px' },
  );
  links.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) spy.observe(section);
  });
}

// Dark is the default. A visitor's choice of light is remembered.
function toggleTheme() {
  const root = document.documentElement;
  const apply = () => {
    const light = root.dataset.theme !== 'light';
    if (light) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f3efe6' : '#0d0c0a');
    try {
      localStorage.setItem('theme', light ? 'light' : 'dark');
    } catch {
      // Private windows can refuse storage. The theme still changes for this page.
    }
  };
  const animate = 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animate) {
    const view = (document as Document & { startViewTransition: (run: () => void) => { ready: Promise<void>; finished: Promise<void> } }).startViewTransition(apply);
    // A transition is skipped if the page navigates first and the theme still applies.
    view.ready.catch(() => {});
    view.finished.catch(() => {});
  }
  else apply();
}

let palette: Promise<{ open: () => void }> | null = null;
function openPalette() {
  palette ??= import('./palette').then((module) => module.create(toggleTheme));
  palette.then((value) => value.open());
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target.closest('[data-theme-toggle]')) toggleTheme();
  if (target.closest('[data-palette]')) openPalette();
});

addEventListener('keydown', (event: KeyboardEvent) => {
  const target = event.target as HTMLElement;
  const typing = target.matches('input, textarea, select');
  if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    openPalette();
  } else if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
    if (event.key === '/') {
      event.preventDefault();
      openPalette();
    } else if (event.key === 't') toggleTheme();
  }
});

for (const chart of document.querySelectorAll<HTMLElement>('[data-comparison]')) {
  const controls = chart.querySelector<HTMLElement>('.options');
  if (!controls) continue;
  const buttons = [...chart.querySelectorAll<HTMLButtonElement>('[data-sample]')];
  const rows = chart.querySelectorAll('dd');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const sample = JSON.parse(button.dataset.sample!);
      for (const b of buttons) b.setAttribute('aria-pressed', String(button === b));
      chart.querySelector('p')!.textContent = sample.caption;
      rows.forEach((row, i) => {
        const { value, fraction } = sample.bars[i];
        row.querySelector('b')!.textContent = value;
        row.querySelector('i')!.style.setProperty('--amount', String(fraction));
      });
    });
  }
  controls.hidden = false;
}

// The other language opens at the same section when both pages have it.
document.querySelector('[data-language]')?.addEventListener('click', (event) => {
  if (location.hash) (event.currentTarget as HTMLAnchorElement).hash = location.hash;
});

document.querySelector('[data-print]')?.addEventListener('click', () => print());

// Any data table can be sorted by clicking a column heading.
type SortKey = { kind: 'num'; v: number } | { kind: 'str'; v: string } | { kind: 'missing' };

function parseCell(raw: string): SortKey {
  const normalized = raw
    .replace(/[\u00a0\u2060]/g, ' ')
    .replace(/,/g, '')
    .replace(/−/g, '-')
    .trim();
  if (!normalized || /^[—–－-]+$/.test(normalized)) return { kind: 'missing' };

  const bytes = normalized.match(/^[<~≈]?\s*([+-]?\d+(?:\.\d+)?)\s*(B|KiB|MiB|GiB|KB|MB|GB)\b/);
  if (bytes) {
    const scale: Record<string, number> = {
      B: 1,
      KiB: 1024,
      MiB: 1024 ** 2,
      GiB: 1024 ** 3,
      KB: 1e3,
      MB: 1e6,
      GB: 1e9,
    };
    return { kind: 'num', v: Number(bytes[1]) * scale[bytes[2]] };
  }

  const duration = normalized.match(/^[<~≈]?\s*([+-]?\d+(?:\.\d+)?)\s*(ns|µs|us|ms|s|ミリ秒|秒)(?:\s*(?:\/.*|$))/);
  if (duration) {
    const nanos: Record<string, number> = { ns: 1, 'µs': 1e3, us: 1e3, ms: 1e6, s: 1e9, ミリ秒: 1e6, 秒: 1e9 };
    return { kind: 'num', v: Number(duration[1]) * nanos[duration[2]] };
  }

  const stripped = normalized.replace(/^(?:[<~≈$¥]|毎秒)\s*/, '');
  if (/^[+-]?\d/.test(stripped)) {
    const number = parseFloat(stripped);
    if (!Number.isNaN(number)) return { kind: 'num', v: number };
  }

  return { kind: 'str', v: normalized.toLowerCase() };
}

document.querySelectorAll<HTMLTableElement>('table[data-sortable]').forEach((table) => {
  const body = table.tBodies[0];
  table.querySelectorAll<HTMLElement>('th').forEach((heading, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = heading.textContent;
    heading.replaceChildren(button);
    button.addEventListener('click', () => {
      const down = heading.getAttribute('aria-sort') !== 'descending';
      table.querySelectorAll('th').forEach((th) => th.removeAttribute('aria-sort'));
      heading.setAttribute('aria-sort', down ? 'descending' : 'ascending');
      const rows = [...body.rows].sort((a, b) => {
        const x = parseCell(a.cells[index].textContent ?? '');
        const y = parseCell(b.cells[index].textContent ?? '');
        if (x.kind === 'missing' && y.kind === 'missing') return 0;
        if (x.kind === 'missing') return 1;
        if (y.kind === 'missing') return -1;
        let order: number;
        if (x.kind !== y.kind) order = x.kind === 'num' ? -1 : 1;
        else if (x.kind === 'num' && y.kind === 'num') order = x.v - y.v;
        else order = (x as { v: string }).v.localeCompare((y as { v: string }).v);
        return down ? -order : order;
      });
      body.append(...rows);
    });
  });
});

// The Projects menu opens on click, or on hover where a mouse exists.
document.querySelectorAll<HTMLElement>('[data-menu]').forEach((menu) => {
  const button = menu.querySelector<HTMLButtonElement>('[data-menu-button]')!;
  const set = (open: boolean) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  let closing = 0;
  const hover = matchMedia('(hover: hover)').matches;
  // With a mouse, hovering has already opened it, so a click mustn't toggle it shut.
  button.addEventListener('click', (event) => set(hover && event.detail > 0 ? true : !menu.classList.contains('open')));
  if (hover) {
    menu.addEventListener('pointerenter', () => {
      clearTimeout(closing);
      set(true);
    });
    menu.addEventListener('pointerleave', () => {
      closing = window.setTimeout(() => set(false), 140);
    });
  }
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target as Node) || (event.target as Element).closest('a')) set(false);
  });
  menu.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      set(false);
      button.focus();
    }
  });
  menu.addEventListener('focusout', (event: FocusEvent) => {
    if (!menu.contains(event.relatedTarget as Node)) set(false);
  });
});

// Copies an address and says so on the button itself.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy!);
      button.textContent = t('Copied', 'コピーしました');
    } catch {
      // A browser can refuse the clipboard, so open a new email instead.
      location.href = `mailto:${button.dataset.copy}`;
      return;
    }
    setTimeout(() => (button.textContent = label), 1600);
  });
});

// A live reading of this page, measured in the visitor's own browser.
function measure() {
  const box = document.getElementById('vitals');
  if (!box || !('PerformanceObserver' in window)) return;
  let lcp = 0;
  const render = () => {
    const page = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const bytes = resources.reduce((sum, item) => sum + item.transferSize, page?.transferSize ?? 0);
    // A page prepared while you hovered over its link is already painted when it opens.
    const wait = Math.max(0, lcp - ((page as PerformanceNavigationTiming & { activationStart?: number })?.activationStart ?? 0));
    box.textContent = t(`This page, in your browser: ${Math.round(wait)} ms to paint · ${Math.round(bytes / 1024)} KB`, `このページの表示：${Math.round(wait)}ミリ秒・${Math.round(bytes / 1024)}KB（お使いの端末で計測）`);
  };
  try {
    new PerformanceObserver((list) => {
      lcp = list.getEntries().at(-1)?.startTime ?? lcp;
      render();
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Safari has no LCP entries before 18. The footer simply stays quiet.
  }
}
measure();

console.log(
  '%cLajat Manekar%c\nYou opened DevTools, so you might like how this is built: /colophon\nThe engines on the project pages are the real builds, running in Web Workers.\nlajatm9@gmail.com',
  'font: 24px serif; color: #ff6a47',
  'font: 12px monospace',
);
