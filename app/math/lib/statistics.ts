import { C, V, axes, bar, box, curve, dot, fmt, maker, mean, range, rng, seg, slider, sum } from './plot';
import { pearson, zscore } from './datascience';

const entry = maker('10 statistics formulas');
const base = [-2.2, -1.6, -0.9, -0.4, 0.1, 0.5, 1];

export const STATISTICS = [
  entry('1. Mean', '(x₁ + x₂ + … + xₙ) / n', slider('one extra value', -3, 3, 0.1, 2.5), (g, extra) => {
    const x = [...base, extra];
    const m = mean(x);
    seg(g, V(-3.2, 0), V(3.2, 0), C.white);
    x.forEach((v, i) => dot(g, V(v, 0.2), i === x.length - 1 ? C.pink : C.cyan, 0.15));
    box(g, V(m, -0.4), 0.3, 0.6, 0.3, C.gold);
    return `mean = ${fmt(m)} (gold): the balance point follows the pink value`;
  }),
  entry('2. Standard deviation', 'σ = √( Σ(xᵢ − μ)² / n )', slider('spread', 0.1, 1.5, 0.05, 1), (g, k) => {
    const x = base.map((v) => v * k);
    const m = mean(x);
    const s = Math.sqrt(mean(x.map((v) => (v - m) ** 2)));
    seg(g, V(-3.2, 0), V(3.2, 0), C.white);
    box(g, V(m, 0), 2 * s, 1, 0.05, C.violet, 0.35);
    x.forEach((v) => dot(g, V(v, 0), C.cyan, 0.15));
    return `σ = ${fmt(s, 3)}  (shaded band: mean ± σ)`;
  }),
  entry('3. Variance', 'σ² = Σ(xᵢ − μ)² / n', slider('spread', 0.1, 1.2, 0.05, 0.8), (g, k) => {
    const x = base.map((v) => v * k);
    const m = mean(x);
    seg(g, V(-3.2, -1), V(3.2, -1), C.white);
    seg(g, V(m, -1.4), V(m, 1.6), C.gold);
    x.forEach((v, i) => {
      const d = Math.abs(v - m);
      box(g, V((v + m) / 2, -1 + d / 2, i * 0.12), d, d, 0.04, C.pink, 0.25);
      dot(g, V(v, -1), C.cyan, 0.12);
    });
    return `σ² = average area of the squares = ${fmt(mean(x.map((v) => (v - m) ** 2)), 3)}`;
  }),
  entry('4. Probability', 'P(A) = favourable / total', slider('sum of two dice', 2, 12, 1, 7), (g, target) => {
    let hits = 0;
    range(36).forEach((i) => {
      const a = i % 6, b = Math.floor(i / 6);
      const hit = a + b + 2 === target;
      if (hit) hits++;
      box(g, V((a - 2.5) * 0.7, (b - 2.5) * 0.7, hit ? 0.3 : 0), 0.55, 0.55, hit ? 0.6 : 0.2, hit ? C.gold : C.dim);
    });
    return `P(sum = ${target}) = ${hits}/36 = ${fmt(hits / 36, 3)}`;
  }),
  entry('5. Bayes’ theorem', 'P(A|B) = P(B|A) P(A) / P(B)', slider('disease rate %', 1, 50, 1, 2), (g, rate) => {
    // 1000 people, test catches 90% of cases and wrongly flags 5% of healthy people
    const sick = rate * 10;
    const truePos = Math.round(sick * 0.9);
    const falsePos = Math.round((1000 - sick) * 0.05);
    range(1000).forEach((i) => {
      const ill = i < sick;
      const flagged = ill ? i < truePos : i - sick < falsePos;
      const color = ill ? C.pink : flagged ? C.gold : C.dim;
      box(g, V(((i % 40) - 19.5) * 0.15, (12 - Math.floor(i / 40)) * 0.15, flagged ? 0.25 : 0), 0.11, 0.11, 0.11, color);
    });
    return `raised = tested positive: P(sick | positive) = ${truePos}/${truePos + falsePos} = ${fmt(truePos / (truePos + falsePos))}`;
  }),
  { ...zscore, group: '10 statistics formulas', name: '6. Z-score' },
  entry('7. Confidence interval', 'x̄ ± z σ/√n   (σ known, z = 1.96)', slider('sample size n', 2, 100, 1, 10), (g, n) => {
    const r = rng(13);
    const half = 1.96 / Math.sqrt(n);
    let covered = 0;
    seg(g, V(0, -2.3), V(0, 2.3), C.gold);
    range(30).forEach((row) => {
      const m = mean(range(n).map(() => r.normal()));
      const ok = Math.abs(m) <= half;
      if (ok) covered++;
      const y = 2.1 - row * 0.145;
      seg(g, V((m - half) * 2, y), V((m + half) * 2, y), ok ? C.cyan : C.pink);
      dot(g, V(m * 2, y), ok ? C.cyan : C.pink, 0.04);
    });
    return `${covered} of 30 intervals contain the true mean (about 95% expected)`;
  }),
  entry('8. p-value', 'p = P(|Z| ≥ |z|  given H₀)', slider('observed z', -3.5, 3.5, 0.05, 1.96), (g, z) => {
    const Y = (x: number) => -1.6 + 3.2 * Math.exp((-x * x) / 2);
    const X = (x: number) => x * 0.8;
    axes(g, -1.6, -3.4);
    curve(g, -4, 4, (x) => V(X(x), Y(x)), C.white);
    range(161).forEach((i) => {
      const x = -4 + i * 0.05;
      if (Math.abs(x) >= Math.abs(z)) seg(g, V(X(x), -1.6), V(X(x), Y(x)), C.pink);
    });
    // numerical integral of the normal density
    const step = 0.001;
    let inside = 0;
    for (let x = step / 2; x < Math.abs(z); x += step) inside += (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * step;
    return `two-sided p = ${fmt(Math.max(0, 1 - 2 * inside), 4)}  (pink area)`;
  }),
  entry('9. t-test (Welch)', 't = (x̄₁ − x̄₂) / √(s₁²/n₁ + s₂²/n₂)', slider('true difference', -2, 2, 0.1, 0.8), (g, diff) => {
    const r = rng(17);
    const a = range(25).map(() => 0.7 * r.normal());
    const b = range(25).map(() => diff + 0.7 * r.normal());
    const variance = (x: number[]) => sum(x.map((v) => (v - mean(x)) ** 2)) / (x.length - 1);
    [a, b].forEach((group, k) => {
      const color = k ? C.pink : C.cyan;
      const y = k ? -0.8 : 0.8;
      group.forEach((v) => dot(g, V(v, y + 0.4 * (r.next() - 0.5)), color));
      seg(g, V(mean(group), y - 0.5), V(mean(group), y + 0.5), C.gold);
    });
    const t = (mean(a) - mean(b)) / Math.sqrt(variance(a) / 25 + variance(b) / 25);
    return `t = ${fmt(t)}  (further from 0 = stronger evidence of a difference)`;
  }),
  { ...pearson, group: '10 statistics formulas', name: '10. Pearson correlation' },
];
