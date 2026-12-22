"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChildInfoList } from "@/app/components/child-info-list";
import {
  ChevronLeftIcon,
  SunLogoIcon,
  WarningIcon,
} from "@/app/components/icons";
import { InitialAvatar } from "@/app/components/initial-avatar";
import { LinkedParentsCard } from "@/app/components/linked-parents-card";
import { LinkParentDialog } from "@/app/components/link-parent-dialog";
import { prepareInvitationCodeAction } from "@/app/children/invitation-actions";
import type { Child } from "@/app/lib/children-data";

type ChildProfileContentProps = {
  child: Child | null;
};

export function ChildProfileContent({ child }: ChildProfileContentProps) {
  const router = useRouter();
  const [isLinkParentDialogOpen, setIsLinkParentDialogOpen] = useState(false);
  const [invitationCode, setInvitationCode] = useState<string | null>(null);
  const [invitationCodeError, setInvitationCodeError] = useState<string | undefined>(undefined);
  const [dialogKey, setDialogKey] = useState(0);
  const [isPreparingCode, startPrepareCodeTransition] = useTransition();

  function handleOpenLinkParentDialog() {
    setDialogKey((current) => current + 1);
    setIsLinkParentDialogOpen(true);
    setInvitationCode(null);
    setInvitationCodeError(undefined);

    startPrepareCodeTransition(async () => {
      const result = await prepareInvitationCodeAction();
      if (result.error) {
        setInvitationCodeError(result.error);
        return;
      }

      setInvitationCode(result.code ?? null);
    });
  }

  function handleCloseLinkParentDialog() {
    setIsLinkParentDialogOpen(false);
  }

  function handleInvitationSuccess() {
    setIsLinkParentDialogOpen(false);
    router.refresh();
  }

  if (!child) {
    return (
      <div className="rounded-2xl border border-dashed border-[#DBCDBA] bg-[#FFFDF9] px-6 py-12 text-center">
        <p className="text-[15.5px] text-[#4A4038]">No encontramos este niño.</p>
        <p className="mt-1 text-sm text-[#A89A8B]">
          Puede que el perfil no exista o todavía no esté disponible.
        </p>
        <Link
          href="/children"
          className="mt-5 inline-flex items-center justify-center rounded-xl border border-[#ECE0D0] bg-[#F6ECDF] px-4 py-2 text-sm font-extrabold text-[#6E6359] transition-colors hover:bg-[#EFE1D2]"
        >
          Volver a Niños
        </Link>
      </div>
    );
  }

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
                {child.ageYears} años · {child.room}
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
            birthDateLabel={child.birthDateLabel}
            room={child.room}
            joinedLabel={child.joinedLabel}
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
            onLinkParentClick={handleOpenLinkParentDialog}
          />
        </div>
      </div>

      <LinkParentDialog
        key={dialogKey}
        open={isLinkParentDialogOpen}
        onClose={handleCloseLinkParentDialog}
        onSuccess={handleInvitationSuccess}
        childId={child.id}
        childName={`${child.firstName} ${child.lastName}`.trim()}
        code={invitationCode}
        isCodeLoading={isPreparingCode}
        codeError={invitationCodeError}
      />
    </>
  );
}
