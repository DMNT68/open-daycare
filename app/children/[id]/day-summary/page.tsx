import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceholderPage } from "@/app/components/placeholder-page";
import { children, getChildById } from "@/app/lib/children-data";

type ChildDaySummaryPageProps = PageProps<"/children/[id]/day-summary">;

export const instant = false;

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export async function generateMetadata({
  params,
}: ChildDaySummaryPageProps): Promise<Metadata> {
  const { id } = await params;
  const child = getChildById(id);

  return {
    title: child
      ? `Resumen del día de ${child.firstName} · Open Daycare`
      : "Resumen del día · Open Daycare",
  };
}

export default async function ChildDaySummaryPage({
  params,
}: ChildDaySummaryPageProps) {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    notFound();
  }

  return (
    <PlaceholderPage
      title="Resumen del día"
      description={`El resumen diario de ${child.firstName} va a aparecer acá.`}
    />
  );
}
