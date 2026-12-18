/**
 * Contenido editable desde el panel (/admin). Este archivo es seguro para cliente y servidor:
 * solo tipos y valores por defecto (los textos actuales de la web).
 * Lo guardado en la base se mezcla encima de estos defaults (un campo nuevo nunca queda vacío).
 */

export interface ImageRef {
  src: string;
  alt: string;
}

export interface SiteContent {
  contacto: {
    telefono: string;
    whatsapp: string; // solo dígitos, con código de país (549…)
    whatsappDisplay: string;
    email: string;
    direccion: string;
    ciudad: string;
    codigoPostal: string;
    lat: number;
    lng: number;
    horarios: { dias: string; hora: string }[];
    instagram: string;
    facebook: string;
    linkedin: string;
    youtube: string;
    matriculas: string;
  };
  hero: {
    eyebrow: string;
    linea1: string;
    linea2: string;
    slides: ImageRef[];
  };
  credito: {
    activo: boolean;
    eyebrow: string;
    titulo: string;
    texto: string;
    boton: string;
  };
  ctas: {
    buscar: { boton: string; titulo: string; texto: string };
    tasar: { boton: string; titulo: string; texto: string };
  };
  zonas: { titulo1: string; titulo2: string; texto: string };
  marquesina: string[];
  propuesta: { linea1: string; linea2: string; linea3: string; texto: string };
  servicios: {
    titulo1: string;
    titulo2: string;
    items: { titulo: string; texto: string; bullets: string[]; boton: string; accion: "buscar" | "tasar" | "contacto" | "credito" }[];
  };
  shulbius: {
    titulo1: string;
    titulo2: string;
    bajada: string;
    texto: string; // párrafos separados por línea en blanco
    imagen: ImageRef;
    url: string;
  };
  porQue: { titulo: string; items: { titulo: string; texto: string }[] };
  resenas: {
    /** Reseñas cargadas a mano (5 estrellas). Se muestran si no hay reseñas de Google en vivo. */
    manuales: { autor: string; texto: string; fecha: string }[];
  };
}

export const DEFAULT_CONTENT: SiteContent = {
  contacto: {
    telefono: "4797-5880",
    whatsapp: "5491134798081",
    whatsappDisplay: "+54 9 11 3479-8081",
    email: "info@bellagamba.com",
    direccion: "Gaspar Campos 596",
    ciudad: "Vicente López",
    codigoPostal: "B1638",
    lat: -34.5297,
    lng: -58.47762,
    horarios: [
      { dias: "Lunes a Viernes", hora: "9:30 a 18:30" },
      { dias: "Sábados", hora: "9:30 a 13:00" },
    ],
    instagram: "https://www.instagram.com/bellagambarealestate/",
    facebook: "",
    linkedin: "",
    youtube: "",
    matriculas: "CMCPSI Nº 4500 · CUCICBA Nº 5156",
  },
  hero: {
    eyebrow: "Zona Norte desde 1990",
    linea1: "Encontrá mucho más",
    linea2: "que una propiedad.",
    slides: [
      { src: "/propiedades/14338622/02.jpg", alt: "Casa con jardín y piscina en Olivos" },
      { src: "/propiedades/13113629/01.jpg", alt: "Rooftop con espejo de agua en Olivos" },
      { src: "/propiedades/8697868/01.jpg", alt: "Casa en Vicente López" },
    ],
  },
  credito: {
    activo: true,
    eyebrow: "Créditos hipotecarios",
    titulo: "Te asesoramos para acceder a tu crédito hipotecario.",
    texto: "Trabajamos con las principales entidades bancarias para acompañarte en cada paso.",
    boton: "Quiero asesoramiento",
  },
  ctas: {
    buscar: {
      boton: "Encontrá tu propiedad",
      titulo: "Encontrá tu propiedad",
      texto: "Contanos qué estás buscando y un asesor te contacta con opciones a tu medida.",
    },
    tasar: {
      boton: "Tasá hoy tu propiedad",
      titulo: "Tasá hoy tu propiedad",
      texto: "Dejanos tus datos y la dirección. Te contactamos para coordinar la tasación.",
    },
  },
  zonas: {
    titulo1: "Conocemos cada cuadra",
    titulo2: "de Zona Norte.",
    texto: "Más de 35 años trabajando en Vicente López, Olivos, Florida, Martínez y alrededores. Elegí tu barrio y mirá lo que tenemos hoy.",
  },
  marquesina: ["Vicente López", "Olivos", "Florida", "Martínez", "San Isidro", "Tigre", "Núñez", "Desde 1990"],
  propuesta: {
    linea1: "Inmobiliaria moderna,",
    linea2: "100% dedicada",
    linea3: "a nuestros clientes.",
    texto: "Tecnología, marketing y trato personal: la experiencia exclusiva que nos define desde 1990.",
  },
  servicios: {
    titulo1: "Todo lo que necesitás,",
    titulo2: "en un solo lugar.",
    items: [
      {
        titulo: "Venta",
        texto: "Vendemos tu propiedad al mejor valor de mercado, con marketing de primer nivel.",
        bullets: ["Tasación profesional", "Fotos y piezas de alto impacto", "Difusión en portales y redes", "Acompañamiento hasta la escritura"],
        boton: "Quiero vender",
        accion: "tasar",
      },
      {
        titulo: "Alquiler",
        texto: "Encontramos inquilinos confiables y gestionamos el contrato de punta a punta.",
        bullets: ["Análisis de garantías", "Contratos claros y seguros", "Difusión segmentada", "Atención personalizada"],
        boton: "Alquilar mi propiedad",
        accion: "contacto",
      },
      {
        titulo: "Tasación",
        texto: "Conocé el valor real de tu propiedad con un informe comparativo de mercado.",
        bullets: ["Análisis comparativo de mercado", "Informe profesional", "Especialistas en Zona Norte"],
        boton: "Tasá hoy tu propiedad",
        accion: "tasar",
      },
      {
        titulo: "Créditos hipotecarios",
        texto: "Te asesoramos para comprar con crédito, junto a las principales entidades bancarias.",
        bullets: ["Asesoramiento personalizado", "Propiedades aptas crédito", "Acompañamiento en la operación"],
        boton: "Quiero asesoramiento",
        accion: "credito",
      },
    ],
  },
  shulbius: {
    titulo1: "Casas",
    titulo2: "en altura.",
    bajada: "Shulbius · Desarrollos",
    texto: [
      "SHULBIUS se posiciona como una marca de referencia en el sector residencial, destacándose por su innovador enfoque en el diseño y desarrollo de viviendas. Su concepto se basa en la creación de “casas en altura”, una alternativa sofisticada a los tradicionales departamentos, que busca ofrecer una experiencia de vida superior.",
      "La marca se enfoca en la integración perfecta entre el lujo y la funcionalidad, asegurando que cada proyecto no solo cumpla con las más altas expectativas de confort y estilo, sino que también se distinga por su elegancia y tecnología avanzada, con un énfasis particular en la calidad de los materiales y acabados. Este enfoque distintivo permite a SHULBIUS establecer nuevos estándares en el mercado de residencias de alta gama.",
      "Nuestros desarrollos se encuentran en las áreas más prestigiosas del corredor residencial de Zona Norte, a corta distancia de la Ciudad Autónoma de Buenos Aires (CABA). Los inmuebles, de baja altura y con fachadas de gran impacto visual. Las unidades funcionales, limitadas en número, pero generosas en dimensiones, se distribuyen en pisos con halls de acceso privados o semi privados, asegurando una experiencia de residencia más exclusiva y reservada.",
      "La marca se enfoca en crear residencias que no solo reflejan un diseño estético y funcionalmente avanzado, sino que también promueven una experiencia de vida enriquecedora. Cada proyecto está cuidadosamente planeado para ofrecer ambientes que favorezcan el bienestar y la comodidad de sus residentes. Esta filosofía permite a SHULBIUS no solo satisfacer las demandas de un mercado exigente, sino también anticiparse a las tendencias futuras en el diseño residencial, consolidando su posición como líder en la creación de espacios excepcionales y visionarios.",
    ].join("\n\n"),
    imagen: { src: "/propiedades/13113629/01.jpg", alt: "Shulbius Kite: rooftop con espejo de agua en Olivos" },
    url: "https://www.shulbius.com",
  },
  porQue: {
    titulo: "Una tradición familiar que se convirtió en liderazgo.",
    items: [
      { titulo: "Trayectoria", texto: "Desde 1990, una empresa familiar que creció con Zona Norte." },
      { titulo: "Innovación", texto: "Marketing inmobiliario, tecnología y datos al servicio de cada operación." },
      { titulo: "Cercanía", texto: "Un asesor que te conoce, te escucha y te acompaña en cada paso." },
      { titulo: "Excelencia", texto: "Cuidamos cada detalle para ofrecer una experiencia exclusiva." },
    ],
  },
  resenas: { manuales: [] },
};

/** Mezcla profunda: objetos se combinan, arrays y valores se reemplazan. */
export function mergeContent<T>(base: T, patch: unknown): T {
  if (patch == null || typeof patch !== "object" || Array.isArray(patch)) return (patch ?? base) as T;
  if (base == null || typeof base !== "object" || Array.isArray(base)) return patch as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v === undefined) continue;
    out[k] = k in out ? mergeContent(out[k], v) : v;
  }
  return out as T;
}

export const telHref = (tel: string) => {
  const d = tel.replace(/\D/g, "");
  if (d.startsWith("54")) return `tel:+${d}`;
  return `tel:+5411${d.replace(/^0?11/, "")}`;
};
