"use client";
import Image from "next/image";
import clsx from "clsx";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, Reorder } from "framer-motion";
import { Icon } from "@/components/ui/Icon";

/* ---------------- Estructura ---------------- */
export function PageHeader({ eyebrow, title, intro, actions }: { eyebrow?: string; title: React.ReactNode; intro?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-3 text-naranja-text">{eyebrow}</p>}
        <h1 className="text-[clamp(1.8rem,1.4rem+1.4vw,2.6rem)] font-light leading-tight tracking-tight">{title}</h1>
        {intro && <p className="mt-3 text-[15px] text-gris-text">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, description, children, className, aside }: { title?: string; description?: React.ReactNode; children: React.ReactNode; className?: string; aside?: React.ReactNode }) {
  return (
    <section className={clsx("rounded-[1.75rem] bg-white p-5 ring-1 ring-ink/5 sm:p-7", className)}>
      {(title || aside) && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}
            {description && <p className="mt-1 text-[13px] text-gris-text">{description}</p>}
          </div>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

/* ---------------- Campos ---------------- */
const control = "w-full rounded-xl border border-ink/12 bg-crema/40 px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow,background] placeholder:text-gris focus:border-ink focus:bg-white focus:shadow-[0_0_0_4px_rgb(239_114_8/0.16)]";

export function Field({ label, hint, children, className }: { label: string; hint?: React.ReactNode; children: (id: string) => React.ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={clsx("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gris-text">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-[12px] text-gris-text">{hint}</p>}
    </div>
  );
}

export function TextInput({ label, value, onChange, hint, className, type = "text", placeholder, prefix, inputMode }: { label: string; value: string | number | null | undefined; onChange: (v: string) => void; hint?: React.ReactNode; className?: string; type?: string; placeholder?: string; prefix?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => (
        <span className="relative block">
          {prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-gris-text">{prefix}</span>}
          <input id={id} type={type} inputMode={inputMode} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={clsx(control, "h-12", prefix && "pl-12")} />
        </span>
      )}
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, rows = 4, className }: { label: string; value: string; onChange: (v: string) => void; hint?: React.ReactNode; rows?: number; className?: string }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={clsx(control, "resize-y py-3 leading-relaxed")} />}
    </Field>
  );
}

export function SelectInput<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <span className="relative block">
          <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={clsx(control, "h-12 appearance-none pr-10")}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gris-text" />
        </span>
      )}
    </Field>
  );
}

export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; description?: string; disabled?: boolean }) {
  return (
    <label className={clsx("flex cursor-pointer items-center justify-between gap-4", disabled && "pointer-events-none opacity-50")}>
      {label && (
        <span>
          <span className="block text-[15px] font-medium">{label}</span>
          {description && <span className="block text-[12px] text-gris-text">{description}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={clsx("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300", checked ? "bg-naranja" : "bg-ink/15")}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }} className={clsx("absolute top-1 size-5 rounded-full bg-white shadow", checked ? "right-1" : "left-1")} />
      </button>
    </label>
  );
}

/* ---------------- Imágenes ---------------- */
/** Achica la imagen en el navegador (máx. 2400 px, WebP/JPG) antes de subirla. */
async function compress(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 2400;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.84));
    if (out && out.type === "image/webp") return out;
    return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85))) ?? file;
  } catch {
    return file;
  }
}

export async function uploadFile(file: File, folder = "img"): Promise<string> {
  const blob = await compress(file);
  const fd = new FormData();
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  fd.append("file", new File([blob], `foto.${ext}`, { type: blob.type || file.type }));
  fd.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
  if (!res.ok || !j.url) throw new Error(j.error || "No se pudo subir la imagen");
  return j.url;
}

function DropZone({ onFiles, multiple, children, className }: { onFiles: (f: File[]) => void; multiple?: boolean; children: React.ReactNode; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith("image/"));
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
      className={clsx("relative", over && "ring-2 ring-naranja ring-offset-2", className)}
    >
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" tabIndex={-1} onChange={(e) => (onFiles([...(e.target.files ?? [])]), (e.target.value = ""))} />
      <div onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}>
        {children}
      </div>
    </div>
  );
}

/** Una imagen con vista previa, reemplazo por clic o arrastre y texto alternativo. */
export function ImageField({ label, value, onChange, alt, onAltChange, folder, aspect = "aspect-[16/10]" }: { label: string; value: string; onChange: (url: string) => void; alt?: string; onAltChange?: (v: string) => void; folder?: string; aspect?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pick = async (files: File[]) => {
    if (!files[0]) return;
    setBusy(true);
    setErr(null);
    try {
      onChange(await uploadFile(files[0], folder));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error al subir");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid content-start gap-2">
      <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gris-text">{label}</span>
      <DropZone onFiles={pick}>
        <div className={clsx("group relative cursor-pointer overflow-hidden rounded-2xl bg-arena", aspect)}>
          {value && <Image src={value} alt="" fill sizes="480px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
          <div className={clsx("absolute inset-0 grid place-items-center bg-ink/45 text-white transition-opacity", value && !busy ? "opacity-0 group-hover:opacity-100" : "opacity-100")}>
            <span className="flex flex-col items-center gap-2 text-sm font-semibold">
              {busy ? <span className="size-6 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Icon name="upload" size={22} />}
              {busy ? "Subiendo…" : value ? "Cambiar imagen" : "Subir imagen"}
            </span>
          </div>
        </div>
      </DropZone>
      {err && <p className="text-[12px] font-medium text-red-700">{err}</p>}
      {onAltChange && <input value={alt ?? ""} onChange={(e) => onAltChange(e.target.value)} placeholder="Descripción de la foto (accesibilidad y SEO)" className={clsx(control, "h-10 text-[13px]")} />}
    </div>
  );
}

/** Galería: subir varias, reordenar arrastrando (la primera es la portada) y quitar. */
export function GalleryField({ value, onChange, folder }: { value: string[]; onChange: (v: string[]) => void; folder?: string }) {
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const add = async (files: File[]) => {
    setErr(null);
    setBusy(files.length);
    const urls: string[] = [];
    for (const f of files) {
      try {
        urls.push(await uploadFile(f, folder));
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Error al subir");
      }
      setBusy((b) => b - 1);
    }
    onChange([...value, ...urls]);
  };
  return (
    <div>
      <Reorder.Group axis="x" values={value} onReorder={onChange} className="flex flex-wrap gap-3" as="ul">
        {value.map((src, i) => (
          <Reorder.Item key={src} value={src} as="li" className="group relative size-32 cursor-grab overflow-hidden rounded-2xl bg-arena active:cursor-grabbing sm:size-36">
            <Image src={src} alt="" fill sizes="144px" className="pointer-events-none object-cover" />
            {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-naranja px-2 py-0.5 text-[10px] font-bold uppercase text-ink">Portada</span>}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== src))} aria-label="Quitar foto" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 max-sm:opacity-100">
              <Icon name="trash" size={14} />
            </button>
          </Reorder.Item>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <li key={`b${i}`} className="skeleton size-32 rounded-2xl sm:size-36" />
        ))}
        <li>
          <DropZone onFiles={add} multiple>
            <div className="grid size-32 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-ink/15 text-center text-[13px] font-semibold text-gris-text transition-colors hover:border-ink hover:text-ink sm:size-36">
              <span className="flex flex-col items-center gap-2">
                <Icon name="plus" size={22} /> Agregar fotos
              </span>
            </div>
          </DropZone>
        </li>
      </Reorder.Group>
      <p className="mt-3 text-[12px] text-gris-text">Arrastrá para ordenar. La primera es la portada. Podés soltar varias fotos juntas.</p>
      {err && <p className="mt-1 text-[12px] font-medium text-red-700">{err}</p>}
    </div>
  );
}

/* ---------------- Listas ---------------- */
export function ListEditor<T>({ items, onChange, render, create, addLabel, max = 30, itemTitle }: { items: T[]; onChange: (v: T[]) => void; render: (item: T, set: (v: T) => void, i: number) => React.ReactNode; create: () => T; addLabel: string; max?: number; itemTitle?: (item: T, i: number) => string }) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      <AnimatePresence initial={false}>
        {items.map((it, i) => (
          <motion.div key={i} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-2xl border border-ink/8 bg-crema/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gris-text">{itemTitle ? itemTitle(it, i) : `#${i + 1}`}</span>
              <span className="flex items-center gap-1">
                <IconBtn label="Subir" icon="chevron-left" className="rotate-90" onClick={() => move(i, -1)} disabled={i === 0} />
                <IconBtn label="Bajar" icon="chevron-left" className="-rotate-90" onClick={() => move(i, 1)} disabled={i === items.length - 1} />
                <IconBtn label="Eliminar" icon="trash" onClick={() => onChange(items.filter((_, k) => k !== i))} />
              </span>
            </div>
            {render(it, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}
          </motion.div>
        ))}
      </AnimatePresence>
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, create()])} className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-dashed border-ink/25 px-4 text-sm font-semibold text-gris-text transition-colors hover:border-ink hover:text-ink">
          <Icon name="plus" size={16} /> {addLabel}
        </button>
      )}
    </div>
  );
}

export function IconBtn({ label, icon, onClick, disabled, className }: { label: string; icon: string; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="grid size-8 place-items-center rounded-full text-gris-text transition-colors hover:bg-white hover:text-ink disabled:opacity-30">
      <Icon name={icon} size={15} className={className} />
    </button>
  );
}

/** Lista de textos cortos (viñetas, barrios…) en chips editables */
export function ChipsInput({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <Field label={label} hint="Escribí y apretá Enter para agregar.">
      {(id) => (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/12 bg-crema/40 p-2">
          {value.map((v) => (
            <span key={v} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white pl-3 pr-1 text-[13px] font-medium ring-1 ring-ink/8">
              {v}
              <button type="button" aria-label={`Quitar ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="grid size-6 place-items-center rounded-full hover:bg-ink/5">
                <Icon name="close" size={12} />
              </button>
            </span>
          ))}
          <input
            id={id}
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") (e.preventDefault(), add());
              if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            onBlur={add}
            className="h-8 min-w-[10rem] flex-1 bg-transparent px-2 text-[14px] outline-none"
          />
        </div>
      )}
    </Field>
  );
}

/* ---------------- Barra de guardado ---------------- */
export function SaveBar({ dirty, saving, onSave, onDiscard }: { dirty: boolean; saving: boolean; onSave: () => void; onDiscard?: () => void }) {
  // Aviso al salir con cambios sin guardar
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  return (
    <AnimatePresence>
      {(dirty || saving) && (
        <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 32 }} className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 lg:pl-[264px]">
          <div className="on-dark flex w-full max-w-xl items-center gap-3 rounded-full bg-ink p-2 pl-5 text-white shadow-[0_25px_60px_-20px_rgb(0_0_0/0.6)]">
            <span className="flex-1 text-sm font-medium">
              <span className="mr-2 inline-block size-2 rounded-full bg-naranja align-middle" />
              Tenés cambios sin publicar
            </span>
            {onDiscard && (
              <button type="button" onClick={onDiscard} disabled={saving} className="h-11 rounded-full px-4 text-sm font-semibold text-white/75 hover:text-white">
                Descartar
              </button>
            )}
            <button type="button" onClick={onSave} disabled={saving} className="inline-flex h-11 items-center gap-2 rounded-full bg-naranja px-5 text-sm font-semibold text-ink transition-colors hover:bg-white disabled:opacity-70">
              {saving ? <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" /> : <Icon name="check" size={16} strokeWidth={2.5} />}
              {saving ? "Publicando…" : "Publicar cambios"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Compara dos valores ignorando el orden de las claves (la base de datos puede reordenarlas). */
export function sameData(a: unknown, b: unknown): boolean {
  const norm = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(norm) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, norm((v as Record<string, unknown>)[k])])) : v;
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}
