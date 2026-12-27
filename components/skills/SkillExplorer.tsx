"use client";

import { useState } from "react";

type Category = {
  number: string;
  title: string;
  description: string;
  accent: string;
  skills: string[];
};

export default function SkillExplorer({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState("All");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const visible = categories
    .filter((c) => active === "All" || c.title === active)
    .map((c) => ({ ...c, matches: c.skills.filter((s) => s.toLowerCase().includes(q)) }))
    .filter((c) => c.matches.length > 0);

  const total = visible.reduce((sum, c) => sum + c.matches.length, 0);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a skill, e.g. Django"
        aria-label="Search skills"
        className="mb-4 w-full max-w-sm rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-600 focus:outline-none"
      />

      {/* scrolls sideways on phones, wraps on larger screens */}
      <div className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {["All", ...categories.map((c) => c.title)].map((title) => (
          <button
            key={title}
            type="button"
            aria-pressed={active === title}
            onClick={() => setActive(title)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600 ${
              active === title
                ? "border-transparent bg-violet-700 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {title}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mb-4 text-sm text-slate-600">
        {total === 0 ? "No skill matches your search." : `${total} skills shown`}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((category) => (
          <article
            key={category.number}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-violet-400 hover:shadow-md motion-safe:hover:-translate-y-1"
          >
            <div className={`mb-4 h-1 w-12 rounded-full bg-gradient-to-r ${category.accent}`} />
            <h3 className="text-lg font-bold">{category.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{category.description}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {category.matches.map((skill) => (
                <li
                  key={skill}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}