import { NextResponse, type NextRequest } from "next/server";
import data from "@/data/propiedades.json";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/session";

/**
 * 1) Panel /admin: sin sesión válida → /admin/login (las acciones del servidor vuelven a validar la sesión).
 * 2) Compatibilidad con los links que ya mandó el CRM Hunter:
 *    /inmobiliaria/propiedad/{operacion}/{slug}/{id}
 *    La ficha se resuelve por id. Si el slug u operación no coinciden → 301 al canónico (conserva ?asesor=…).
 */
const MAP = new Map<string, { op: string; slug: string }>((data as { id: number; operacion: string; slug: string }[]).map((p) => [String(p.id), { op: p.operacion.toLowerCase(), slug: p.slug }]));

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
    if (ok) return NextResponse.next();
    if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const parts = pathname.split("/").filter(Boolean); // inmobiliaria, propiedad, op, slug, id
  if (parts.length < 4) return NextResponse.next();
  const id = parts[parts.length - 1];
  const hit = MAP.get(id);
  if (!hit) return NextResponse.next();
  const [, , op, slug] = parts.length === 5 ? parts : [parts[0], parts[1], parts[2], ""];
  if (op === hit.op && slug === hit.slug && parts.length === 5) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/inmobiliaria/propiedad/${hit.op}/${hit.slug}/${id}`;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/inmobiliaria/propiedad/:path*", "/admin/:path*", "/api/admin/:path*"],
};
