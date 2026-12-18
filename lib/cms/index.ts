import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { DEFAULT_CONTENT, mergeContent, type SiteContent } from "./content";
import { kvGet } from "./store";
import { applyContact } from "@/lib/site";
import type { PropertyOverride, RawProperty } from "@/lib/properties/types";

export type { SiteContent } from "./content";
export const CMS_TAG = "cms";

/** Lee una clave del panel con caché (se invalida al guardar con revalidateTag("cms")). Ante un error de la base devuelve null sin cachear. */
function cachedKey<T>(key: string) {
  const fn = unstable_cache(async () => kvGet<T>(key), ["cms", key], { tags: [CMS_TAG], revalidate: 300 });
  return cache(async (): Promise<T | null> => {
    try {
      return await fn();
    } catch (e) {
      console.error(`[cms] no se pudo leer "${key}"`, e);
      return null;
    }
  });
}

const contentRaw = cachedKey<Partial<SiteContent>>("content");
const overridesRaw = cachedKey<Record<string, PropertyOverride>>("overrides");
const manualRaw = cachedKey<RawProperty[]>("manual");

/** Contenido del sitio = defaults + lo editado en el panel. También actualiza SITE (teléfono, WhatsApp, etc.). */
export const getContent = cache(async (): Promise<SiteContent> => {
  const c = mergeContent(DEFAULT_CONTENT, (await contentRaw()) ?? {});
  applyContact(c.contacto);
  return c;
});

export const getOverrides = cache(async () => (await overridesRaw()) ?? {});
export const getManualProperties = cache(async () => (await manualRaw()) ?? []);
