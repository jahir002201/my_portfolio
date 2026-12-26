import * as THREE from 'three';
import { EQUATIONS } from './equations';
import type { Build, Entry, Frame, Slider } from './types';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const C = { pink: '#ff6b81', gold: '#ffc83d', cyan: '#38d0ff', violet: '#b98cff', white: '#f6f1e4', dim: '#4a5688' };

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, roughness: 0.45 });
function mesh(g: THREE.Object3D, geometry: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, mat(color));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
const ball = (g: THREE.Object3D, r: number, color: string) => mesh(g, new THREE.SphereGeometry(r, 20, 14), color);
const cube = (g: THREE.Object3D, s: number, color: string) => mesh(g, new THREE.BoxGeometry(s, s, s), color);
function line(g: THREE.Object3D, points: THREE.Vector3[], color: string) {
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color }));
  l.frustumCulled = false;
  g.add(l);
  return l;
}

// d/dx x^x: the curve and its tangent line
function xToX(g: THREE.Group): Frame {
  const f = (x: number) => x ** x;
  const at = (x: number, y: number) => V((x - 1.1) * 2.8, y - 2, 0);
  line(g, [at(0, 0), at(2.3, 0)], C.dim);
  line(g, [at(0, 0), at(0, 4.6)], C.dim);
  line(g, Array.from({ length: 200 }, (_, i) => { const x = 0.001 + (i / 199) * 1.999; return at(x, f(x)); }), C.gold);
  const tangent = line(g, [V(), V()], C.pink);
  const dot = ball(g, 0.11, C.white);
  return (t, x) => {
    const slope = f(x) * (Math.log(x) + 1);
    dot.position.copy(at(x, f(x)));
    tangent.geometry.setFromPoints([at(x - 0.35, f(x) - 0.35 * slope), at(x + 0.35, f(x) + 0.35 * slope)]);
    return `x = ${x.toFixed(2)}:  slope = ${slope.toFixed(2)}`;
  };
}

// a group: the rotations of a square
function group(g: THREE.Group): Frame {
  const square = new THREE.Group();
  g.add(square);
  mesh(square, new THREE.BoxGeometry(3, 3, 0.2), C.violet);
  [C.gold, C.pink, C.cyan, C.white].forEach((c, i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    ball(square, 0.28, c).position.set(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.2);
  });
  let angle = 0;
  return (t, k, dt) => {
    angle += ((k * Math.PI) / 2 - angle) * Math.min(1, dt * 5);
    square.rotation.z = angle;
    return `rotate ${k * 90}°  =  element r${k % 4}.  Inverse: r${(4 - (k % 4)) % 4}`;
  };
}

// aleph null: naturals paired one-to-one with even numbers
function aleph(g: THREE.Group): Frame {
  const pairs = Array.from({ length: 30 }, (_, i) => {
    const z = -i * 0.9;
    const a = ball(g, 0.2, C.cyan);
    const b = ball(g, 0.2, C.gold);
    a.position.set(-1.6, -0.5, z + 3);
    b.position.set(1.6, -0.5, z + 3);
    const l = line(g, [a.position.clone(), b.position.clone()], C.white);
    return [a, b, l];
  });
  return (t, n) => {
    pairs.forEach((p, i) => p.forEach((o) => (o.visible = i < n)));
    return `n ↔ 2n:  ${n} ↔ ${2 * n}.  The pairing never runs out`;
  };
}

// P vs NP: checking one subset is quick, trying all of them doubles with each item
function pnp(g: THREE.Group): Frame {
  const max = 2 ** 12;
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(C.cyan), max);
  dots.frustumCulled = false;
  g.add(dots);
  const d = new THREE.Object3D();
  let last: number | undefined;
  return (t, n) => {
    if (n !== last) {
      // lay the 2^n subsets out as a centred block
      const cols = 2 ** Math.ceil(n / 2);
      const rows = 2 ** n / cols;
      const cell = 5 / cols;
      d.scale.setScalar(cell * 0.7);
      for (let i = 0; i < 2 ** n; i++) {
        d.position.set(((i % cols) - (cols - 1) / 2) * cell, (Math.floor(i / cols) - (rows - 1) / 2) * cell, 0);
        d.updateMatrix();
        dots.setMatrixAt(i, d.matrix);
      }
      dots.count = 2 ** n;
      dots.instanceMatrix.needsUpdate = true;
      last = n;
    }
    return `${n} items: check 1 answer in at most ${n} steps, or search up to ${2 ** n} subsets`;
  };
}

// 0! = 1: every ordering of n balls, one row each
function factorial(g: THREE.Group): Frame {
  const colors = [C.pink, C.gold, C.cyan, C.violet];
  const orders = (items: number[]): number[][] =>
    items.length ? items.flatMap((x) => orders(items.filter((y) => y !== x)).map((rest) => [x, ...rest])) : [[]];
  const sets = [0, 1, 2, 3, 4].map((n) => {
    const set = new THREE.Group();
    const all = orders([...Array(n).keys()]);
    const rows = Math.min(all.length, 8);
    const cols = Math.ceil(all.length / rows);
    all.forEach((order, i) => {
      const x = (Math.floor(i / rows) - (cols - 1) / 2) * 2;
      const y = ((rows - 1) / 2 - (i % rows)) * 0.55;
      if (!n) line(set, [[-0.6, -0.3], [0.6, -0.3], [0.6, 0.3], [-0.6, 0.3], [-0.6, -0.3]].map(([a, b]) => V(a, b, 0)), C.white);
      order.forEach((k, j) => ball(set, 0.18, colors[k]).position.set(x + (j - (n - 1) / 2) * 0.4, y, 0));
    });
    g.add(set);
    return set;
  });
  return (t, n) => {
    sets.forEach((s, i) => (s.visible = i === n));
    return n ? `${n}! = ${[1, 1, 2, 6, 24][n]} orderings` : '0! = 1: there is exactly one way to arrange nothing (the empty box)';
  };
}

// 1 + 1 = 2
function onePlusOne(g: THREE.Group): Frame {
  const a = cube(g, 1, C.pink);
  const b = cube(g, 1, C.cyan);
  return (t, k) => {
    const gap = (1 - k) * 2.5;
    a.position.x = -0.55 - gap;
    b.position.x = 0.55 + gap;
    a.rotation.y = b.rotation.y = (1 - k) * t;
    return k === 1 ? '1 + 1 = 2' : '1 … + … 1  (slide to join them)';
  };
}

// i = √−1: each multiplication by i is a quarter turn
function imaginary(g: THREE.Group): Frame {
  line(g, [V(-2.8, 0, 0), V(2.8, 0, 0)], C.dim);
  line(g, [V(0, -2.8, 0), V(0, 2.8, 0)], C.dim);
  line(g, Array.from({ length: 65 }, (_, i) => V(2 * Math.cos((i / 64) * TAU), 2 * Math.sin((i / 64) * TAU), 0)), C.white);
  const hand = line(g, [V(), V(2, 0, 0)], C.gold);
  const dot = ball(g, 0.2, C.gold);
  let angle = 0;
  return (t, k, dt) => {
    angle += ((k * Math.PI) / 2 - angle) * Math.min(1, dt * 5);
    dot.position.set(2 * Math.cos(angle), 2 * Math.sin(angle), 0);
    hand.geometry.setFromPoints([V(), dot.position]);
    return `i^${k} = ${['1', 'i', '−1', '−i'][k % 4]}`;
  };
}

const existing = (name: string): Entry => EQUATIONS.find((e) => e.name === name)!;
const s = (label: string, min: number, max: number, step: number, value: number): Slider => ({ label, min, max, step, value });
const entry = (name: string, formula: string, slider: Slider, build: Build): Entry => ({ group: 'Top 10, counting down', name, formula, slider, build });

export const TOP10: Entry[] = [
  entry('10. Derivative of xˣ', 'd/dx xˣ = xˣ (ln x + 1),  x > 0', s('x', 0.1, 1.8, 0.01, 1), xToX),
  entry('9. A group', 'closure, associativity, identity, inverses', s('quarter turns', 0, 4, 1, 1), group),
  entry('8. Aleph null', '|ℕ| = ℵ₀', s('pairs shown', 1, 30, 1, 12), aleph),
  entry('7. P vs NP', 'P = NP ?  (still open)', s('items', 1, 12, 1, 8), pnp),
  entry('6. Mass–energy', 'E = mc²', s('mass (grams)', 1, 10, 1, 4), existing('Relativity').build),
  entry('5. Newton’s second law', 'F = ma', s('mass', 0.5, 6, 0.1, 2), existing('Newton’s second law').build),
  entry('4. Zero factorial', '0! = 1', s('n', 0, 4, 1, 0), factorial),
  entry('3. Euler’s identity', 'e^(iπ) + 1 = 0', existing('Euler’s identity').slider, existing('Euler’s identity').build),
  entry('2. One plus one', '1 + 1 = 2', s('join', 0, 1, 0.01, 0), onePlusOne),
  entry('1. The imaginary unit', 'i = √−1', s('power of i', 0, 8, 1, 1), imaginary),
];
