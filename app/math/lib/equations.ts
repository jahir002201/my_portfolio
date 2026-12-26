import * as THREE from 'three';
import type { Entry, Frame, Point, Slider } from './types';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const C = { pink: '#ff6b81', gold: '#ffc83d', cyan: '#38d0ff', green: '#4be0a0', violet: '#b98cff', white: '#f6f1e4', dim: '#4a5688' };

const mat = (color: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...extra });
function add<T extends THREE.Object3D>(g: THREE.Object3D, obj: T, x = 0, y = 0, z = 0): T {
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
const box = (g: THREE.Object3D, w: number, h: number, d: number, color: string, extra?: THREE.MeshStandardMaterialParameters) => add(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extra)));
const ball = (g: THREE.Object3D, r: number, color: string) => add(g, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, { emissive: color, emissiveIntensity: 0.3 })));
const arrow = (g: THREE.Object3D, color: string) => add(g, new THREE.ArrowHelper(V(1, 0, 0), V(), 1, color, 0.18, 0.1));
function setArrow(a: THREE.ArrowHelper, from: THREE.Vector3, vec: THREE.Vector3) {
  const len = vec.length();
  a.visible = len > 0.01;
  if (!a.visible) return;
  a.position.copy(from);
  a.setDirection(vec.clone().divideScalar(len));
  a.setLength(len, Math.min(0.18, len * 0.4), Math.min(0.1, len * 0.25));
}
function line(g: THREE.Object3D, n: number, color: THREE.ColorRepresentation, opacity = 1) {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  l.frustumCulled = false;
  g.add(l);
  return (fn: (u: number, i: number) => number[]) => {
    const p = geo.attributes.position;
    for (let i = 0; i < n; i++) p.setXYZ(i, ...(fn(i / (n - 1), i) as Point));
    p.needsUpdate = true;
  };
}
function cloud(g: THREE.Object3D, n: number, size: number, color?: string) {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.PointsMaterial({ size, color: color || '#ffffff', vertexColors: !color });
  if (!color) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  g.add(pts);
  return geo;
}
// height surface over the unit square, coloured by the value returned
function surface(g: THREE.Object3D, n: number, wire = false) {
  const geo = new THREE.PlaneGeometry(1, 1, n, n);
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, wireframe: wire, roughness: 0.6 }));
  mesh.frustumCulled = false;
  g.add(mesh);
  const uv = geo.attributes.uv;
  const c = new THREE.Color();
  return (fn: (u: number, v: number) => number[]) => {
    for (let i = 0; i < uv.count; i++) {
      const [x, y, z, hue, light = 0.55] = fn(uv.getX(i), uv.getY(i));
      geo.attributes.position.setXYZ(i, x, y, z);
      c.setHSL(hue, 0.7, light).toArray(geo.attributes.color.array as Float32Array, i * 3);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
const fmt = (x: number, d = 2) => x.toFixed(d);

/* Each entry: build(group) returns frame(time, slider, dt), which returns the live readout. */

function pythagoras(g: THREE.Group): Frame {
  const squares = [C.pink, C.cyan, C.gold].map((c) => box(g, 1, 1, 0.25, c));
  const tri = line(g, 4, C.white);
  return (t, a) => {
    const b = 2;
    const c = Math.hypot(a, b);
    const s = 0.6;
    const ox = -b * s * 0.5, oy = -0.6;
    squares[0].scale.set(a * s, a * s, 1);
    squares[0].position.set(ox - (a * s) / 2, oy + (a * s) / 2, 0);
    squares[1].scale.set(b * s, b * s, 1);
    squares[1].position.set(ox + (b * s) / 2, oy - (b * s) / 2, 0);
    squares[2].scale.set(c * s, c * s, 1);
    squares[2].rotation.z = -Math.atan2(a, b);
    squares[2].position.set(ox + (b * s) / 2 + (a * s) / 2, oy + (a * s) / 2 + (b * s) / 2, 0);
    const pts = [[ox, oy, 0.2], [ox + b * s, oy, 0.2], [ox, oy + a * s, 0.2], [ox, oy, 0.2]];
    tri((_, i) => pts[i]);
    return `${fmt(a * a)} + ${fmt(b * b)} = ${fmt(c * c)}  (pink + blue = gold)`;
  };
}

function logarithms(g: THREE.Group): Frame {
  const left = box(g, 0.8, 1, 0.8, C.pink);
  const top = box(g, 0.8, 1, 0.8, C.cyan);
  const product = box(g, 0.8, 1, 0.8, C.gold);
  return (t, a) => {
    const b = 8, k = 1.3;
    const la = Math.log10(a) * k, lb = Math.log10(b) * k;
    left.scale.y = Math.max(la, 0.001);
    left.position.set(-0.9, -1.8 + la / 2, 0);
    top.scale.y = lb;
    top.position.set(-0.9, -1.8 + la + lb / 2, 0);
    product.scale.y = la + lb;
    product.position.set(0.9, -1.8 + (la + lb) / 2, 0);
    return `log ${a} + log ${b} = ${fmt(Math.log10(a), 3)} + ${fmt(Math.log10(b), 3)} = log ${a * b}`;
  };
}

function euler(g: THREE.Group): Frame {
  const at = (th: number): Point => [-3 + th * 0.95, 1.3 * Math.sin(th), 1.3 * Math.cos(th)];
  line(g, 300, C.white, 0.35)((u) => at(u * TAU));
  line(g, 2, C.dim)((u) => [-3.3 + u * 6.8, 0, 0]);
  const path = line(g, 200, C.gold);
  const dot = ball(g, 0.14, C.gold);
  const radius = arrow(g, C.pink);
  return (t, th) => {
    path((u) => at(u * th));
    const p = V(...at(th));
    dot.position.copy(p);
    setArrow(radius, V(p.x, 0, 0), V(0, p.y, p.z));
    const s = Math.sin(th);
    return `θ = ${fmt(th / Math.PI)}π:  e^(iθ) = ${fmt(Math.cos(th))} ${s < 0 ? '−' : '+'} ${fmt(Math.abs(s))}i`;
  };
}

function polyhedra(g: THREE.Group): Frame {
  const defs: [string, THREE.BufferGeometry, number, number, number][] = [
    ['Tetrahedron', new THREE.TetrahedronGeometry(1.9), 4, 6, 4],
    ['Cube', new THREE.BoxGeometry(2.4, 2.4, 2.4), 8, 12, 6],
    ['Octahedron', new THREE.OctahedronGeometry(2), 6, 12, 8],
    ['Dodecahedron', new THREE.DodecahedronGeometry(1.8), 20, 30, 12],
    ['Icosahedron', new THREE.IcosahedronGeometry(1.9), 12, 30, 20],
  ];
  const solids = defs.map(([name, geo, v, e, f]) => {
    const s = new THREE.Group();
    s.add(new THREE.Mesh(geo, mat(C.violet, { transparent: true, opacity: 0.55, flatShading: true })));
    s.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: C.white })));
    const seen = new Set<string>();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const q = V().fromBufferAttribute(p, i);
      const key = q.toArray().map((n) => n.toFixed(2)).join();
      if (!seen.has(key)) ball(s, 0.1, C.gold).position.copy(q);
      seen.add(key);
    }
    g.add(s);
    return { s, name, v, e, f };
  });
  return (t, k) => {
    solids.forEach((o, i) => {
      o.s.visible = i === k - 1;
      o.s.rotation.set(0.4, t * 0.5, 0);
    });
    const { name, v, e, f } = solids[k - 1];
    return `${name}:  ${v} − ${e} + ${f} = ${v - e + f}`;
  };
}

function newton(g: THREE.Group): Frame {
  add(g, new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 1.2), mat(C.dim)), 0, -0.9, 0);
  const cart = box(g, 1, 1, 1, C.cyan);
  const force = arrow(g, C.pink);
  let x = 0, v = 0;
  return (t, m, dt) => {
    const F = 6, a = F / m;
    v += a * dt * 0.4;
    x += v * dt * 0.4;
    if (x > 5.5) x = v = 0;
    const s = Math.cbrt(m) * 0.6;
    cart.scale.setScalar(s);
    cart.position.set(-3 + x, -0.85 + s / 2, 0);
    setArrow(force, V(cart.position.x + s / 2, cart.position.y, 0), V(1.2, 0, 0));
    return `F = ${F} N, m = ${fmt(m, 1)} kg  →  a = ${fmt(a)} m/s²`;
  };
}

function gravity(g: THREE.Group): Frame {
  ball(g, 0.45, C.gold);
  const planet = ball(g, 0.16, C.cyan);
  const force = arrow(g, C.pink);
  const trail = line(g, 900, C.white, 0.5);
  let pos = V(), vel = V();
  let history: THREE.Vector3[] = [];
  let last: number | undefined;
  const GM = 8, r0 = 2;
  return (t, k, dt) => {
    if (k !== last) {
      pos = V(r0, 0, 0);
      vel = V(0, 0, -Math.sqrt(GM / r0) * k);
      history = [];
      last = k;
    }
    for (let i = 0; i < 20; i++) {
      const h = dt / 20;
      vel.addScaledVector(pos, (-GM / pos.length() ** 3) * h);
      pos.addScaledVector(vel, h);
    }
    history.push(pos.clone());
    if (history.length > 900) history.shift();
    trail((_, i) => history[Math.min(i, history.length - 1)].toArray());
    planet.position.copy(pos);
    setArrow(force, pos, pos.clone().multiplyScalar(-3 / pos.length() ** 3));
    const shape = Math.abs(k - 1) < 0.005 ? 'circle' : 'ellipse';
    return `launch speed ${fmt(k)} × circular speed: ${shape}, r = ${fmt(pos.length())}`;
  };
}

function wave(g: THREE.Group): Frame {
  const draw = surface(g, 70);
  return (t, m) => {
    const n = 2;
    const w = Math.hypot(m, n);
    draw((u, v) => {
      const h = Math.sin(m * Math.PI * u) * Math.sin(n * Math.PI * v) * Math.cos(w * t * 1.4);
      return [(u - 0.5) * 5.4, h * 0.9, (v - 0.5) * 4, 0.55 - h * 0.18];
    });
    return `standing wave mode (${m}, ${n}), frequency ∝ √(${m}² + ${n}²) = ${fmt(w)}`;
  };
}

function navier(g: THREE.Group): Frame {
  const N = 1800;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  const streaks = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true }));
  streaks.frustumCulled = false;
  g.add(streaks);
  const p = geo.attributes.position, col = geo.attributes.color;
  const home = Array.from({ length: N }, () => [Math.random() * TAU, Math.random() * TAU]);
  const q = home.map((h) => [...h]);
  const c = new THREE.Color();
  let age = 0;
  return (t, nu, dt) => {
    age += dt;
    if (age > 14) {
      age = 0;
      home.forEach((h, i) => (q[i] = [...h]));
    }
    const decay = Math.exp(-2 * nu * age); // Taylor-Green vortex, an exact solution
    q.forEach((s, i) => {
      const u = Math.sin(s[0]) * Math.cos(s[1]) * decay;
      const v = -Math.cos(s[0]) * Math.sin(s[1]) * decay;
      s[0] += u * dt * 1.5;
      s[1] += v * dt * 1.5;
      const x = (s[0] - Math.PI) * 0.85, y = (s[1] - Math.PI) * 0.7;
      p.setXYZ(i * 2, x, y, 0);
      p.setXYZ(i * 2 + 1, x - u * 0.3, y - v * 0.25, 0);
      c.setHSL(0.62 - Math.hypot(u, v) * 0.55, 0.85, 0.6);
      col.setXYZ(i * 2, c.r, c.g, c.b);
      col.setXYZ(i * 2 + 1, c.r * 0.3, c.g * 0.3, c.b * 0.3);
    });
    p.needsUpdate = col.needsUpdate = true;
    return `Taylor–Green vortex: speed left = e^(−2νt) = ${fmt(decay * 100, 0)}%`;
  };
}

function maxwell(g: THREE.Group): Frame {
  const N = 40;
  const E = Array.from({ length: N }, () => arrow(g, C.pink));
  const B = Array.from({ length: N }, () => arrow(g, C.cyan));
  const tipE = line(g, N, C.pink), tipB = line(g, N, C.cyan);
  line(g, 2, C.white)((u) => [-3.6 + u * 7.2, 0, 0]);
  let phase = 0;
  return (t, f, dt) => {
    phase += dt * f * 2.5;
    const x = (i: number) => -3.4 + (i / (N - 1)) * 6.8;
    const a = (i: number) => 1.3 * Math.sin(f * x(i) * 1.6 - phase);
    for (let i = 0; i < N; i++) {
      setArrow(E[i], V(x(i), 0, 0), V(0, a(i), 0));
      setArrow(B[i], V(x(i), 0, 0), V(0, 0, a(i)));
    }
    tipE((_, i) => [x(i), a(i), 0]);
    tipB((_, i) => [x(i), 0, a(i)]);
    return 'pink: electric field, blue: magnetic field, travelling to the right';
  };
}

function entropy(g: THREE.Group): Frame {
  const N = 300;
  const geo = cloud(g, N, 0.11, C.gold);
  const p = geo.attributes.position;
  add(g, new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6, 3.2, 2)), new THREE.LineBasicMaterial({ color: C.dim })));
  const lnFact = [0];
  for (let i = 1; i <= N; i++) lnFact[i] = lnFact[i - 1] + Math.log(i);
  let q: { p: THREE.Vector3; v: THREE.Vector3 }[] = [];
  let age = 0;
  const reset = () => {
    age = 0;
    q = Array.from({ length: N }, () => ({
      p: V(-3 + Math.random() * 1.5, (Math.random() - 0.5) * 3.2, (Math.random() - 0.5) * 2),
      v: V().randomDirection(),
    }));
  };
  reset();
  return (t, speed, dt) => {
    age += dt;
    if (age > 20) reset();
    let left = 0;
    q.forEach((m, i) => {
      m.p.addScaledVector(m.v, speed * dt);
      (['x', 'y', 'z'] as const).forEach((k, j) => {
        const lim = [3, 1.6, 1][j];
        if (Math.abs(m.p[k]) > lim) {
          m.p[k] = Math.sign(m.p[k]) * lim;
          m.v[k] *= -1;
        }
      });
      if (m.p.x < 0) left++;
      p.setXYZ(i, m.p.x, m.p.y, m.p.z);
    });
    p.needsUpdate = true;
    return `${left} left, ${N - left} right:  S / k = ln W = ${fmt(lnFact[N] - lnFact[left] - lnFact[N - left], 1)}`;
  };
}

function relativity(g: THREE.Group): Frame {
  const draw = surface(g, 48, true);
  const star = ball(g, 1, C.gold);
  const moon = ball(g, 0.12, C.cyan);
  return (t, grams) => {
    const depth = 0.35 + grams * 0.22;
    const y = (r: number) => 0.8 - depth / Math.sqrt(r * r + 0.35);
    draw((u, v) => {
      const x = (u - 0.5) * 6.4, z = (v - 0.5) * 6.4;
      return [x, y(Math.hypot(x, z)), z, 0.62, 0.65];
    });
    const s = 0.18 + grams * 0.025;
    star.scale.setScalar(s);
    star.position.y = y(0) + s;
    moon.position.set(2 * Math.cos(t), y(2) + 0.12, 2 * Math.sin(t));
    return `E = mc²: ${grams} g of mass = ${fmt(grams * 0.89875, 2)} × 10¹⁴ J (the curved grid is a sketch)`;
  };
}

function schrodinger(g: THREE.Group): Frame {
  const N = 500;
  const psi = line(g, N, C.violet);
  const env = line(g, N, C.gold);
  const re = line(g, N, C.cyan, 0.5);
  line(g, 2, C.dim)((u) => [-3.6 + u * 7.2, 0, 0]);
  let age = 0;
  let last: number | undefined;
  return (time, k, dt) => {
    age += dt * 0.5;
    if (k !== last || k * age > 5 || age > 6) age = 0;
    last = k;
    const s = 0.55, tau = age / (s * s);
    const den = 1 + tau * tau;
    const at = (u: number): Point => {
      const x = -3.5 + u * 7;
      const X = x + 2.5 - k * age;
      const amp = 1.6 * den ** -0.25 * Math.exp((-X * X) / (2 * s * s * den));
      const phase = -0.5 * Math.atan(tau) + (X * X * tau) / (2 * s * s * den) + k * (x + 2.5 - (k * age) / 2);
      return [x, amp, phase];
    };
    psi((u) => { const [x, a, f] = at(u); return [x, a * Math.cos(f), a * Math.sin(f)]; });
    re((u) => { const [x, a, f] = at(u); return [x, a * Math.cos(f), 0]; });
    env((u) => { const [x, a] = at(u); return [x, a, 0]; });
    return `free particle, momentum k = ${fmt(k, 1)}: the wave packet moves and spreads`;
  };
}

function normal(g: THREE.Group): Frame {
  const balls = 220;
  const geo = cloud(g, balls, 0.14, C.cyan);
  const p = geo.attributes.position;
  const bars = Array.from({ length: 17 }, () => box(g, 0.3, 1, 0.3, C.violet));
  const curve = line(g, 100, C.gold);
  type Drop = { path: number[]; at: number };
  let drops: Drop[] = [];
  let counts: number[] = [];
  let total = 0;
  let last: number | undefined;
  const spawn = (n: number, delay: number): Drop => ({ path: Array.from({ length: n }, () => (Math.random() < 0.5 ? -1 : 1)), at: -delay });
  return (t, n, dt) => {
    if (n !== last) {
      drops = Array.from({ length: balls }, (_, i) => spawn(n, i * 0.25));
      counts = Array(n + 1).fill(0);
      total = 0;
      last = n;
    }
    const w = 0.34;
    drops.forEach((d, i) => {
      d.at += dt * 8;
      if (d.at >= n) {
        counts[d.path.filter((s) => s > 0).length]++;
        total++;
        drops[i] = d = spawn(n, Math.random() * 3);
      }
      const row = Math.max(0, Math.floor(d.at));
      let x = 0;
      for (let r = 0; r < row; r++) x += d.path[r];
      if (d.at > 0) x += d.path[row] * (d.at - row);
      p.setXYZ(i, (x * w) / 2, d.at < 0 ? 99 : 2.4 - (d.at / n) * 2.2, 0);
    });
    p.needsUpdate = true;
    const scale = 8;
    bars.forEach((b, k) => {
      b.visible = k <= n;
      const h = Math.max((counts[k] || 0) / Math.max(total, 1), 0.001) * scale;
      b.scale.y = h;
      b.position.set((k - n / 2) * w, -2 + h / 2, 0);
    });
    curve((u) => {
      const x = (u - 0.5) * (n + 1) * w;
      const z = x / w / Math.sqrt(n / 4);
      return [x, -2 + (scale * Math.exp((-z * z) / 2)) / Math.sqrt((TAU * n) / 4), 0.2];
    });
    return `${total} balls through ${n} rows of pegs approach the bell curve`;
  };
}

function fourier(g: THREE.Group): Frame {
  const terms = Array.from({ length: 8 }, (_, i) => line(g, 200, new THREE.Color().setHSL(0.5 + i * 0.06, 0.7, 0.6)));
  const sum = line(g, 500, C.gold);
  return (t, n) => {
    const term = (x: number, i: number) => (4 / Math.PI) * Math.sin((2 * i + 1) * (x + t)) / (2 * i + 1);
    terms.forEach((draw, i) =>
      draw((u) => [(u - 0.5) * 7, i < n ? term(u * 2 * TAU, i) * 0.8 : 99, -0.6 * (i + 1) + 1])
    );
    sum((u) => {
      let y = 0;
      for (let i = 0; i < n; i++) y += term(u * 2 * TAU, i);
      return [(u - 0.5) * 7, y * 1.2, 1.6];
    });
    return `${n} sine wave${n > 1 ? 's' : ''} added (gold) → square wave`;
  };
}

function shannon(g: THREE.Group): Frame {
  const H = (p: number) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  const at = (p: number): Point => [(p - 0.5) * 6, -0.4 + H(p) * 2.4, 0];
  line(g, 200, C.white)((u) => at(u));
  line(g, 2, C.dim)((u) => [-3 + u * 6, -0.4, 0]);
  const dot = ball(g, 0.16, C.gold);
  const bits = Array.from({ length: 100 }, (_, i) => {
    const b = box(g, 0.22, 0.22, 0.22, C.cyan);
    b.position.set(((i % 25) - 12) * 0.26, -1 - Math.floor(i / 25) * 0.3, 0);
    return b;
  });
  return (t, prob) => {
    dot.position.set(...at(prob));
    bits.forEach((b, i) => (b.material as THREE.MeshStandardMaterial).color.set((i * 37) % 100 < Math.round(prob * 100) ? C.pink : C.cyan));
    return `P(pink) = ${fmt(prob)}:  H = ${fmt(H(prob), 3)} bits per symbol`;
  };
}

function logistic(g: THREE.Group): Frame {
  const cols = 700, rows = 90;
  const geo = cloud(g, cols * rows, 0.014, C.cyan);
  const X = (r: number) => ((r - 2.5) / 1.5 - 0.5) * 7;
  const Y = (x: number) => x * 3.4 - 1.2;
  let n = 0;
  for (let i = 0; i < cols; i++) {
    const r = 2.5 + (1.5 * i) / (cols - 1);
    let x = 0.5;
    for (let k = 0; k < 300; k++) x = r * x * (1 - x);
    for (let k = 0; k < rows; k++) {
      x = r * x * (1 - x);
      geo.attributes.position.setXYZ(n++, X(r), Y(x), 0);
    }
  }
  const mark = line(g, 2, C.gold);
  const orbit = line(g, 60, C.pink);
  return (t, r) => {
    mark((u) => [X(r), Y(u), 0.02]);
    let x = 0.2;
    orbit((_, i) => {
      const point = [-3.5 + (i / 59) * 7, x * 1.1 - 2.6, 0];
      x = r * x * (1 - x);
      return point;
    });
    return `r = ${fmt(r, 3)} (gold line). Pink, below: xₙ over 60 steps`;
  };
}

function blackScholes(g: THREE.Group): Frame {
  const draw = surface(g, 50);
  const cdf = (x: number): number => {
    const k = 1 / (1 + 0.2316419 * Math.abs(x));
    const tail = 0.3989423 * Math.exp((-x * x) / 2) * k * (0.3193815 + k * (-0.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274))));
    return x > 0 ? 1 - tail : tail;
  };
  const call = (S: number, T: number, sig: number, K = 100, r = 0.03) => {
    const d1 = (Math.log(S / K) + (r + (sig * sig) / 2) * T) / (sig * Math.sqrt(T));
    return S * cdf(d1) - K * Math.exp(-r * T) * cdf(d1 - sig * Math.sqrt(T));
  };
  let last: number | undefined;
  return (t, sig) => {
    if (sig !== last) {
      draw((u, v) => {
        const c = call(50 + u * 100, 0.001 + v * 2, sig);
        return [(u - 0.5) * 5.6, -1.4 + c * 0.045, (0.5 - v) * 4, 0.6 - c * 0.008];
      });
      last = sig;
    }
    return `call price (strike 100, 1 year, stock at 100) = ${fmt(call(100, 1, sig))}`;
  };
}

const s = (label: string, min: number, max: number, step: number, value: number): Slider => ({ label, min, max, step, value });

export const EQUATIONS: Entry[] = [
  { group: 'Geometry, algebra, topology', name: 'Pythagorean theorem', formula: 'a² + b² = c²', slider: s('side a', 0.5, 3, 0.1, 1.5), build: pythagoras },
  { group: 'Geometry, algebra, topology', name: 'Logarithms', formula: 'log(ab) = log a + log b', slider: s('a', 1, 100, 1, 20), build: logarithms },
  { group: 'Geometry, algebra, topology', name: 'Euler’s identity', formula: 'e^(iπ) + 1 = 0', slider: s('θ', 0, TAU, Math.PI / 100, Math.PI), build: euler },
  { group: 'Geometry, algebra, topology', name: 'Euler’s polyhedron formula', formula: 'V − E + F = 2', slider: s('solid', 1, 5, 1, 5), build: polyhedra },
  { group: 'Physics', name: 'Newton’s second law', formula: 'F = ma', slider: s('mass', 0.5, 6, 0.1, 2), build: newton },
  { group: 'Physics', name: 'Universal gravitation', formula: 'F = G m₁m₂ / r²', slider: s('launch speed', 0.7, 1.3, 0.01, 1.15), build: gravity },
  { group: 'Physics', name: 'Wave equation', formula: '∂²u/∂t² = c²∇²u', slider: s('mode', 1, 5, 1, 3), build: wave },
  { group: 'Physics', name: 'Navier–Stokes', formula: '∂u/∂t + (u·∇)u = −∇p/ρ + ν∇²u', slider: s('viscosity ν', 0.01, 0.4, 0.01, 0.06), build: navier },
  { group: 'Physics', name: 'Maxwell’s equations', formula: '∇×E = −∂B/∂t,  ∇×B = μ₀ε₀ ∂E/∂t  (empty space)', slider: s('frequency', 0.5, 2.5, 0.1, 1.2), build: maxwell },
  { group: 'Physics', name: 'Entropy', formula: 'S = k ln W', slider: s('temperature (speed)', 0.3, 4, 0.1, 1.5), build: entropy },
  { group: 'Physics', name: 'Relativity', formula: 'E = mc²', slider: s('mass (grams)', 1, 10, 1, 4), build: relativity },
  { group: 'Physics', name: 'Schrödinger equation', formula: 'iħ ∂Ψ/∂t = ĤΨ', slider: s('momentum', 1, 8, 0.5, 4), build: schrodinger },
  { group: 'Data, signals, computing, finance', name: 'Normal distribution', formula: 'f(x) = e^(−(x−μ)²/2σ²) / σ√(2π)', slider: s('rows of pegs', 4, 16, 1, 12), build: normal },
  { group: 'Data, signals, computing, finance', name: 'Fourier series', formula: 'square(x) = (4/π) Σ sin((2k+1)x) / (2k+1)', slider: s('terms', 1, 8, 1, 4), build: fourier },
  { group: 'Data, signals, computing, finance', name: 'Shannon entropy', formula: 'H = −Σ pᵢ log₂ pᵢ', slider: s('probability', 0, 1, 0.01, 0.2), build: shannon },
  { group: 'Data, signals, computing, finance', name: 'Logistic map', formula: 'xₙ₊₁ = r xₙ(1 − xₙ)', slider: s('r', 2.5, 4, 0.005, 3.5), build: logistic },
  { group: 'Data, signals, computing, finance', name: 'Black–Scholes', formula: 'V_t + ½σ²S²V_SS + rSV_S − rV = 0', slider: s('volatility σ', 0.05, 0.8, 0.01, 0.25), build: blackScholes },
];
