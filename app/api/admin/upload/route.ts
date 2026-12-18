import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/guard";
import { ALLOWED_IMAGE_TYPES, uploadImage } from "@/lib/cms/store";

/** Subida de imágenes del panel (el navegador ya las achica antes de mandarlas). */
export const runtime = "nodejs";
const MAX = 12 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "img");
    if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Falta el archivo" }, { status: 400 });
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return NextResponse.json({ ok: false, error: "Usá JPG, PNG o WebP" }, { status: 415 });
    if (file.size > MAX) return NextResponse.json({ ok: false, error: "La imagen pesa más de 12 MB" }, { status: 413 });
    const url = await uploadImage(Buffer.from(await file.arrayBuffer()), file.type, folder);
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    console.error("[admin:upload]", e);
    return NextResponse.json({ ok: false, error: "No se pudo subir la imagen" }, { status: 500 });
  }
}
