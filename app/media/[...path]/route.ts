import { promises as fs } from "node:fs";
import path from "node:path";
import { LOCAL_UPLOADS } from "@/lib/cms/store";

/** Sirve las imágenes subidas desde el panel en modo local (sin Supabase). */
export const runtime = "nodejs";

const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.normalize(path.join(LOCAL_UPLOADS, ...parts));
  if (!file.startsWith(LOCAL_UPLOADS + path.sep)) return new Response("No encontrado", { status: 404 });
  const type = TYPES[path.extname(file).slice(1).toLowerCase()];
  if (!type) return new Response("No encontrado", { status: 404 });
  try {
    const buf = await fs.readFile(file);
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
}
