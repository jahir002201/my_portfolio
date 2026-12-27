import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const siteUrl = "https://my-portfolio-smoky-xi-63.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  verification: {
    google: "2-0JcYKpJZphOlVtmt6sEYeRLMF_RKd03iePOAzxs8o",
  },

  title: {
    default: "Md Jahirul Islam | Full-Stack Developer & AI Engineer",
    template: "%s | Md Jahirul Islam",
  },

  description:
    "Full-Stack Developer & AI Engineer specializing in TypeScript, React, Next.js, Node.js, Express.js, Django, FastAPI, Laravel, and Forward Deployed Engineering.",

  keywords: [
    "Md Jahirul Islam",
    "Full Stack Developer",
    "Full Stack Web Developer",
    "AI Engineer",
    "Forward Deployed Engineering",
    "Software Engineer",
    "TypeScript Developer",
    "React Developer",
    "Next.js Developer",
    "Node.js Developer",
    "Express.js Developer",
    "Django Developer",
    "Python Developer",
    "FastAPI Developer",
    "Laravel Developer",
    "Backend Developer",
    "Frontend Developer",
    "REST API Development",
    "AI Application Development",
    "LLM Application Development",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Docker",
    "AWS",
  ],

  authors: [
    {
      name: "Md Jahirul Islam",
      url: siteUrl,
    },
  ],

  creator: "Md Jahirul Islam",
  publisher: "Md Jahirul Islam",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Md Jahirul Islam Portfolio",
    title: "Md Jahirul Islam | Full-Stack Developer & AI Engineer",
    description:
      "Full-Stack Developer & AI Engineer specializing in TypeScript, React, Next.js, Node.js, Express.js, Django, FastAPI, Laravel, and Forward Deployed Engineering.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Md Jahirul Islam | Full-Stack Developer & AI Engineer",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Md Jahirul Islam | Full-Stack Developer & AI Engineer",
    description:
      "Full-Stack Developer & AI Engineer specializing in TypeScript, React, Next.js, Node.js, Express.js, Django, FastAPI, Laravel, and Forward Deployed Engineering.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
