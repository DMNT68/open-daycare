import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceholderPage } from "@/app/components/placeholder-page";
import { children, getChildById } from "@/app/lib/children-data";

type EditChildPageProps = PageProps<"/children/[id]/edit">;

export const instant = false;

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export async function generateMetadata({
  params,
}: EditChildPageProps): Promise<Metadata> {
  const { id } = await params;
  const child = getChildById(id);

  return {
    title: child
      ? `Editar a ${child.firstName} · Open Daycare`
      : "Editar niño · Open Daycare",
  };
}

export default async function EditChildPage({ params }: EditChildPageProps) {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    notFound();
  }

  return (
    <PlaceholderPage
      title="Editar niño"
      description={`La edición de la ficha de ${child.firstName} va a estar disponible acá.`}
    />
  );
}
