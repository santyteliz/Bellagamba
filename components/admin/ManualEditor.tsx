"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "@/lib/store";
import { deleteManualProperty, saveManualProperty, updateProperty } from "@/app/admin/actions";
import { Card, ChipsInput, GalleryField, PageHeader, SaveBar, SelectInput, Switch, TextArea, TextInput, sameData } from "./ui";
import { Icon } from "@/components/ui/Icon";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="skeleton absolute inset-0" /> });

export type { ManualDraft } from "@/lib/admin/manual";
import type { ManualDraft } from "@/lib/admin/manual";

const TIPOS = ["Casa", "Departamento", "PH", "Terreno", "Local", "Oficina", "Cochera", "Galpón", "Quinta"];
const AMENITIES = ["Pileta", "Jardín", "Parrilla", "Quincho", "Terraza", "Balcón", "Cochera", "Lavadero", "Vestidor", "SUM", "Gimnasio", "Seguridad", "Apto profesional"];


const n = (v: string) => (v === "" ? null : Number(v.replace(/\./g, "").replace(",", ".")));
const show = (v: number | null | undefined) => (v == null ? "" : String(v));

/** Alta y edición completa de una propiedad cargada en el panel (no viene del CRM). */
export function ManualEditor({ initial, href, oculta: ocultaInicial = false }: { initial: ManualDraft; href?: string; oculta?: boolean }) {
  const router = useRouter();
  const [d, setD] = useState<ManualDraft>(initial);
  const [oculta, setOculta] = useState(ocultaInicial);
  const [base, setBase] = useState({ d: initial, oculta: ocultaInicial });
  useEffect(() => {
    setD(initial);
    setOculta(ocultaInicial);
    setBase({ d: initial, oculta: ocultaInicial });
  }, [initial, ocultaInicial]);
  const [saving, start] = useTransition();
  const isNew = !initial.id;
  const dirty = useMemo(() => !sameData(d, base.d) || oculta !== base.oculta, [d, oculta, base]);
  const set = <K extends keyof ManualDraft>(k: K, v: ManualDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const numField = (k: keyof ManualDraft, label: string, extra?: { prefix?: string; hint?: string }) => (
    <TextInput label={label} inputMode="numeric" value={show(d[k] as number | null)} onChange={(v) => set(k, n(v.replace(/[^\d.,]/g, "")) as never)} prefix={extra?.prefix} hint={extra?.hint} />
  );

  const save = () =>
    start(async () => {
      const res = await saveManualProperty(d);
      if (!res.ok) return toast(res.error);
      if (res.id && oculta !== base.oculta) await updateProperty(res.id, { oculta });
      setBase({ d, oculta });
      toast(isNew ? "Propiedad publicada" : "Cambios publicados");
      if (isNew && res.id) router.replace(`/admin/propiedades/${res.id}`);
      else router.refresh();
    });

  const remove = () => {
    if (!initial.id || !confirm("¿Eliminar esta propiedad de la web? No se puede deshacer.")) return;
    start(async () => {
      const res = await deleteManualProperty(initial.id!);
      toast(res.ok ? "Propiedad eliminada" : res.error);
      if (res.ok) router.replace("/admin/propiedades");
    });
  };

  const pin = d.lat_aprox != null && d.lng_aprox != null ? { lat: d.lat_aprox, lng: d.lng_aprox } : null;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        eyebrow={isNew ? "Nueva propiedad" : `Cargada en el panel · ID ${initial.id}`}
        title={d.titulo || (isNew ? "Cargar una propiedad" : "Sin título")}
        intro={isNew ? "Completá los datos y tocá “Publicar cambios”. Las fotos se optimizan solas al subirlas." : undefined}
        actions={
          !isNew && (
            <>
              <button type="button" onClick={remove} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
                <Icon name="trash" size={16} /> Eliminar
              </button>
              {href && (
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink">
                  Ver en la web <Icon name="arrow-up-right" size={15} />
                </a>
              )}
            </>
          )
        }
      />

      <Card title="Fotos" description="Subí fotos horizontales de buena calidad. Se achican automáticamente para que la web cargue rápido.">
        <GalleryField value={d.fotos} onChange={(v) => set("fotos", v)} folder="propiedades" />
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          <Card title="Datos principales">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Título" value={d.titulo} onChange={(v) => set("titulo", v)} placeholder="Ej.: Casa 4 ambientes con jardín en Olivos" className="sm:col-span-2" />
              <SelectInput label="Operación" value={d.operacion as "venta"} onChange={(v) => set("operacion", v)} options={[{ value: "venta", label: "Venta" }, { value: "alquiler", label: "Alquiler" }, { value: "temporario", label: "Alquiler temporario" }]} />
              <SelectInput label="Tipo" value={d.tipo} onChange={(v) => set("tipo", v)} options={TIPOS.map((t) => ({ value: t, label: t }))} />
              <TextInput label="Precio" inputMode="numeric" prefix={d.moneda} value={d.precio ? d.precio.toLocaleString("es-AR") : ""} onChange={(v) => set("precio", n(v.replace(/\D/g, "")))} placeholder="Vacío = Consultar precio" />
              <SelectInput label="Moneda" value={d.moneda} onChange={(v) => set("moneda", v)} options={[{ value: "USD", label: "Dólares (USD)" }, { value: "ARS", label: "Pesos ($)" }]} />
            </div>
          </Card>

          <Card title="Ubicación" description="La dirección se publica con la altura redondeada (“al 2200”). Tocá el mapa para marcar el punto exacto.">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextInput label="Dirección" value={d.direccion} onChange={(v) => set("direccion", v)} placeholder="Ej.: Maipú 2245" className="sm:col-span-3" />
              <TextInput label="Barrio" value={d.barrio} onChange={(v) => set("barrio", v)} placeholder="Ej.: Olivos" />
              <TextInput label="Localidad / partido" value={d.localidad} onChange={(v) => set("localidad", v)} className="sm:col-span-2" />
            </div>
            <div className="relative mt-5 h-72 overflow-hidden rounded-2xl bg-arena">
              <MapView
                key={pin ? "pin" : "nopin"}
                markers={pin ? [{ id: `${pin.lat},${pin.lng}`, lat: pin.lat, lng: pin.lng, label: "", variant: "office" }] : []}
                center={pin ? [pin.lng, pin.lat] : [-58.48, -34.52]}
                zoom={pin ? 15 : 12.5}
                fit={false}
                onMapClick={(lat, lng) => setD((x) => ({ ...x, lat_aprox: Number(lat.toFixed(6)), lng_aprox: Number(lng.toFixed(6)) }))}
                className="absolute inset-0"
                ariaLabel="Elegí la ubicación en el mapa"
              />
              <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold shadow">{pin ? "Punto marcado · tocá para moverlo" : "Tocá el mapa para marcar la ubicación"}</p>
            </div>
          </Card>

          <Card title="Características">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {numField("ambientes", "Ambientes")}
              {numField("dormitorios", "Dormitorios")}
              {numField("banos", "Baños")}
              {numField("cocheras", "Cocheras")}
              {numField("m2_totales", "m² totales")}
              {numField("m2_cubiertos", "m² cubiertos")}
              {numField("expensas", "Expensas", { prefix: "$" })}
              <TextInput label="Antigüedad" value={d.antiguedad ?? ""} onChange={(v) => set("antiguedad", v || null)} placeholder="Ej.: A estrenar" />
            </div>
            <div className="mt-4">
              <ChipsInput label="Amenities y servicios" value={d.amenities_servicios} onChange={(v) => set("amenities_servicios", v)} placeholder="Ej.: Pileta" />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {AMENITIES.filter((a) => !d.amenities_servicios.includes(a)).map((a) => (
                  <button key={a} type="button" onClick={() => set("amenities_servicios", [...d.amenities_servicios, a])} className="rounded-full border border-ink/10 px-2.5 py-1 text-[12px] text-gris-text hover:border-ink hover:text-ink">
                    + {a}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card title="Descripción">
            <TextArea label="Descripción" rows={10} value={d.descripcion} onChange={(v) => set("descripcion", v)} hint="Dejá una línea en blanco entre párrafos." />
            <div className="mt-4">
              <TextInput label="Video (link de YouTube, opcional)" value={d.videos?.[0] ?? ""} onChange={(v) => set("videos", v ? [v] : [])} placeholder="https://www.youtube.com/watch?v=…" />
            </div>
          </Card>
        </div>

        <div className="grid content-start gap-6 xl:sticky xl:top-6">
          <Card title="Publicación">
            <div className="grid gap-5">
              <Switch label="Visible en la web" checked={!oculta} onChange={(v) => setOculta(!v)} />
              <Switch label="Destacada" description="Aparece en “Propiedades destacadas”." checked={d.destacada} onChange={(v) => set("destacada", v)} />
              <SelectInput label="Estado" value={d.estado ?? "disponible"} onChange={(v) => set("estado", v)} options={[{ value: "disponible", label: "Disponible" }, { value: "reservada", label: "Reservada" }]} />
            </div>
          </Card>
          <Card title="Filtros">
            <div className="grid gap-5">
              <Switch label="Apta crédito" checked={!!d.apto_credito} onChange={(v) => set("apto_credito", v)} />
              <Switch label="Emprendimiento" checked={!!d.emprendimiento} onChange={(v) => set("emprendimiento", v)} />
            </div>
          </Card>
          {isNew && (
            <button type="button" onClick={save} disabled={saving} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-naranja text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-60">
              {saving ? "Publicando…" : "Publicar propiedad"}
            </button>
          )}
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={isNew ? undefined : () => (setD(base.d), setOculta(base.oculta))} />
    </div>
  );
}
