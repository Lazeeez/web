import { t } from './text';
// The hero artwork. Every particle is placed on the graphics card, so a frame costs the main
// thread a handful of uniforms and the motion keeps up with any display, at any refresh rate.
const COLS = 190;
const ROWS = 92;

const vertex = `
precision highp float;
attribute vec2 a;
uniform float t, scale, strength;
uniform vec2 pointer;
uniform vec3 w;
varying float shade, alpha;
const float TAU = 6.2831853;
float bell(float x) { return exp(-x * x); }
void main() {
  float u = a.x, z = a.y;
  // Position in a 660 x 480 frame, then fade and intensity. The shapes are blended by weight,
  // so a change of shape can be interrupted at any point without a jump.
  vec4 p = vec4(0.);
  if (w.x > .001) {
    float ridge = .36 + .15 * sin(6. * u - .55 + .45 * sin(t)) + .13 * cos(10. * u - .55 * sin(.8 * t));
    float peak = 44. + 137. * bell((u - .59 - .09 * sin(t)) * 6.) + 60. * bell((u - .17) * 6.);
    float valley = .73 - .19 * cos(6. * u - .6 + .7 * sin(t));
    float h = peak * bell((z - ridge) * 4.3) + 106. * bell((z - valley) * 6.) * bell((u - .68) * 3.1)
      + 28. * sin(11. * u + 7. * z - t) + 18. * sin(15. * u - 8. * z + t);
    float x = 330. + (u - .5) * (535. + 215. * z) + 85. * (z - .5);
    float edge = min(min(min(u * 6., (1. - u) * 6.), min(z * 6., (1. - z) * 7.)), min(x / 75., (660. - x) / 75.));
    p += w.x * vec4(x, 192. + z * 229. - h - 48. * (u - .5), clamp(edge, 0., 1.),
      (h + 25.) / 223. + .12 * (1. + cos(14. * u - 9. * z + t)));
  }
  if (w.y > .001) {
    float angle = u * TAU + t * .23;
    float b = TAU * z + 2. * angle;
    float ring = 164. + 60. * cos(b) + 17. * cos(3. * angle - t);
    float lift = 68. * sin(b) + 44. * sin(3. * angle - t);
    float i = .43 + .32 * sin(angle) + .27 * cos(b - t);
    p += w.y * vec4(331. + 1.13 * ring * cos(angle), 219. + .59 * ring * sin(angle) + .8 * lift - .26 * ring * cos(angle),
      max(0., .45 + .5 * i), i);
  }
  if (w.z > .001) {
    float side = step(.5, fract(z * ${ROWS}. * .5 + .25)) * 3.14159265;
    float b = 9.6 * u + t + side + (z - .5) * 1.35;
    float i = .48 + .4 * cos(b) + .13 * cos(z * TAU);
    p += w.z * vec4(32. + 595. * u + 31. * cos(b), 218. + (104. + 30. * sin(z * 3.14159265)) * sin(b) - 96. * (u - .5),
      min(1., min(u * 7., (1. - u) * 7.)) * (.58 + .4 * i), i);
  }
  vec2 d = p.xy - pointer;
  float pull = strength * exp(-dot(d, d) / 9000.);
  p.xy += vec2(d.x * .55, d.y * .55 - 22.) * pull;
  shade = clamp(p.w + .65 * pull, 0., 1.);
  alpha = clamp(p.z, 0., 1.) * (.26 + .74 * shade);
  gl_Position = vec4(p.x / 330. - 1., 1. - p.y / 240., 0., 1.);
  gl_PointSize = (1.3 + z * 1. + shade * 1.) * scale + 1.;
}`;

const fragment = `
precision mediump float;
uniform vec3 ramp[4];
varying float shade, alpha;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float k = shade * 3.;
  vec3 c = mix(ramp[0], ramp[1], clamp(k, 0., 1.));
  c = mix(c, ramp[2], clamp(k - 1., 0., 1.));
  c = mix(c, ramp[3], clamp(k - 2., 0., 1.));
  float o = alpha * smoothstep(1., .45, r);
  gl_FragColor = vec4(c * o, o);
}`;

const ramps = {
  dark: ['#c23510', '#fc5221', '#ff8c50', '#ffe0b2'],
  light: ['#8a2207', '#ba3710', '#e44e17', '#ff6723'],
};
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

// Moves a value toward its target by the same amount per second at 30, 60 or 144 Hz.
const ease = (from: number, to: number, seconds: number, time: number) =>
  Math.abs(to - from) < .0005 ? to : to + (from - to) * Math.exp(-seconds / time);

export function startField(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const options: WebGLContextAttributes = { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  const fast = canvas.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: true }) as WebGLRenderingContext | null;
  const gl = fast ?? (canvas.getContext('webgl', options) as WebGLRenderingContext | null);
  if (!gl) {
    root.classList.add('no-art');
    return;
  }

  const shapes = [...root.querySelectorAll<HTMLButtonElement>('[data-shape]')];
  const motion = root.querySelector<HTMLButtonElement>('[data-motion]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Without a real graphics card the artwork is a still image until someone presses Play.
  let playing = Boolean(fast) && !reduce.matches;
  let speed = playing ? 1 : 0;
  let shape = 0, time = .6, last = 0, frame = 0;
  let visible = false, width = 0;
  const weights = [1, 0, 0];
  const pointer = { x: 330, y: 240, tx: 330, ty: 240, strength: 0, target: 0 };
  let at: Record<string, WebGLUniformLocation | null> = {};

  function setup() {
    const program = gl!.createProgram();
    if (!program) return false;
    const compiled: WebGLShader[] = [];
    for (const [type, source] of [[gl!.VERTEX_SHADER, vertex], [gl!.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl!.createShader(type);
      if (!shader) {
        compiled.forEach((s) => gl!.deleteShader(s));
        gl!.deleteProgram(program);
        return false;
      }
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(shader);
        compiled.forEach((s) => gl!.deleteShader(s));
        gl!.deleteProgram(program);
        return false;
      }
      gl!.attachShader(program, shader);
      compiled.push(shader);
    }
    gl!.linkProgram(program);
    compiled.forEach((s) => gl!.deleteShader(s));
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) {
      gl!.deleteProgram(program);
      return false;
    }
    const buffer = gl!.createBuffer();
    if (!buffer) {
      gl!.deleteProgram(program);
      return false;
    }
    gl!.useProgram(program);
    const grid = new Float32Array(COLS * ROWS * 2);
    for (let i = 0, k = 0; i < COLS; i++) {
      for (let j = 0; j < ROWS; j++) {
        grid[k++] = i / (COLS - 1);
        grid[k++] = j / ROWS;
      }
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, grid, gl!.STATIC_DRAW);
    const slot = gl!.getAttribLocation(program, 'a');
    gl!.enableVertexAttribArray(slot);
    gl!.vertexAttribPointer(slot, 2, gl!.FLOAT, false, 0, 0);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    at = Object.fromEntries(['t', 'scale', 'strength', 'pointer', 'w', 'ramp'].map(name => [name, gl!.getUniformLocation(program, name)]));
    recolor();
    return true;
  }

  function recolor() {
    const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    gl!.uniform3fv(at.ramp, ramps[theme].flatMap(rgb));
  }

  function draw() {
    if (!width) return;
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1f(at.t, time);
    gl!.uniform1f(at.strength, pointer.strength);
    gl!.uniform2f(at.pointer, pointer.x, pointer.y);
    gl!.uniform3f(at.w, weights[0], weights[1], weights[2]);
    gl!.drawArrays(gl!.POINTS, 0, COLS * ROWS);
  }

  function tick(now: number) {
    frame = 0;
    const seconds = Math.min(.05, last ? (now - last) / 1000 : 0);
    last = now;
    speed = ease(speed, Number(playing), seconds, .35);
    time += seconds * .42 * speed;
    let total = 0;
    weights.forEach((value, i) => (total += weights[i] = ease(value, Number(i === shape), seconds, .32)));
    weights.forEach((value, i) => (weights[i] = value / total));
    pointer.x = ease(pointer.x, pointer.tx, seconds, .09);
    pointer.y = ease(pointer.y, pointer.ty, seconds, .09);
    pointer.strength = ease(pointer.strength, pointer.target, seconds, .22);
    draw();
    const settled = !speed && !playing && weights[shape] === 1 && pointer.strength === pointer.target
      && pointer.x === pointer.tx && pointer.y === pointer.ty;
    if (settled) last = 0;
    else wake();
  }

  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function sleep() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }

  function label() {
    motion.setAttribute('aria-label', playing ? t('Pause artwork', '動きを止める') : t('Play artwork', '動きを再生'));
    motion.querySelector('path')!.setAttribute('d', playing ? 'M7 4V16M13 4V16' : 'M6 4L15 10L6 16Z');
  }

  if (!setup()) {
    root.classList.add('no-art');
    return;
  }

  shapes.forEach((button, index) => button.addEventListener('click', () => {
    shape = index;
    shapes.forEach((b, i) => b.setAttribute('aria-pressed', String(index === i)));
    if (reduce.matches && !playing) {
      weights.forEach((_, i) => (weights[i] = Number(i === index)));
      draw();
    } else wake();
  }));
  motion.addEventListener('click', () => {
    playing = !playing;
    label();
    wake();
  });
  reduce.addEventListener('change', () => {
    playing = !reduce.matches && Boolean(fast);
    label();
    wake();
  });
  canvas.addEventListener('pointermove', event => {
    if (!width || (reduce.matches && !playing)) return;
    pointer.tx = event.offsetX * 660 / width;
    pointer.ty = event.offsetY * 660 / width;
    // Start under the pointer instead of sweeping across from wherever it last left.
    if (pointer.strength < .02) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.target = 1;
    wake();
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => {
    pointer.target = 0;
    wake();
  });
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    const scale = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(width * scale * 480 / 660);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(at.scale, canvas.width / 660);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else sleep();
  }).observe(canvas);
  new MutationObserver(() => {
    recolor();
    draw();
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    sleep();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!setup()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(at.scale, canvas.width / 660);
    wake();
  });
  label();
  root.querySelector<HTMLElement>('.controls')!.hidden = false;
  root.classList.add('live');
}
