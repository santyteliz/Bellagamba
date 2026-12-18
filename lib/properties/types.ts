export type Operacion = "venta" | "alquiler" | "temporario";

/** Forma cruda del JSON exportado (y la que debe devolver tokkoAdapter tras mapear) */
export interface RawProperty {
  id: number;
  slug: string;
  operacion: string;
  titulo: string;
  titulo_original?: string;
  tipo: string;
  direccion: string;
  direccion_completa?: string;
  barrio: string;
  localidad: string;
  precio: number | null;
  moneda: string;
  ambientes: number | null;
  dormitorios: number | null;
  banos: number | null;
  cocheras: number | null;
  expensas: number | null;
  m2_totales: number | null;
  m2_cubiertos: number | null;
  antiguedad: string | null;
  orientacion: string | null;
  amenities_servicios: string[];
  descripcion: string;
  destacada: boolean;
  fotos: string[];
  foto_portada: string;
  lat_aprox: number | null;
  lng_aprox: number | null;
  url_actual?: string;
  // Preparados para Tokko (vacíos en la demo)
  videos?: string[];
  planos?: string[];
  tour360?: string | null;
  // Campos opcionales que puede fijar el panel (o el adapter de Hunter)
  estado?: "disponible" | "reservada";
  apto_credito?: boolean;
  emprendimiento?: boolean;
  /** Cargada a mano desde el panel (no viene del CRM) */
  manual?: boolean;
  creada?: string;
}

/** Cambios del panel sobre una propiedad del CRM (o manual). Solo los campos presentes pisan al original. */
export interface PropertyOverride {
  oculta?: boolean;
  destacada?: boolean;
  precio?: number | null;
  moneda?: string;
  titulo?: string;
  descripcion?: string;
  estado?: "disponible" | "reservada";
  apto_credito?: boolean;
  emprendimiento?: boolean;
  actualizado?: string;
}

export interface Feature {
  key: string;
  label: string;
}

export interface Property extends Omit<RawProperty, "operacion" | "orientacion" | "m2_totales" | "estado" | "manual"> {
  operacion: Operacion;
  orientacion: string | null;
  m2_totales: number | null;
  /** Barrio normalizado para filtros ("Florida Mitre/Este" → "Florida") */
  zona: string;
  estado: "disponible" | "reservada";
  features: Feature[];
  aptoCredito: boolean;
  aEstrenar: boolean;
  emprendimiento: boolean;
  manual: boolean;
  /** Descripción en párrafos limpios */
  parrafos: string[];
  href: string;
  /** m² para ordenar/filtrar: totales, o cubiertos si no hay totales */
  m2: number | null;
  blur: Record<string, string>;
  videos: string[];
  planos: string[];
  tour360: string | null;
  /** índice de recencia (mayor id Tokko = más reciente) */
  orden: number;
}

/** Versión liviana para listados, cards y mapa (se serializa al cliente) */
export type PropertyCard = Pick<
  Property,
  | "id"
  | "slug"
  | "operacion"
  | "titulo"
  | "tipo"
  | "direccion"
  | "barrio"
  | "zona"
  | "localidad"
  | "precio"
  | "moneda"
  | "ambientes"
  | "dormitorios"
  | "banos"
  | "m2"
  | "m2_totales"
  | "m2_cubiertos"
  | "destacada"
  | "estado"
  | "features"
  | "aptoCredito"
  | "aEstrenar"
  | "emprendimiento"
  | "href"
  | "lat_aprox"
  | "lng_aprox"
  | "foto_portada"
  | "orden"
> & { fotos: string[]; blur: Record<string, string> };

export interface PropertyAdapter {
  name: string;
  getAll(): Promise<RawProperty[]>;
}
