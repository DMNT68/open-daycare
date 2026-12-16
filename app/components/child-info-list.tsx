type ChildInfoListProps = {
  birthDateLabel: string;
  room: string;
  joinedLabel: string;
};

export function ChildInfoList({
  birthDateLabel,
  room,
  joinedLabel,
}: ChildInfoListProps) {
  const items = [
    { label: "Fecha de nacimiento", value: birthDateLabel },
    { label: "Sala", value: room },
    { label: "Ingreso", value: joinedLabel },
  ];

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
