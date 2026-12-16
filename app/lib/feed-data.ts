export type PostKind =
  | "meal"
  | "nap"
  | "activity"
  | "achievement"
  | "mood"
  | "photo"
  | "announcement";

export type FeedPost = {
  id: string;
  kind: PostKind;
  authorName: string;
  authorInitial?: string;
  authorColor: string;
  timeLabel: string;
  publishedBy: string;
  audienceLabel: string;
  body: string;
  imageUrl?: string;
  hasPhotoPlaceholder?: boolean;
  photoLabel?: string;
  likes: number;
  comments: number;
};

export type PostTypeOption = {
  kind: PostKind;
  label: string;
};

export const POST_TYPE_OPTIONS: readonly PostTypeOption[] = [
  { kind: "meal", label: "Comida" },
  { kind: "nap", label: "Siesta" },
  { kind: "activity", label: "Actividad" },
  { kind: "achievement", label: "Logro" },
  { kind: "mood", label: "Ánimo" },
  { kind: "photo", label: "Foto" },
  { kind: "announcement", label: "Anuncio" },
] as const;

export function createFeedPostId(existingPosts: FeedPost[]): string {
  const maxNumber = existingPosts.reduce((currentMax, post) => {
    const match = /^post-(\d+)$/.exec(post.id);
    if (!match) {
      return currentMax;
    }
    return Math.max(currentMax, Number(match[1]));
  }, 0);

  return `post-${maxNumber + 1}`;
}

export function formatPostAudienceLabel(
  selectedChildNames: string[],
  isWholeRoomSelected: boolean,
): string {
  if (isWholeRoomSelected) {
    return "Para: toda la sala";
  }

  if (selectedChildNames.length === 1) {
    return `Para: familia de ${selectedChildNames[0]}`;
  }

  if (selectedChildNames.length === 2) {
    return `Para: familia de ${selectedChildNames[0]} y ${selectedChildNames[1]}`;
  }

  return `Para: ${selectedChildNames.length} niños`;
}

export type FeedData = {
  roomName: string;
  greeting: string;
  dateLabel: string;
  childrenCount: number;
  currentUser: { name: string; role: string; initial: string };
  posts: FeedPost[];
};

const initialFeedPosts: FeedPost[] = [
  {
    id: "mateo-achievement",
    kind: "achievement",
    authorName: "Mateo",
    authorInitial: "M",
    authorColor: "bg-[#A9D9E8] text-[#1F7A93]",
    timeLabel: "14:20",
    publishedBy: "publicado por vos",
    audienceLabel: "Para: familia de Mateo",
    body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
    likes: 3,
    comments: 1,
  },
  {
    id: "mateo-activity",
    kind: "activity",
    authorName: "Mateo",
    authorInitial: "M",
    authorColor: "bg-[#A9D9E8] text-[#1F7A93]",
    timeLabel: "09:40",
    publishedBy: "publicado por vos",
    audienceLabel: "Para: familia de Mateo",
    body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
    hasPhotoPlaceholder: true,
    photoLabel: "Foto · pintando con témperas",
    likes: 5,
    comments: 2,
  },
  {
    id: "general-announcement",
    kind: "announcement",
    authorName: "Anuncio general",
    authorColor: "bg-[#CCD8F4] text-[#4E72C8]",
    timeLabel: "07:50",
    publishedBy: "publicado por vos",
    audienceLabel: "Para: toda la sala",
    body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
    likes: 8,
    comments: 0,
  },
];

export const feedPosts: FeedPost[] = [...initialFeedPosts];

export const feedData: FeedData = {
  roomName: "Sala Soles",
  greeting: "Buenas, Caro",
  dateLabel: "martes 17 jun",
  childrenCount: 12,
  currentUser: {
    name: "Caro Giménez",
    role: "Maestra · Soles",
    initial: "C",
  },
  posts: feedPosts,
};

export function addFeedPost(post: FeedPost): void {
  feedPosts.unshift(post);
}
