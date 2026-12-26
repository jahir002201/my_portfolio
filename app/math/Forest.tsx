'use client';

import { useEffect, useRef, useState } from 'react';
import { createForest } from './lib/scene';
import { TREES } from './lib/trees';
import './math.css';

export default function Forest() {
  const mount = useRef<HTMLDivElement>(null);
  const forest = useRef<ReturnType<typeof createForest> | null>(null);
  const [index, setIndex] = useState(-1); // -1 = whole forest
  const [tour, setTour] = useState(false);

  useEffect(() => {
    const scene = createForest(mount.current!, setIndex);
    forest.current = scene;
    return () => scene.dispose();
  }, []);

  useEffect(() => forest.current?.focus(index), [index]);

  useEffect(() => {
    if (!tour) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % TREES.length), 6000);
    return () => clearInterval(id);
  }, [tour]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % TREES.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i <= 0 ? TREES.length - 1 : i - 1));
      if (e.key === 'Escape') { setIndex(-1); setTour(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tree = TREES[index];

  return (
    <main className="mx">
      <div ref={mount} className="stage" />
      <header>
        <h1>{tree ? tree.name : 'Math forest'}</h1>
        <p>{tree ? tree.formula : 'Twenty trees grown from equations. Tap one.'}</p>
        <a className="cross" href="/math/equations">Equations in 3D →</a>
        <a className="cross" href="/math/top10">Top 10 equations →</a>
        <a className="cross" href="/math/physics">5 physics equations →</a>
        <a className="cross" href="/math/datascience">21 data science equations →</a>
        <a className="cross" href="/math/statistics">10 statistics formulas →</a>
        <a className="cross" href="/">← Portfolio</a>
      </header>
      <nav>
        <button onClick={() => setIndex((i) => (i <= 0 ? TREES.length - 1 : i - 1))}>Previous</button>
        <button onClick={() => { setIndex(-1); setTour(false); }}>Forest</button>
        <button onClick={() => { if (!tour && index < 0) setIndex(0); setTour(!tour); }}>
          {tour ? 'Pause' : 'Tour'}
        </button>
        <button onClick={() => setIndex((i) => (i + 1) % TREES.length)}>Next</button>
      </nav>
    </main>
  );
}
