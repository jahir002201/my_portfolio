import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Overview from "@/components/Overview";
import Education from "@/components/Education";
import Experience from "@/components/Experience";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import JsonLd from "@/components/SEO/JsonLd";

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <JsonLd />
      <Header />
      <Hero />
      <About />
      <Overview />
      <Education />
      <Experience />
      <Work />
      <Contact />
      <Footer />
    </main>
  );
}