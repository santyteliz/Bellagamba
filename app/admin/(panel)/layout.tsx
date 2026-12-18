import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/admin/guard";
import { storageMode } from "@/lib/cms/store";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel Bellagamba" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <div className="min-h-dvh bg-crema lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <AdminNav storage={storageMode} />
      <div className="min-w-0">
        {storageMode === "local" && (
          <div className="border-b border-naranja/30 bg-naranja-50 px-5 py-2.5 text-[13px] text-ink lg:px-10">
            <strong className="font-semibold">Modo local:</strong> los cambios se guardan en este servidor (carpeta <code>.cms</code>). Para producción conectá Supabase (variables SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY).
          </div>
        )}
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8 lg:px-10 lg:pt-12">{children}</div>
      </div>
    </div>
  );
}
