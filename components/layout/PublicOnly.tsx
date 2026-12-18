"use client";
import { usePathname } from "next/navigation";

/** Oculta la "carcasa" pública (header, footer, flotantes, cursor…) dentro del panel /admin. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const p = usePathname();
  if (p.startsWith("/admin")) return null;
  return <>{children}</>;
}
