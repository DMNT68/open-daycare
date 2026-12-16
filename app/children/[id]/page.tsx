import type { Metadata } from "next";
import { Suspense } from "react";
import { ChildProfileContent } from "@/app/components/child-profile-content";
import { MobileShell } from "@/app/components/mobile-shell";
import { children, getChildById } from "@/app/lib/children-data";

type ChildProfilePageProps = PageProps<"/children/[id]">;
type ChildProfileParams = ChildProfilePageProps["params"];

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export async function generateMetadata({
  params,
}: ChildProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    return { title: "Niño no encontrado · Open Daycare" };
  }

  return {
    title: `${child.firstName} ${child.lastName} · Open Daycare`,
  };
}

function ChildProfileFallback() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-5">
      <div className="h-5 w-32 rounded-full bg-[#E4D6C4]" />
      <div className="flex items-center gap-[18px]">
        <div className="size-[84px] shrink-0 rounded-full bg-[#E4D6C4]" />
        <div className="flex-1 space-y-2">
          <div className="h-7 w-52 max-w-full rounded-lg bg-[#E4D6C4]" />
          <div className="h-4 w-28 rounded bg-[#E4D6C4]" />
        </div>
      </div>
      <div className="h-24 rounded-2xl bg-[#F7E3DC]" />
    </div>
  );
}

export default function ChildProfilePage({ params }: ChildProfilePageProps) {
  return (
    <MobileShell>
      <Suspense fallback={<ChildProfileFallback />}>
        <ChildProfileRoute params={params} />
      </Suspense>
    </MobileShell>
  );
}

async function ChildProfileRoute({ params }: { params: ChildProfileParams }) {
  const { id } = await params;

  return <ChildProfileContent childId={id} />;
}
