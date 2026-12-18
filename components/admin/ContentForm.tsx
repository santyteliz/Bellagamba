"use client";
import dynamic from "next/dynamic";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { SiteContent } from "@/lib/cms/content";
import { toast } from "@/lib/store";
import { saveContent } from "@/app/admin/actions";
import { Card, ChipsInput, ImageField, ListEditor, PageHeader, SaveBar, SelectInput, Switch, TextArea, TextInput, sameData } from "./ui";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="skeleton absolute inset-0" /> });

type Mode = "web" | "contacto";

const SECTIONS: Record<Mode, { id: string; label: string }[]> = {
  web: [
    { id: "portada", label: "Portada" },
    { id: "credito", label: "Banner de créditos" },
    { id: "ctas", label: "Botones fijos" },
    { id: "zonas", label: "Zonas y cinta" },
    { id: "propuesta", label: "Bloque naranja" },
    { id: "servicios", label: "Servicios" },
    { id: "shulbius", label: "Shulbius" },
    { id: "porque", label: "Por qué elegirnos" },
    { id: "resenas", label: "Reseñas" },
  ],
  contacto: [
    { id: "datos", label: "Teléfono y email" },
    { id: "oficina", label: "Oficina y horarios" },
    { id: "redes", label: "Redes y matrículas" },
  ],
};

export function ContentForm({ initial, mode }: { initial: SiteContent; mode: Mode }) {
  const router = useRouter();
  const [c, setC] = useState<SiteContent>(initial);
  // Última versión publicada: contra esto se calcula si hay cambios pendientes
  const [base, setBase] = useState<SiteContent>(initial);
  useEffect(() => {
    setC(initial);
    setBase(initial);
  }, [initial]);
  const [saving, start] = useTransition();
  const dirty = useMemo(() => !sameData(c, base), [c, base]);
  const [active, setActive] = useState(SECTIONS[mode][0].id);

  // Resalta la sección visible en el índice lateral
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-30% 0px -60% 0px" });
    SECTIONS[mode].forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [mode]);

  /** Actualiza una rama del contenido */
  function up<K extends keyof SiteContent>(k: K, patch: Partial<SiteContent[K]>) {
    setC((x) => ({ ...x, [k]: { ...(x[k] as object), ...patch } as SiteContent[K] }));
  }

  const save = () =>
    start(async () => {
      const res = await saveContent(c);
      toast(res.ok ? "¡Listo! Los cambios ya están en la web." : res.error);
      if (res.ok) setBase(c);
      if (res.ok) router.refresh();
    });

  const k = c.contacto;
  const pin = { lat: Number(k.lat), lng: Number(k.lng) };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <PageHeader
        eyebrow={mode === "web" ? "Contenido" : "Contacto"}
        title={mode === "web" ? "Contenido de la web" : "Datos de contacto"}
        intro={mode === "web" ? "Textos e imágenes del inicio y de las secciones principales. Los cambios se publican al tocar “Publicar cambios”." : "Se actualizan en toda la web: encabezado, pie, botones de WhatsApp, fichas y página de contacto."}
        actions={
          <a href="/inmobiliaria" target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink">
            Ver la web
          </a>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Secciones" className="hidden xl:block">
          <ul className="sticky top-8 grid gap-0.5">
            {SECTIONS[mode].map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={clsx("block rounded-xl px-3 py-2 text-[14px] font-medium transition-colors", active === s.id ? "bg-white text-ink ring-1 ring-ink/5" : "text-gris-text hover:text-ink")}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          {mode === "web" ? (
            <>
              <Section id="portada" title="Portada" description="El titular grande y las fotos que pasan detrás del buscador. Ideal: fotos horizontales de la oficina o de propiedades, de al menos 1920 px de ancho.">
                <div className="grid items-end gap-4 sm:grid-cols-3">
                  <TextInput label="Texto chico (arriba)" value={c.hero.eyebrow} onChange={(v) => up("hero", { eyebrow: v })} />
                  <TextInput label="Titular · línea 1" value={c.hero.linea1} onChange={(v) => up("hero", { linea1: v })} />
                  <TextInput label="Titular · línea 2 (naranja)" value={c.hero.linea2} onChange={(v) => up("hero", { linea2: v })} />
                </div>
                <div className="mt-6">
                  <ListEditor
                    items={c.hero.slides}
                    onChange={(slides) => up("hero", { slides })}
                    create={() => ({ src: "", alt: "" })}
                    addLabel="Agregar foto de portada"
                    max={6}
                    itemTitle={(_, i) => `Foto ${i + 1}`}
                    render={(s, set) => <ImageField label="Imagen" value={s.src} onChange={(src) => set({ ...s, src })} alt={s.alt} onAltChange={(alt) => set({ ...s, alt })} folder="portada" aspect="aspect-[21/9]" />}
                  />
                </div>
              </Section>

              <Section id="credito" title="Banner de créditos hipotecarios" description="Aparece debajo de la portada.">
                <div className="grid gap-4">
                  <Switch label="Mostrar el banner" checked={c.credito.activo} onChange={(v) => up("credito", { activo: v })} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label="Texto chico" value={c.credito.eyebrow} onChange={(v) => up("credito", { eyebrow: v })} />
                    <TextInput label="Texto del botón" value={c.credito.boton} onChange={(v) => up("credito", { boton: v })} />
                  </div>
                  <TextInput label="Título" value={c.credito.titulo} onChange={(v) => up("credito", { titulo: v })} />
                  <TextArea label="Texto" rows={2} value={c.credito.texto} onChange={(v) => up("credito", { texto: v })} />
                </div>
              </Section>

              <Section id="ctas" title="Botones fijos" description="“Encontrá tu propiedad” y “Tasá hoy tu propiedad”: acompañan al visitante en toda la web y abren un formulario corto.">
                <div className="grid gap-4 lg:grid-cols-2">
                  {(["buscar", "tasar"] as const).map((key) => (
                    <div key={key} className="grid gap-4 rounded-2xl bg-crema/60 p-4">
                      <p className="text-[13px] font-semibold">{key === "buscar" ? "Buscar propiedad" : "Tasación"}</p>
                      <TextInput label="Texto del botón" value={c.ctas[key].boton} onChange={(v) => up("ctas", { [key]: { ...c.ctas[key], boton: v } })} />
                      <TextInput label="Título del formulario" value={c.ctas[key].titulo} onChange={(v) => up("ctas", { [key]: { ...c.ctas[key], titulo: v } })} />
                      <TextArea label="Texto del formulario" rows={2} value={c.ctas[key].texto} onChange={(v) => up("ctas", { [key]: { ...c.ctas[key], texto: v } })} />
                    </div>
                  ))}
                </div>
              </Section>

              <Section id="zonas" title="Zonas y cinta" description="El bloque “Explorá por zona” y la cinta negra que se desplaza.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Título · línea 1" value={c.zonas.titulo1} onChange={(v) => up("zonas", { titulo1: v })} />
                  <TextInput label="Título · línea 2 (naranja)" value={c.zonas.titulo2} onChange={(v) => up("zonas", { titulo2: v })} />
                  <TextArea label="Texto" rows={2} value={c.zonas.texto} onChange={(v) => up("zonas", { texto: v })} className="sm:col-span-2" />
                  <div className="sm:col-span-2">
                    <ChipsInput label="Cinta (palabras que se desplazan)" value={c.marquesina} onChange={(v) => setC((x) => ({ ...x, marquesina: v }))} placeholder="Ej.: Olivos" />
                  </div>
                </div>
              </Section>

              <Section id="propuesta" title="Bloque naranja" description="La frase grande sobre fondo naranja.">
                <div className="grid gap-4 sm:grid-cols-3">
                  <TextInput label="Línea 1" value={c.propuesta.linea1} onChange={(v) => up("propuesta", { linea1: v })} />
                  <TextInput label="Línea 2" value={c.propuesta.linea2} onChange={(v) => up("propuesta", { linea2: v })} />
                  <TextInput label="Línea 3" value={c.propuesta.linea3} onChange={(v) => up("propuesta", { linea3: v })} />
                  <TextArea label="Texto" rows={2} value={c.propuesta.texto} onChange={(v) => up("propuesta", { texto: v })} className="sm:col-span-3" />
                </div>
              </Section>

              <Section id="servicios" title="Servicios">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Título · línea 1" value={c.servicios.titulo1} onChange={(v) => up("servicios", { titulo1: v })} />
                  <TextInput label="Título · línea 2 (naranja)" value={c.servicios.titulo2} onChange={(v) => up("servicios", { titulo2: v })} />
                </div>
                <div className="mt-6">
                  <ListEditor
                    items={c.servicios.items}
                    onChange={(items) => up("servicios", { items })}
                    create={() => ({ titulo: "", texto: "", bullets: [], boton: "Consultar", accion: "contacto" as const })}
                    addLabel="Agregar servicio"
                    max={8}
                    itemTitle={(s, i) => s.titulo || `Servicio ${i + 1}`}
                    render={(s, set) => (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextInput label="Título" value={s.titulo} onChange={(v) => set({ ...s, titulo: v })} />
                        <TextInput label="Texto del botón" value={s.boton} onChange={(v) => set({ ...s, boton: v })} />
                        <TextArea label="Descripción" rows={2} value={s.texto} onChange={(v) => set({ ...s, texto: v })} className="sm:col-span-2" />
                        <div className="sm:col-span-2">
                          <ChipsInput label="Viñetas" value={s.bullets} onChange={(bullets) => set({ ...s, bullets })} />
                        </div>
                        <SelectInput
                          label="El botón abre…"
                          value={s.accion}
                          onChange={(accion) => set({ ...s, accion })}
                          options={[
                            { value: "tasar", label: "Formulario de tasación" },
                            { value: "buscar", label: "Formulario “Encontrá tu propiedad”" },
                            { value: "credito", label: "Formulario de créditos" },
                            { value: "contacto", label: "Página de contacto" },
                          ]}
                        />
                      </div>
                    )}
                  />
                </div>
              </Section>

              <Section id="shulbius" title="Shulbius" description="El espíritu de la marca. Se muestra en el inicio y en la página de Shulbius.">
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="grid gap-4">
                    <div className="grid items-end gap-4 sm:grid-cols-3">
                      <TextInput label="Texto chico" value={c.shulbius.bajada} onChange={(v) => up("shulbius", { bajada: v })} />
                      <TextInput label="Título · línea 1" value={c.shulbius.titulo1} onChange={(v) => up("shulbius", { titulo1: v })} />
                      <TextInput label="Título · línea 2 (naranja)" value={c.shulbius.titulo2} onChange={(v) => up("shulbius", { titulo2: v })} />
                    </div>
                    <TextArea label="Texto" rows={12} value={c.shulbius.texto} onChange={(v) => up("shulbius", { texto: v })} hint="Dejá una línea en blanco entre párrafos." />
                    <TextInput label="Link de la web de Shulbius" value={c.shulbius.url} onChange={(v) => up("shulbius", { url: v })} />
                  </div>
                  <ImageField label="Imagen" value={c.shulbius.imagen.src} onChange={(src) => up("shulbius", { imagen: { ...c.shulbius.imagen, src } })} alt={c.shulbius.imagen.alt} onAltChange={(alt) => up("shulbius", { imagen: { ...c.shulbius.imagen, alt } })} folder="shulbius" aspect="aspect-[4/3]" />
                </div>
              </Section>

              <Section id="porque" title="Por qué elegirnos">
                <TextInput label="Título" value={c.porQue.titulo} onChange={(v) => up("porQue", { titulo: v })} hint="Las dos últimas palabras van en naranja." />
                <div className="mt-6">
                  <ListEditor
                    items={c.porQue.items}
                    onChange={(items) => up("porQue", { items })}
                    create={() => ({ titulo: "", texto: "" })}
                    addLabel="Agregar motivo"
                    max={8}
                    itemTitle={(s, i) => s.titulo || `Motivo ${i + 1}`}
                    render={(s, set) => (
                      <div className="grid gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
                        <TextInput label="Título" value={s.titulo} onChange={(v) => set({ ...s, titulo: v })} />
                        <TextInput label="Texto" value={s.texto} onChange={(v) => set({ ...s, texto: v })} />
                      </div>
                    )}
                  />
                </div>
              </Section>

              <Section id="resenas" title="Reseñas" description="Solo se publican reseñas de 5 estrellas. Si se conecta Google (Places API) se muestran las de Google; si no, estas.">
                <ListEditor
                  items={c.resenas.manuales}
                  onChange={(manuales) => up("resenas", { manuales })}
                  create={() => ({ autor: "", texto: "", fecha: "" })}
                  addLabel="Agregar reseña"
                  max={20}
                  itemTitle={(r, i) => r.autor || `Reseña ${i + 1}`}
                  render={(r, set) => (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextInput label="Nombre del cliente" value={r.autor} onChange={(v) => set({ ...r, autor: v })} />
                      <TextInput label="Fecha (opcional)" value={r.fecha} onChange={(v) => set({ ...r, fecha: v })} placeholder="Ej.: Hace 2 meses" />
                      <TextArea label="Reseña (copiada tal cual de Google)" rows={3} value={r.texto} onChange={(v) => set({ ...r, texto: v })} className="sm:col-span-2" />
                    </div>
                  )}
                />
              </Section>
            </>
          ) : (
            <>
              <Section id="datos" title="Teléfono, WhatsApp y email">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Teléfono" value={k.telefono} onChange={(v) => up("contacto", { telefono: v })} placeholder="4797-5880" />
                  <TextInput label="Email" type="email" value={k.email} onChange={(v) => up("contacto", { email: v })} />
                  <TextInput label="WhatsApp (número para los links)" inputMode="numeric" value={k.whatsapp} onChange={(v) => up("contacto", { whatsapp: v.replace(/\D/g, "") })} hint="Con código de país, sin espacios: 5491134798081" />
                  <TextInput label="WhatsApp (como se muestra)" value={k.whatsappDisplay} onChange={(v) => up("contacto", { whatsappDisplay: v })} placeholder="+54 9 11 3479-8081" />
                </div>
              </Section>
              <Section id="oficina" title="Oficina y horarios">
                <div className="grid gap-4 sm:grid-cols-3">
                  <TextInput label="Dirección" value={k.direccion} onChange={(v) => up("contacto", { direccion: v })} />
                  <TextInput label="Localidad" value={k.ciudad} onChange={(v) => up("contacto", { ciudad: v })} />
                  <TextInput label="Código postal" value={k.codigoPostal} onChange={(v) => up("contacto", { codigoPostal: v })} />
                </div>
                <div className="relative mt-5 h-64 overflow-hidden rounded-2xl bg-arena">
                  <MapView
                    markers={[{ id: `${pin.lat},${pin.lng}`, lat: pin.lat, lng: pin.lng, label: "", variant: "office" }]}
                    center={[pin.lng, pin.lat]}
                    zoom={15}
                    fit={false}
                    onMapClick={(lat, lng) => up("contacto", { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) })}
                    className="absolute inset-0"
                    ariaLabel="Ubicación de la oficina"
                  />
                  <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold shadow">Tocá el mapa para mover el punto de la oficina</p>
                </div>
                <div className="mt-6">
                  <ListEditor
                    items={k.horarios}
                    onChange={(horarios) => up("contacto", { horarios })}
                    create={() => ({ dias: "", hora: "" })}
                    addLabel="Agregar horario"
                    max={7}
                    itemTitle={(h, i) => h.dias || `Horario ${i + 1}`}
                    render={(h, set) => (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextInput label="Días" value={h.dias} onChange={(v) => set({ ...h, dias: v })} placeholder="Lunes a Viernes" />
                        <TextInput label="Horario" value={h.hora} onChange={(v) => set({ ...h, hora: v })} placeholder="9:30 a 18:30" />
                      </div>
                    )}
                  />
                </div>
              </Section>
              <Section id="redes" title="Redes y matrículas" description="Si una red queda vacía, el ícono se muestra apagado.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Instagram" value={k.instagram} onChange={(v) => up("contacto", { instagram: v })} placeholder="https://www.instagram.com/…" />
                  <TextInput label="Facebook" value={k.facebook} onChange={(v) => up("contacto", { facebook: v })} placeholder="https://www.facebook.com/…" />
                  <TextInput label="LinkedIn" value={k.linkedin} onChange={(v) => up("contacto", { linkedin: v })} />
                  <TextInput label="YouTube" value={k.youtube} onChange={(v) => up("contacto", { youtube: v })} />
                  <TextInput label="Matrículas" value={k.matriculas} onChange={(v) => up("contacto", { matriculas: v })} className="sm:col-span-2" />
                </div>
              </Section>
            </>
          )}
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setC(base)} />
    </div>
  );
}

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-8">
      <Card title={title} description={description}>
        {children}
      </Card>
    </div>
  );
}
