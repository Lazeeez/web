// The same grid of particles projects onto three surfaces. Keep a snapshot of
// the displayed points so an interrupted morph starts exactly where it stopped.
const tau = 2 * Math.PI;
const { sin, cos, min, max } = Math;
const bell = (x: number) => Math.exp(-x * x);

export function startField(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const controls = root.querySelector<HTMLElement>('.controls')!;
  const shapes = [...root.querySelectorAll<HTMLButtonElement>('[data-shape]')];
  const motion = root.querySelector<HTMLButtonElement>('[data-motion]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 940px)').matches;
  const cols = small ? 88 : 124;
  const rows = small ? 42 : 62;
  const points = new Float32Array(cols * rows * 4);
  const start = new Float32Array(points.length);
  let shape = 0, blend = 1, time = 0, frame = 0, last = 0;
  let visible = false, paused = reduce.matches, playing = false;
  let width = 0, height = 0, until = 0;
  let mx = 0, my = 0, hovering = false, strength = 0;
  const dark = ['#d53e14', '#fc5221', '#ff7945', '#ffa468', '#ffe0b2'];
  const light = ['#902408', '#ba3710', '#e44e17', '#ff6723', '#c12d08'];

  function paint() {
    if (!ctx || !width || !visible || document.hidden) return;
    const colors = document.documentElement.dataset.theme === 'light' ? light : dark;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, 660, 480);
    const glow = ctx.createRadialGradient(340, 224, 0, 340, 224, 275);
    glow.addColorStop(0, colors === light ? '#ff621011' : '#ff4a0c19');
    glow.addColorStop(1, '#ff4a0c00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 660, 480);
    const t = time;
    const mix = blend * blend * (3 - 2 * blend);
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1);
      const ridge = .36 + .15 * sin(6 * u - .55 + .45 * sin(t)) + .13 * cos(10 * u - .55 * sin(.8 * t));
      const peak = 44 + 137 * bell((u - .59 - .09 * sin(t)) * 6) + 60 * bell((u - .17) * 6);
      const valley = .73 - .19 * cos(6 * u - .6 + .7 * sin(t));
      const angle = u * tau + t * .23;
      for (let j = 0; j < rows; j++) {
        const z = j / rows;
        let x, y, intensity, fade;
        if (shape === 0) {
          x = 330 + (u - .5) * (535 + 215 * z) + 85 * (z - .5);
          const h = peak * bell((z - ridge) * 4.3)
            + 106 * bell((z - valley) * 6) * bell((u - .68) * 3.1)
            + 28 * sin(11 * u + 7 * z - t) + 18 * sin(15 * u - 8 * z + t);
          y = 192 + z * 229 - h - 48 * (u - .5);
          fade = min(1, u * 6, (1 - u) * 6, z * 6, (1 - z) * 7, x / 75, (660 - x) / 75);
          intensity = (h + 25) / 223 + .12 * (1 + cos(14 * u - 9 * z + t));
        } else if (shape === 1) {
          // Tilted torus with three ripples travelling around its circumference.
          const a = tau * z + 2 * angle;
          const ring = 164 + 60 * cos(a) + 17 * cos(3 * angle - t);
          const height = 68 * sin(a) + 44 * sin(3 * angle - t);
          x = 331 + 1.13 * ring * cos(angle);
          y = 219 + .59 * ring * sin(angle) + .8 * height - .26 * ring * cos(angle);
          intensity = .43 + .32 * sin(angle) + .27 * cos(a - t);
          fade = i === cols - 1 ? 0 : .45 + .5 * intensity;
        } else {
          // Two broad strands twist around a shared axis.
          const side = j % 2 ? Math.PI : 0;
          const a = 9.6 * u + t + side + (z - .5) * 1.35;
          const radius = 104 + 30 * sin(z * Math.PI);
          x = 32 + 595 * u + 31 * cos(a);
          y = 218 + radius * sin(a) - 96 * (u - .5);
          intensity = .48 + .4 * cos(a) + .13 * cos(z * tau);
          fade = min(1, u * 7, (1 - u) * 7) * (.58 + .4 * intensity);
        }
        const k = (i * rows + j) * 4;
        fade = max(0, fade);
        if (mix < 1) {
          x = start[k] + (x - start[k]) * mix;
          y = start[k + 1] + (y - start[k + 1]) * mix;
          fade = start[k + 2] + (fade - start[k + 2]) * mix;
          intensity = start[k + 3] + (intensity - start[k + 3]) * mix;
        }
        points[k] = x;
        points[k + 1] = y;
        points[k + 2] = fade;
        points[k + 3] = intensity;
        if (fade < .01) continue;
        if (strength > .01) {
          const dx = x - mx, dy = y - my;
          const influence = strength * Math.exp(-(dx * dx + dy * dy) / 9000);
          x += dx * influence * .55;
          y += (dy * .55 - 22) * influence;
          intensity += .65 * influence;
        }
        intensity = min(1, max(0, intensity));
        ctx.globalAlpha = min(1, fade * (.3 + .7 * intensity));
        ctx.fillStyle = colors[Math.floor(4.3 * intensity)];
        ctx.beginPath();
        ctx.arc(x, y, .73 + z * .62 + intensity * .56, 0, tau);
        ctx.fill();
      }
    }
  }

  // Render a single frame at rest. Pointer input and shape changes request a
  // short burst of frames. Continuous playback is explicitly opt-in.
  function wake() {
    if (!frame && visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    if (last && now - last < 32) return wake();
    const delta = last ? min(65, now - last) : 0;
    last = now;
    time += delta * .00067 * (playing ? 1 : min(1, max(0, (until - now) / 500)));
    blend = min(1, blend + delta / 850);
    const target = Number(hovering);
    strength += (target - strength) * .23;
    if (Math.abs(target - strength) < .01) strength = target;
    paint();
    if (playing || now < until || blend < 1 || strength !== target) wake();
    else last = 0;
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = frame = 0;
    paint();
    if (playing || blend < 1) wake();
    motion.setAttribute('aria-label', playing ? 'Pause artwork' : 'Play artwork');
    motion.querySelector('path')!.setAttribute('d', playing ? 'M7 4V16M13 4V16' : 'M6 4L15 10L6 16Z');
  }

  shapes.forEach((button, index) => button.addEventListener('click', () => {
    if (index === shape) return;
    start.set(points);
    blend = paused ? 1 : 0;
    shape = index;
    shapes.forEach((b, i) => b.setAttribute('aria-pressed', String(index === i)));
    sync();
  }));
  motion.addEventListener('click', () => {
    playing = !playing;
    paused = !playing;
    if (paused) {
      strength = 0;
      blend = 1;
    }
    sync();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      playing = false;
      strength = 0;
      paused = true;
      blend = 1;
      sync();
    }
  });
  canvas.addEventListener('pointermove', event => {
    if (paused) return;
    if (!width || !height) return;
    mx = event.offsetX * 660 / width;
    my = event.offsetY * 480 / height;
    hovering = true;
    until = performance.now() + 700;
    wake();
  });
  canvas.addEventListener('pointerleave', () => {
    hovering = false;
    wake();
  });
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    const scale = min(1.5, devicePixelRatio);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(canvas.width / 660, 0, 0, canvas.height / 480, 0, 0);
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', sync);
  controls.hidden = false;
}
