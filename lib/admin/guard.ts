import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** Para páginas del panel: si no hay sesión, al login. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** Para acciones y endpoints: corta con error. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("No autorizado");
}
