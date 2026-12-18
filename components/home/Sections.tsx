import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import { ShulbiusMark } from "@/components/ui/Logo";
import { ContactForm } from "@/components/forms/ContactForm";
import { LazyMap } from "@/components/map/LazyMap";
import { SITE, waLink } from "@/lib/site";
import type { Review } from "@/lib/reviews";
import type { SiteContent } from "@/lib/cms/content";
import { LeadButton } from "@/components/cta/LeadModal";

/* ---------------- Explorá por zona ---------------- */
export interface Zone {
  name: string;
  href: string;
  img: string;
  blur?: string;
}
export function Zones({ zones, c }: { zones: Zone[]; c: SiteContent["zonas"] }) {
  return (
    <section aria-labelledby="zonas-t" className="bg-white py-24 lg:py-36">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 text-naranja-text">Explorá por zona</p>
            <RevealLines
              id="zonas-t"
              className="text-h2 font-light"
              lines={[
                c.titulo1,
                <span key="b" className="text-naranja-ink">
                  {c.titulo2}
                </span>,
              ]}
            />
          </div>
          <Reveal kind="fade" className="text-lg text-gris-text lg:col-span-5">
            {c.texto}
          </Reveal>
        </div>
        <Reveal kind="stagger" className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {zones.map((z, i) => (
            <Link
              key={z.name}
              href={z.href}
              data-cursor="Explorar"
              className={clsx("group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] p-5 text-white", i === 0 && "col-span-2 aspect-[16/10] lg:col-span-1 lg:aspect-[3/4]")}
            >
              <Image src={z.img} alt="" fill sizes="(min-width: 1024px) 20vw, 50vw" placeholder={z.blur ? "blur" : "empty"} blurDataURL={z.blur} className="-z-10 object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-110" />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <span className="text-2xl font-light tracking-tight sm:text-[1.75rem]">{z.name}</span>
              <span className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/80">
                Ver propiedades <Icon name="arrow" size={15} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Banner créditos hipotecarios ---------------- */
export function CreditBanner({ c }: { c: SiteContent["credito"] }) {
  if (!c.activo) return null;
  return (
    <section aria-labelledby="cred-t" className="bg-crema py-10 lg:py-14">
      <div className="container-x">
        <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-ink/5 sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-12 lg:p-12">
          <span aria-hidden="true" className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-naranja/15 blur-3xl" />
          <span className="grid size-16 place-items-center rounded-full bg-naranja text-ink lg:size-20">
            <Icon name="key" size={30} />
          </span>
          <div>
            <p className="eyebrow text-naranja-text">{c.eyebrow}</p>
            <h2 id="cred-t" className="mt-3 max-w-3xl text-[clamp(1.5rem,1.1rem+1.6vw,2.4rem)] font-light leading-tight tracking-tight">
              {c.titulo}
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] text-gris-text">{c.texto}</p>
          </div>
          <LeadButton kind="credito" className="group inline-flex h-14 w-fit items-center gap-2.5 rounded-full bg-ink px-7 text-[15px] font-semibold text-white transition-colors hover:bg-naranja hover:text-ink">
            {c.boton} <Icon name="arrow" size={18} className="transition-transform group-hover:translate-x-1" />
          </LeadButton>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Bloque naranja pleno ---------------- */
export function OrangeBlock({ c }: { c: SiteContent["propuesta"] }) {
  return (
    <section aria-label="Nuestra propuesta" className="relative overflow-hidden bg-naranja-deep py-28 text-white lg:py-44">
      <div className="container-x relative">
        <RevealLines
          as="p"
          className="max-w-6xl text-[clamp(2.4rem,1.4rem+4.6vw,6.5rem)] font-light leading-[1] tracking-[-0.04em]"
          lines={[c.linea1, <span key="2" className="text-ink">{c.linea2}</span>, <span key="3" className="text-ink">{c.linea3}</span>]}
        />
        <Reveal kind="fade" delay={300} className="mt-14 flex flex-wrap items-center gap-6">
          <ButtonLink href="/inmobiliaria/contacto" variant="dark" size="lg" arrow>
            Hablemos
          </ButtonLink>
          <p className="max-w-sm text-[15px] text-white">{c.texto}</p>
        </Reveal>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-8 left-0 right-0 opacity-[0.12]">
        <Marquee duration={60}>
          {/* SVG: decorativo, fuera del chequeo de contraste */}
          <svg viewBox="0 0 6400 200" className="h-[12vw] w-auto max-w-none px-8" aria-hidden="true">
            <text x="0" y="165" fontSize="190" fontWeight="600" letterSpacing="-8" fill="#141414" fontFamily="var(--font-sans)">
              Vicente López · Olivos · Florida · Martínez · Tigre · San Isidro ·
            </text>
          </svg>
        </Marquee>
      </div>
    </section>
  );
}

/* ---------------- Servicios ---------------- */
const SERVICE_ICONS = ["home", "key", "coin", "shield"];
const cardBtn = "mt-auto inline-flex items-center gap-2 text-left text-sm font-semibold after:absolute after:inset-0 after:rounded-[var(--radius-card)]";
export function Services({ c }: { c: SiteContent["servicios"] }) {
  return (
    <section aria-labelledby="serv-t" className="py-24 lg:py-36">
      <div className="container-x">
        <p className="eyebrow mb-5 text-naranja-text">Servicios</p>
        <RevealLines
          id="serv-t"
          className="max-w-4xl text-h2 font-light"
          lines={[
            c.titulo1,
            <span key="b" className="text-naranja-ink">
              {c.titulo2}
            </span>,
          ]}
        />
        <Reveal kind="stagger" className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {c.items.map((s, i) => {
            const label = (
              <>
                {s.boton} <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
              </>
            );
            return (
              <article key={`${s.titulo}-${i}`} className="group relative flex flex-col rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-ink/5 transition-[transform,box-shadow] duration-500 ease-[var(--ease-expo)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgb(20_20_20/0.3)]">
                <span className="grid size-12 place-items-center rounded-full bg-crema transition-colors duration-500 group-hover:bg-naranja">
                  <Icon name={SERVICE_ICONS[i % SERVICE_ICONS.length]} size={22} />
                </span>
                <h3 className="mt-8 text-2xl font-medium tracking-tight">{s.titulo}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-gris-text">{s.texto}</p>
                <ul className="mb-8 mt-6 space-y-2.5 text-[14px]">
                  {s.bullets.filter(Boolean).map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Icon name="check" size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-naranja-text" /> {b}
                    </li>
                  ))}
                </ul>
                {s.accion === "contacto" ? (
                  <Link href="/inmobiliaria/contacto?asunto=alquilar" className={cardBtn}>
                    {label}
                  </Link>
                ) : (
                  <LeadButton kind={s.accion} className={cardBtn}>
                    {label}
                  </LeadButton>
                )}
              </article>
            );
          })}
        </Reveal>
        {/* Card destacada: Desarrollos */}
        <Reveal kind="fade" className="mt-4">
          <Link href="/desarrolladora" className="on-dark group relative grid overflow-hidden rounded-[var(--radius-card)] bg-ink text-white md:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col justify-between gap-10 p-8 lg:p-12">
              <div>
                <p className="eyebrow text-naranja">Desarrolladora</p>
                <h3 className="mt-6 text-h3 font-light">
                  ¿Ya conocés nuestros desarrollos? <span className="text-naranja">Sé parte y descubrilos.</span>
                </h3>
                <p className="mt-4 max-w-md text-white/70">Calidad que trasciende. Proyectos propios en Zona Norte bajo la marca Shulbius.</p>
              </div>
              <span className="inline-flex items-center gap-3 text-sm font-semibold">
                <span className="grid size-12 place-items-center rounded-full bg-naranja text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
                  <Icon name="arrow" size={20} />
                </span>
                Conocé la Desarrolladora
              </span>
            </div>
            <div className="relative min-h-64 overflow-hidden">
              <Image src="/propiedades/13113629/01.jpg" alt="Shulbius Kite, rooftop con piscina" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-105" />
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Shulbius: el espíritu de la marca ---------------- */
export function ShulbiusSection({ c }: { c: SiteContent["shulbius"] }) {
  const parrafos = c.texto.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
  return (
    <section aria-labelledby="shul-t" className="on-dark relative overflow-hidden bg-ink py-24 text-white lg:py-40">
      <div className="container-x grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <ShulbiusMark className="h-16 w-auto text-naranja" />
          <p className="mt-8 text-[13px] font-medium uppercase tracking-shulbius text-white/70">{c.bajada}</p>
          <RevealLines id="shul-t" className="mt-6 text-h1 font-light" lines={[c.titulo1, <span key="b" className="text-naranja">{c.titulo2}</span>]} />
          <Reveal kind="clip" className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]">
            <Image src={c.imagen.src} alt={c.imagen.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
        <div>
          <div className="space-y-6 text-lg leading-relaxed text-white/75">
            {parrafos.map((t, i) => (
              <Reveal key={i} as="p" kind="fade" className={clsx(i === 0 && "text-xl text-white lg:text-2xl lg:leading-snug")}>
                {t}
              </Reveal>
            ))}
          </div>
          <Reveal kind="fade" delay={200} className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href={c.url} variant="primary" size="lg" arrow external>
              Visitá shulbius.com
            </ButtonLink>
            <ButtonLink href="/desarrolladora/desarrollos" variant="outline-light" size="lg">
              Ver desarrollos
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Por qué elegirnos ---------------- */
export function WhyUs({ c }: { c: SiteContent["porQue"] }) {
  const words = c.titulo.trim().split(/\s+/);
  const tail = words.slice(-2).join(" ");
  const head = words.slice(0, -2).join(" ");
  return (
    <section aria-labelledby="why-t" className="py-24 lg:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <p className="eyebrow mb-5 text-naranja-text">Por qué elegirnos</p>
          <RevealLines id="why-t" className="text-h2 font-light" lines={[head, <span key="c" className="text-naranja-ink">{tail}</span>]} />
          <Reveal kind="fade" className="mt-8">
            <ButtonLink href="/inmobiliaria/nosotros" variant="outline" arrow>
              Conocé nuestra historia
            </ButtonLink>
          </Reveal>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {c.items.map((v, i) => (
            <Reveal as="li" kind="fade" key={`${v.titulo}-${i}`} className="group grid grid-cols-[auto_1fr] gap-6 border-t border-ink/10 py-10 last:border-b">
              <span className="pt-2 text-sm font-semibold tabular-nums text-naranja-text">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-h3 font-light transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-2">{v.titulo}</h3>
                <p className="mt-3 max-w-md text-gris-text">{v.texto}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Testimonios (solo 5 estrellas) ---------------- */
export function Testimonials({ reviews }: { reviews: Review[] }) {
  const five = reviews.filter((r) => r.rating === 5);
  if (!five.length) return null;
  const list = five.length < 6 ? [...five, ...five] : five;
  return (
    <section aria-labelledby="test-t" className="overflow-hidden bg-white py-24 lg:py-32">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-5 text-naranja-text">Lo que dicen nuestros clientes</p>
          <RevealLines id="test-t" className="text-h2 font-light" lines={["Clientes que", <span key="b" className="text-naranja-ink">nos recomiendan</span>]} />
        </div>
        <div className="flex items-center gap-4 rounded-full bg-crema py-2 pl-2 pr-5">
          <span className="grid size-11 place-items-center rounded-full bg-white text-lg font-bold" aria-hidden="true">
            G
          </span>
          <p className="flex items-center gap-0.5" role="img" aria-label="5 de 5 estrellas">
            {Array.from({ length: 5 }).map((_, i) => (
              <Icon key={i} name="star" size={16} className="fill-naranja text-naranja" />
            ))}
          </p>
        </div>
      </div>
      <div className="mt-14">
        <Marquee duration={50}>
          {list.map((r, i) => (
            <figure key={i} className={clsx("mx-2.5 flex w-[min(82vw,400px)] shrink-0 flex-col rounded-[var(--radius-card)] p-7", r.pending ? "border border-dashed border-ink/20 bg-crema/60" : "bg-crema")}>
              <div className="flex gap-0.5" role="img" aria-label="5 estrellas">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Icon key={k} name="star" size={16} className="fill-naranja text-naranja" />
                ))}
              </div>
              <blockquote className={clsx("mt-5 flex-1 text-[15px] leading-relaxed", r.pending && "text-gris-text")}>“{r.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{r.pending ? "?" : r.author[0]}</span>
                <span>
                  <span className={clsx("block text-sm font-semibold", r.pending && "text-naranja-text")}>{r.author}</span>
                  <span className="block text-[12px] text-gris-text">{r.relativeTime ?? "Google"}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

/* ---------------- Contacto ---------------- */
export function ContactSection({ form }: { form?: React.ReactNode }) {
  return (
    <section id="contacto" aria-labelledby="cont-t" className="py-24 lg:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-5 text-naranja-text">Contacto</p>
          <RevealLines id="cont-t" className="text-h2 font-light" lines={["Estamos para", <span key="b" className="text-naranja-ink">ayudarte.</span>]} />
          <dl className="mt-10 grid gap-6 text-[15px] sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <dt className="eyebrow text-gris-text">Casa central</dt>
              <dd className="mt-2">
                {SITE.address.street}, {SITE.address.city}
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-gris-text">Teléfono y WhatsApp</dt>
              <dd className="mt-2 space-y-1">
                <a href={SITE.phoneHref} className="block hover:text-naranja-text">
                  {SITE.phone}
                </a>
                <a href={waLink("Hola Bellagamba! Quiero hacer una consulta.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-naranja-text">
                  <WhatsAppIcon size={16} /> {SITE.whatsappDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-gris-text">Email</dt>
              <dd className="mt-2">
                <a href={`mailto:${SITE.email}`} className="hover:text-naranja-text">
                  {SITE.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-gris-text">Horarios</dt>
              <dd className="mt-2 space-y-1">
                {SITE.hours.map((h) => (
                  <p key={h.days}>
                    {h.days}: {h.time}
                  </p>
                ))}
              </dd>
            </div>
          </dl>
          <LazyMap
            markers={[{ id: "oficina", lat: SITE.address.lat, lng: SITE.address.lng, label: "Bellagamba", title: `Oficina Bellagamba, ${SITE.address.street}`, variant: "office" }]}
            zoom={15}
            ariaLabel="Mapa de la oficina de Bellagamba"
            className="mt-10 aspect-[16/10] rounded-[var(--radius-card)]"
          />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink/5 sm:p-10">
            <p className="mb-8 text-h3 font-light">Escribinos</p>
            {form ?? <ContactForm />}
          </div>
        </div>
      </div>
    </section>
  );
}
