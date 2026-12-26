import * as THREE from 'three';
import type { Entry, Frame, Slider } from './types';

export const C = { pink: '#ff6b81', gold: '#ffc83d', cyan: '#38d0ff', green: '#4be0a0', violet: '#b98cff', white: '#f6f1e4', dim: '#4a5688' };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const fmt = (x: number, d = 2) => x.toFixed(d);
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const sum = (a: number[]) => a.reduce((t, x) => t + x, 0);
export const mean = (a: number[]) => sum(a) / a.length;

/** seeded random numbers, so every visit shows the same data */
export function rng(seed: number) {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next());
  return { next, normal };
}

const mat = (color: string, opacity = 1) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });

export function dot(g: THREE.Object3D, p: THREE.Vector3, color: string, r = 0.08) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color));
  m.position.copy(p);
  g.add(m);
}
export function path(g: THREE.Object3D, points: THREE.Vector3[], color: string) {
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color })));
}
export const seg = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, color: string) => path(g, [a, b], color);
export const curve = (g: THREE.Object3D, from: number, to: number, fn: (x: number) => THREE.Vector3, color: string) =>
  path(g, range(161).map((i) => fn(from + ((to - from) * i) / 160)), color);

export function box(g: THREE.Object3D, centre: THREE.Vector3, w: number, h: number, d: number, color: string, opacity = 1) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, Math.max(Math.abs(h), 0.005), d), mat(color, opacity));
  m.position.copy(centre);
  g.add(m);
}
/** a bar standing on the line y = base */
export const bar = (g: THREE.Object3D, x: number, h: number, color: string, base = -1.8, w = 0.45) =>
  box(g, V(x, base + h / 2, 0), w, h, w, color);

export function arrow(g: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, color: string) {
  const d = to.clone().sub(from);
  const len = d.length();
  if (len > 0.01) g.add(new THREE.ArrowHelper(d.divideScalar(len), from, len, color, Math.min(0.2, len * 0.3), 0.12));
}
export function axes(g: THREE.Object3D, y = -1.8, x = -3) {
  seg(g, V(x, y), V(3, y), C.dim);
  seg(g, V(x, y), V(x, 2.2), C.dim);
}

function empty(group: THREE.Group) {
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    (m.material as THREE.Material | undefined)?.dispose();
  });
  group.clear();
}

/** redraws the whole scene only when the slider moves; returns the text under it */
export function live(draw: (g: THREE.Group, value: number) => string) {
  return (root: THREE.Group): Frame => {
    let last: number | undefined;
    let text = '';
    return (_time, value) => {
      if (value !== last) {
        empty(root);
        text = draw(root, value);
        last = value;
      }
      return text;
    };
  };
}

export const slider = (label: string, min: number, max: number, step: number, value: number): Slider => ({ label, min, max, step, value });

export const maker =
  (group: string) =>
  (name: string, formula: string, s: Slider, draw: (g: THREE.Group, value: number) => string): Entry => ({
    group,
    name,
    formula,
    slider: s,
    build: live(draw),
  });
