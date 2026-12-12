import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChildInfoList } from "@/app/components/child-info-list";
import {
  ChevronLeftIcon,
  SunLogoIcon,
  WarningIcon,
} from "@/app/components/icons";
import { InitialAvatar } from "@/app/components/initial-avatar";
import { LinkedParentsCard } from "@/app/components/linked-parents-card";
import { MobileShell } from "@/app/components/mobile-shell";
import { children, getChildById } from "@/app/lib/children-data";
import { feedData } from "@/app/lib/feed-data";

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
        <ChildProfileContent params={params} />
      </Suspense>
    </MobileShell>
  );
}

async function ChildProfileContent({ params }: { params: ChildProfileParams }) {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    notFound();
  }

  const roomLabel = feedData.roomName.replace(/^Sala\s+/i, "");

  return (
    <>
      <Link
        href="/children"
        className="mb-5 flex items-center gap-[7px] text-sm font-bold text-[#94887B] transition-colors hover:text-[#6E6359]"
      >
        <ChevronLeftIcon />
        Volver a Niños
      </Link>

      <div className="flex flex-wrap items-start gap-[26px]">
        <div className="flex min-w-[300px] flex-1 flex-col gap-[18px]">
          <div className="flex items-center gap-[18px]">
            <InitialAvatar
              size="lg"
              initial={child.initial}
              colorClassName={child.avatarColor}
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[28px] font-semibold text-[#3F362E]">
                {child.firstName} {child.lastName}
              </h1>
              <p className="mt-[3px] text-[15px] text-[#94887B]">
                {child.ageYears} años · {feedData.roomName}
              </p>
            </div>
            <Link
              href={`/children/${child.id}/edit`}
              className="shrink-0 rounded-xl border-[1.5px] border-[#ECE0D0] bg-[#FFFDF9] px-4 py-[9px] text-sm font-bold text-[#6E6359] transition-colors hover:bg-[#F6ECDF]"
            >
              Editar
            </Link>
          </div>

          {child.allergiesNote && (
            <div className="flex gap-3.5 rounded-2xl bg-[#FBDAD6] px-[18px] py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-[#F4A8A0] text-white">
                <WarningIcon />
              </span>
              <div>
                <div className="mb-0.5 text-[15px] font-extrabold text-[#C5413A]">
                  Alergias y notas
                </div>
                <p className="text-[14.5px] leading-[1.5] text-[#B25249]">
                  {child.allergiesNote}
                </p>
              </div>
            </div>
          )}

          <ChildInfoList
            items={[
              { label: "Fecha de nacimiento", value: child.birthDateLabel },
              { label: "Sala", value: roomLabel },
              { label: "Ingreso", value: child.joinedLabel },
            ]}
          />
        </div>

        <div className="flex w-full flex-col gap-3.5 sm:w-[300px] sm:flex-none">
          <Link
            href={`/children/${child.id}/day-summary`}
            className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-[#3F362E] px-[13px] py-[13px] text-[15px] font-extrabold text-white transition-opacity hover:opacity-90"
          >
            <SunLogoIcon className="size-[18px]" />
            Resumen del día
          </Link>

          <LinkedParentsCard
            parents={child.parents}
            linkParentHref={`/children/${child.id}/link-parent`}
          />
        </div>
      </div>
    </>
  );
}
