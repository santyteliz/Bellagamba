import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/PageHero";
import { getContent } from "@/lib/cms";
import { ContactSection } from "@/components/home/Sections";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactFormWithParams } from "@/components/forms/ContactFormWithParams";

export async function generateMetadata(): Promise<Metadata> {
  const { contacto: k } = await getContent();
  return {
    title: "Contacto",
    description: `${k.direccion}, ${k.ciudad}. Tel. ${k.telefono} · WhatsApp ${k.whatsappDisplay} · ${k.email}. ${k.horarios.map((h) => `${h.dias} ${h.hora}`).join(", ")}.`,
    alternates: { canonical: "/inmobiliaria/contacto" },
  };
}

export default async function Page() {
  await getContent();
  return (
    <>
      <PageHero
        eyebrow="Contacto"
        crumbs={[{ label: "Inicio", href: "/inmobiliaria" }, { label: "Contacto" }]}
        lines={["Hablemos de", <span key="b" className="text-naranja-ink">tu próximo paso.</span>]}
        intro="Vender, alquilar, tasar o encontrar tu lugar: escribinos y te responde un asesor de Bellagamba."
      />
      <div className="-mt-16">
        <ContactSection
          form={
            <Suspense fallback={<ContactForm />}>
              <ContactFormWithParams />
            </Suspense>
          }
        />
      </div>
    </>
  );
}
