// Runs on every page: the footer's live measurements and the search shortcut.
export {};

function measure() {
  const box = document.getElementById('vitals');
  if (!box) return;
  let lcp = 0;
  let cls = 0;
  new PerformanceObserver((list) => {
    const last = list.getEntries().at(-1);
    if (last) lcp = last.startTime;
    render();
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
      if (!entry.hadRecentInput) cls += entry.value;
    }
    render();
  }).observe({ type: 'layout-shift', buffered: true });

  function render() {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const page = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const bytes = resources.reduce((sum, r) => sum + r.transferSize, page?.transferSize ?? 0);
    const external = resources.filter((r) => !r.name.startsWith(location.origin)).length;
    box!.textContent = `This page, measured in your browser: LCP ${Math.round(lcp)} ms · CLS ${cls.toFixed(3)} · ${Math.round(bytes / 1024)} KB · ${external} third-party requests`;
  }
  addEventListener('load', () => setTimeout(render, 300));
}

let searchBox: Promise<{ open: () => void }> | null = null;
function openSearch() {
  searchBox ??= import('./search').then((module) => module.create());
  searchBox.then((search) => search.open());
}

document.addEventListener('click', (event) => {
  const trigger = (event.target as HTMLElement).closest<HTMLElement>('[data-open-lab]');
  if (trigger) import('./labs').then((labs) => labs.openLab(trigger.dataset.openLab!));
});

const field = document.querySelector<HTMLCanvasElement>('[data-field]');
if (field) {
  const begin = () => import('./field').then((module) => module.startField(field));
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 600 });
  else setTimeout(begin, 150);
}

document.querySelectorAll('[data-open-search]').forEach((button) => button.addEventListener('click', openSearch));
addEventListener('keydown', (event) => {
  const target = event.target as HTMLElement;
  const typing = target.matches('input, textarea, select');
  if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
    event.preventDefault();
    openSearch();
  }
});

if ('PerformanceObserver' in window) {
  try {
    measure();
  } catch {
    // Safari lacks some entry types. The footer simply stays quiet there.
  }
}
