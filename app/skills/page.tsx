import type { Metadata } from "next";
import IconCloudDemo from "@/components/IconCloudDemo";
import SkillExplorer from "@/components/skills/SkillExplorer";
import Header from "@/components/Header";
import Footer from "@/components/Footer";


const siteUrl = "https://my-portfolio-smoky-xi-63.vercel.app";

const title = "Full-Stack Developer Skills | Md Jahirul Islam, Dhaka";
const description =
  "Full-Stack Developer in Dhaka skilled in React, Next.js, Node.js, Express.js, TypeScript, Django, Laravel and PostgreSQL. Open to job opportunities.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // "absolute" stops the root layout from adding your name a second time
  title: { absolute: title },
  description,
  alternates: {
    canonical: `${siteUrl}/skills`,
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/skills`,
    siteName: "Md Jahirul Islam Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const skillCategories = [
  {
    number: "01",
    title: "Frontend Development",
    description:
      "Building responsive, accessible, and interactive user interfaces with modern frontend technologies.",
    accent: "from-violet-500 to-purple-500",
    skills: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Bootstrap",
      "jQuery",
      "AJAX",
    ],
  },
  {
    number: "02",
    title: "Backend Development",
    description:
      "Developing structured backend systems, REST APIs, authentication, and server-side application logic.",
    accent: "from-purple-500 to-fuchsia-500",
    skills: [
      "Python",
      "Django",
      "Django REST Framework",
      "FastAPI",
      "Node.js",
      "Express.js",
      "PHP",
      "Laravel",
      "REST APIs",
      "JWT Authentication",
    ],
  },
  {
    number: "03",
    title: "Database & Data Management",
    description:
      "Working with relational and NoSQL databases, database design, queries, and data management.",
    accent: "from-cyan-500 to-blue-500",
    skills: [
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "SQLite",
      "Database Design",
      "SQL",
      "Query Optimization",
      "Drizzle ORM",
    ],
  },
  {
    number: "04",
    title: "AI Engineering",
    description:
      "Expanding my AI engineering capabilities by exploring LLM-powered applications and intelligent software systems.",
    accent: "from-emerald-500 to-cyan-500",
    skills: [
      "LLM Applications",
      "AI Integration",
      "Prompt Engineering",
      "RAG Systems",
      "LangChain",
      "LangGraph",
      "AI Agents",
      "Machine Learning",
    ],
  },
  {
    number: "05",
    title: "DevOps & Tools",
    description:
      "Using development tools and deployment technologies to manage code, infrastructure, and application delivery.",
    accent: "from-blue-500 to-violet-500",
    skills: [
      "Git",
      "GitHub",
      "Docker",
      "AWS EC2",
      "Linux",
      "Nginx",
      "CI/CD",
      "Vercel",
      "Postman",
    ],
  },
  {
    number: "06",
    title: "Software Engineering",
    description:
      "Applying software engineering fundamentals to build maintainable applications and solve practical problems.",
    accent: "from-fuchsia-500 to-cyan-500",
    skills: [
      "Data Structures",
      "Algorithms",
      "Object-Oriented Programming",
      "Problem Solving",
      "MVC Architecture",
      "System Design",
      "API Design",
      "Clean Code",
    ],
  },
];

const experienceLevels = [
  {
    number: "01",
    title: "Professional Experience",
    subtitle: "Full-Stack Developer",
    organization: "Synex Digital",
    period: "March 2023 – October 2024",
    description:
      "Worked on web application development, backend functionality, database management, and deployment.",
    details: [
      "Developed web applications using PHP and Laravel.",
      "Built responsive interfaces using HTML, CSS, Bootstrap, and JavaScript.",
      "Implemented interactive functionality with jQuery and AJAX.",
      "Worked with relational databases and SQL query optimization.",
      "Developed REST APIs using Laravel MVC architecture.",
      "Used Git and GitHub for version control.",
      "Deployed applications using AWS EC2, Linux, and Nginx.",
    ],
    technologies: [
      "PHP",
      "Laravel",
      "MySQL",
      "JavaScript",
      "jQuery",
      "Bootstrap",
      "AWS",
      "Linux",
      "Nginx",
    ],
    accent: "from-violet-500 to-purple-500",
    status: "Professional",
  },
  {
    number: "02",
    title: "Practical Project Experience",
    subtitle: "Full-Stack Application Development",
    organization: "Personal & Learning Projects",
    period: "Hands-on Development",
    description:
      "Applying frontend and backend technologies through practical projects involving APIs, authentication, databases, and application workflows.",
    details: [
      "Built frontend applications using React.js and Next.js.",
      "Developed backend APIs using Django REST Framework and FastAPI.",
      "Worked with Node.js, Express.js, and TypeScript.",
      "Implemented authentication and role-based access control.",
      "Designed database structures using PostgreSQL and MySQL.",
      "Built e-commerce, event management, and other application workflows.",
    ],
    technologies: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Python",
      "Django",
      "FastAPI",
      "Node.js",
      "PostgreSQL",
    ],
    accent: "from-cyan-500 to-blue-500",
    status: "Project Based",
  },
  {
    number: "03",
    title: "Currently Expanding",
    subtitle: "Software Development with AI Engineering",
    organization: "Next Level",
    period: "2026 – Present",
    description:
      "Continuously expanding my software engineering knowledge while learning to build AI-powered applications and intelligent software products.",
    details: [
      "Exploring modern TypeScript and Next.js development.",
      "Learning PostgreSQL and Drizzle ORM.",
      "Developing an understanding of LLM-powered applications.",
      "Practicing prompt engineering and AI integration.",
      "Exploring RAG systems, LangChain, and LangGraph.",
      "Learning AI agents and AI-powered SaaS development.",
      "Strengthening Docker, Nginx, and CI/CD knowledge.",
    ],
    technologies: [
      "TypeScript",
      "Next.js",
      "PostgreSQL",
      "Drizzle ORM",
      "LLMs",
      "RAG",
      "LangChain",
      "LangGraph",
      "Docker",
    ],
    accent: "from-emerald-500 to-cyan-500",
    status: "Currently Learning",
  },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Md Jahirul Islam",
  url: siteUrl,
  jobTitle: "Full-Stack Developer",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dhaka",
    addressCountry: "BD",
  },
  knowsAbout: [
    "Full-Stack Development",
    "Frontend Development",
    "Backend Engineering",
    "React.js",
    "Next.js",
    "TypeScript",
    "Python",
    "Django",
    "FastAPI",
    "Node.js",
    "Express.js",
    "Laravel",
    "PostgreSQL",
    "AI Engineering",
    "LLM Applications",
    "RAG Systems",
  ],
};

const statusStyle: Record<string, string> = {
  Professional: "border-violet-200 bg-violet-50 text-violet-800",
  "Project Based": "border-cyan-200 bg-cyan-50 text-cyan-800",
  "Currently Learning": "border-emerald-200 bg-emerald-50 text-emerald-800",
};

const gradientText =
  "bg-gradient-to-r from-violet-700 via-purple-600 to-cyan-700 bg-clip-text text-transparent";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";

export default function SkillsPage() {
  return (
    <>
    <Header />
    <main className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-violet-400/25 blur-[150px]"
      />

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-24 sm:px-10 lg:grid-cols-2 lg:px-12 lg:pt-28">
        <div className="max-w-xl">
          <p className="mb-4 text-sm font-semibold text-cyan-800">
            Full-Stack Developer in Dhaka · Open to opportunities
          </p>
          <h1 className="text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Full-Stack Developer <span className={gradientText}>skills & experience</span>
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            I&apos;m Md Jahirul Islam. I build web applications with React,
            Next.js, Node.js, Express.js, TypeScript, Django and Laravel, and
            I&apos;m expanding into AI engineering.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#skills"
              className={`rounded-full bg-violet-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-800 ${focusRing}`}
            >
              Explore skills
            </a>
            <a
              href="#experience"
              className={`rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold transition hover:bg-slate-100 ${focusRing}`}
            >
              See experience
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[500px] overflow-hidden rounded-3xl bg-transparent">
          <IconCloudDemo />
        </div>
      </section>

      {/* Skills */}
      <section
        id="skills"
        className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-10 lg:px-12"
      >
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Technologies & <span className={gradientText}>tools</span>
        </h2>
        <p className="mb-8 mt-3 max-w-2xl leading-7 text-slate-600">
          Used in professional work, practical projects and ongoing learning.
          Filter by area or search for a technology.
        </p>
        <SkillExplorer categories={skillCategories} />
      </section>

      {/* Experience */}
      <section
        id="experience"
        className="relative mx-auto max-w-4xl scroll-mt-24 px-5 py-16 sm:px-10"
      >
        <h2 className="mb-10 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Experience & <span className={gradientText}>learning</span>
        </h2>

        <ol className="relative ml-2 space-y-8 border-l border-slate-300">
          {experienceLevels.map((item) => (
            <li key={item.number} className="relative pl-6 sm:pl-8">
              <span
                aria-hidden="true"
                className={`absolute -left-[7px] top-7 h-3.5 w-3.5 rounded-full bg-gradient-to-br ${item.accent} ring-4 ring-slate-50`}
              />
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[item.status]}`}
                  >
                    {item.status}
                  </span>
                  <span className="text-sm text-slate-500">{item.period}</span>
                </div>

                <h3 className="mt-4 text-xl font-bold">{item.subtitle}</h3>
                <p className="mt-1 text-sm font-semibold text-violet-700">
                  {item.organization}
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-700">
                  {item.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.technologies.map((technology) => (
                    <li
                      key={technology}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {technology}
                    </li>
                  ))}
                </ul>

                <details className="group mt-5">
                  <summary
                    className={`cursor-pointer list-none text-sm font-semibold text-cyan-800 [&::-webkit-details-marker]:hidden ${focusRing}`}
                  >
                    <span className="group-open:hidden">Show focus areas +</span>
                    <span className="hidden group-open:inline">Hide focus areas −</span>
                  </summary>
                  <ul className="mt-4 space-y-2">
                    {item.details.map((detail) => (
                      <li key={detail} className="flex gap-3 text-sm leading-6 text-slate-600">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-600" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </details>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* Closing */}
      <section className="relative mx-auto max-w-4xl px-5 pb-24 pt-8 sm:px-10">
        <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-cyan-100 px-6 py-12 text-center">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
            Always learning, <span className={gradientText}>always building</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-8 text-slate-700">
            I enjoy exploring new technologies and turning ideas into practical
            software, with a growing interest in backend architecture and AI
            engineering.
          </p>
        </div>
      </section>
    </main>
    <Footer />
    </>
  );
}