import * as THREE from 'three';
import { C, V, arrow, axes, bar, box, curve, dot, fmt, maker, mean, path, range, rng, seg, slider, sum } from './plot';

const entry = maker('21 data science equations');

// shared scatter data: x in [-2.5, 2.5]
function data(noise: number, slope = 0.6, n = 30, seed = 5) {
  const r = rng(seed);
  const x = range(n).map((i) => -2.5 + (5 * i) / (n - 1));
  const y = x.map((v) => slope * v + noise * r.normal());
  return { x, y };
}
function fit(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y);
  const b = sum(x.map((v, i) => (v - mx) * (y[i] - my))) / sum(x.map((v) => (v - mx) ** 2));
  return { b, a: my - b * mx };
}
function scatter(g: THREE.Group, x: number[], y: number[], a: number, b: number, residuals = true) {
  axes(g);
  x.forEach((v, i) => {
    dot(g, V(v, y[i]), C.cyan);
    if (residuals) seg(g, V(v, y[i]), V(v, a + b * v), C.pink);
  });
  seg(g, V(-2.7, a - 2.7 * b), V(2.7, a + 2.7 * b), C.gold);
}

const pearson = entry(
  'Correlation',
  'r = Σ(x−x̄)(y−ȳ) / √Σ(x−x̄)² √Σ(y−ȳ)²',
  slider('relationship', -1, 1, 0.05, 0.7),
  (g, k) => {
    const rand = rng(9);
    const x = range(80).map(() => rand.normal());
    const y = x.map((v) => k * v + Math.sqrt(1 - k * k) * rand.normal());
    axes(g);
    x.forEach((v, i) => dot(g, V(v, y[i] * 0.7), C.cyan, 0.06));
    const mx = mean(x), my = mean(y);
    const r =
      sum(x.map((v, i) => (v - mx) * (y[i] - my))) /
      Math.sqrt(sum(x.map((v) => (v - mx) ** 2)) * sum(y.map((v) => (v - my) ** 2)));
    return `sample r = ${fmt(r)}`;
  }
);

const zscore = entry('Z-score', 'z = (x − μ) / σ', slider('score x', 40, 100, 1, 85), (g, x) => {
  const X = (v: number) => (v - 70) / 10;
  const Y = (z: number) => -1.8 + 3.4 * Math.exp((-z * z) / 2);
  axes(g);
  curve(g, -3, 3, (z) => V(z, Y(z)), C.gold);
  range(7).forEach((i) => seg(g, V(i - 3, -1.8), V(i - 3, -1.65), C.white));
  seg(g, V(X(x), -1.8), V(X(x), Y(X(x))), C.pink);
  dot(g, V(X(x), Y(X(x))), C.pink, 0.13);
  return `μ = 70, σ = 10:  z = (${x} − 70) / 10 = ${fmt(X(x))}`;
});

export { pearson, zscore };

export const DATASCIENCE = [
  entry('1. Gradient descent', 'θ ← θ − α ∂J/∂θ', slider('learning rate α', 0.02, 1.05, 0.01, 0.15), (g, alpha) => {
    const J = (x: number, z: number) => 0.22 * x * x + 0.9 * z * z;
    const Y = (x: number, z: number) => -1.6 + J(x, z) * 0.55;
    range(17).forEach((i) => {
      const u = -2.6 + i * 0.325;
      curve(g, -1.6, 1.6, (z) => V(u, Y(u, z), z), C.dim);
      curve(g, -2.6, 2.6, (x) => V(x, Y(x, u * 0.6), u * 0.6), C.dim);
    });
    let x = -2.4, z = 1.2;
    const steps = [V(x, Y(x, z), z)];
    for (let k = 0; k < 25; k++) {
      x -= alpha * 0.44 * x;
      z -= alpha * 1.8 * z;
      if (Math.abs(x) > 3 || Math.abs(z) > 2) break;
      steps.push(V(x, Y(x, z), z));
    }
    path(g, steps, C.gold);
    steps.forEach((p) => dot(g, p, C.pink, 0.07));
    return steps.length < 26 ? 'α too large: the steps overshoot and diverge' : `after 25 steps J = ${fmt(J(x, z), 4)}`;
  }),
  entry('2. Normal distribution', 'p(x) = exp(−(x−μ)²/2σ²) / √(2πσ²)', slider('σ', 0.3, 2, 0.05, 1), (g, s) => {
    const p = (x: number) => Math.exp((-x * x) / (2 * s * s)) / Math.sqrt(2 * Math.PI * s * s);
    axes(g);
    curve(g, -3, 3, (x) => V(x, -1.8 + p(x) * 2.8), C.gold);
    range(31).forEach((i) => bar(g, -3 + i * 0.2, p(-3 + i * 0.2) * 2.8, C.violet, -1.8, 0.12));
    return `σ = ${fmt(s)}: peak height ${fmt(p(0), 3)}, total area always 1`;
  }),
  entry('3. Sigmoid', 'σ(z) = 1 / (1 + e^(−z))', slider('z', -6, 6, 0.1, 1.5), (g, z) => {
    const f = (v: number) => 1 / (1 + Math.exp(-v));
    const at = (v: number) => V(v * 0.45, -1.6 + f(v) * 3.2);
    axes(g, -1.6);
    seg(g, V(-3, 1.6), V(3, 1.6), C.dim);
    curve(g, -6.5, 6.5, at, C.gold);
    seg(g, V(z * 0.45, -1.6), at(z), C.pink);
    dot(g, at(z), C.pink, 0.13);
    return `σ(${fmt(z, 1)}) = ${fmt(f(z), 3)}`;
  }),
  entry('4. Linear regression', 'h(x) = θ₀ + θ₁x₁ + … + θₙxₙ', slider('slope θ₁', -1, 2, 0.05, 0.2), (g, b) => {
    const { x, y } = data(0.35);
    scatter(g, x, y, 0, b);
    return `one feature, θ₁ = ${fmt(b)}: MSE = ${fmt(mean(x.map((v, i) => (y[i] - b * v) ** 2)), 3)}`;
  }),
  entry('5. Cosine similarity', 'A·B / (‖A‖ ‖B‖)', slider('angle (degrees)', 0, 180, 1, 40), (g, deg) => {
    const t = (deg * Math.PI) / 180;
    arrow(g, V(), V(2.6, 0), C.cyan);
    arrow(g, V(), V(2 * Math.cos(t), 2 * Math.sin(t)), C.pink);
    curve(g, 0, t || 0.001, (a) => V(0.7 * Math.cos(a), 0.7 * Math.sin(a)), C.gold);
    return `cos ${deg}° = ${fmt(Math.cos(t), 3)}  (length does not matter)`;
  }),
  entry('6. Naive Bayes', 'P(C|x) = P(C) Π P(xᵢ|C) / P(x)', slider('prior P(spam)', 0.01, 0.99, 0.01, 0.3), (g, prior) => {
    // example email has the words "free" and "win"
    const spam = prior * 0.6 * 0.4;
    const ham = (1 - prior) * 0.05 * 0.02;
    const post = spam / (spam + ham);
    axes(g);
    bar(g, -1.5, prior * 3.4, C.violet);
    bar(g, -0.8, (1 - prior) * 3.4, C.dim);
    bar(g, 0.8, post * 3.4, C.pink);
    bar(g, 1.5, (1 - post) * 3.4, C.cyan);
    return `left: prior. right: after seeing "free" + "win", P(spam) = ${fmt(post, 3)}`;
  }),
  entry('7. K-means', 'J = Σ ‖x⁽ⁱ⁾ − μ_c⁽ⁱ⁾‖²', slider('iterations', 0, 8, 1, 0), (g, steps) => {
    const r = rng(21);
    const hubs = [V(-1.8, 0.8, 0), V(1.7, 1, -0.5), V(0.2, -1.2, 0.8)];
    const pts = range(150).map((i) => hubs[i % 3].clone().add(V(r.normal(), r.normal(), r.normal()).multiplyScalar(0.5)));
    const centres = [V(-0.5, -0.2, 0), V(0, 0, 0), V(0.5, 0.2, 0)];
    const nearest = (p: THREE.Vector3) => range(3).reduce((a, b) => (p.distanceToSquared(centres[b]) < p.distanceToSquared(centres[a]) ? b : a));
    for (let k = 0; k < steps; k++) {
      const labels = pts.map(nearest);
      centres.forEach((c, j) => {
        const own = pts.filter((_, i) => labels[i] === j);
        if (own.length) c.copy(own.reduce((t, p) => t.add(p), V()).divideScalar(own.length));
      });
    }
    const colors = [C.pink, C.cyan, C.gold];
    let J = 0;
    pts.forEach((p) => {
      const j = nearest(p);
      J += p.distanceToSquared(centres[j]);
      dot(g, p, colors[j], 0.06);
    });
    centres.forEach((c, j) => box(g, c, 0.3, 0.3, 0.3, colors[j]));
    return `iteration ${steps}: J = ${fmt(J, 1)}  (cubes are centres)`;
  }),
  entry('8. Log loss', '−[y log ŷ + (1−y) log(1−ŷ)]', slider('prediction ŷ', 0.01, 0.99, 0.01, 0.8), (g, p) => {
    const at = (v: number, loss: number) => V(-3 + v * 6, -1.8 + loss * 0.85);
    axes(g);
    curve(g, 0.01, 0.99, (v) => at(v, -Math.log(v)), C.pink);
    curve(g, 0.01, 0.99, (v) => at(v, -Math.log(1 - v)), C.cyan);
    dot(g, at(p, -Math.log(p)), C.pink, 0.13);
    dot(g, at(p, -Math.log(1 - p)), C.cyan, 0.13);
    return `loss if y = 1 (pink): ${fmt(-Math.log(p))}.  if y = 0 (blue): ${fmt(-Math.log(1 - p))}`;
  }),
  entry('9. Mean squared error', 'MSE = (1/n) Σ (yᵢ − ŷᵢ)²', slider('prediction offset', -1.2, 1.2, 0.05, 0.5), (g, off) => {
    const { x, y } = data(0.3, 0.5, 9);
    scatter(g, x, y, off, 0.5);
    x.forEach((v, i) => {
      const e = y[i] - (off + 0.5 * v);
      box(g, V(v + Math.abs(e) / 2, y[i] - e / 2), Math.abs(e), e, 0.05, C.pink, 0.3);
    });
    return `MSE = average square area = ${fmt(mean(x.map((v, i) => (y[i] - off - 0.5 * v) ** 2)), 3)}`;
  }),
  entry('10. Bias–variance', 'MSE = bias² + variance  (of an estimator)', slider('bias', 0, 1.8, 0.05, 1), (g, bias) => {
    const r = rng(4);
    const pts = range(70).map(() => V(bias + 0.45 * r.normal(), 0.45 * r.normal()));
    [0.5, 1, 1.5, 2].forEach((k) => curve(g, 0, 2 * Math.PI, (a) => V(k * Math.cos(a), k * Math.sin(a)), C.dim));
    dot(g, V(), C.gold, 0.15);
    pts.forEach((p) => dot(g, p, C.cyan, 0.06));
    const m = pts.reduce((t, p) => t.add(p), V()).divideScalar(pts.length);
    dot(g, m, C.pink, 0.15);
    const b2 = m.lengthSq();
    const variance = mean(pts.map((p) => p.distanceToSquared(m)));
    return `${fmt(b2)} + ${fmt(variance)} = ${fmt(b2 + variance)}  (gold: truth, pink: average shot)`;
  }),
  entry('11. L2 regularization', 'MSE + λ Σθⱼ²', slider('λ', 0, 6, 0.1, 1), (g, lambda) => {
    const { x, y } = data(0.35, 0.8);
    const theta = sum(x.map((v, i) => v * y[i])) / (sum(x.map((v) => v * v)) + x.length * lambda);
    scatter(g, x, y, 0, theta);
    return `best θ = ${fmt(theta, 3)}: larger λ pulls the slope towards 0`;
  }),
  entry('12. Entropy', 'H = −Σ P(cᵢ) log₂ P(cᵢ)', slider('share of class A', 0, 1, 0.01, 0.25), (g, a) => {
    const p = [a, (1 - a) / 3, (1 - a) / 3, (1 - a) / 3];
    const H = -sum(p.map((v) => (v > 0 ? v * Math.log2(v) : 0)));
    axes(g);
    p.forEach((v, i) => bar(g, -1.8 + i * 0.9, v * 3.6, [C.pink, C.cyan, C.gold, C.green][i]));
    bar(g, 2.3, H * 1.8, C.white);
    return `H = ${fmt(H, 3)} bits (white bar), maximum 2 when all four are equal`;
  }),
  entry('13. Softmax', 'e^(xᵢ) / Σ e^(xⱼ)', slider('first score', -2, 5, 0.1, 2), (g, first) => {
    const x = [first, 1, 0.2, -0.5];
    const total = sum(x.map(Math.exp));
    const p = x.map((v) => Math.exp(v) / total);
    seg(g, V(-3, 0), V(-0.3, 0), C.dim);
    x.forEach((v, i) => bar(g, -2.6 + i * 0.6, v * 0.4, C.violet, 0, 0.35));
    seg(g, V(0.3, -1.8), V(3, -1.8), C.dim);
    p.forEach((v, i) => bar(g, 0.6 + i * 0.6, v * 3.6, C.gold, -1.8, 0.35));
    return `probabilities: ${p.map((v) => fmt(v)).join(', ')}`;
  }),
  entry('14. Ordinary least squares', 'β̂ = (XᵀX)⁻¹ Xᵀ y', slider('noise', 0, 1, 0.05, 0.4), (g, noise) => {
    const { x, y } = data(noise);
    const { a, b } = fit(x, y);
    scatter(g, x, y, a, b);
    return `solved directly: intercept ${fmt(a, 3)}, slope ${fmt(b, 3)}`;
  }),
  { ...pearson, name: '15. Correlation' },
  { ...zscore, name: '16. Z-score' },
  entry('17. Maximum likelihood', 'θ̂ = argmax Π f(xᵢ; θ)', slider('heads in 20 flips', 1, 19, 1, 7), (g, k) => {
    const L = (p: number) => p ** k * (1 - p) ** (20 - k);
    const best = k / 20;
    const at = (p: number) => V(-3 + p * 6, -1.8 + (L(p) / L(best)) * 3.4);
    axes(g);
    curve(g, 0, 1, at, C.gold);
    seg(g, V(-3 + best * 6, -1.8), at(best), C.pink);
    dot(g, at(best), C.pink, 0.13);
    return `likelihood peaks at θ̂ = ${k}/20 = ${fmt(best)}`;
  }),
  entry('18. Eigenvectors', 'Av = λv', slider('direction of v (degrees)', 0, 180, 1, 20), (g, deg) => {
    const t = (deg * Math.PI) / 180;
    const A = (x: number, y: number) => V(2 * x + y, x + 2 * y).multiplyScalar(0.8);
    curve(g, 0, 2 * Math.PI, (a) => V(Math.cos(a) * 0.8, Math.sin(a) * 0.8), C.dim);
    curve(g, 0, 2 * Math.PI, (a) => A(Math.cos(a), Math.sin(a)), C.violet);
    arrow(g, V(), V(Math.cos(t), Math.sin(t)).multiplyScalar(0.8), C.cyan);
    arrow(g, V(), A(Math.cos(t), Math.sin(t)), C.pink);
    const hit = deg === 45 ? 'eigenvector, λ = 3' : deg === 135 ? 'eigenvector, λ = 1' : 'not aligned (try 45° or 135°)';
    return `A = [[2,1],[1,2]]:  ${hit}`;
  }),
  entry('19. R²', 'R² = 1 − Σ(y−ŷ)² / Σ(y−ȳ)²', slider('noise', 0, 1.2, 0.05, 0.4), (g, noise) => {
    const { x, y } = data(noise);
    const { a, b } = fit(x, y);
    scatter(g, x, y, a, b);
    const my = mean(y);
    seg(g, V(-2.7, my), V(2.7, my), C.dim);
    const r2 = 1 - sum(x.map((v, i) => (y[i] - a - b * v) ** 2)) / sum(y.map((v) => (v - my) ** 2));
    return `R² = ${fmt(r2, 3)}`;
  }),
  entry('20. F1 score', 'F1 = 2 · precision · recall / (precision + recall)', slider('threshold', -2, 2, 0.05, 0), (g, th) => {
    const r = rng(8);
    const pts = range(120).map((i) => ({ x: (i % 2 ? 0.8 : -0.8) + 0.8 * r.normal(), pos: i % 2 === 1, y: r.next() }));
    pts.forEach((p) => dot(g, V(p.x, p.y * 3 - 1.5 + (p.pos ? 0.1 : -0.1)), p.pos ? C.pink : C.cyan, 0.07));
    seg(g, V(th, -2), V(th, 2), C.gold);
    const tp = pts.filter((p) => p.pos && p.x > th).length;
    const fp = pts.filter((p) => !p.pos && p.x > th).length;
    const fn = pts.filter((p) => p.pos && p.x <= th).length;
    const precision = tp / (tp + fp || 1), recall = tp / (tp + fn || 1);
    return `precision ${fmt(precision)}, recall ${fmt(recall)}, F1 ${fmt((2 * precision * recall) / (precision + recall || 1))}`;
  }),
  entry('21. Expected value', 'E[X] = x₁p₁ + x₂p₂ + … + xₙpₙ', slider('P(rolling 6)', 0, 1, 0.01, 0.17), (g, six) => {
    const p = range(6).map((i) => (i === 5 ? six : (1 - six) / 5));
    const E = sum(p.map((v, i) => v * (i + 1)));
    axes(g);
    p.forEach((v, i) => bar(g, -2.5 + i, v * 3.4, C.violet));
    seg(g, V(E - 3.5, -2), V(E - 3.5, 2), C.gold);
    return `E[X] = ${fmt(E)}  (gold line: the balance point)`;
  }),
];
