type ChildInfoItem = {
  label: string;
  value: string;
};

type ChildInfoListProps = {
  items: ChildInfoItem[];
};

export function ChildInfoList({ items }: ChildInfoListProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#ECE0D0] bg-[#FFFDF9]">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-center justify-between gap-4 border-b border-[#F0E6D8] px-[18px] py-[15px] last:border-b-0"
        >
          <span className="text-[14.5px] text-[#94887B]">{label}</span>
          <span className="text-right text-[14.5px] font-extrabold text-[#3F362E]">
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}
