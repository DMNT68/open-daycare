"use client";

import { useState } from "react";
import { CreatePostDialog } from "@/app/components/create-post-dialog";
import { FeedPostCard } from "@/app/components/feed-post-card";
import { CameraIcon } from "@/app/components/icons";
import type { Child } from "@/app/lib/children-data";
import type { FeedData, FeedPost } from "@/app/lib/feed-data";

type FeedPageContentProps = {
  feedData: FeedData;
  availableChildren: Child[];
};

export function FeedPageContent({
  feedData,
  availableChildren,
}: FeedPageContentProps) {
  const [posts, setPosts] = useState<FeedPost[]>(feedData.posts);
  const [isCreatePostDialogOpen, setIsCreatePostDialogOpen] = useState(false);

  const { greeting, roomName, dateLabel, childrenCount, currentUser } = feedData;

  function handleOpenCreatePostDialog() {
    setIsCreatePostDialogOpen(true);
  }

  function handleCloseCreatePostDialog() {
    setIsCreatePostDialogOpen(false);
  }

  function handleCreatePost(post: FeedPost) {
    setPosts((currentPosts) => [post, ...currentPosts]);
    setIsCreatePostDialogOpen(false);
  }

  return (
    <>
      <div className="mb-6">
        <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
          GUARDERÍA · {roomName.toUpperCase()}
        </div>
        <h1 className="font-display text-[30px] font-semibold text-[#3F362E]">
          {greeting}
        </h1>
        <p className="mt-[5px] text-[14.5px] text-[#94887B]">
          {childrenCount} niños · {dateLabel}
        </p>
      </div>

      <button
        type="button"
        onClick={handleOpenCreatePostDialog}
        className="mb-6 flex w-full items-center gap-3.5 rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] px-[18px] py-3.5 text-left shadow-[0_4px_14px_-10px_rgba(120,90,60,0.4)] transition-colors hover:bg-[#FBF6EE]"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white">
          {currentUser.initial}
        </span>
        <span className="flex-1 text-[15px] text-[#A89A8B]">
          Compartí un momento…
        </span>
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[12px] bg-[#FBE3D8] text-[#E0654A]">
          <CameraIcon />
        </span>
      </button>

      <div className="mb-3.5 flex items-center gap-3.5">
        <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
          PUBLICADO HOY
        </span>
        <span className="h-px flex-1 bg-[#E7DAC8]" />
      </div>

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <FeedPostCard key={post.id} post={post} />
        ))}
      </div>

      <CreatePostDialog
        open={isCreatePostDialogOpen}
        onClose={handleCloseCreatePostDialog}
        onCreatePost={handleCreatePost}
        childrenList={availableChildren}
        existingPosts={posts}
        currentUser={currentUser}
      />
    </>
  );
}
