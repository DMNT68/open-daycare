type PillTone = "alert" | "action" | "active" | "pending";

type PillBadgeProps = {
  tone: PillTone;
  children: React.ReactNode;
  className?: string;
};

const toneClasses: Record<PillTone, string> = {
  alert: "bg-[#FBD8CC] text-[#D9684A]",
  action: "bg-[#F9D2DE] text-[#C56486]",
  active: "bg-[#CFEBD8] text-[#3E9B6C]",
  pending: "bg-[#F7E7A6] text-[#9A7B1E]",
};

export function PillBadge({ tone, children, className = "" }: PillBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-[9px] py-[5px] text-[11px] font-extrabold whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
