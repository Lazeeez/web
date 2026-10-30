// The site's backdrop: particles that reform between scenes as the page scrolls. Every
// particle moves in the vertex shader, so a frame costs the main thread a few uniforms.

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aFrom;
layout(location = 1) in vec3 aTo;
uniform float uT, uTime, uKick, uScale, uAspect, uSize, uYaw, uPitch, uDim;
uniform vec2 uOffset, uPointer;
out vec3 vColor;

void main() {
  float seed = fract(float(gl_VertexID) * 0.6180339887);
  float seed2 = fract(float(gl_VertexID) * 0.7548776662);
  float eased = clamp(uT * 1.7 - seed * 0.7, 0.0, 1.0);
  eased = eased * eased * (3.0 - 2.0 * eased);
  vec3 p = mix(aFrom, aTo, eased);

  float flight = sin(eased * 3.14159);
  vec3 drift = vec3(sin(seed * 91.0 + uTime * 0.6), cos(seed2 * 47.0 - uTime * 0.5), sin(seed * 23.0 + seed2 * 31.0 + uTime * 0.4));
  p += drift * (0.42 * flight + 0.007 + uKick * 0.05);

  float cy = cos(uYaw), sy = sin(uYaw), cx = cos(uPitch), sx = sin(uPitch);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);

  float depth = 3.1 / (3.1 - p.z);
  vec2 screen = p.xy * depth * uScale;
  screen.x /= uAspect;
  screen += uOffset;

  vec2 away = screen - uPointer;
  away.x *= uAspect;
  float near = dot(away, away);
  screen += normalize(away + 1e-4) / vec2(uAspect, 1.0) * 0.1 * exp(-near * 14.0);

  gl_Position = vec4(screen, 0.0, 1.0);
  gl_PointSize = uSize * depth * depth * (0.72 + seed2 * 0.75);

  float fade = 0.2 + 0.62 * smoothstep(-1.5, 1.2, p.z);
  vec3 base = seed2 > 0.87 ? vec3(1.0, 0.33, 0.17) : vec3(0.92, 0.9, 0.86);
  vColor = base * fade * uDim;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.08, d);
  color = vec4(vColor * a * 0.62, a);
}`;

const STRIDE = 3;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function startField(canvas: HTMLCanvasElement) {
  // A software renderer can't hold frame rate, so it gets the static backdrop instead.
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    t: uniform('uT'),
    time: uniform('uTime'),
    kick: uniform('uKick'),
    scale: uniform('uScale'),
    aspect: uniform('uAspect'),
    size: uniform('uSize'),
    yaw: uniform('uYaw'),
    pitch: uniform('uPitch'),
    dim: uniform('uDim'),
    offset: uniform('uOffset'),
    pointer: uniform('uPointer'),
  };

  const narrow = innerWidth < 900;
  const cores = navigator.hardwareConcurrency || 4;
  let count = narrow ? 32000 : cores <= 4 ? 48000 : 90000;
  const capacity = count;
  const fixedScene = canvas.dataset.scene ? Number(canvas.dataset.scene) : null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  gl.clearColor(0.031, 0.035, 0.043, 1);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);

  let dpr = Math.min(devicePixelRatio || 1, narrow ? 1.5 : 1.5);
  let width = 0;
  let height = 0;
  let anchors: number[] = [];
  let scenes = 0;
  let bound = -1;
  let shown = fixedScene ?? 0;
  let scrollY = window.scrollY;
  let lastScroll = scrollY;
  let kick = 0;
  let px = 9;
  let py = 9;
  let targetX = 9;
  let targetY = 9;
  let yawDrift = 0;
  let frame = 0;
  let paused = false;
  let last = 0;
  let slow = 0;
  let measured = 0;

  function measure() {
    const zones = [...document.querySelectorAll<HTMLElement>('[data-scene-at]')];
    anchors = zones.map((zone) => zone.getBoundingClientRect().top + window.scrollY);
  }

  function resize() {
    width = innerWidth;
    height = Math.max(innerHeight, document.documentElement.clientHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform1f(u.aspect, width / height);
    gl!.uniform1f(u.size, (width < 900 ? 1.9 : 1.75) * dpr);
    measure();
  }

  function bind(index: number) {
    if (index === bound) return;
    bound = index;
    const size = capacity * STRIDE * 4;
    const a = Math.min(index, scenes - 1);
    const b = Math.min(index + 1, scenes - 1);
    gl!.vertexAttribPointer(0, 3, gl!.FLOAT, false, 0, a * size);
    gl!.vertexAttribPointer(1, 3, gl!.FLOAT, false, 0, b * size);
  }

  function targetScene() {
    if (fixedScene !== null) return fixedScene;
    const y = scrollY + height * 0.5;
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y < anchors[i + 1]) {
        const raw = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
        return i + Math.max(0, Math.min(1, (raw - 0.62) / 0.34));
      }
    }
    return anchors.length - 1;
  }

  function draw(time: number) {
    const seconds = time / 1000;
    shown += (targetScene() - shown) * 0.09;
    const index = Math.floor(shown);
    bind(index);

    kick = Math.min(1, kick * 0.93 + Math.abs(scrollY - lastScroll) * 0.002);
    lastScroll = scrollY;
    if (targetX !== 9) {
      px = px === 9 ? targetX : px + (targetX - px) * 0.07;
      py = py === 9 ? targetY : py + (targetY - py) * 0.07;
    }
    yawDrift += reduced ? 0 : 0.0016;

    const wide = width >= 900;
    const onName = fixedScene === null && shown > scenes - 2 ? shown - (scenes - 2) : 0;
    const shift = wide ? 0.5 * (1 - onName) : 0;

    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1f(u.t, shown - index);
    gl!.uniform1f(u.time, reduced ? 0 : seconds);
    gl!.uniform1f(u.kick, kick);
    gl!.uniform1f(u.scale, wide ? 0.58 * (1 + onName * 0.2) : 0.36 - onName * 0.06);
    gl!.uniform1f(u.yaw, onName > 0.5 ? (1 - onName) * yawDrift : yawDrift + (px === 9 ? 0 : px * 0.16));
    gl!.uniform1f(u.pitch, (1 - onName) * (0.36 - (py === 9 ? 0 : py * 0.1)));
    gl!.uniform1f(u.dim, wide ? 1 : 0.62);
    gl!.uniform2f(u.offset, shift, wide ? onName * 0.42 : 0.52 + onName * 0.2);
    gl!.uniform2f(u.pointer, targetX, targetY);
    gl!.drawArrays(gl!.POINTS, 0, count);
  }

  function governor(delta: number) {
    measured++;
    if (measured < 45) return;
    slow = slow * 0.95 + (delta > 26 ? 1 : 0) * 0.05;
    if (slow > 0.55) {
      slow = 0;
      measured = 0;
      if (dpr > 1) {
        dpr = 1;
        resize();
      } else if (count > 16000) {
        count = Math.round(count * 0.66);
      }
    }
  }

  function loop(time: number) {
    frame = 0;
    if (paused) return;
    if (last) governor(time - last);
    last = time;
    draw(time);
    frame = requestAnimationFrame(loop);
  }

  function play() {
    if (!frame && !paused && scenes && !reduced) {
      last = 0;
      frame = requestAnimationFrame(loop);
    }
  }

  // Case studies only use the field behind their opening screen.
  function checkOffscreen() {
    const away = (fixedScene !== null && scrollY > height * 1.1) || document.hidden || document.body.dataset.labOpen === 'true';
    if (away === paused) return;
    paused = away;
    if (!paused) play();
  }

  addEventListener('scroll', () => {
    scrollY = window.scrollY;
    checkOffscreen();
    if (reduced) requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener('visibilitychange', checkOffscreen);
  document.addEventListener('labchange', checkOffscreen);
  addEventListener('pointermove', (event) => {
    targetX = (event.clientX / width) * 2 - 1;
    targetY = 1 - (event.clientY / height) * 2;
  }, { passive: true });

  let widthSeen = innerWidth;
  addEventListener('resize', () => {
    // Mobile toolbars fire resize while scrolling, and the canvas already covers them.
    if (innerWidth === widthSeen) return;
    widthSeen = innerWidth;
    resize();
  });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);

  resize();

  const worker = new Worker(new URL('./field-shapes.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (event: MessageEvent<{ data: Float32Array; scenes: number }>) => {
    scenes = event.data.scenes;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, event.data.data, gl.STATIC_DRAW);
    worker.terminate();
    canvas.classList.add('is-ready');
    draw(performance.now());
    play();
  };
  worker.postMessage({ count });
}
