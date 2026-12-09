export type PostKind = "achievement" | "activity" | "announcement";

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
  hasPhotoPlaceholder?: boolean;
  photoLabel?: string;
  likes: number;
  comments: number;
};

export type FeedData = {
  roomName: string;
  greeting: string;
  dateLabel: string;
  childrenCount: number;
  currentUser: { name: string; role: string; initial: string };
  posts: FeedPost[];
};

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
  posts: [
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
  ],
};
