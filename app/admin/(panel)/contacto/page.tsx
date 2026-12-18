import { getContent } from "@/lib/cms";
import { ContentForm } from "@/components/admin/ContentForm";

export const metadata = { title: "Datos de contacto" };

export default async function Page() {
  return <ContentForm initial={await getContent()} mode="contacto" />;
}
