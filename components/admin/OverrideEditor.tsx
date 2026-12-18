"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { PropertyOverride } from "@/lib/properties/types";
import { formatPrice } from "@/lib/format";
import { toast } from "@/lib/store";
import { resetProperty, setPropertyOverride } from "@/app/admin/actions";
import { Card, PageHeader, SaveBar, SelectInput, Switch, TextArea, TextInput, sameData } from "./ui";
import { Icon } from "@/components/ui/Icon";

interface Props {
  id: number;
  href: string;
  fotos: string[];
  tipo: string;
  zona: string;
  direccion: string;
  original: { titulo: string; descripcion: string; precio: number | null; moneda: string; destacada: boolean };
  detectado: { aptoCredito?: boolean; emprendimiento?: boolean };
  actual: { aptoCredito: boolean; emprendimiento: boolean; estado: "disponible" | "reservada"; destacada: boolean; oculta: boolean };
  override: PropertyOverride;
}

interface Draft {
  titulo: string;
  descripcion: string;
  precio: string;
  moneda: string;
  estado: "disponible" | "reservada";
  destacada: boolean;
  oculta: boolean;
  apto_credito: boolean;
  emprendimiento: boolean;
}

/** Edición de una propiedad que viene del CRM: los cambios se guardan aparte y se aplican encima (el CRM nunca se pisa). */
export function OverrideEditor({ p }: { p: Props }) {
  const router = useRouter();
  const initial: Draft = useMemo(
    () => ({
      titulo: p.override.titulo ?? p.original.titulo,
      descripcion: p.override.descripcion ?? p.original.descripcion,
      precio: String(p.override.precio !== undefined ? (p.override.precio ?? "") : (p.original.precio ?? "")),
      moneda: p.override.moneda ?? p.original.moneda,
      estado: p.actual.estado,
      destacada: p.actual.destacada,
      oculta: p.actual.oculta,
      apto_credito: p.actual.aptoCredito,
      emprendimiento: p.actual.emprendimiento,
    }),
    [p]
  );
  const [d, setD] = useState<Draft>(initial);
  const [base, setBase] = useState<Draft>(initial);
  useEffect(() => {
    setD(initial);
    setBase(initial);
  }, [initial]);
  const [saving, start] = useTransition();
  const dirty = !sameData(d, base);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const save = () =>
    start(async () => {
      // Solo guardamos lo que difiere del CRM
      const o: PropertyOverride = {};
      if (d.titulo.trim() !== p.original.titulo) o.titulo = d.titulo;
      if (d.descripcion.trim() !== p.original.descripcion.trim()) o.descripcion = d.descripcion;
      const precio = d.precio ? Number(d.precio) : null;
      if (precio !== p.original.precio) o.precio = precio;
      if (d.moneda !== p.original.moneda) o.moneda = d.moneda;
      if (d.destacada !== p.original.destacada) o.destacada = d.destacada;
      if (d.oculta) o.oculta = true;
      if (d.estado !== initial.estado || p.override.estado) o.estado = d.estado;
      if (d.apto_credito !== initial.apto_credito || p.override.apto_credito !== undefined) o.apto_credito = d.apto_credito;
      if (d.emprendimiento !== initial.emprendimiento || p.override.emprendimiento !== undefined) o.emprendimiento = d.emprendimiento;
      const res = await setPropertyOverride(p.id, o);
      toast(res.ok ? "Cambios publicados" : res.error);
      if (res.ok) setBase(d);
      if (res.ok) router.refresh();
    });

  const reset = () => {
    if (!confirm("¿Volver a los datos originales del CRM? Se pierden los cambios hechos en el panel para esta propiedad.")) return;
    start(async () => {
      const res = await resetProperty(p.id);
      toast(res.ok ? "Se restauraron los datos del CRM" : res.error);
      if (res.ok) router.refresh();
    });
  };

  const hasOverride = Object.keys(p.override).some((k) => k !== "actualizado");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        eyebrow={`${p.tipo} · ${p.zona} · ID ${p.id}`}
        title={d.titulo || p.original.titulo}
        intro={
          <>
            Esta propiedad viene del CRM. Lo que cambies acá se aplica encima y <strong className="font-semibold text-ink">no modifica el CRM</strong>.
          </>
        }
        actions={
          <>
            {hasOverride && (
              <button type="button" onClick={reset} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-gris-text hover:bg-white hover:text-ink">
                Restaurar datos del CRM
              </button>
            )}
            <a href={p.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink">
              Ver en la web <Icon name="arrow-up-right" size={15} />
            </a>
          </>
        }
      />

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {p.fotos.map((f, i) => (
          <span key={f} className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-arena">
            <Image src={f} alt="" fill sizes="128px" className="object-cover" priority={i < 3} />
          </span>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          <Card title="Precio">
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <TextInput label="Precio" inputMode="numeric" prefix={d.moneda} value={d.precio ? Number(d.precio).toLocaleString("es-AR") : ""} onChange={(v) => set("precio", v.replace(/\D/g, ""))} placeholder="Vacío = Consultar precio" hint={`En el CRM: ${formatPrice(p.original.precio, p.original.moneda)}`} />
              <SelectInput label="Moneda" value={d.moneda} onChange={(v) => set("moneda", v)} options={[{ value: "USD", label: "Dólares (USD)" }, { value: "ARS", label: "Pesos ($)" }]} />
            </div>
          </Card>
          <Card title="Textos">
            <div className="grid gap-4">
              <TextInput label="Título" value={d.titulo} onChange={(v) => set("titulo", v)} />
              <TextArea label="Descripción" rows={12} value={d.descripcion} onChange={(v) => set("descripcion", v)} hint="Dejá una línea en blanco entre párrafos." />
            </div>
          </Card>
        </div>
        <div className="grid content-start gap-6">
          <Card title="Publicación">
            <div className="grid gap-5">
              <Switch label="Visible en la web" description="Si la apagás, no aparece en listados ni buscador." checked={!d.oculta} onChange={(v) => set("oculta", !v)} />
              <Switch label="Destacada" description="Aparece en “Propiedades destacadas”." checked={d.destacada} onChange={(v) => set("destacada", v)} />
              <SelectInput label="Estado" value={d.estado} onChange={(v) => set("estado", v)} options={[{ value: "disponible", label: "Disponible" }, { value: "reservada", label: "Reservada" }]} />
            </div>
          </Card>
          <Card title="Filtros">
            <div className="grid gap-5">
              <Switch label="Apta crédito" description="Aparece con el filtro “Con crédito”." checked={d.apto_credito} onChange={(v) => set("apto_credito", v)} />
              <Switch label="Emprendimiento" description="Aparece en “Emprendimientos”." checked={d.emprendimiento} onChange={(v) => set("emprendimiento", v)} />
            </div>
          </Card>
          <Card title="Ubicación">
            <p className="text-[15px]">{p.direccion}</p>
            <p className="mt-2 text-[12px] text-gris-text">En la web se muestra con la altura redondeada (por ejemplo “al 2200”) y el punto exacto en el mapa.</p>
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setD(base)} />
    </div>
  );
}
