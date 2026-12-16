import Link from "next/link";
import type { FeedPost, PostKind } from "@/app/lib/feed-data";
import {
  CommentIcon,
  HeartFilledIcon,
  ImagePlaceholderIcon,
  MegaphoneIcon,
} from "./icons";

const postBadges: Record<
  PostKind,
  {
    label: string;
    containerClassName: string;
    dotClassName: string;
    textClassName: string;
  }
> = {
  meal: {
    label: "COMIDA",
    containerClassName: "bg-[#F6E7B8]",
    dotClassName: "bg-[#9A7B1E]",
    textClassName: "text-[#9A7B1E]",
  },
  nap: {
    label: "SIESTA",
    containerClassName: "bg-[#E7DCF6]",
    dotClassName: "bg-[#7B5FC0]",
    textClassName: "text-[#7B5FC0]",
  },
  activity: {
    label: "ACTIVIDAD",
    containerClassName: "bg-[#C7E7F1]",
    dotClassName: "bg-[#2E89A6]",
    textClassName: "text-[#2E89A6]",
  },
  achievement: {
    label: "LOGRO",
    containerClassName: "bg-[#CFEBD8]",
    dotClassName: "bg-[#3E9B6C]",
    textClassName: "text-[#3E9B6C]",
  },
  mood: {
    label: "ÁNIMO",
    containerClassName: "bg-[#F9D2DE]",
    dotClassName: "bg-[#C56486]",
    textClassName: "text-[#C56486]",
  },
  photo: {
    label: "FOTO",
    containerClassName: "bg-[#FBD8CC]",
    dotClassName: "bg-[#D9684A]",
    textClassName: "text-[#D9684A]",
  },
  announcement: {
    label: "ANUNCIO",
    containerClassName: "bg-[#CCD8F4]",
    dotClassName: "bg-[#4E72C8]",
    textClassName: "text-[#4E72C8]",
  },
};

type FeedPostCardProps = {
  post: FeedPost;
};

export function FeedPostCard({ post }: FeedPostCardProps) {
  const badge = postBadges[post.kind];

  return (
    <article className="rounded-[20px] border border-[#ECE0D0] bg-[#FFFDF9] px-[22px] py-5 shadow-[0_4px_16px_-12px_rgba(120,90,60,0.5)]">
      <div className="mb-3.5 flex items-center gap-3">
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-full font-display text-[17px] font-semibold ${post.authorColor}`}
        >
          {post.authorInitial ?? <MegaphoneIcon />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[16.5px] font-semibold text-[#3F362E]">
            {post.authorName}
          </div>
          <div className="text-[12.5px] text-[#A89A8B]">
            {post.timeLabel} · {post.publishedBy}
          </div>
        </div>
        <div
          className={`flex shrink-0 items-center gap-[7px] rounded-full px-3 py-1.5 ${badge.containerClassName}`}
        >
          <span
            className={`size-2 rounded-full ${badge.dotClassName}`}
            aria-hidden="true"
          />
          <span
            className={`text-xs font-extrabold tracking-[0.5px] ${badge.textClassName}`}
          >
            {badge.label}
          </span>
        </div>
      </div>

      <div className="mb-2.5 text-[12.5px] text-[#A89A8B]">
        {post.audienceLabel}
      </div>

      <p className="text-[15.5px] leading-[1.55] text-[#4A4038]">{post.body}</p>

      {post.imageUrl ? (
        <div className="mt-3.5 overflow-hidden rounded-[16px] border border-[#E7DAC8] bg-[#F4ECE1]">
          {/* eslint-disable-next-line @next/next/no-img-element -- blob/object URLs from local file selection are not compatible with next/image optimization */}
          <img
            src={post.imageUrl}
            alt={post.photoLabel ?? "Foto de la publicación"}
            className="block h-[220px] w-full object-cover"
          />
        </div>
      ) : post.hasPhotoPlaceholder && post.photoLabel ? (
        <Link
          href="/foto"
          className="mt-3.5 flex h-[200px] flex-col items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290] transition-colors hover:bg-[#EFE5D7]"
        >
          <ImagePlaceholderIcon />
          <span className="text-[13.5px]">{post.photoLabel}</span>
        </Link>
      ) : null}

      <div className="mt-4 flex items-center gap-[18px] border-t border-[#F0E6D8] pt-3.5">
        <span
          aria-label={`${post.likes} me gusta`}
          className="flex items-center gap-[7px] text-sm font-bold text-[#E0654A]"
        >
          <HeartFilledIcon />
          {post.likes}
        </span>
        <Link
          href="/detalle-publicacion"
          aria-label={`${post.comments} comentarios`}
          className="flex items-center gap-[7px] text-sm font-bold text-[#94887B] transition-colors hover:text-[#6E6359]"
        >
          <CommentIcon />
          {post.comments}
        </Link>
        <span className="flex-1" />
        <Link
          href="/crear-publicacion"
          className="text-sm font-extrabold text-[#C5503A] transition-colors hover:text-[#D9583C]"
        >
          Editar
        </Link>
      </div>
    </article>
  );
}
