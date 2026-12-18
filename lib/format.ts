const nf = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

/** "USD 1.480.000" */
export function formatPrice(precio: number | null | undefined, moneda = "USD") {
  if (!precio) return "Consultar precio";
  return `${moneda} ${nf.format(precio)}`;
}

/** "USD 1,48 M" / "USD 450 mil" para markers de mapa */
export function formatPriceShort(precio: number | null | undefined, moneda = "USD") {
  if (!precio) return "Consultar";
  if (precio >= 1_000_000) return `${moneda} ${nf1.format(precio / 1_000_000).replace(/,0$/, "")} M`;
  return `${moneda} ${nf.format(Math.round(precio / 1000))} mil`;
}

/** "75,8 m²" */
export function formatM2(m2: number | null | undefined) {
  if (!m2) return null;
  return `${nf1.format(m2)} m²`;
}

export function formatNumber(n: number) {
  return nf.format(n);
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Altura redondeada a la centena para no publicar el número exacto: "Roca 549" → "Roca al 500",
 * "Av. Maipú 2245" → "Av. Maipú al 2200". Si ya viene "al 2200" o no termina en número, queda igual.
 */
export function roundAddress(dir: string) {
  const s = dir.trim();
  if (/\bal\s+\d+\s*$/i.test(s)) return s;
  const m = s.match(/^(.*?[^\d\s])\s+(?:n[°º]\s*)?(\d{1,5})\s*$/i);
  if (!m) return s;
  const n = Number(m[2]);
  // "Lote 226", "Km 50", "Calle 45": el número no es la altura
  if (n < 100 || /\b(lote|lt|km|ruta|calle|manzana|mz|uf|unidad|piso)\.?$/i.test(m[1])) return s;
  return `${m[1]} al ${Math.floor(n / 100) * 100}`;
}
