"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { DEFAULT_CONTENT, mergeContent, type SiteContent } from "@/lib/cms/content";
import { kvGet, kvSet } from "@/lib/cms/store";
import { CMS_TAG } from "@/lib/cms";
import { requireAdmin } from "@/lib/admin/guard";
import { checkCredentials, createSessionToken, SESSION_COOKIE, SESSION_DAYS } from "@/lib/admin/session";
import { slugify } from "@/lib/format";
import type { PropertyOverride, RawProperty } from "@/lib/properties/types";

type Result = { ok: true; id?: number } | { ok: false; error: string };

function publish() {
  revalidateTag(CMS_TAG);
  revalidateTag("properties");
  revalidatePath("/", "layout");
}

const fail = (e: unknown): Result => {
  console.error("[admin]", e);
  return { ok: false, error: e instanceof Error && e.message === "No autorizado" ? "Tu sesión venció. Volvé a ingresar." : "No pudimos guardar. Probá de nuevo en unos segundos." };
};

/* ---------------- Sesión ---------------- */
const attempts = new Map<string, number[]>();

export async function login(_: unknown, form: FormData): Promise<{ error?: string }> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (attempts.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  if (list.length >= 8) return { error: "Demasiados intentos. Esperá unos minutos." };
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!(await checkCredentials(email, password))) {
    attempts.set(ip, [...list, now]);
    await new Promise((r) => setTimeout(r, 400));
    return { error: "Email o contraseña incorrectos." };
  }
  attempts.delete(ip);
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ---------------- Contenido del sitio ---------------- */
/** Fuerza la forma de los defaults: tipos correctos, textos recortados y largos acotados. */
function sanitize<T>(base: T, input: unknown): T {
  if (Array.isArray(base)) {
    if (!Array.isArray(input)) return base;
    const tpl = base[0];
    return input.slice(0, 40).map((x) => (tpl === undefined ? (typeof x === "string" ? x.slice(0, 4000) : x) : sanitize(tpl, x))) as T;
  }
  if (base && typeof base === "object") {
    const out: Record<string, unknown> = {};
    const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
    for (const k of Object.keys(base)) out[k] = sanitize((base as Record<string, unknown>)[k], src[k]);
    return out as T;
  }
  if (typeof base === "string") return (typeof input === "string" ? input.slice(0, 6000) : base) as T;
  if (typeof base === "number") return (Number.isFinite(Number(input)) && input !== "" ? Number(input) : base) as T;
  if (typeof base === "boolean") return (typeof input === "boolean" ? input : base) as T;
  return base;
}

// Plantillas para listas que pueden quedar vacías en los defaults
const TEMPLATES = { resenas: { manuales: [{ autor: "", texto: "", fecha: "" }] } };

export async function saveContent(input: SiteContent): Promise<Result> {
  try {
    await requireAdmin();
    const shape = mergeContent(DEFAULT_CONTENT, TEMPLATES) as SiteContent;
    const clean = sanitize(shape, input);
    clean.servicios.items = clean.servicios.items.map((s) => ({ ...s, accion: (["buscar", "tasar", "contacto", "credito"] as const).includes(s.accion) ? s.accion : "contacto" }));
    clean.contacto.whatsapp = clean.contacto.whatsapp.replace(/\D/g, "");
    await kvSet("content", clean);
    publish();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ---------------- Propiedades ---------------- */
async function getOverrides() {
  return (await kvGet<Record<string, PropertyOverride>>("overrides")) ?? {};
}

const OVERRIDE_KEYS: (keyof PropertyOverride)[] = ["oculta", "destacada", "precio", "moneda", "titulo", "descripcion", "estado", "apto_credito", "emprendimiento"];

function cleanOverride(o: PropertyOverride): PropertyOverride {
  const out: PropertyOverride = {};
  for (const k of OVERRIDE_KEYS) {
    const v = o[k];
    if (v === undefined) continue;
    if (k === "precio") out.precio = v === null || v === "" ? null : Math.max(0, Math.round(Number(v))) || null;
    else if (k === "titulo" || k === "descripcion") {
      const t = String(v).trim().slice(0, k === "titulo" ? 160 : 8000);
      if (t) out[k] = t;
    } else if (k === "moneda") out.moneda = v === "ARS" ? "ARS" : "USD";
    else if (k === "estado") out.estado = v === "reservada" ? "reservada" : "disponible";
    else (out as Record<string, unknown>)[k] = !!v;
  }
  return out;
}

/** Cambia uno o varios campos de una propiedad (del CRM o manual). */
export async function updateProperty(id: number, patch: PropertyOverride): Promise<Result> {
  try {
    await requireAdmin();
    const all = await getOverrides();
    const defined = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) as PropertyOverride;
    const merged = cleanOverride({ ...(all[String(id)] ?? {}), ...defined });
    all[String(id)] = { ...merged, actualizado: new Date().toISOString() };
    await kvSet("overrides", all);
    publish();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Reemplaza todos los cambios de una propiedad del CRM (formulario de edición). */
export async function setPropertyOverride(id: number, o: PropertyOverride): Promise<Result> {
  try {
    await requireAdmin();
    const all = await getOverrides();
    all[String(id)] = { ...cleanOverride(o), actualizado: new Date().toISOString() };
    await kvSet("overrides", all);
    publish();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function resetProperty(id: number): Promise<Result> {
  try {
    await requireAdmin();
    const all = await getOverrides();
    delete all[String(id)];
    await kvSet("overrides", all);
    publish();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export type ManualInput = Omit<RawProperty, "id" | "slug" | "foto_portada" | "manual" | "creada"> & { id?: number };

const num = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const str = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

export async function saveManualProperty(input: ManualInput): Promise<Result> {
  try {
    await requireAdmin();
    const list = (await kvGet<RawProperty[]>("manual")) ?? [];
    const prev = input.id ? list.find((p) => p.id === input.id) : undefined;
    const id = prev?.id ?? Number(`9${Date.now().toString().slice(-8)}`);
    const titulo = str(input.titulo, 160);
    if (!titulo) return { ok: false, error: "Poné un título." };
    const fotos = (Array.isArray(input.fotos) ? input.fotos : []).map((f) => str(f, 600)).filter((f) => f.startsWith("/") || f.startsWith("https://")).slice(0, 60);
    if (!fotos.length) return { ok: false, error: "Subí al menos una foto." };
    const operacion = ["venta", "alquiler", "temporario"].includes(input.operacion) ? input.operacion : "venta";
    const barrio = str(input.barrio, 80) || "Vicente López";
    const p: RawProperty = {
      id,
      slug: slugify(titulo) || `propiedad-${id}`,
      operacion,
      titulo,
      tipo: str(input.tipo, 40) || "Casa",
      direccion: str(input.direccion, 160),
      barrio,
      localidad: str(input.localidad, 80) || barrio,
      precio: num(input.precio),
      moneda: input.moneda === "ARS" ? "ARS" : "USD",
      ambientes: num(input.ambientes),
      dormitorios: num(input.dormitorios),
      banos: num(input.banos),
      cocheras: num(input.cocheras),
      expensas: num(input.expensas),
      m2_totales: num(input.m2_totales),
      m2_cubiertos: num(input.m2_cubiertos),
      antiguedad: str(input.antiguedad, 40) || null,
      orientacion: str(input.orientacion, 20) || null,
      amenities_servicios: (Array.isArray(input.amenities_servicios) ? input.amenities_servicios : []).map((a) => str(a, 60)).filter(Boolean).slice(0, 40),
      descripcion: str(input.descripcion, 8000),
      destacada: !!input.destacada,
      fotos,
      foto_portada: fotos[0],
      lat_aprox: num(input.lat_aprox),
      lng_aprox: num(input.lng_aprox),
      videos: (input.videos ?? []).map((v) => str(v, 400)).filter((v) => v.startsWith("https://")).slice(0, 5),
      estado: input.estado === "reservada" ? "reservada" : "disponible",
      apto_credito: !!input.apto_credito,
      emprendimiento: !!input.emprendimiento,
      manual: true,
      creada: prev?.creada ?? new Date().toISOString(),
    };
    const next = prev ? list.map((x) => (x.id === id ? p : x)) : [p, ...list];
    await kvSet("manual", next);
    // Las manuales se editan completas: sin overrides que las pisen (salvo "oculta")
    const ov = await getOverrides();
    if (ov[String(id)]) {
      ov[String(id)] = { oculta: ov[String(id)].oculta, actualizado: new Date().toISOString() };
      await kvSet("overrides", ov);
    }
    publish();
    return { ok: true, id };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteManualProperty(id: number): Promise<Result> {
  try {
    await requireAdmin();
    const list = (await kvGet<RawProperty[]>("manual")) ?? [];
    await kvSet(
      "manual",
      list.filter((p) => p.id !== id)
    );
    const ov = await getOverrides();
    if (ov[String(id)]) {
      delete ov[String(id)];
      await kvSet("overrides", ov);
    }
    publish();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
