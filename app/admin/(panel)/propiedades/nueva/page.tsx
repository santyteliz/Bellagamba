import Link from "next/link";
import { ManualEditor } from "@/components/admin/ManualEditor";
import { EMPTY_MANUAL } from "@/lib/admin/manual";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Nueva propiedad" };

export default function Page() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Link href="/admin/propiedades" className="inline-flex items-center gap-2 text-sm font-semibold text-gris-text hover:text-ink">
        <Icon name="arrow-left" size={16} /> Propiedades
      </Link>
      <ManualEditor initial={EMPTY_MANUAL} />
    </div>
  );
}
