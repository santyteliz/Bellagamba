import { z } from "zod";

const nombre = z.string().trim().min(2, "Ingresá tu nombre").max(80);
const email = z.string().trim().email("Revisá el email");
const telefono = z
  .string()
  .trim()
  .min(8, "Ingresá un teléfono válido")
  .max(25)
  .regex(/^[\d\s()+-]+$/, "Solo números, espacios y + - ( )");
const mensaje = z.string().trim().max(2000).optional().or(z.literal(""));
/** Honeypot: campo invisible "website". Si viene con algo, es un bot. */
export const honeypot = z.string().max(0).optional().or(z.literal(""));

export const ASUNTOS = ["Consulta general", "Quiero vender", "Quiero alquilar mi propiedad", "Tasación", "Busco propiedad", "Crédito hipotecario"] as const;

export const contactoSchema = z.object({
  nombre,
  email,
  telefono,
  asunto: z.enum(ASUNTOS, { message: "Elegí un asunto" }),
  mensaje: z.string().trim().min(5, "Contanos un poco más").max(2000),
  website: honeypot,
});

export const consultaSchema = z.object({
  nombre,
  email,
  telefono,
  mensaje: z.string().trim().min(5, "Escribí tu consulta").max(2000),
  propiedadId: z.number(),
  propiedadTitulo: z.string(),
  asesor: z.string().optional(),
  website: honeypot,
});

/** Mini formulario del CTA "Encontrá tu propiedad" */
export const buscarSchema = z.object({
  nombre,
  email,
  telefono,
  mensaje: z.string().trim().min(5, "Contanos qué estás buscando").max(2000),
  website: honeypot,
});

/** Mini formulario del CTA "Tasá hoy tu propiedad" */
export const tasarSchema = z.object({
  nombre,
  email,
  telefono,
  ubicacion: z.string().trim().min(4, "Indicá la dirección o zona de la propiedad").max(200),
  mensaje,
  website: honeypot,
});

/** Mini formulario del banner de créditos hipotecarios */
export const creditoSchema = z.object({ nombre, email, telefono, mensaje, website: honeypot });

export const newsletterSchema = z.object({ email, website: honeypot });

export const FORM_TYPES = {
  contacto: contactoSchema,
  consulta: consultaSchema,
  buscar: buscarSchema,
  tasar: tasarSchema,
  credito: creditoSchema,
  newsletter: newsletterSchema,
} as const;
export type FormType = keyof typeof FORM_TYPES;

export const FORM_TITLES: Record<FormType, string> = {
  contacto: "Nueva consulta desde la web",
  consulta: "Consulta por propiedad",
  buscar: "Encontrá tu propiedad: nueva búsqueda",
  tasar: "Tasá hoy tu propiedad: solicitud de tasación",
  credito: "Consulta por crédito hipotecario",
  newsletter: "Alta en newsletter",
};
