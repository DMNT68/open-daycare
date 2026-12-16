import { redirect } from "next/navigation";
import { children } from "@/app/lib/children-data";

type LinkParentPageProps = PageProps<"/children/[id]/link-parent">;

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export default async function LinkParentPage({
  params,
}: LinkParentPageProps) {
  const { id } = await params;

  redirect(`/children/${id}`);
}
