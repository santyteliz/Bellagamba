import type { Metadata } from "next";
import { getAllProperties, toCard } from "@/lib/properties";
import { buildZones, facets } from "@/lib/properties/zones";
import { getGoogleReviews, type Review } from "@/lib/reviews";
import { getContent } from "@/lib/cms";
import { Hero, type HeroSlide } from "@/components/home/Hero";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { Zones, CreditBanner, OrangeBlock, Services, ShulbiusSection, WhyUs, Testimonials, ContactSection } from "@/components/home/Sections";
import { Marquee } from "@/components/ui/Marquee";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const og = c.hero.slides[0];
  return {
    title: { absolute: "Bellagamba Marketing Inmobiliario · Propiedades en Vicente López y Zona Norte" },
    alternates: { canonical: "/inmobiliaria" },
    openGraph: og ? { images: [{ url: og.src, alt: og.alt }] } : undefined,
  };
}

export default async function InmobiliariaHome() {
  const [all, google, c] = await Promise.all([getAllProperties(), getGoogleReviews(), getContent()]);
  // Fotos de portada editables desde el panel. Si alguna es de la cartera, usamos su blur.
  const blurOf = (src: string) => all.find((p) => p.blur[src])?.blur[src];
  const slides: HeroSlide[] = c.hero.slides.filter((s) => s.src).map((s) => ({ src: s.src, alt: s.alt, blur: blurOf(s.src) }));
  const { zonas, tipos } = facets(all);
  const featured = all.filter((p) => p.destacada).map(toCard);
  const reviews: Review[] = google.live ? google.reviews : c.resenas.manuales.filter((r) => r.texto.trim()).map((r) => ({ author: r.autor, rating: 5, text: r.texto, relativeTime: r.fecha || undefined }));

  return (
    <>
      <Hero slides={slides} zonas={zonas} tipos={tipos} eyebrow={c.hero.eyebrow} linea1={c.hero.linea1} linea2={c.hero.linea2} />
      <CreditBanner c={c.credito} />
      <FeaturedCarousel items={featured} />
      <div className="overflow-hidden border-y border-ink/10 bg-ink py-5 text-white" aria-hidden="true">
        <Marquee duration={35}>
          {c.marquesina.map((z, i) => (
            <span key={`${z}-${i}`} className="flex items-center gap-8 px-4 text-xl font-light tracking-tight sm:text-2xl">
              {z} <span className="size-2 rounded-full bg-naranja" />
            </span>
          ))}
        </Marquee>
      </div>
      <Zones zones={buildZones(all)} c={c.zonas} />
      <OrangeBlock c={c.propuesta} />
      <Services c={c.servicios} />
      <ShulbiusSection c={c.shulbius} />
      <WhyUs c={c.porQue} />
      <Testimonials reviews={reviews} />
      <ContactSection />
    </>
  );
}
