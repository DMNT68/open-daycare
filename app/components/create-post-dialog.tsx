"use client";

import type { Child } from "@/app/lib/children-data";
import type { FeedPost } from "@/app/lib/feed-data";

type CreatePostDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreatePost: (post: FeedPost) => void;
  childrenList: Child[];
  currentUser: { name: string; role: string; initial: string };
};

export function CreatePostDialog({
  open,
  onClose,
  onCreatePost,
  childrenList,
  currentUser,
}: CreatePostDialogProps) {
  void onCreatePost;
  void childrenList;
  void currentUser;

  if (!open) {
    return null;
  }

  return (
    <dialog open className="fixed inset-0">
      <button type="button" onClick={onClose}>
        Cerrar
      </button>
    </dialog>
  );
}
