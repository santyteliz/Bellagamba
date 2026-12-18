import type { ManualInput } from "@/app/admin/actions";

export type ManualDraft = ManualInput & { id?: number };

/** Valores iniciales del formulario "Nueva propiedad" */
export const EMPTY_MANUAL: ManualDraft = {
  operacion: "venta",
  tipo: "Casa",
  titulo: "",
  direccion: "",
  barrio: "",
  localidad: "Vicente López",
  precio: null,
  moneda: "USD",
  ambientes: null,
  dormitorios: null,
  banos: null,
  cocheras: null,
  expensas: null,
  m2_totales: null,
  m2_cubiertos: null,
  antiguedad: null,
  orientacion: null,
  amenities_servicios: [],
  descripcion: "",
  destacada: false,
  fotos: [],
  lat_aprox: null,
  lng_aprox: null,
  videos: [],
  estado: "disponible",
  apto_credito: false,
  emprendimiento: false,
};
