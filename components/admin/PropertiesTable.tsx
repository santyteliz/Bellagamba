"use client";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import { toast } from "@/lib/store";
import { updateProperty } from "@/app/admin/actions";

export interface AdminRow {
  id: number;
  titulo: string;
  tipo: string;
  operacion: string;
  zona: string;
  direccion: string;
  precio: number | null;
  moneda: string;
  foto: string;
  href: string;
  destacada: boolean;
  oculta: boolean;
  manual: boolean;
  estado: "disponible" | "reservada";
  editada: boolean;
}

const FILTERS = [
  { key: "todas", label: "Todas" },
  { key: "publicadas", label: "Publicadas" },
  { key: "destacadas", label: "Destacadas" },
  { key: "ocultas", label: "Ocultas" },
  { key: "manuales", label: "Cargadas en el panel" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

export function PropertiesTable({ rows, initialFilter }: { rows: AdminRow[]; initialFilter?: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterKey>((FILTERS.find((f) => f.key === initialFilter)?.key ?? "todas") as FilterKey);
  const [optimistic, patch] = useOptimistic(rows, (state, p: { id: number } & Partial<AdminRow>) => state.map((r) => (r.id === p.id ? { ...r, ...p } : r)));
  const [, start] = useTransition();

  const list = useMemo(() => {
    const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const words = n(q).split(/\s+/).filter(Boolean);
    return optimistic.filter((r) => {
      if (filter === "publicadas" && r.oculta) return false;
      if (filter === "destacadas" && !r.destacada) return false;
      if (filter === "ocultas" && !r.oculta) return false;
      if (filter === "manuales" && !r.manual) return false;
      const hay = n(`${r.titulo} ${r.zona} ${r.direccion} ${r.tipo} ${r.id}`);
      return words.every((w) => hay.includes(w));
    });
  }, [optimistic, q, filter]);

  const change = (r: AdminRow, p: Partial<AdminRow>, label: string) =>
    start(async () => {
      patch({ id: r.id, ...p });
      const res = await updateProperty(r.id, { destacada: p.destacada, oculta: p.oculta, precio: p.precio, estado: p.estado });
      toast(res.ok ? label : res.error);
    });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[16rem] flex-1">
          <span className="sr-only">Buscar</span>
          <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gris-text" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título, barrio, dirección o ID" className="h-12 w-full rounded-full border border-ink/12 bg-white pl-11 pr-4 text-[15px] outline-none focus:border-ink" />
        </label>
        <div role="tablist" aria-label="Filtrar" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-ink/5">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" type="button" aria-selected={filter === f.key} onClick={() => setFilter(f.key)} className={clsx("relative h-10 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors", filter === f.key ? "text-white" : "text-ink/70 hover:text-ink")}>
              {filter === f.key && <motion.span layoutId="ptab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-ink/5">
        <div className="hidden grid-cols-[minmax(0,1fr)_170px_96px_96px_44px] items-center gap-4 border-b border-ink/5 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-gris-text xl:grid">
          <span>Propiedad</span>
          <span>Precio</span>
          <span className="text-center">Destacada</span>
          <span className="text-center">Visible</span>
          <span />
        </div>
        {list.length === 0 ? (
          <p className="px-5 py-16 text-center text-gris-text">No hay propiedades con ese filtro.</p>
        ) : (
          <ul className="divide-y divide-ink/5">
            {list.map((r) => (
              <li key={r.id} className={clsx("grid grid-cols-1 items-center gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto] px-4 py-4 transition-colors hover:bg-crema/40 sm:px-5 xl:grid-cols-[minmax(0,1fr)_170px_96px_96px_44px]", r.oculta && "bg-crema/30")}>
                <Link href={`/admin/propiedades/${r.id}`} className="flex min-w-0 items-center gap-4">
                  <span className={clsx("relative size-16 shrink-0 overflow-hidden rounded-xl bg-arena", r.oculta && "opacity-50 grayscale")}>
                    <Image src={r.foto} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{r.titulo}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-gris-text">
                      {r.tipo} · {r.zona} · ID {r.id}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge tone={r.manual ? "naranja" : "neutral"}>{r.manual ? "Panel" : "CRM"}</Badge>
                      {r.operacion !== "venta" && <Badge>{r.operacion}</Badge>}
                      {r.estado === "reservada" && <Badge tone="naranja">Reservada</Badge>}
                      {r.editada && <Badge>Editada</Badge>}
                    </span>
                  </span>
                </Link>
                <PriceCell r={r} onSave={(precio) => change(r, { precio }, "Precio actualizado")} />
                <div className="flex items-center justify-between gap-4 sm:max-xl:col-span-2 max-xl:justify-start max-xl:gap-6 xl:contents">
                  <ToggleCell label="Destacada" on={r.destacada} icon="star" onClick={() => change(r, { destacada: !r.destacada }, r.destacada ? "Ya no está destacada" : "Propiedad destacada")} />
                  <ToggleCell label="Visible" on={!r.oculta} icon="eye" onClick={() => change(r, { oculta: !r.oculta }, r.oculta ? "Propiedad publicada" : "Propiedad oculta")} />
                  <Link href={`/admin/propiedades/${r.id}`} aria-label={`Editar ${r.titulo}`} className="grid size-10 place-items-center rounded-full text-gris-text transition-colors hover:bg-ink hover:text-white max-xl:ml-auto xl:justify-self-end">
                    <Icon name="chevron" size={18} />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "naranja" }) {
  return <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]", tone === "naranja" ? "bg-naranja-50 text-naranja-text" : "bg-ink/5 text-gris-text")}>{children}</span>;
}

function ToggleCell({ label, on, icon, onClick }: { label: string; on: boolean; icon: string; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} title={label} onClick={onClick} className="flex items-center gap-2 xl:justify-self-center">
      <span className={clsx("relative h-7 w-12 rounded-full transition-colors duration-300", on ? "bg-naranja" : "bg-ink/15")}>
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }} className={clsx("absolute top-1 grid size-5 place-items-center rounded-full bg-white shadow", on ? "right-1" : "left-1")}>
          <Icon name={icon} size={11} className={on ? "text-naranja-text" : "text-gris"} />
        </motion.span>
      </span>
      <span className="text-[12px] font-medium text-gris-text xl:hidden">{label}</span>
    </button>
  );
}

/** Precio editable en la misma fila: clic, escribir, Enter. */
function PriceCell({ r, onSave }: { r: AdminRow; onSave: (precio: number | null) => void }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(r.precio ? String(r.precio) : "");
  const commit = () => {
    setEdit(false);
    const n = v ? Number(v) : null;
    if (n !== r.precio) onSave(n);
  };
  if (edit)
    return (
      <label className="relative">
        <span className="sr-only">Precio</span>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-gris-text">{r.moneda}</span>
        <input
          autoFocus
          inputMode="numeric"
          value={v ? Number(v).toLocaleString("es-AR") : ""}
          onChange={(e) => setV(e.target.value.replace(/\D/g, ""))}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") (setV(r.precio ? String(r.precio) : ""), setEdit(false));
          }}
          className="h-10 w-full rounded-xl border border-ink bg-white pl-11 pr-2 text-[14px] font-semibold tabular-nums outline-none shadow-[0_0_0_4px_rgb(239_114_8/0.16)]"
        />
      </label>
    );
  return (
    <button type="button" onClick={() => setEdit(true)} title="Editar precio" className="group flex h-10 items-center justify-between gap-2 rounded-xl px-3 max-sm:-ml-3 max-sm:w-fit text-left text-[14px] font-semibold tabular-nums transition-colors hover:bg-crema">
      {formatPrice(r.precio, r.moneda)}
      <Icon name="sliders" size={14} className="text-gris opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
