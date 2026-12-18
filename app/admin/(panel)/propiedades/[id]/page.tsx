import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPropertiesWithHidden } from "@/lib/properties";
import { OverrideEditor } from "@/components/admin/OverrideEditor";
import { ManualEditor } from "@/components/admin/ManualEditor";
import type { ManualDraft } from "@/lib/admin/manual";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Editar propiedad" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const all = await getAllPropertiesWithHidden();
  const p = all.find((x) => String(x.id) === id);
  if (!p) notFound();

  const back = (
    <Link href="/admin/propiedades" className="inline-flex items-center gap-2 text-sm font-semibold text-gris-text hover:text-ink">
      <Icon name="arrow-left" size={16} /> Propiedades
    </Link>
  );

  if (p.manual) {
    const o = p.original;
    const draft: ManualDraft = {
      id: p.id,
      operacion: p.operacion,
      tipo: o.tipo,
      titulo: p.titulo,
      direccion: o.direccion,
      barrio: o.barrio,
      localidad: o.localidad,
      precio: p.precio,
      moneda: p.moneda,
      ambientes: o.ambientes,
      dormitorios: o.dormitorios,
      banos: o.banos,
      cocheras: o.cocheras,
      expensas: o.expensas,
      m2_totales: o.m2_totales,
      m2_cubiertos: o.m2_cubiertos,
      antiguedad: o.antiguedad,
      orientacion: o.orientacion,
      amenities_servicios: o.amenities_servicios,
      descripcion: p.override?.descripcion ?? o.descripcion,
      destacada: p.destacada,
      fotos: o.fotos,
      lat_aprox: o.lat_aprox,
      lng_aprox: o.lng_aprox,
      videos: o.videos ?? [],
      estado: p.estado,
      apto_credito: p.aptoCredito,
      emprendimiento: p.emprendimiento,
    };
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        {back}
        <ManualEditor initial={draft} href={p.href} oculta={p.oculta} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {back}
      <OverrideEditor
        p={{
          id: p.id,
          href: p.href,
          fotos: p.fotos.slice(0, 8),
          tipo: p.tipo,
          zona: p.zona,
          direccion: p.original.direccion,
          original: {
            titulo: p.original.titulo,
            descripcion: p.original.descripcion,
            precio: p.original.precio,
            moneda: p.original.moneda,
            destacada: p.original.destacada,
          },
          detectado: { aptoCredito: p.original.apto_credito, emprendimiento: p.original.emprendimiento },
          actual: { aptoCredito: p.aptoCredito, emprendimiento: p.emprendimiento, estado: p.estado, destacada: p.destacada, oculta: p.oculta },
          override: p.override ?? {},
        }}
      />
    </div>
  );
}
