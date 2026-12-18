"use client";
import { useActionState, useState } from "react";
import { login } from "../actions";
import { Icon } from "@/components/ui/Icon";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  const [show, setShow] = useState(false);
  const field = "h-14 w-full rounded-2xl border border-ink/12 bg-white px-4 text-[15px] outline-none transition-shadow focus:border-ink focus:shadow-[0_0_0_4px_rgb(239_114_8/0.18)]";
  return (
    <form action={action} className="mt-8 grid gap-4">
      <label className="grid gap-1.5">
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-gris-text">Email</span>
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-gris-text">Contraseña</span>
        <span className="relative">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${field} pr-12`} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-gris-text hover:bg-ink/5">
            <Icon name="eye" size={18} />
          </button>
        </span>
      </label>
      {state?.error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="mt-2 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-white transition-colors hover:bg-naranja hover:text-ink disabled:opacity-60">
        {pending ? "Ingresando…" : "Ingresar"} {!pending && <Icon name="arrow" size={18} />}
      </button>
    </form>
  );
}
