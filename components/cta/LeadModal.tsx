"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { buscarSchema, creditoSchema, tasarSchema } from "@/lib/forms/schemas";
import { Input, Textarea, Honeypot, SubmitButton, FormError, SuccessScreen, useSubmit } from "@/components/forms/fields";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { useContent } from "@/components/cms/ContentProvider";
import { waLink } from "@/lib/site";
import { track } from "@/lib/analytics";

/* Modal único de leads: "Encontrá tu propiedad", "Tasá hoy tu propiedad" y "Créditos hipotecarios".
   Cualquier componente lo abre con openLead("buscar" | "tasar" | "credito"). */
export type LeadKind = "buscar" | "tasar" | "credito";

let current: LeadKind | null = null;
const subs = new Set<() => void>();
const store = {
  sub: (l: () => void) => (subs.add(l), () => subs.delete(l)),
  get: () => current,
};
export function openLead(kind: LeadKind) {
  current = kind;
  subs.forEach((l) => l());
  track("open_lead_form", { form: kind });
}
function closeLead() {
  current = null;
  subs.forEach((l) => l());
}

export function LeadModal() {
  const kind = useSyncExternalStore(store.sub, store.get, () => null);
  const content = useContent();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!kind) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLead();
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("input:not([tabindex='-1'])")?.focus(), 80);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      prevFocus?.focus?.();
    };
  }, [kind]);

  const copy =
    kind === "credito"
      ? { titulo: content.credito.eyebrow, texto: content.credito.texto }
      : kind === "tasar"
        ? { titulo: content.ctas.tasar.titulo, texto: content.ctas.tasar.texto }
        : { titulo: content.ctas.buscar.titulo, texto: content.ctas.buscar.texto };

  return (
    <AnimatePresence>
      {kind && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeLead} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-t"
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[2rem] bg-crema shadow-2xl sm:max-w-xl sm:rounded-[2rem]"
            data-lenis-prevent
          >
            <div className="on-dark relative overflow-hidden bg-ink px-6 pb-8 pt-7 text-white sm:px-9">
              <span aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full bg-naranja/25 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-full bg-naranja text-ink">
                  <Icon name={kind === "tasar" ? "coin" : kind === "credito" ? "key" : "search"} size={22} />
                </span>
                <button type="button" onClick={closeLead} aria-label="Cerrar" className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
                  <Icon name="close" size={18} />
                </button>
              </div>
              <h2 id="lead-t" className="relative mt-6 text-[clamp(1.6rem,1.2rem+1.6vw,2.2rem)] font-light leading-tight tracking-tight">
                {copy.titulo}
              </h2>
              <p className="relative mt-2 max-w-md text-[15px] text-white/75">{copy.texto}</p>
            </div>
            <div className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-9 sm:pb-9">
              <LeadForm key={kind} kind={kind} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const SCHEMAS = { buscar: buscarSchema, tasar: tasarSchema, credito: creditoSchema } as const;
type Values = { nombre: string; email: string; telefono: string; mensaje?: string; ubicacion?: string; website?: string };

function LeadForm({ kind }: { kind: LeadKind }) {
  const { status, error, submit, reset: resetStatus } = useSubmit(kind);
  const { register, handleSubmit, formState, reset } = useForm<Values>({ resolver: zodResolver(SCHEMAS[kind] as typeof buscarSchema) as unknown as Resolver<Values> });
  const e = formState.errors;
  if (status === "success")
    return (
      <SuccessScreen
        title="¡Gracias! Ya recibimos tus datos."
        text={kind === "tasar" ? "Un asesor te va a contactar para coordinar la tasación." : "Un asesor de Bellagamba te va a contactar a la brevedad."}
        onReset={() => (reset(), resetStatus())}
      />
    );
  const wa =
    kind === "tasar" ? "Hola Bellagamba! Quiero tasar mi propiedad." : kind === "credito" ? "Hola Bellagamba! Quiero asesoramiento para un crédito hipotecario." : "Hola Bellagamba! Estoy buscando una propiedad.";
  return (
    <form onSubmit={handleSubmit((d) => submit(d))} noValidate className="relative grid gap-3.5 sm:grid-cols-2">
      <Honeypot {...register("website")} />
      <Input label="Nombre y apellido" autoComplete="name" {...register("nombre")} error={e.nombre?.message} className="sm:col-span-2" />
      <Input label="Teléfono" type="tel" autoComplete="tel" inputMode="tel" {...register("telefono")} error={e.telefono?.message} />
      <Input label="Email" type="email" autoComplete="email" {...register("email")} error={e.email?.message} />
      {kind === "tasar" && <Input label="Dirección o zona de la propiedad" {...register("ubicacion")} error={e.ubicacion?.message} className="sm:col-span-2" />}
      <Textarea
        label={kind === "buscar" ? "¿Qué estás buscando? (tipo, zona, presupuesto…)" : "Comentarios (opcional)"}
        rows={3}
        {...register("mensaje")}
        error={e.mensaje?.message}
        className="sm:col-span-2"
      />
      <div className="sm:col-span-2">
        <FormError error={error} />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <SubmitButton status={status}>Enviar</SubmitButton>
        <a href={waLink(wa)} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#187a42] hover:bg-[#187a42]/10">
          <WhatsAppIcon size={18} /> Prefiero WhatsApp
        </a>
      </div>
    </form>
  );
}

/** Botón que abre el modal (para usar desde componentes de servidor). */
export function LeadButton({ kind, children, className }: { kind: LeadKind; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => openLead(kind)} className={className}>
      {children}
    </button>
  );
}
