export default function JsonLd() {
  const siteUrl = "https://my-portfolio-smoky-xi-63.vercel.app";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Md Jahirul Islam",
        url: siteUrl,
        email: "mailto:jahir002201@gmail.com",
        jobTitle: "Full-Stack Developer & AI Engineer",
        description:
          "Full-Stack Developer specializing in React, Next.js, Node.js, Express.js, Django, FastAPI, Laravel, and AI-powered software development.",
        image: `${siteUrl}/profile.png`,
        sameAs: [
          "https://github.com/jahir002201",
          "https://www.linkedin.com/in/jahirul12/",
          "https://leetcode.com/u/jahir002201/",
          "https://www.codeforces.com/profile/jahirul002201",
        ],
        knowsAbout: [
          "Full-Stack Development",
          "React",
          "Next.js",
          "Node.js",
          "Express.js",
          "Python",
          "Django",
          "FastAPI",
          "Laravel",
          "JavaScript",
          "TypeScript",
          "REST API Development",
          "AI Engineering",
          "LLM Application Development",
          "Prompt Engineering",
          "PostgreSQL",
          "MySQL",
          "MongoDB",
          "Docker",
          "AWS",
          "Linux",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Md Jahirul Islam Portfolio",
        description:
          "Portfolio of Md Jahirul Islam, Full-Stack Developer and AI Engineer.",
        author: {
          "@id": `${siteUrl}/#person`,
        },
        inLanguage: "en-US",
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profile`,
        url: siteUrl,
        name: "Md Jahirul Islam - Full-Stack Developer & AI Engineer",
        mainEntity: {
          "@id": `${siteUrl}/#person`,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}