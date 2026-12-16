import {
  getParentStatusLabel,
  type LinkedParent,
} from "@/app/lib/children-data";
import { InitialAvatar } from "./initial-avatar";
import { PillBadge } from "./pill-badge";
import { PlusIcon } from "./icons";

type LinkedParentsCardProps = {
  parents: LinkedParent[];
  onLinkParentClick: () => void;
};

function getStatusBadgeLabel(parent: LinkedParent) {
  if (parent.status === "pending") {
    return "PENDIENTE";
  }

  return parent.relationship === "Mamá" ? "ACTIVA" : "ACTIVO";
}

export function LinkedParentsCard({
  parents,
  onLinkParentClick,
}: LinkedParentsCardProps) {
  return (
    <div className="rounded-2xl border border-[#ECE0D0] bg-[#FFFDF9] px-[18px] py-4">
      <div className="mb-3.5 text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
        PADRES VINCULADOS
      </div>

      <div className="flex flex-col gap-3.5">
        {parents.length === 0 && (
          <p className="text-sm text-[#A89A8B]">
            Todavía no hay padres vinculados.
          </p>
        )}

        {parents.map((parent) => (
          <div key={parent.id} className="flex items-center gap-3">
            <InitialAvatar
              size="sm"
              initial={parent.initial}
              colorClassName={parent.avatarColor}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14.5px] font-extrabold text-[#3F362E]">
                {parent.name}
              </div>
              <div className="text-[12.5px] text-[#A89A8B]">
                {parent.relationship} · {getParentStatusLabel(parent)}
              </div>
            </div>
            <PillBadge
              tone={parent.status === "active" ? "active" : "pending"}
              className="text-[10.5px]"
            >
              {getStatusBadgeLabel(parent)}
            </PillBadge>
          </div>
        ))}

        <button
          type="button"
          onClick={onLinkParentClick}
          className="flex items-center gap-3 pt-2 text-left transition-opacity hover:opacity-80"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]">
            <PlusIcon />
          </span>
          <span className="text-[14.5px] font-extrabold text-[#C5503A]">
            Vincular otro padre
          </span>
        </button>
      </div>
    </div>
  );
}
