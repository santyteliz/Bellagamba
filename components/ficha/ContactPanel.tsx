"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { consultaSchema } from "@/lib/forms/schemas";
import { Input, Textarea, Honeypot, SubmitButton, FormError, SuccessScreen, useSubmit } from "@/components/forms/fields";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { waLink } from "@/lib/site";
import { fichaWhatsAppMessage, useAsesor } from "./useFicha";

interface P {
  id: number;
  titulo: string;
  precio: number | null;
  moneda: string;
  href: string;
}

/** Formulario de consulta por la propiedad */
export function ContactPanel({ p }: { p: P }) {
  return (
    <section id="contacto-ficha" aria-labelledby="contacto-ficha-t" className="scroll-mt-28 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink/5 sm:p-8">
      <h2 id="contacto-ficha-t" className="text-h3 font-light">
        ¿Te interesa? <span className="text-naranja-text">Hablemos.</span>
      </h2>
      <div className="mt-6">
        <ConsultaForm p={p} />
      </div>
    </section>
  );
}

type C = z.infer<typeof consultaSchema>;
function ConsultaForm({ p }: { p: P }) {
  const asesor = useAsesor();
  const { status, error, submit, reset: resetStatus } = useSubmit("consulta");
  const { register, handleSubmit, formState, reset } = useForm<C>({
    resolver: zodResolver(consultaSchema),
    defaultValues: { propiedadId: p.id, propiedadTitulo: p.titulo, asesor: asesor ?? undefined, mensaje: `Hola, me interesa esta propiedad y quisiera recibir más información.` },
  });
  if (status === "success")
    return (
      <SuccessScreen
        onReset={() => {
          reset();
          resetStatus();
        }}
        text={`${asesor ?? "Un asesor de Bellagamba"} te va a contactar a la brevedad por esta propiedad.`}
      />
    );
  const e = formState.errors;
  return (
    <form onSubmit={handleSubmit((d) => submit({ ...d, asesor: asesor ?? undefined }))} noValidate className="relative grid gap-4 sm:grid-cols-2">
      <Honeypot {...register("website")} />
      <Input label="Nombre y apellido" autoComplete="name" {...register("nombre")} error={e.nombre?.message} className="sm:col-span-2" />
      <Input label="Email" type="email" autoComplete="email" {...register("email")} error={e.email?.message} />
      <Input label="Teléfono" type="tel" autoComplete="tel" inputMode="tel" {...register("telefono")} error={e.telefono?.message} />
      <Textarea label="Mensaje" {...register("mensaje")} error={e.mensaje?.message} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <FormError error={error} />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton status={status}>Enviar consulta</SubmitButton>
        <ButtonLink href={waLink(fichaWhatsAppMessage(p, asesor))} variant="whatsapp" size="lg" icon={<WhatsAppIcon size={18} />}>
          WhatsApp
        </ButtonLink>
      </div>
    </form>
  );
}
