"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreatePostDialog } from "./create-post-dialog";
import { children as availableChildren } from "@/app/lib/children-data";
import { addFeedPost, feedData } from "@/app/lib/feed-data";
import type { FeedPost } from "@/app/lib/feed-data";
import { CloseIcon, MenuIcon, SunLogoIcon } from "./icons";
import { Sidebar } from "./sidebar";
import type { CurrentProfile } from "@/app/lib/current-profile";
import {
  getProfileInitial,
  profileRoleLabels,
} from "@/app/lib/profile-display";

type MobileShellProps = {
  children: React.ReactNode;
  currentUser?: CurrentProfile | null;
};

export function MobileShell({ children, currentUser }: MobileShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCreatePostDialogOpen, setIsCreatePostDialogOpen] = useState(false);
  const router = useRouter();

  const closeMenu = () => setIsMenuOpen(false);

  function handleOpenCreatePostDialog() {
    setIsCreatePostDialogOpen(true);
  }

  function handleCloseCreatePostDialog() {
    setIsCreatePostDialogOpen(false);
  }

  function handleCreatePost(post: FeedPost) {
    addFeedPost(post);
    window.dispatchEvent(new CustomEvent("feed-post-created"));
    setIsCreatePostDialogOpen(false);
    router.push("/");
  }

  useEffect(() => {
    function openDialog() {
      setIsCreatePostDialogOpen(true);
    }

    window.addEventListener("open-create-post-dialog", openDialog);
    return () => {
      window.removeEventListener("open-create-post-dialog", openDialog);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const dialogCurrentUser = currentUser
    ? {
        name: currentUser.fullName,
        role: profileRoleLabels[currentUser.role],
        initial: getProfileInitial(currentUser.fullName),
      }
    : feedData.currentUser;

  return (
    <div className="min-h-screen bg-[#F6ECDF] md:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 md:block">
        <Sidebar
          onCreatePostClick={handleOpenCreatePostDialog}
          currentUser={currentUser}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:h-screen">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#ECE0D0] bg-[#FFFDF9]/95 px-4 py-3 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-haspopup="dialog"
            className="flex size-10 items-center justify-center rounded-xl bg-[#F6ECDF] text-[#6E6359] transition-colors hover:bg-[#EFE1D2]"
          >
            <MenuIcon />
          </button>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white">
              <SunLogoIcon className="size-[18px]" />
            </span>
            <span className="font-display text-base font-semibold text-[#3F362E]">
              OpenDayCare
            </span>
          </Link>
        </header>

        <main className="min-w-0 flex-1 md:h-screen md:overflow-y-auto">
          <div className="mx-auto w-full max-w-[760px] px-5 pb-20 pt-7 md:px-10 md:pb-20 md:pt-[34px]">
            {children}
          </div>
        </main>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="fixed inset-0 z-50 md:hidden"
        >
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={closeMenu}
            className="absolute inset-0 h-full w-full bg-[#3F362E]/40"
          />
          <div className="relative flex h-full w-[280px] max-w-[85vw] flex-col shadow-2xl">
            <Sidebar
              onNavigate={closeMenu}
              onCreatePostClick={handleOpenCreatePostDialog}
              currentUser={currentUser}
            />
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={closeMenu}
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-[10px] bg-[#F6ECDF] text-[#6E6359] transition-colors hover:bg-[#EFE1D2]"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      )}

      <CreatePostDialog
        open={isCreatePostDialogOpen}
        onClose={handleCloseCreatePostDialog}
        onCreatePost={handleCreatePost}
        childrenList={availableChildren}
        existingPosts={feedData.posts}
        currentUser={dialogCurrentUser}
      />
    </div>
  );
}
