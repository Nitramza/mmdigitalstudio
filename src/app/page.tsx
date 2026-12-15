import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Process } from "@/components/Process";
import { Nosotros } from "@/components/Nosotros";
import { Contact } from "@/components/Contact";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { site } from "@/data/site";

// Datos estructurados (ProfessionalService). Sin correo ni teléfono hasta verificarlos.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  description:
    "Diseño web, desarrollo de software, SEO técnico y sistemas digitales para impulsar negocios.",
  serviceType: ["Diseño web", "Desarrollo de software", "SEO técnico", "Sistemas digitales"],
  inLanguage: "es",
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Services />
        <Process />
        <Nosotros />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
