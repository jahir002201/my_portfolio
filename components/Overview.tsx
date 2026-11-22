"use client";

import { useEffect, useRef, useState } from "react";

const skills = [
  // Frontend
  "React.js",
  "Next.js",
  "TypeScript",
  "JavaScript",

  // Backend
  "Node.js",
  "Express.js",
  "Django",
  "FastAPI",
  "Laravel",
  "Python",
  "PHP",

  // AI Engineering
  "AI Engineering",
  "LLM Applications",
  "Prompt Engineering",
  "AI Integration",

  // Database
  "PostgreSQL",
  "MySQL",
  "MongoDB",

  // Tools & DevOps
  "REST APIs",
  "Git",
  "GitHub",
  "Docker",
  "AWS",
  "Linux",
];

const Overview: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="overview"
      ref={ref}
      aria-labelledby="overview-heading"
      className={`scroll-mt-20 overflow-hidden bg-white px-4 py-16 transition-all duration-700 sm:px-6 sm:py-20 lg:px-8 ${
        inView
          ? "translate-y-0 opacity-100"
          : "translate-y-6 opacity-0"
      } motion-reduce:translate-y-0 motion-reduce:transition-none motion-reduce:opacity-100`}
    >
      <div className="mx-auto max-w-5xl text-center">

        {/* Section Badge */}
        <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
          What I Do
        </span>

        {/* Heading */}
        <h2
          id="overview-heading"
          className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl"
        >
          Professional{" "}
          <span className="text-blue-600">Overview</span>
        </h2>

        {/* Professional Overview */}
        <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
          I&apos;m a Full-Stack Developer specializing in building
          scalable, maintainable, and production-ready web applications.
          I work with React, Next.js, Node.js, Express.js, Django,
          FastAPI, and Laravel to develop modern frontend experiences,
          backend systems, and RESTful APIs. My expertise
          includes database design, application architecture,
          authentication, and performance optimization. I&apos;m also
          expanding my skills in AI Engineering, LLM-powered
          applications, and intelligent software solutions, with a
          growing interest in Forward Deployed Engineering (FDE)
          to solve real-world business and technical challenges.
        </p>

        {/* Career Focus */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {[
            "Full-Stack Development",
            "Backend Engineering",
            "AI Engineering",
            "Forward Deployed Engineering",
          ].map((focus) => (
            <span
              key={focus}
              className="rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
            >
              {focus}
            </span>
          ))}
        </div>

        {/* Technology Stack */}
        <div className="mt-10">
          <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-gray-500">
            Technologies & Tools
          </h3>

          <ul className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {skills.map((skill) => (
              <li
                key={skill}
                className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:px-4"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </section>
  );
};

export default Overview;