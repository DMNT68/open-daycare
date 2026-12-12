type AvatarSize = "sm" | "md" | "lg";

type InitialAvatarProps = {
  initial: string;
  colorClassName: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-10 text-base",
  md: "size-12 text-[19px]",
  lg: "size-[84px] text-[34px]",
};

export function InitialAvatar({
  initial,
  colorClassName,
  size = "md",
  className = "",
}: InitialAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-semibold ${sizeClasses[size]} ${colorClassName} ${className}`}
    >
      {initial}
    </span>
  );
}
