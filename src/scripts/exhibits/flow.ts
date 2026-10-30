// Steps a request through an architecture diagram. All text is already in the page and only
// changes visibility, so moving between steps can never change the layout.

interface Step {
  from: string;
  to: string;
  fail?: boolean;
}

interface Data {
  steps: Step[][];
  centres: Record<string, { x: number; y: number }>;
}

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const data: Data = JSON.parse(q('[data-flow-data]').textContent ?? '{}');
  const stage = q<HTMLElement>('[data-stage]');
  const trace = q<SVGLineElement>('[data-trace]');
  const packet = q<SVGCircleElement>('[data-packet]');
  const meter = q<HTMLElement>('[data-meter]');
  const play = q<HTMLButtonElement>('[data-play]');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-scenario]')];
  const nodes = new Map([...root.querySelectorAll<SVGGElement>('[data-node]')].map((node) => [node.dataset.node!, node]));
  const texts = new Map([...root.querySelectorAll<HTMLElement>('[data-text]')].map((item) => [item.dataset.text!, item]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panel = root.closest<HTMLElement>('[data-panel]');

  let scenario = 0;
  let step = -1;
  let timer = 0;
  let playing = false;
  let shown = 'i-0';
  let motion: Animation | null = null;

  const visible = () => !panel || panel.classList.contains('on');

  function say(key: string) {
    if (key === shown) return;
    texts.get(shown)?.classList.remove('on');
    texts.get(key)?.classList.add('on');
    shown = key;
  }

  function clear() {
    nodes.forEach((node) => node.classList.remove('lit', 'source'));
    trace.classList.remove('on', 'fail');
    motion?.cancel();
    motion = null;
  }

  function progress() {
    const total = data.steps[scenario].length;
    meter.style.transform = `scaleX(${(step + 1) / total})`;
  }

  // On a phone the diagram scrolls sideways, so the active component is brought into view.
  function follow(id: string) {
    if (stage.scrollWidth <= stage.clientWidth) return;
    const point = data.centres[id];
    const left = (point.x / 880) * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }

  function intro() {
    clear();
    step = -1;
    say(`i-${scenario}`);
    progress();
  }

  function show(index: number) {
    step = index;
    const item = data.steps[scenario][index];
    const a = data.centres[item.from];
    const b = data.centres[item.to];
    clear();
    nodes.get(item.from)?.classList.add('source');
    nodes.get(item.to)?.classList.add('lit');
    trace.setAttribute('x1', String(a.x));
    trace.setAttribute('y1', String(a.y));
    trace.setAttribute('x2', String(b.x));
    trace.setAttribute('y2', String(b.y));
    trace.classList.add('on');
    trace.classList.toggle('fail', Boolean(item.fail));
    say(`s-${scenario}-${index}`);
    progress();
    follow(item.to);
    if (reduced) return;
    const reach = item.fail ? 0.55 : 1;
    const end = { x: a.x + (b.x - a.x) * reach, y: a.y + (b.y - a.y) * reach };
    motion = packet.animate(
      [
        { transform: `translate(${a.x}px, ${a.y}px)`, opacity: 1 },
        { transform: `translate(${end.x}px, ${end.y}px)`, opacity: 1, offset: 0.8 },
        { transform: `translate(${end.x}px, ${end.y}px)`, opacity: 0 },
      ],
      { duration: 800, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' },
    );
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
    play.textContent = 'Play';
  }

  // Each step stays up long enough to read it.
  const reading = () => 2400 + (texts.get(shown)?.textContent?.length ?? 0) * 26;

  function advance() {
    if (step >= data.steps[scenario].length - 1) {
      stop();
      return;
    }
    show(step + 1);
    if (playing) timer = window.setTimeout(advance, reading());
  }

  function start() {
    if (step >= data.steps[scenario].length - 1) step = -1;
    playing = true;
    play.textContent = 'Pause';
    advance();
  }

  function choose(index: number) {
    stop();
    scenario = index;
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    intro();
  }

  tabs.forEach((tab, index) =>
    tab.addEventListener('click', () => {
      choose(index);
      start();
    }),
  );

  play.addEventListener('click', () => (playing ? stop() : start()));
  q('[data-next]').addEventListener('click', () => {
    stop();
    advance();
  });
  q('[data-prev]').addEventListener('click', () => {
    stop();
    if (step > 0) show(step - 1);
    else intro();
  });

  const explain = (id: string) => {
    stop();
    clear();
    step = -1;
    progress();
    nodes.get(id)?.classList.add('lit');
    say(`n-${id}`);
  };
  nodes.forEach((node, id) => {
    node.addEventListener('click', () => explain(id));
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        explain(id);
      }
    });
  });

  // Plays once when it comes into view, and stops when it leaves or its tab is switched away.
  let played = false;
  let inView = false;
  const maybeStart = () => {
    if (played || reduced || !inView || !visible()) return;
    played = true;
    start();
  };
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) maybeStart();
      else stop();
    },
    { threshold: 0.5 },
  ).observe(stage);
  panel?.addEventListener('flowchange', () => {
    if (visible()) maybeStart();
    else stop();
  });
}
