import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Almacenamiento del panel. Dos modos:
 * - Supabase (producción): tabla `cms` (key text PK, value jsonb, updated_at) + bucket público `media`.
 *   Requiere SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (solo servidor, nunca al navegador).
 * - Local (desarrollo / sin Supabase): archivo `.cms/data.json` y carpeta `.cms/uploads`,
 *   servidos por /media/[...path]. Ojo: en hostings que borran el disco al redeployar se pierde.
 */

const SB_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_BUCKET || "media";
export const storageMode: "supabase" | "local" = SB_URL && SB_KEY ? "supabase" : "local";

const LOCAL_DIR = path.join(process.cwd(), ".cms");
const LOCAL_FILE = path.join(LOCAL_DIR, "data.json");
export const LOCAL_UPLOADS = path.join(LOCAL_DIR, "uploads");

// Las claves nuevas (sb_secret_…) van solo en `apikey`; las legacy (JWT service_role) también como Bearer.
const sbHeaders = (): Record<string, string> => (SB_KEY!.startsWith("eyJ") ? { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}` } : { apikey: SB_KEY! });

async function readLocal(): Promise<Record<string, unknown>> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8"));
  } catch {
    return {};
  }
}

export async function kvGet<T>(key: string): Promise<T | null> {
  if (storageMode === "supabase") {
    const res = await fetch(`${SB_URL}/rest/v1/cms?key=eq.${encodeURIComponent(key)}&select=value`, { headers: sbHeaders(), cache: "no-store" });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    const rows = (await res.json()) as { value: T }[];
    return rows[0]?.value ?? null;
  }
  const all = await readLocal();
  return (all[key] as T) ?? null;
}

export async function kvSet(key: string, value: unknown) {
  if (storageMode === "supabase") {
    const res = await fetch(`${SB_URL}/rest/v1/cms?on_conflict=key`, {
      method: "POST",
      headers: { ...sbHeaders(), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    return;
  }
  const all = await readLocal();
  all[key] = value;
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  const tmp = `${LOCAL_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(all, null, 2));
  await fs.rename(tmp, LOCAL_FILE);
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif", "image/svg+xml": "svg" };
export const ALLOWED_IMAGE_TYPES = Object.keys(EXT).filter((t) => t !== "image/svg+xml");

/** Sube una imagen y devuelve la URL pública. */
export async function uploadImage(bytes: Buffer, type: string, folder = "img") {
  const ext = EXT[type];
  if (!ext || !ALLOWED_IMAGE_TYPES.includes(type)) throw new Error("Formato no permitido");
  const name = `${folder.replace(/[^a-z0-9-]/gi, "")}/${new Date().toISOString().slice(0, 10)}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  if (storageMode === "supabase") {
    const res = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${name}`, {
      method: "POST",
      headers: { ...sbHeaders(), "Content-Type": type, "Cache-Control": "31536000", "x-upsert": "false" },
      body: new Uint8Array(bytes),
    });
    if (!res.ok) throw new Error(`Supabase Storage ${res.status}: ${await res.text()}`);
    return `${SB_URL}/storage/v1/object/public/${BUCKET}/${name}`;
  }
  const dest = path.join(LOCAL_UPLOADS, name);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, bytes);
  return `/media/${name}`;
}
