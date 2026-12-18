import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/guard";
import { adminConfigured } from "@/lib/admin/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar al panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="grid min-h-dvh bg-crema lg:grid-cols-[1.1fr_1fr]">
      <div className="on-dark relative hidden overflow-hidden bg-ink lg:block">
        <Image src="/propiedades/14338622/02.jpg" alt="" fill priority sizes="55vw" className="object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="eyebrow text-naranja">Panel de administración</p>
          <p className="mt-6 max-w-md text-[clamp(2rem,1.4rem+1.6vw,3rem)] font-light leading-[1.05] tracking-tight">
            Tu web, <span className="text-naranja">siempre al día.</span>
          </p>
          <p className="mt-5 max-w-sm text-white/70">Fotos, textos, precios y propiedades: todo se edita desde acá y se publica al instante.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-bellagamba.svg" alt="Bellagamba" width={160} height={21} className="w-40" />
          <h1 className="mt-12 text-[2rem] font-light tracking-tight">Ingresar</h1>
          <p className="mt-2 text-[15px] text-gris-text">Accedé con el usuario de la inmobiliaria.</p>
          {adminConfigured() ? (
            <LoginForm />
          ) : (
            <p className="mt-8 rounded-2xl bg-white p-5 text-sm text-gris-text ring-1 ring-ink/5">
              El panel todavía no tiene usuario configurado. Definí <code className="font-semibold text-ink">ADMIN_EMAIL</code> y <code className="font-semibold text-ink">ADMIN_PASSWORD</code> en las variables de entorno del servidor.
            </p>
          )}
          <a href="/inmobiliaria" className="mt-10 inline-flex text-sm font-semibold text-gris-text hover:text-ink">
            ← Volver al sitio
          </a>
        </div>
      </div>
    </div>
  );
}
