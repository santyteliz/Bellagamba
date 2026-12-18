import Link from "next/link";
import { getAllPropertiesWithHidden } from "@/lib/properties";
import { PageHeader } from "@/components/admin/ui";
import { PropertiesTable, type AdminRow } from "@/components/admin/PropertiesTable";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Propiedades" };

export default async function Page({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const [{ f }, all] = await Promise.all([searchParams, getAllPropertiesWithHidden()]);
  const rows: AdminRow[] = all.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    tipo: p.tipo,
    operacion: p.operacion,
    zona: p.zona,
    direccion: p.original.direccion,
    precio: p.precio,
    moneda: p.moneda,
    foto: p.foto_portada,
    href: p.href,
    destacada: p.destacada,
    oculta: p.oculta,
    manual: p.manual,
    estado: p.estado,
    editada: !!p.override && Object.keys(p.override).some((k) => k !== "actualizado" && k !== "oculta" && k !== "destacada"),
  }));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <PageHeader
        eyebrow="Cartera"
        title="Propiedades"
        intro="Las propiedades del CRM se actualizan solas. Desde acá podés destacarlas, ocultarlas, corregir precio o textos y cargar propiedades nuevas."
        actions={
          <>
            <a href="/api/admin/export" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold transition-colors hover:border-ink">
              <Icon name="download" size={16} /> Descargar Excel
            </a>
            <Link href="/admin/propiedades/nueva" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-naranja hover:text-ink">
              <Icon name="plus" size={16} /> Nueva propiedad
            </Link>
          </>
        }
      />
      <PropertiesTable rows={rows} initialFilter={f} />
    </div>
  );
}
