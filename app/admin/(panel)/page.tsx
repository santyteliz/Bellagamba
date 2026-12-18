import Image from "next/image";
import Link from "next/link";
import { getAllPropertiesWithHidden } from "@/lib/properties";
import { getContent } from "@/lib/cms";
import { formatPrice } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Inicio" };

export default async function AdminHome() {
  const [all, c] = await Promise.all([getAllPropertiesWithHidden(), getContent()]);
  const visibles = all.filter((p) => !p.oculta);
  const stats = [
    { label: "Publicadas", value: visibles.length, icon: "eye", href: "/admin/propiedades" },
    { label: "Destacadas", value: visibles.filter((p) => p.destacada).length, icon: "star", href: "/admin/propiedades?f=destacadas" },
    { label: "Ocultas", value: all.length - visibles.length, icon: "lock", href: "/admin/propiedades?f=ocultas" },
    { label: "Cargadas en el panel", value: all.filter((p) => p.manual).length, icon: "plus", href: "/admin/propiedades?f=manuales" },
  ];
  const recientes = [...all].filter((p) => p.override?.actualizado || p.manual).sort((a, b) => (b.override?.actualizado ?? b.original.creada ?? "").localeCompare(a.override?.actualizado ?? a.original.creada ?? "")).slice(0, 5);
  const shortcuts = [
    { href: "/admin/propiedades/nueva", icon: "plus", title: "Cargar una propiedad", text: "Fotos, precio, ubicación y descripción." },
    { href: "/admin/contenido#portada", icon: "camera", title: "Cambiar fotos de portada", text: "Las imágenes grandes del inicio." },
    { href: "/admin/contenido", icon: "file", title: "Editar textos de la web", text: "Titulares, servicios, Shulbius, reseñas…" },
    { href: "/admin/contacto", icon: "phone", title: "Teléfonos y horarios", text: "WhatsApp, email, dirección y redes." },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="on-dark relative isolate overflow-hidden rounded-[2rem] bg-ink p-7 text-white sm:p-10">
        <Image src={c.hero.slides[0]?.src ?? "/propiedades/14338622/02.jpg"} alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="-z-10 object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />
        <p className="eyebrow text-naranja">Panel de administración</p>
        <h1 className="mt-4 max-w-xl text-[clamp(2rem,1.5rem+1.8vw,3.2rem)] font-light leading-[1.05] tracking-tight">
          Hola, equipo <span className="text-naranja">Bellagamba.</span>
        </h1>
        <p className="mt-4 max-w-lg text-white/70">Todo lo que cambies acá se publica en la web al tocar “Publicar cambios”.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/admin/propiedades/nueva" className="inline-flex h-12 items-center gap-2 rounded-full bg-naranja px-6 text-sm font-semibold text-ink transition-colors hover:bg-white">
            <Icon name="plus" size={18} /> Nueva propiedad
          </Link>
          <a href="/inmobiliaria" target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink">
            Ver el sitio <Icon name="arrow-up-right" size={16} />
          </a>
        </div>
      </header>

      <section aria-label="Resumen" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-[1.5rem] bg-white p-5 ring-1 ring-ink/5 transition-shadow hover:shadow-[0_20px_50px_-25px_rgb(20_20_20/0.3)]">
            <span className="grid size-10 place-items-center rounded-full bg-crema transition-colors group-hover:bg-naranja">
              <Icon name={s.icon} size={18} />
            </span>
            <p className="mt-5 text-[2.2rem] font-light leading-none tracking-tight tabular-nums">{s.value}</p>
            <p className="mt-2 text-[13px] text-gris-text">{s.label}</p>
          </Link>
        ))}
      </section>

      <section aria-labelledby="atajos-t">
        <h2 id="atajos-t" className="text-lg font-semibold">
          Accesos rápidos
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {shortcuts.map((s) => (
            <Link key={s.href} href={s.href} className="group flex items-center gap-4 rounded-[1.5rem] bg-white p-5 ring-1 ring-ink/5 transition-colors hover:ring-ink/20">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-naranja transition-transform duration-500 group-hover:-rotate-6">
                <Icon name={s.icon} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-[13px] text-gris-text">{s.text}</span>
              </span>
              <Icon name="arrow" size={18} className="text-gris transition-transform group-hover:translate-x-1 group-hover:text-ink" />
            </Link>
          ))}
        </div>
      </section>

      {recientes.length > 0 && (
        <section aria-labelledby="rec-t">
          <h2 id="rec-t" className="text-lg font-semibold">
            Últimos cambios en propiedades
          </h2>
          <ul className="mt-4 divide-y divide-ink/5 overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-ink/5">
            {recientes.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/propiedades/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-crema/60">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-arena">
                    <Image src={p.foto_portada} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.titulo}</span>
                    <span className="block text-[13px] text-gris-text">
                      {formatPrice(p.precio, p.moneda)} · {p.oculta ? "Oculta" : "Publicada"}
                      {p.manual ? " · Cargada en el panel" : ""}
                    </span>
                  </span>
                  <Icon name="chevron" size={18} className="text-gris" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
