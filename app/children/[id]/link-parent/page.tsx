import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceholderPage } from "@/app/components/placeholder-page";
import { children, getChildById } from "@/app/lib/children-data";

type LinkParentPageProps = PageProps<"/children/[id]/link-parent">;

export const instant = false;

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export async function generateMetadata({
  params,
}: LinkParentPageProps): Promise<Metadata> {
  const { id } = await params;
  const child = getChildById(id);

  return {
    title: child
      ? `Vincular padre de ${child.firstName} · Open Daycare`
      : "Vincular padre · Open Daycare",
  };
}

export default async function LinkParentPage({
  params,
}: LinkParentPageProps) {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    notFound();
  }

  return (
    <PlaceholderPage
      title="Vincular padre"
      description={`La vinculación de padres de ${child.firstName} va a estar disponible acá.`}
    />
  );
}
