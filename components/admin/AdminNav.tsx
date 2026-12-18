"use client";
import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { logout } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Inicio", icon: "home", exact: true },
  { href: "/admin/propiedades", label: "Propiedades", icon: "building" },
  { href: "/admin/contenido", label: "Contenido de la web", icon: "file" },
  { href: "/admin/contacto", label: "Datos de contacto", icon: "phone" },
];

export function AdminNav({ storage }: { storage: "supabase" | "local" }) {
  const pathname = usePathname();
  const isActive = (i: (typeof ITEMS)[number]) => (i.exact ? pathname === i.href : pathname.startsWith(i.href));
  return (
    <>
      {/* Desktop: barra lateral */}
      <aside className="on-dark sticky top-0 hidden h-dvh flex-col bg-ink px-4 py-7 text-white lg:flex">
        <Link href="/admin" className="px-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-bellagamba-blanco.svg" alt="Bellagamba" width={150} height={20} className="w-36" onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/marca/logo-bellagamba.svg")} />
          <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Panel de administración</span>
        </Link>
        <nav aria-label="Panel" className="mt-10 grid gap-1">
          {ITEMS.map((i) => {
            const on = isActive(i);
            return (
              <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={clsx("relative flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors", on ? "text-ink" : "text-white/75 hover:bg-white/5 hover:text-white")}>
                {on && <motion.span layoutId="adm-pill" className="absolute inset-0 rounded-xl bg-naranja" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <Icon name={i.icon} size={18} className="relative" />
                <span className="relative">{i.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto grid gap-1 border-t border-white/10 pt-5">
          <a href="/inmobiliaria" target="_blank" rel="noopener noreferrer" className="flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-white/75 hover:bg-white/5 hover:text-white">
            <Icon name="arrow-up-right" size={18} /> Ver el sitio
          </a>
          <form action={logout}>
            <button type="submit" className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-white/75 hover:bg-white/5 hover:text-white">
              <Icon name="logout" size={18} /> Cerrar sesión
            </button>
          </form>
          <p className="mt-3 flex items-center gap-2 px-3 text-[11px] text-white/45">
            <span className={clsx("size-2 rounded-full", storage === "supabase" ? "bg-verde" : "bg-naranja")} />
            {storage === "supabase" ? "Conectado a la base de datos" : "Guardado local"}
          </p>
        </div>
      </aside>

      {/* Mobile: barra superior + pestañas */}
      <header className="on-dark sticky top-0 z-40 bg-ink text-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-bellagamba-blanco.svg" alt="Bellagamba" width={120} height={16} className="w-28" onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/marca/logo-bellagamba.svg")} />
          <div className="flex items-center gap-1">
            <a href="/inmobiliaria" target="_blank" rel="noopener noreferrer" aria-label="Ver el sitio" className="grid size-10 place-items-center rounded-full hover:bg-white/10">
              <Icon name="arrow-up-right" size={18} />
            </a>
            <form action={logout}>
              <button type="submit" aria-label="Cerrar sesión" className="grid size-10 place-items-center rounded-full hover:bg-white/10">
                <Icon name="logout" size={18} />
              </button>
            </form>
          </div>
        </div>
        <nav aria-label="Panel" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3">
          {ITEMS.map((i) => (
            <Link key={i.href} href={i.href} className={clsx("inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold", isActive(i) ? "bg-naranja text-ink" : "bg-white/10 text-white/85")}>
              <Icon name={i.icon} size={15} /> {i.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
