// A real HNSW index, small enough to build in the browser in milliseconds.

export interface Point {
  x: number;
  y: number;
}

export interface Hop {
  from: number;
  to: number;
  level: number;
}

const M = 5;
const EF_CONSTRUCTION = 32;
const MAX_LEVEL = 3;

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makePoints(random: () => number, count: number): Point[] {
  const centers = Array.from({ length: 9 }, () => ({ x: 0.08 + random() * 0.84, y: 0.08 + random() * 0.84 }));
  return Array.from({ length: count }, () => {
    if (random() < 0.3) return { x: random(), y: random() };
    const c = centers[Math.floor(random() * centers.length)];
    const radius = Math.sqrt(-2 * Math.log(1 - random())) * 0.075;
    const angle = random() * Math.PI * 2;
    return {
      x: Math.min(1, Math.max(0, c.x + Math.cos(angle) * radius)),
      y: Math.min(1, Math.max(0, c.y + Math.sin(angle) * radius)),
    };
  });
}

export class Hnsw {
  links: number[][][] = [];
  levels: number[] = [];
  entry = 0;
  top = 0;
  compared = 0;
  private built = 0;

  constructor(
    readonly points: Point[],
    private random: () => number,
  ) {}

  // Inserts `size` points and reports whether any remain, so a build can yield to the page.
  buildSlice(size: number) {
    const scale = 1 / Math.log(M);
    const end = Math.min(this.built + size, this.points.length);
    for (; this.built < end; this.built++) {
      this.insert(this.built, Math.min(MAX_LEVEL, Math.floor(-Math.log(1 - this.random()) * scale)));
    }
    return this.built < this.points.length;
  }

  distance(a: Point, b: Point) {
    this.compared++;
    const dx = (a.x - b.x) * 1.6;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  // The beam search of Algorithm 2 in the HNSW paper. Returns candidates, nearest first.
  searchLayer(query: Point, start: number, ef: number, level: number): [number, number][] {
    const startDistance = this.distance(query, this.points[start]);
    const visited = new Set([start]);
    const candidates: [number, number][] = [[startDistance, start]];
    const results: [number, number][] = [[startDistance, start]];

    while (candidates.length) {
      candidates.sort((a, b) => a[0] - b[0]);
      const [nearest, id] = candidates.shift()!;
      if (nearest > results[results.length - 1][0] && results.length >= ef) break;
      for (const next of this.links[id][level] ?? []) {
        if (visited.has(next)) continue;
        visited.add(next);
        const d = this.distance(query, this.points[next]);
        if (results.length < ef || d < results[results.length - 1][0]) {
          candidates.push([d, next]);
          results.push([d, next]);
          results.sort((a, b) => a[0] - b[0]);
          if (results.length > ef) results.pop();
        }
      }
    }
    return results;
  }

  // Algorithm 4: skip a neighbour if an already selected one is closer to it.
  select(candidates: [number, number][], limit: number) {
    const chosen: number[] = [];
    for (const [d, id] of candidates) {
      if (chosen.length >= limit) break;
      if (chosen.every((other) => this.distance(this.points[id], this.points[other]) > d)) chosen.push(id);
    }
    return chosen;
  }

  insert(id: number, level: number) {
    this.levels[id] = level;
    this.links[id] = Array.from({ length: level + 1 }, () => []);
    if (id === 0) {
      this.top = level;
      return;
    }
    const point = this.points[id];
    let start = this.entry;
    for (let l = this.top; l > level; l--) start = this.searchLayer(point, start, 1, l)[0][1];

    for (let l = Math.min(level, this.top); l >= 0; l--) {
      const found = this.searchLayer(point, start, EF_CONSTRUCTION, l);
      const limit = l === 0 ? M * 2 : M;
      this.links[id][l] = this.select(found, limit);
      for (const other of this.links[id][l]) {
        const list = this.links[other][l];
        list.push(id);
        if (list.length > limit) {
          const ranked = list
            .map((n): [number, number] => [this.distance(this.points[other], this.points[n]), n])
            .sort((a, b) => a[0] - b[0]);
          this.links[other][l] = this.select(ranked, limit);
        }
      }
      start = found[0][1];
    }
    if (level > this.top) {
      this.top = level;
      this.entry = id;
    }
  }

  search(query: Point, ef: number, k: number) {
    this.compared = 0;
    const hops: Hop[] = [];
    let current = this.entry;
    let best = this.distance(query, this.points[current]);

    for (let level = this.top; level > 0; level--) {
      for (let moved = true; moved; ) {
        moved = false;
        for (const next of this.links[current][level] ?? []) {
          const d = this.distance(query, this.points[next]);
          if (d < best) {
            hops.push({ from: current, to: next, level });
            best = d;
            current = next;
            moved = true;
          }
        }
      }
    }

    // Trace the base-layer walk through the beam's results.
    const found = this.searchLayer(query, current, ef, 0);
    const answer = found[0][1];
    const seen = new Set([current]);
    for (let moved = true; moved && current !== answer; ) {
      moved = false;
      for (const next of this.links[current][0]) {
        const d = this.distance(query, this.points[next]);
        if (d < best && !seen.has(next)) {
          hops.push({ from: current, to: next, level: 0 });
          seen.add(next);
          best = d;
          current = next;
          moved = true;
          break;
        }
      }
    }
    if (current !== answer) hops.push({ from: current, to: answer, level: 0 });
    return { hops, answer, compared: this.compared, top: found.slice(0, k).map((f) => f[1]) };
  }

  exactTop(query: Point, k: number) {
    return this.points
      .map((p, id): [number, number] => {
        const dx = (query.x - p.x) * 1.6;
        const dy = query.y - p.y;
        return [dx * dx + dy * dy, id];
      })
      .sort((a, b) => a[0] - b[0])
      .slice(0, k)
      .map((entry) => entry[1]);
  }

  exact(query: Point) {
    return this.exactTop(query, 1)[0];
  }
}
