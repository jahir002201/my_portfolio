import Link from "next/link";
import IconCloudDemo from "./IconCloudDemo";

const skillGroups = [
  {
    title: "Frontend",
    skills: ["React.js", "Next.js", "TypeScript", "JavaScript"],
  },
  {
    title: "Backend",
    skills: ["Node.js", "Express.js", "Django", "FastAPI", "Laravel", "Python", "PHP", "REST APIs"],
  },
  {
    title: "Database & DevOps",
    skills: ["PostgreSQL", "MySQL", "MongoDB", "Git", "GitHub", "Docker", "AWS", "Linux"],
  },
  {
    title: "AI Engineering (expanding)",
    skills: ["LLM Applications", "Prompt Engineering", "AI Integration"],
  },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

// No "use client": the text is in the HTML from the start, so it is visible
// to search engines and never waits for JavaScript.
export default function Overview() {
  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="scroll-mt-20 overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
              What I Do
            </span>

            <h2
              id="overview-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl"
            >
              Professional <span className="text-blue-600">Overview</span>
            </h2>

            <p className="mt-5 text-base leading-8 text-gray-700">
              I&apos;m a <strong className="font-semibold text-gray-900">Full-Stack Developer</strong>{" "}
              building scalable, maintainable web applications with React,
              Next.js, Node.js, Express.js, Django, FastAPI and Laravel. My work
              covers RESTful APIs, database design, application architecture,
              authentication and performance optimization.
            </p>
            <p className="mt-4 text-base leading-8 text-gray-600">
              I&apos;m also expanding into AI engineering and LLM-powered
              applications, with a growing interest in Forward Deployed
              Engineering (FDE) to solve real business problems.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/skills"
                className={`rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 ${focusRing}`}
              >
                View all skills
              </Link>
              <a
                href="https://github.com/jahir002201"
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50 ${focusRing}`}
              >
                GitHub
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[500px]">
            <IconCloudDemo />
          </div>
        </div>

        <h3 className="mb-6 mt-14 text-center text-sm font-bold uppercase tracking-wider text-gray-500">
          Technologies & Tools
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-blue-300 hover:shadow-md"
            >
              <h4 className="text-sm font-bold text-gray-900">{group.title}</h4>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}