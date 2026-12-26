import { EQUATIONS } from './equations';
import type { Entry } from './types';

const pick = (from: string, title: string, formula: string): Entry => ({
  ...EQUATIONS.find((e) => e.name === from)!,
  group: '5 physics equations',
  name: title,
  formula,
});

export const PHYSICS: Entry[] = [
  pick('Newton’s second law', '1. Newton’s second law', 'F = ma'),
  pick('Universal gravitation', '2. Universal gravitation', 'F = G m₁m₂ / r²'),
  pick('Entropy', '3. Second law of thermodynamics', 'ΔS ≥ 0  (isolated system),  S = k ln W'),
  pick('Maxwell’s equations', '4. Maxwell’s equations', '∇·E = ρ/ε₀,  ∇·B = 0,  ∇×E = −∂B/∂t,  ∇×B = μ₀J + μ₀ε₀ ∂E/∂t'),
  pick('Relativity', '5. Mass–energy equivalence', 'E = mc²'),
];
