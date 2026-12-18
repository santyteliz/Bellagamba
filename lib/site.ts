import { DEFAULT_CONTENT, telHref, type SiteContent } from "@/lib/cms/content";

/**
 * Datos de marca. Teléfono, WhatsApp, email, dirección, horarios y redes se editan desde el panel (/admin):
 * `applyContact` los actualiza en el servidor (getContent) y en el navegador (ContentProvider).
 */
const c = DEFAULT_CONTENT.contacto;
export const SITE = {
  name: "Bellagamba",
  legalName: "Bellagamba Marketing Inmobiliario",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bellagamba.com",
  since: 1990,
  tagline: "Más de 35 años comprometidos a ofrecer una experiencia exclusiva a nuestros clientes.",
  address: {
    street: c.direccion,
    city: c.ciudad,
    region: "Buenos Aires",
    postalCode: c.codigoPostal,
    country: "AR",
    lat: c.lat,
    lng: c.lng,
  },
  phone: c.telefono,
  phoneHref: telHref(c.telefono),
  whatsapp: c.whatsapp,
  whatsappDisplay: c.whatsappDisplay,
  email: c.email,
  hours: c.horarios.map((h) => ({ days: h.dias, time: h.hora })),
  matriculas: c.matriculas,
  social: {
    instagram: c.instagram,
    facebook: c.facebook,
    linkedin: c.linkedin,
    youtube: c.youtube,
  },
  disclaimer:
    "Las medidas y superficies expuestas surgen de la información suministrada por el propietario, la empresa no se responsabiliza por la exactitud de las mismas.",
};

export function applyContact(k: SiteContent["contacto"]) {
  SITE.address.street = k.direccion;
  SITE.address.city = k.ciudad;
  SITE.address.postalCode = k.codigoPostal;
  SITE.address.lat = Number(k.lat) || SITE.address.lat;
  SITE.address.lng = Number(k.lng) || SITE.address.lng;
  SITE.phone = k.telefono;
  SITE.phoneHref = telHref(k.telefono);
  SITE.whatsapp = k.whatsapp.replace(/\D/g, "");
  SITE.whatsappDisplay = k.whatsappDisplay;
  SITE.email = k.email;
  SITE.hours = k.horarios.map((h) => ({ days: h.dias, time: h.hora }));
  SITE.matriculas = k.matriculas;
  SITE.social = { instagram: k.instagram, facebook: k.facebook, linkedin: k.linkedin, youtube: k.youtube };
}

export const NAV = [
  { label: "Venta", href: "/inmobiliaria/venta" },
  { label: "Alquiler", href: "/inmobiliaria/alquiler" },
  { label: "Emprendimientos", href: "/inmobiliaria/venta?emprendimiento=1" },
  { label: "Desarrolladora", href: "/desarrolladora" },
  { label: "Nosotros", href: "/inmobiliaria/nosotros" },
  { label: "Contacto", href: "/inmobiliaria/contacto" },
] as const;

export function waLink(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function yearsSince() {
  return new Date().getFullYear() - SITE.since;
}
