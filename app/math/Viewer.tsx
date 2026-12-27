'use client';

import { useEffect, useRef, useState } from 'react';
import { createStage } from './lib/stage';
import type { Entry } from './lib/types';
import './math.css';

export default function Viewer({ list }: { list: Entry[] }) {
  const groups = [...new Set(list.map((e) => e.group))];
  const mount = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createStage> | null>(null);
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState(list[0].slider.value);
  const [readout, setReadout] = useState('');

  useEffect(() => {
    const scene = createStage(mount.current!, setReadout, list);
    stage.current = scene;
    return () => scene.dispose();
  }, [list]);

  useEffect(() => {
    stage.current?.show(index);
    setValue(list[index].slider.value);
  }, [index, list]);

  const eq = list[index];
  const step = (d: number) => setIndex((i) => (i + d + list.length) % list.length);

  return (
    <main className="mx">
      <div ref={mount} className="stage" />
      <header className="hero">
        <a className="back" href="/math">← Math forest</a>
        <h1>{eq.name}</h1>
        <p>{eq.formula}</p>
      </header>
      <section className="panel">
        <output>{readout}</output>
        <label>
          <span>{eq.slider.label}</span>
          <input
            type="range"
            min={eq.slider.min}
            max={eq.slider.max}
            step={eq.slider.step}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              setValue(v);
              stage.current?.set(v);
            }}
          />
        </label>
        <div className="row">
          <button onClick={() => step(-1)}>Previous</button>
          <select aria-label="Equation" value={index} onChange={(e) => setIndex(Number(e.target.value))}>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {list.map((e, i) => e.group === g && <option key={e.name} value={i}>{e.name}</option>)}
              </optgroup>
            ))}
          </select>
          <button onClick={() => step(1)}>Next</button>
        </div>
      </section>
    </main>
  );
}