import Link from "next/link";
import {
  formatParentsSummary,
  type Child,
} from "@/app/lib/children-data";
import { ChevronRightIcon } from "./icons";
import { InitialAvatar } from "./initial-avatar";
import { PillBadge } from "./pill-badge";

type ChildCardProps = {
  child: Child;
};

export function ChildCard({ child }: ChildCardProps) {
  return (
    <Link
      href={`/children/${child.id}`}
      className="flex min-w-0 items-center gap-3.5 rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] p-4 shadow-[0_4px_14px_-12px_rgba(120,90,60,0.5)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F2A78E]"
    >
      <InitialAvatar
        initial={child.initial}
        colorClassName={child.avatarColor}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate font-display text-base font-semibold text-[#3F362E]">
          {child.firstName} {child.lastName}
        </div>
        <div className="text-[13px] text-[#A89A8B]">
          {child.ageYears} años · {formatParentsSummary(child.parents.length)}
        </div>
      </div>
      {child.badge ? (
        <PillBadge tone={child.badge.tone}>{child.badge.label}</PillBadge>
      ) : (
        <ChevronRightIcon className="shrink-0 text-[#CBB89F]" />
      )}
    </Link>
  );
}
