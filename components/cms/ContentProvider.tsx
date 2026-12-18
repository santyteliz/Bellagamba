"use client";
import { createContext, useContext } from "react";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/cms/content";
import { applyContact } from "@/lib/site";

const Ctx = createContext<SiteContent>(DEFAULT_CONTENT);

/** Lleva el contenido editable a los componentes de cliente y actualiza SITE (waLink, teléfono…) antes de renderizar a los hijos. */
export function ContentProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
  applyContact(value.contacto);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useContent = () => useContext(Ctx);
