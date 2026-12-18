import { isAdmin } from "@/lib/admin/guard";
import { getAllPropertiesWithHidden } from "@/lib/properties";
import { SITE } from "@/lib/site";

/** Descarga de la cartera en CSV (abre directo en Excel: separador ";" y BOM UTF-8). */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLS: [string, (p: Awaited<ReturnType<typeof getAllPropertiesWithHidden>>[number]) => unknown][] = [
  ["ID", (p) => p.id],
  ["Origen", (p) => (p.manual ? "Cargada en el panel" : "CRM")],
  ["Visible", (p) => (p.oculta ? "No" : "Sí")],
  ["Destacada", (p) => (p.destacada ? "Sí" : "No")],
  ["Estado", (p) => p.estado],
  ["Operación", (p) => p.operacion],
  ["Tipo", (p) => p.tipo],
  ["Título", (p) => p.titulo],
  ["Dirección (publicada)", (p) => p.direccion],
  ["Dirección (original)", (p) => p.original.direccion],
  ["Barrio", (p) => p.barrio],
  ["Localidad", (p) => p.localidad],
  ["Moneda", (p) => p.moneda],
  ["Precio", (p) => p.precio ?? ""],
  ["Ambientes", (p) => p.ambientes ?? ""],
  ["Dormitorios", (p) => p.dormitorios ?? ""],
  ["Baños", (p) => p.banos ?? ""],
  ["Cocheras", (p) => p.cocheras ?? ""],
  ["m² totales", (p) => p.m2_totales ?? ""],
  ["m² cubiertos", (p) => p.m2_cubiertos ?? ""],
  ["Expensas", (p) => p.expensas ?? ""],
  ["Apto crédito", (p) => (p.aptoCredito ? "Sí" : "No")],
  ["Emprendimiento", (p) => (p.emprendimiento ? "Sí" : "No")],
  ["Fotos", (p) => p.fotos.length],
  ["Link", (p) => `${SITE.url}${p.href}`],
];

const cell = (v: unknown) => {
  const s = String(v ?? "");
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET() {
  if (!(await isAdmin())) return new Response("No autorizado", { status: 401 });
  const all = await getAllPropertiesWithHidden();
  const rows = [COLS.map(([h]) => h), ...all.map((p) => COLS.map(([, get]) => get(p)))];
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="propiedades-bellagamba-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
