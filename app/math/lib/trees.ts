import * as THREE from 'three';
import type { Tree } from './types';

type Item = { p: THREE.Vector3; q?: THREE.Quaternion; s?: THREE.Vector3; c: THREE.Color };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const H = 4; // tree height
const R = 1.9; // base radius

const mat = (color: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...extra });
const hsl = (h: number, s = 0.7, l = 0.55) => new THREE.Color().setHSL(h, s, l);
const green = (t: number) => hsl(0.47 - 0.14 * t, 0.7, 0.3 + 0.25 * t);

// small deterministic random generator, so every load grows the same forest
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

function base() {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.7, 12), mat('#8a5a33'));
  trunk.position.y = -0.37;
  group.add(trunk);
  return group;
}

export function makeStar() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.15 : 0.37;
    const a = (i / 10) * TAU + Math.PI / 2;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }).center();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffc83d' }));
}

// many copies of one geometry in a single draw call
function instances(geometry: THREE.BufferGeometry, items: Item[], material: THREE.Material = mat('#ffffff')) {
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const d = new THREE.Object3D();
  items.forEach((it, i) => {
    d.position.copy(it.p);
    d.quaternion.copy(it.q || new THREE.Quaternion());
    d.scale.copy(it.s || V(1, 1, 1));
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    mesh.setColorAt(i, it.c);
  });
  return mesh;
}

const line = (points: THREE.Vector3[], color: THREE.ColorRepresentation, opacity = 1) =>
  new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })
  );

const tube = (points: THREE.Vector3[], radius: number, material: THREE.Material, segments = points.length * 2) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 6), material);

function colorByHeight(geometry: THREE.BufferGeometry, fn: (x: number, y: number, z: number, i: number) => THREE.Color) {
  const p = geometry.attributes.position;
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) fn(p.getX(i), p.getY(i), p.getZ(i), i).toArray(colors, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

// radius of a tiered fir at height fraction t (0 bottom, 1 top)
const fir = (t: number) => R * (1 - t) * (0.78 + 0.34 * (1 - ((t * 5) % 1)));

// grid wrapped round the fir: u goes around, v goes up
function shell(
  nu: number,
  nv: number,
  sample: (u: number, t: number, i: number, j: number) => { color: THREE.Color; lift?: number }
) {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const t = j / nv;
      const { color, lift = 0 } = sample(u, t, i % nu, j);
      const r = fir(Math.min(t, 0.999)) + lift;
      pos.push(Math.sin(u * TAU) * r, t * H, Math.cos(u * TAU) * r);
      col.push(color.r, color.g, color.b);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + nu + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
}

/* ---------- the trees ---------- */

function pythagoras(): Tree {
  const group = base();
  const items: Item[] = [];
  const a = THREE.MathUtils.degToRad(46);
  const Z = V(0, 0, 1);
  const Y = V(0, 1, 0);
  (function grow(origin: THREE.Vector3, q: THREE.Quaternion, size: number, depth: number) {
    const up = V(0, 1, 0).applyQuaternion(q);
    items.push({ p: origin.clone().addScaledVector(up, size / 2), q, s: V(size, size, size), c: green(depth / 9) });
    if (depth === 9) return;
    const top = origin.clone().addScaledVector(up, size);
    const right = V(1, 0, 0).applyQuaternion(q);
    for (const [side, angle, k] of [[-1, a, Math.cos(a)], [1, -(Math.PI / 2 - a), Math.sin(a)]] as [number, number, number][]) {
      const tilt = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Z, angle));
      const child = size * k;
      const corner = top.clone().addScaledVector(right, (side * size) / 2);
      const centre = corner.addScaledVector(V(1, 0, 0).applyQuaternion(tilt), (-side * child) / 2);
      // twist each generation a quarter turn so the classic flat figure fills 3D
      grow(centre, tilt.multiply(new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2)), child, depth + 1);
    }
  })(V(0, 0, 0), new THREE.Quaternion(), 0.85, 0);
  group.add(instances(new THREE.BoxGeometry(1, 1, 1), items));
  return { group };
}

function fibonacci(): Tree {
  const group = base();
  const golden = Math.PI * (3 - Math.sqrt(5));
  const items = [];
  const N = 600;
  for (let n = 0; n < N; n++) {
    const f = Math.sqrt((n + 0.5) / N); // equal area per seed on a cone
    const r = R * f;
    const bauble = n % 21 === 0;
    const s = bauble ? 0.15 : 0.09;
    items.push({
      p: V(Math.cos(n * golden) * r, H * (1 - f), Math.sin(n * golden) * r),
      s: V(s, s, s),
      c: bauble ? hsl(n % 2 ? 0.98 : 0.12, 0.85) : green(1 - f),
    });
  }
  group.add(instances(new THREE.SphereGeometry(1, 10, 8), items));
  return { group };
}

function euclid(): Tree {
  const group = base();
  const spin: THREE.Group[] = [];
  let y = 0;
  [1.9, 1.55, 1.22, 0.9, 0.62].forEach((r, i) => {
    const h = r * 0.95;
    const color = hsl(0.02 + i * 0.11, 0.8, 0.6);
    const tier = new THREE.Group();
    tier.position.y = y;
    const cone = new THREE.ConeGeometry(r, h, 3).translate(0, h / 2, 0);
    tier.add(new THREE.LineSegments(new THREE.EdgesGeometry(cone), new THREE.LineBasicMaterial({ color })));
    tier.add(new THREE.Mesh(cone, mat(color, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })));
    // insphere of a triangular pyramid: radius = 3 x volume / surface area
    const side = r * Math.sqrt(3);
    const baseArea = (Math.sqrt(3) / 4) * side * side;
    const slant = Math.hypot(h, r / 2);
    const inR = (baseArea * h) / (baseArea + 1.5 * side * slant);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(inR, 24, 16), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    ball.position.y = inR;
    tier.add(ball);
    group.add(tier);
    spin.push(tier);
    y += h * 0.55;
  });
  return { group, update: (t) => spin.forEach((s, i) => (s.rotation.y = t * 0.25 * (i % 2 ? -1 : 1))) };
}

function newton(): Tree {
  const group = base();
  const glass = mat('#9fd8ff', { transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.05 });
  ([[1.9, 1.7, 0], [1.45, 1.5, 1.05], [1.0, 1.4, 2.1]] as [number, number, number][]).forEach(([w, h, y]) => {
    const g = new THREE.ConeGeometry(w, h, 3).translate(0, y + h / 2, 0);
    group.add(new THREE.Mesh(g, glass));
    group.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: '#bfe6ff' })));
  });
  group.add(line([V(-3, 1.2, 0.6), V(-0.7, 1.9, 0.6)], '#ffffff'));
  // Cauchy dispersion n = A + B / wavelength^2, exit angle by Snell (spread exaggerated)
  [700, 610, 580, 530, 470, 420].forEach((nm, i) => {
    const n = 1.5 + 6000 / (nm * nm);
    const out = Math.asin(Math.min(1, n * Math.sin(0.65)));
    const angle = 0.3 - (out - 1.15) * 5;
    const from = V(0.55, 1.95, 0.6);
    const to = from.clone().add(V(Math.cos(angle) * 2.1, Math.sin(angle) * 2.1, 0));
    const color = hsl([0, 0.08, 0.15, 0.33, 0.6, 0.76][i], 0.95, 0.6);
    group.add(line([V(-0.7, 1.9, 0.6), from], '#ffffff', 0.35));
    group.add(tube([from, to], 0.04, new THREE.MeshBasicMaterial({ color }), 2));
  });
  return { group };
}

function euler(): Tree {
  const group = base();
  const strands = ([['#ffa02b', 0], ['#22b5ff', Math.PI]] as [string, number][]).map(([color, phase]) => {
    const pts = [];
    for (let i = 0; i <= 500; i++) {
      const t = i / 500;
      const theta = t * TAU * 7 + phase;
      const r = R * (1 - t) + 0.04;
      pts.push(V(r * Math.cos(theta), t * H, r * Math.sin(theta)));
    }
    const m = tube(pts, 0.07, mat(color, { emissive: color, emissiveIntensity: 0.3 }), 700);
    group.add(m);
    return m;
  });
  return { group, update: (t) => strands.forEach((s) => (s.rotation.y = t * 0.5)) };
}

function gauss(): Tree {
  const group = base();
  const f = (r: number) => H * Math.exp((-r * r) / (2 * 0.62 * 0.62));
  const color = (y: number) => hsl(0.52 - 0.37 * (y / H), 0.75, 0.55);
  const coloured = (pts: THREE.Vector3[]) => {
    const g = colorByHeight(new THREE.BufferGeometry().setFromPoints(pts), (x, y) => color(y));
    return new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true }));
  };
  for (let k = 1; k <= 28; k++) {
    const r = (k / 28) * 2.1;
    group.add(coloured(Array.from({ length: 65 }, (_, i) => V(r * Math.cos((i / 64) * TAU), f(r), r * Math.sin((i / 64) * TAU)))));
  }
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * TAU;
    group.add(coloured(Array.from({ length: 50 }, (_, i) => {
      const r = (i / 49) * 2.1;
      return V(r * Math.cos(a), f(r), r * Math.sin(a));
    })));
  }
  return { group };
}

function fourier(): Tree {
  const group = base();
  // partial sawtooth series shapes the tiers
  const saw = (x: number) => [1, 2, 3, 4, 5, 6].reduce((sum, k) => sum + Math.sin(k * x) / k, 0) * (2 / Math.PI);
  for (let j = 0; j <= 70; j++) {
    const t = j / 72;
    const r = R * (1 - t) * (1 + 0.24 * saw(t * TAU * 5));
    const pts = Array.from({ length: 49 }, (_, i) => V(r * Math.cos((i / 48) * TAU), t * H, r * Math.sin((i / 48) * TAU)));
    group.add(line(pts, green(t)));
  }
  // epicycles: odd harmonics of a square wave
  const ks = [1, 3, 5, 7, 9];
  const circles = ks.map((k) => {
    const r = 0.75 / k;
    const c = line(Array.from({ length: 41 }, (_, i) => V(r * Math.cos((i / 40) * TAU), r * Math.sin((i / 40) * TAU), 0)), '#ffe9a8');
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05), new THREE.MeshBasicMaterial({ color: '#ff5c5c' }));
    group.add(c, dot);
    return { c, dot, r, k };
  });
  const update = (t: number) => {
    let x = 0;
    let y = 1.5;
    for (const { c, dot, r, k } of circles) {
      c.position.set(x, y, 2);
      x += r * Math.cos(k * t);
      y += r * Math.sin(k * t);
      dot.position.set(x, y, 2);
    }
  };
  return { group, update };
}

function riemann(): Tree {
  const group = base();
  const stacks = [5, 9, 17, 33].map((n) => {
    const s = new THREE.Group();
    const dx = H / n;
    for (let i = 0; i < n; i++) {
      const r = R * (1 - (i + 0.5) / n); // midpoint rule on a cone
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dx * 0.82, 40), mat(hsl(0.6 - (0.2 * i) / n, 0.75, 0.55)));
      disc.position.y = (i + 0.5) * dx;
      s.add(disc);
    }
    group.add(s);
    return s;
  });
  return { group, update: (t) => stacks.forEach((s, i) => (s.visible = Math.floor(t / 1.5) % stacks.length === i)) };
}

function sierpinski(): Tree {
  const group = base();
  const corners = [V(0, H, 0), ...[0, 1, 2].map((i) => V(2.1 * Math.sin((i * TAU) / 3), 0, 2.1 * Math.cos((i * TAU) / 3)))];
  const pos: number[] = [];
  (function split(v: THREE.Vector3[], depth: number) {
    if (depth === 0) {
      for (const face of [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]]) face.forEach((i) => pos.push(...v[i].toArray()));
      return;
    }
    v.forEach((corner) => split(v.map((o) => o.clone().add(corner).multiplyScalar(0.5)), depth - 1));
  })(corners, 5);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  colorByHeight(g, (x, y) => hsl(0.13 + 0.3 * (1 - y / H), 0.75, 0.55));
  group.add(new THREE.Mesh(g, mat('#ffffff', { vertexColors: true, flatShading: true, side: THREE.DoubleSide })));
  return { group };
}

function cantor(): Tree {
  const group = base();
  const items: Item[] = [];
  let set: number[][] = [[-0.5, 0.5]];
  for (let level = 0; level < 6; level++) {
    const width = 0.55 + level * 0.62;
    const y = 3.65 - level * 0.7;
    const colour = hsl([0.12, 0.5, 0.45, 0.11, 0.02, 0.98][level], 0.7, level ? 0.55 : 0.8);
    // Cantor dust: the set crossed with itself
    for (const [a, b] of set)
      for (const [c, d] of set)
        items.push({ p: V(((a + b) / 2) * width, y, ((c + d) / 2) * width), s: V((b - a) * width, 0.3, (d - c) * width), c: colour });
    set = set.flatMap(([a, b]) => [[a, a + (b - a) / 3], [b - (b - a) / 3, b]]);
  }
  group.add(instances(new THREE.BoxGeometry(1, 1, 1), items));
  return { group };
}

function pascal(): Tree {
  const group = base();
  const n = 13;
  const fact = [1];
  for (let i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
  const items: Item[] = [];
  for (let layer = 0; layer < n; layer++) {
    for (let i = 0; i <= layer; i++) {
      for (let j = 0; i + j <= layer; j++) {
        const k = layer - i - j;
        const c = fact[layer] / (fact[i] * fact[j] * fact[k]); // trinomial coefficient
        const r = (layer / (n - 1)) * 2.2;
        const p = V(0, H - (layer / (n - 1)) * H, 0);
        if (layer) {
          [i, j, k].forEach((w, m) => {
            p.x += (w / layer) * r * Math.sin((m * TAU) / 3);
            p.z += (w / layer) * r * Math.cos((m * TAU) / 3);
          });
        }
        items.push({ p, s: V(0.13, 0.13, 0.13), c: [hsl(0.98, 0.75), hsl(0.42, 0.65, 0.45), hsl(0.12, 0.85)][c % 3] });
      }
    }
  }
  group.add(instances(new THREE.SphereGeometry(1, 10, 8), items));
  return { group };
}

function koch(): Tree {
  const group = base();
  let pts = [0, 1, 2].map((i) => new THREE.Vector2(Math.cos((-i * TAU) / 3), Math.sin((-i * TAU) / 3)));
  for (let it = 0; it < 4; it++) {
    pts = pts.flatMap((a, i) => {
      const d = pts[(i + 1) % pts.length].clone().sub(a).divideScalar(3);
      const p1 = a.clone().add(d);
      const tip = p1.clone().add(d.clone().rotateAround(new THREE.Vector2(), Math.PI / 3));
      return [a, p1, tip, a.clone().addScaledVector(d, 2)];
    });
  }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.1, bevelEnabled: false }).rotateX(-Math.PI / 2);
  const plates: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(g, mat(hsl(0.57 - i * 0.008, 0.8, 0.45 + i * 0.05)));
    const s = 2.1 * (1 - i / 10);
    m.scale.set(s, 1, s);
    m.position.y = i * 0.44;
    group.add(m);
    plates.push(m);
  }
  return { group, update: (t) => plates.forEach((p, i) => (p.rotation.y = t * 0.2 * (i % 2 ? -1 : 1))) };
}

function mandelbrot(): Tree {
  const group = base();
  const nx = 90;
  const ny = 130;
  const size = H / ny;
  const items: Item[] = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      // real axis stands upright: antenna at the top, cardioid at the bottom
      const re = 0.45 - ((j + 0.5) / ny) * 2.45;
      const im = ((i + 0.5) / nx - 0.5) * 2.4;
      let x = 0, y = 0, k = 0;
      while (k < 60 && x * x + y * y <= 4) {
        [x, y] = [x * x - y * y + re, 2 * x * y + im];
        k++;
      }
      if (k < 7) continue;
      const inside = k === 60;
      const depth = inside ? 0.4 : 0.05 + k * 0.006;
      items.push({
        p: V((i + 0.5 - nx / 2) * size, (j + 0.5) * size, 0),
        s: V(size, size, depth),
        c: inside ? hsl(0.4, 0.75, 0.3) : hsl(0.38 - Math.min(k, 30) * 0.008, 0.8, 0.45),
      });
    }
  }
  group.add(instances(new THREE.BoxGeometry(1, 1, 1), items));
  return { group };
}

function lorenz(): Tree {
  const group = base();
  const f = ([x, y, z]: number[]) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z];
  const add = (p: number[], k: number[], h: number) => p.map((v, i) => v + k[i] * h);
  let p = [0.1, 0, 20];
  const pts: THREE.Vector3[] = [];
  const h = 0.008;
  for (let i = 0; i < 3500; i++) {
    const k1 = f(p);
    const k2 = f(add(p, k1, h / 2));
    const k3 = f(add(p, k2, h / 2));
    const k4 = f(add(p, k3, h));
    p = p.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    pts.push(V(p[0] * 0.1, p[2] * 0.082, p[1] * 0.07));
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  colorByHeight(g, (x, y) => hsl((0.5 + 0.55 * (y / H)) % 1, 0.8, 0.62));
  group.add(new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true })));
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.09), new THREE.MeshBasicMaterial({ color: '#fff6c2' }));
  group.add(light);
  return { group, update: (t) => light.position.copy(pts[Math.floor(t * 120) % pts.length]) };
}

function voronoi(): Tree {
  const group = base();
  const random = rng(7);
  const at = (u: number, t: number) => V(Math.sin(u * TAU) * fir(t), t * H, Math.cos(u * TAU) * fir(t));
  const seeds = Array.from({ length: 110 }, (_, i) => ({
    p: at(random(), 1 - Math.sqrt(random())),
    c: hsl([0.45, 0.02, 0.13, 0.36, 0.52][i % 5], 0.7, 0.5),
  }));
  const lead = hsl(0.13, 0.4, 0.85);
  group.add(shell(220, 180, (u, t) => {
    const p = at(u, Math.min(t, 0.999));
    let d1 = Infinity, d2 = Infinity, near = seeds[0];
    for (const s of seeds) {
      const d = p.distanceTo(s.p);
      if (d < d1) { d2 = d1; d1 = d; near = s; }
      else if (d < d2) d2 = d;
    }
    return { color: d2 - d1 < 0.04 ? lead : near.c };
  }));
  return { group };
}

function hilbert(): Tree {
  const group = base();
  const order = 5;
  const n = 1 << order;
  const pts: THREE.Vector3[] = [];
  for (let d = 0; d < n * n; d++) {
    let x = 0, y = 0, q = d;
    for (let s = 1; s < n; s *= 2) {
      const rx = 1 & (q >> 1);
      const ry = 1 & (q ^ rx);
      if (!ry) {
        if (rx) { x = s - 1 - x; y = s - 1 - y; }
        [x, y] = [y, x];
      }
      x += s * rx;
      y += s * ry;
      q >>= 2;
    }
    const a = (x / n) * TAU;
    const t = (y + 0.5) / (n + 1);
    const r = R * (1 - t) + 0.05;
    pts.push(V(Math.sin(a) * r, t * H, Math.cos(a) * r));
  }
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) curve.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  const g = new THREE.TubeGeometry(curve, 6000, 0.022, 5);
  colorByHeight(g, (x, y) => hsl(0.02 + 0.4 * (y / H), 0.85, 0.55));
  group.add(new THREE.Mesh(g, mat('#ffffff', { vertexColors: true })));
  group.add(new THREE.Mesh(new THREE.ConeGeometry(R * 0.93, H * 0.93, 48).translate(0, (H * 0.93) / 2, 0), mat('#123b34')));
  return { group };
}

function penrose(): Tree {
  const group = base();
  const phi = (1 + Math.sqrt(5)) / 2;
  const P = (x: number, y: number) => new THREE.Vector2(x, y);
  const mix = (a: THREE.Vector2, b: THREE.Vector2) => a.clone().lerp(b, 1 / phi);
  type Tri = [number, THREE.Vector2, THREE.Vector2, THREE.Vector2];
  let tris: Tri[] = Array.from({ length: 10 }, (_, i): Tri => {
    let b = P(Math.cos(((2 * i - 1) * Math.PI) / 10), Math.sin(((2 * i - 1) * Math.PI) / 10)).multiplyScalar(3.6);
    let c = P(Math.cos(((2 * i + 1) * Math.PI) / 10), Math.sin(((2 * i + 1) * Math.PI) / 10)).multiplyScalar(3.6);
    if (i % 2 === 0) [b, c] = [c, b];
    return [0, P(0, 0), b, c];
  });
  // Robinson triangle subdivision (rhomb tiling, P3)
  for (let it = 0; it < 5; it++) {
    tris = tris.flatMap(([kind, a, b, c]): Tri[] => {
      if (kind === 0) {
        const p = mix(a, b);
        return [[0, c, p, b], [1, p, c, a]];
      }
      const q = mix(b, a);
      const r = mix(b, c);
      return [[1, r, c, a], [1, q, r, b], [0, r, q, a]];
    });
  }
  // tree silhouette: right edge bottom to top, then mirrored
  const right = [[1.95, 0], [0.85, 1], [1.45, 1], [0.6, 2], [1.05, 2], [0.4, 2.9], [0.7, 2.9], [0, H]];
  const outline = [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => P(x, y));
  const inside = (p: THREE.Vector2) =>
    outline.reduce((odd, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return (a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x ? !odd : odd;
    }, false);
  const fill: number[] = [];
  const colors: number[] = [];
  const edges: THREE.Vector3[] = [];
  const palette = [hsl(0.99, 0.75, 0.5), hsl(0.11, 0.55, 0.68)];
  for (const [kind, a, b, c] of tris) {
    const tri = [a, b, c].map((v) => P(v.x, v.y + 1.8));
    const mid = P((tri[0].x + tri[1].x + tri[2].x) / 3, (tri[0].y + tri[1].y + tri[2].y) / 3);
    if (!inside(mid)) continue;
    for (const v of tri) {
      fill.push(v.x, v.y, 0);
      palette[kind].toArray(colors, colors.length);
    }
    for (const [u, v] of [[tri[2], tri[0]], [tri[0], tri[1]]]) edges.push(V(u.x, u.y, 0.01), V(v.x, v.y, 0.01));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(fill, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const panel = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const tiling = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges), new THREE.LineBasicMaterial({ color: '#fff1cf' }));
  // two crossed panels so it still reads as a tree from the side
  for (const angle of [0, Math.PI / 2]) {
    const half = new THREE.Group();
    half.add(panel.clone(), tiling.clone());
    half.rotation.y = angle;
    group.add(half);
  }
  return { group };
}

function lissajous(): Tree {
  const group = base();
  const rings = [[3, 2], [4, 3], [5, 3], [5, 4], [6, 5], [7, 5], [7, 6]].map(([a, b], i) => {
    const r = R * (1 - i / 8);
    const pts = Array.from({ length: 240 }, (_, k) => {
      const s = (k / 240) * TAU;
      return V(r * Math.sin(a * s + Math.PI / 4), 0.14 * Math.sin((a + b) * s), r * Math.sin(b * s));
    });
    const color = hsl(0.55 - i * 0.09 + (i > 6 ? 1 : 0), 0.8, 0.58);
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 500, 0.04, 6, true), mat(color, { emissive: color, emissiveIntensity: 0.2 }));
    m.position.y = 0.15 + i * 0.56;
    group.add(m);
    return m;
  });
  return { group, update: (t) => rings.forEach((m, i) => (m.rotation.y = t * 0.3 + i * 0.4)) };
}

function conway(): Tree {
  const group = base();
  const n = 25;
  const layers = 20;
  const random = rng(2025);
  let cells = new Uint8Array(n * n);
  // four-fold symmetric random soup
  for (let y = 0; y <= n >> 1; y++)
    for (let x = 0; x <= n >> 1; x++) {
      const v = random() < 0.42 ? 1 : 0;
      for (const [i, j] of [[x, y], [n - 1 - x, y], [x, n - 1 - y], [n - 1 - x, n - 1 - y]]) cells[j * n + i] = v;
    }
  const items = [];
  const size = 0.16;
  for (let g = 0; g < layers; g++) {
    const radius = (R * (1 - g / layers)) / size + 0.5;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (cells[y * n + x] && Math.hypot(x - (n - 1) / 2, y - (n - 1) / 2) < radius)
          items.push({
            p: V((x - (n - 1) / 2) * size, (g + 0.5) * (H / layers), (y - (n - 1) / 2) * size),
            s: V(size * 0.85, (H / layers) * 0.85, size * 0.85),
            c: (x * 7 + y * 7 + g) % 29 === 0 ? hsl(0.11, 0.9) : green(g / layers),
          });
    const next = new Uint8Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let s = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) if (dx || dy) s += cells[((y + dy + n) % n) * n + ((x + dx + n) % n)];
        next[y * n + x] = s === 3 || (s === 2 && cells[y * n + x]) ? 1 : 0; // B3/S23
      }
    cells = next;
  }
  group.add(instances(new THREE.BoxGeometry(1, 1, 1), items));
  return { group };
}

function turing(): Tree {
  const group = base();
  const w = 128, h = 96;
  const random = rng(11);
  let u = new Float32Array(w * h).fill(1), v = new Float32Array(w * h);
  let u2 = u.slice(), v2 = v.slice();
  for (let s = 0; s < 70; s++) {
    const x = Math.floor(random() * w), y = Math.floor(random() * (h - 6));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) v[(y + j) * w + ((x + i) % w)] = 0.6;
  }
  // Gray-Scott reaction-diffusion, wrapping around the trunk
  for (let step = 0; step < 3500; step++) {
    for (let y = 0; y < h; y++) {
      const up = Math.max(y - 1, 0) * w, down = Math.min(y + 1, h - 1) * w, row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x, l = row + ((x + w - 1) % w), r = row + ((x + 1) % w);
        const uvv = u[i] * v[i] * v[i];
        u2[i] = u[i] + 0.2 * (u[l] + u[r] + u[up + x] + u[down + x] - 4 * u[i]) - uvv + 0.037 * (1 - u[i]);
        v2[i] = v[i] + 0.1 * (v[l] + v[r] + v[up + x] + v[down + x] - 4 * v[i]) + uvv - (0.037 + 0.06) * v[i];
      }
    }
    [u, u2] = [u2, u];
    [v, v2] = [v2, v];
  }
  const a = hsl(0.45, 0.6, 0.32), b = hsl(0.05, 0.9, 0.55);
  group.add(shell(w, h - 1, (_u, _t, i, j) => {
    const k = THREE.MathUtils.smoothstep(v[j * w + i], 0.08, 0.28);
    return { color: a.clone().lerp(b, k), lift: 0.11 * k };
  }));
  return { group };
}

export const TREES: { name: string; formula: string; build: () => Tree }[] = [
  { name: 'Pythagoras', formula: 'a² + b² = c², squares grown into cubes', build: pythagoras },
  { name: 'Fibonacci', formula: 'each seed turns 137.5° from the last', build: fibonacci },
  { name: 'Euclid', formula: 'inscribed sphere r = 3V / A', build: euclid },
  { name: 'Newton', formula: 'n₁ sin θ₁ = n₂ sin θ₂', build: newton },
  { name: 'Euler', formula: 'e^(iθ) = cos θ + i sin θ', build: euler },
  { name: 'Gauss', formula: 'f(r) = e^(−r² / 2σ²)', build: gauss },
  { name: 'Fourier', formula: 'f(x) = Σ sin(kx) / k', build: fourier },
  { name: 'Riemann', formula: 'Σ π r(xᵢ)² Δx → volume of a cone', build: riemann },
  { name: 'Sierpiński', formula: 'dimension = log 4 / log 2 = 2', build: sierpinski },
  { name: 'Cantor', formula: 'dust: dimension = log 4 / log 3 ≈ 1.262', build: cantor },
  { name: 'Pascal', formula: 'n! / (i! j! k!) mod 3', build: pascal },
  { name: 'Koch', formula: 'dimension = log 4 / log 3 ≈ 1.262', build: koch },
  { name: 'Mandelbrot', formula: 'z → z² + c', build: mandelbrot },
  { name: 'Lorenz', formula: 'σ = 10, ρ = 28, β = 8/3', build: lorenz },
  { name: 'Voronoi', formula: 'each cell: points nearest one seed', build: voronoi },
  { name: 'Hilbert', formula: 'order 5 curve, 1,024 points', build: hilbert },
  { name: 'Penrose', formula: 'aperiodic tiling, φ = (1 + √5) / 2', build: penrose },
  { name: 'Lissajous', formula: 'x = sin(at + δ), z = sin(bt)', build: lissajous },
  { name: 'Conway', formula: 'Life B3/S23, one generation per layer', build: conway },
  { name: 'Turing', formula: '∂u/∂t = D∇²u + f(u, v)', build: turing },
];
