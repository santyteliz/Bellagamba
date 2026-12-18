"use client";
import clsx from "clsx";
import { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import type { Filters } from "@/lib/properties/filters";
import type { Operacion } from "@/lib/properties/types";
import { FEATURE_LABELS } from "@/lib/properties/normalize";
import { Icon } from "@/components/ui/Icon";

export interface FacetData {
  tipos: Map<string, number>;
  barrios: Map<string, number>;
  features: Map<string, number>;
  allTipos: string[];
  allBarrios: string[];
  allFeatures: string[];
}

type SetF = (patch: Partial<Filters>) => void;

/** Panel completo (drawer mobile). En desktop cada grupo vive en un popover de la barra superior. */
export function FiltersPanel({ f, set, facets, locked }: { f: Filters; set: SetF; facets: FacetData; locked: Operacion | null }) {
  return (
    <div className="space-y-9">
      <QuickToggles f={f} set={set} locked={locked} />
      <Group title="Tipo de propiedad">
        <TipoList f={f} set={set} facets={facets} />
      </Group>
      <Group title="Barrio">
        <BarrioList f={f} set={set} facets={facets} />
      </Group>
      <Group title="Precio (USD)">
        <PriceInputs min={f.precioMin} max={f.precioMax} onCommit={(a, b) => set({ precioMin: a, precioMax: b })} />
      </Group>
      <Group title="Dormitorios">
        <MinPills value={f.dormitorios} options={[1, 2, 3, 4]} onChange={(v) => set({ dormitorios: v })} />
      </Group>
      <MoreFilters f={f} set={set} facets={facets} />
    </div>
  );
}

export function QuickToggles({ f, set, locked, className }: { f: Filters; set: SetF; locked: Operacion | null; className?: string }) {
  return (
    <div className={clsx("flex flex-wrap gap-2", className)}>
      <Toggle on={f.credito} onClick={() => set({ credito: !f.credito })} icon="coin">
        Con crédito
      </Toggle>
      {locked !== "alquiler" && locked !== "temporario" && (
        <Toggle on={f.emprendimiento} onClick={() => set({ emprendimiento: !f.emprendimiento })} icon="building">
          Emprendimientos
        </Toggle>
      )}
    </div>
  );
}

export function TipoList({ f, set, facets }: { f: Filters; set: SetF; facets: FacetData }) {
  const toggle = (v: string) => set({ tipos: f.tipos.includes(v) ? f.tipos.filter((x) => x !== v) : [...f.tipos, v] });
  return (
    <>
      {facets.allTipos.map((t) => (
        <Check key={t} label={t} disabled={!facets.tipos.get(t)} checked={f.tipos.includes(t)} onChange={() => toggle(t)} />
      ))}
    </>
  );
}

export function BarrioList({ f, set, facets }: { f: Filters; set: SetF; facets: FacetData }) {
  const toggle = (v: string) => set({ barrios: f.barrios.includes(v) ? f.barrios.filter((x) => x !== v) : [...f.barrios, v] });
  return (
    <>
      {facets.allBarrios.map((b) => (
        <Check key={b} label={b} disabled={!facets.barrios.get(b)} checked={f.barrios.includes(b)} onChange={() => toggle(b)} />
      ))}
    </>
  );
}

export function MoreFilters({ f, set, facets }: { f: Filters; set: SetF; facets: FacetData }) {
  const toggle = (v: string) => set({ features: f.features.includes(v) ? f.features.filter((x) => x !== v) : [...f.features, v] });
  return (
    <div className="space-y-9">
      <Group title="Baños">
        <MinPills value={f.banos} options={[1, 2, 3]} onChange={(v) => set({ banos: v })} />
      </Group>
      <Group title="Superficie (m²)">
        <M2Inputs min={f.m2Min} max={f.m2Max} onCommit={(a, b) => set({ m2Min: a, m2Max: b })} />
      </Group>
      <Group title="Características">
        {facets.allFeatures
          .filter((k) => k !== "apto-credito")
          .map((k) => (
            <Check key={k} label={FEATURE_LABELS[k] ?? k} disabled={!facets.features.get(k)} checked={f.features.includes(k)} onChange={() => toggle(k)} />
          ))}
      </Group>
    </div>
  );
}

export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <fieldset aria-labelledby={id}>
      <legend id={id} className="eyebrow mb-4 text-gris-text">
        {title}
      </legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

function Toggle({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={clsx(
        "inline-flex h-10 items-center gap-2 rounded-full border pl-2 pr-4 text-sm font-semibold transition-all duration-300 active:scale-95",
        on ? "border-naranja bg-naranja text-ink" : "border-ink/15 bg-white hover:border-ink"
      )}
    >
      <span className={clsx("grid size-7 place-items-center rounded-full transition-colors", on ? "bg-ink text-naranja" : "bg-crema text-ink")}>
        {on ? <Icon name="check" size={14} strokeWidth={2.5} /> : <Icon name={icon} size={14} />}
      </span>
      {children}
    </button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={clsx("inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-300 active:scale-95", on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink")}
    >
      {children}
    </button>
  );
}

export function MinPills({ value, options, onChange }: { value: number | null; options: number[]; onChange: (v: number | null) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Pill on={!value} onClick={() => onChange(null)}>
        Todos
      </Pill>
      {options.map((o) => (
        <Pill key={o} on={value === o} onClick={() => onChange(value === o ? null : o)}>
          {o}+
        </Pill>
      ))}
    </div>
  );
}

export function Check({ label, checked, onChange, disabled: dis }: { label: string; checked: boolean; onChange: () => void; disabled?: boolean }) {
  const disabled = !!dis && !checked;
  return (
    <label className={clsx("group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-ink/[0.04]", disabled && "cursor-default opacity-40")}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span
        className={clsx(
          "grid size-5 shrink-0 place-items-center rounded-md border transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-naranja",
          checked ? "border-ink bg-ink text-white" : "border-ink/25 bg-white group-hover:border-ink"
        )}
        aria-hidden="true"
      >
        <motion.svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={false} animate={{ pathLength: checked ? 1 : 0 }} transition={{ duration: 0.25 }} />
        </motion.svg>
      </span>
      <span className="flex-1 text-[15px]">{label}</span>
    </label>
  );
}

const fmtThousands = (v: string) => (v ? Number(v).toLocaleString("es-AR") : "");

/** Precio desde / hasta (USD). La búsqueda incluye opciones ±10% del rango. */
export function PriceInputs({ min, max, onCommit }: { min: number | null; max: number | null; onCommit: (a: number | null, b: number | null) => void }) {
  const [a, setA] = useState(min ? String(min) : "");
  const [b, setB] = useState(max ? String(max) : "");
  useEffect(() => {
    setA(min ? String(min) : "");
    setB(max ? String(max) : "");
  }, [min, max]);
  const commit = () => {
    let na = a ? Number(a) : null;
    let nb = b ? Number(b) : null;
    if (na && nb && na > nb) [na, nb] = [nb, na];
    if (na !== min || nb !== max) onCommit(na, nb);
  };
  const cls = "h-12 w-full rounded-xl border border-ink/15 bg-white pl-12 pr-3 text-[15px] font-medium tabular-nums outline-none focus:border-ink";
  return (
    <div>
      <div className="flex items-center gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Precio desde</span>
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-gris-text">USD</span>
          <input inputMode="numeric" placeholder="Desde" value={fmtThousands(a)} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cls} />
        </label>
        <Icon name="minus" size={14} className="shrink-0 text-gris" />
        <label className="relative flex-1">
          <span className="sr-only">Precio hasta</span>
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-gris-text">USD</span>
          <input inputMode="numeric" placeholder="Hasta" value={fmtThousands(b)} onChange={(e) => setB(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cls} />
        </label>
      </div>
      <p className="mt-2.5 text-[12px] text-gris-text">Incluimos opciones hasta un 10% por encima y por debajo del rango.</p>
    </div>
  );
}

function M2Inputs({ min, max, onCommit }: { min: number | null; max: number | null; onCommit: (a: number | null, b: number | null) => void }) {
  const [a, setA] = useState(min ? String(min) : "");
  const [b, setB] = useState(max ? String(max) : "");
  useEffect(() => {
    setA(min ? String(min) : "");
    setB(max ? String(max) : "");
  }, [min, max]);
  const commit = () => onCommit(a ? Number(a) : null, b ? Number(b) : null);
  const cls = "h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-sm outline-none focus:border-ink";
  return (
    <div className="flex items-center gap-2">
      <label className="flex-1">
        <span className="sr-only">m² mínimos</span>
        <input inputMode="numeric" placeholder="Mín." value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cls} />
      </label>
      <Icon name="minus" size={14} className="text-gris" />
      <label className="flex-1">
        <span className="sr-only">m² máximos</span>
        <input inputMode="numeric" placeholder="Máx." value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cls} />
      </label>
    </div>
  );
}
