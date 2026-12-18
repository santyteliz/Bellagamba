import "server-only";
import { cache } from "react";
import { jsonAdapter } from "./jsonAdapter";
import { normalize, toCard } from "./normalize";
import type { Operacion, Property, PropertyAdapter, PropertyOverride, RawProperty } from "./types";
import { getManualProperties, getOverrides } from "@/lib/cms";

export type { Property, PropertyCard, Operacion } from "./types";
export { toCard } from "./normalize";

async function getAdapter(): Promise<PropertyAdapter> {
  if (process.env.PROPERTIES_SOURCE === "tokko") {
    const { tokkoAdapter } = await import("./tokkoAdapter");
    return tokkoAdapter;
  }
  return jsonAdapter;
}

export type AdminProperty = Property & { oculta: boolean; override: PropertyOverride | null; original: RawProperty };

/** Cartera del CRM + propiedades cargadas en el panel, con los cambios del panel aplicados. Incluye las ocultas (para el admin). */
export const getAllPropertiesWithHidden = cache(async (): Promise<AdminProperty[]> => {
  const adapter = await getAdapter();
  const [crm, manual, overrides] = await Promise.all([adapter.getAll(), getManualProperties(), getOverrides()]);
  const raw = [...manual.map((m) => ({ ...m, manual: true })), ...crm];
  return raw
    .map((r, i) => {
      const o = overrides[String(r.id)] ?? null;
      const merged: RawProperty = o ? applyOverride(r, o) : r;
      const p = normalize(merged, i);
      // Las cargadas a mano van primero en "Recientes"
      if (r.manual) p.orden = 1e12 + (Date.parse(r.creada ?? "") || i);
      return Object.assign(p, { oculta: !!o?.oculta, override: o, original: r });
    })
    .sort((a, b) => b.orden - a.orden);
});

function applyOverride(r: RawProperty, o: PropertyOverride): RawProperty {
  const out: RawProperty = { ...r };
  if (o.destacada !== undefined) out.destacada = o.destacada;
  if (o.precio !== undefined) out.precio = o.precio;
  if (o.moneda) out.moneda = o.moneda;
  if (o.titulo) out.titulo = o.titulo;
  if (o.descripcion) out.descripcion = o.descripcion;
  if (o.estado) out.estado = o.estado;
  if (o.apto_credito !== undefined) out.apto_credito = o.apto_credito;
  if (o.emprendimiento !== undefined) out.emprendimiento = o.emprendimiento;
  return out;
}

/** Propiedades publicadas (sin las ocultas desde el panel). */
export const getAllProperties = cache(async (): Promise<Property[]> => {
  return (await getAllPropertiesWithHidden()).filter((p) => !p.oculta);
});

export async function getPropertyById(id: number) {
  return (await getAllProperties()).find((p) => p.id === id) ?? null;
}

export async function getFeatured() {
  return (await getAllProperties()).filter((p) => p.destacada);
}

export async function getByOperacion(op: Operacion) {
  return (await getAllProperties()).filter((p) => p.operacion === op);
}

/** Similares: mismo tipo, misma zona, rango de precio ±35%. Puntaje simple. */
export async function getSimilar(p: Pick<Property, "id" | "tipo" | "zona" | "localidad" | "precio" | "operacion">, n = 3) {
  const all = await getAllProperties();
  return all
    .filter((x) => x.id !== p.id && x.operacion === p.operacion)
    .map((x) => {
      let s = 0;
      if (x.tipo === p.tipo) s += 3;
      if (x.zona === p.zona) s += 3;
      else if (x.localidad === p.localidad) s += 1.5;
      if (p.precio && x.precio) {
        const r = x.precio / p.precio;
        if (r > 0.65 && r < 1.35) s += 2;
        s -= Math.abs(Math.log(r)) * 0.5;
      }
      return { x, s };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map(({ x }) => toCard(x));
}

export async function getAllCards() {
  return (await getAllProperties()).map(toCard);
}
