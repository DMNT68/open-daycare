"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { feedData } from "@/app/lib/feed-data";
import { logoutAction } from "@/app/auth/actions";
import type { CurrentProfile } from "@/app/lib/current-profile";
import {
  getProfileInitial,
  profileRoleLabels,
} from "@/app/lib/profile-display";
import {
  BellIcon,
  ChildrenIcon,
  HomeIcon,
  LogoutIcon,
  PlusIcon,
  SunLogoIcon,
  UserIcon,
} from "./icons";

type NavItem = {
  label: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const navItems: NavItem[] = [
  { label: "Feed", href: "/", Icon: HomeIcon },
  { label: "Niños", href: "/children", Icon: ChildrenIcon },
  { label: "Avisos", href: "/announcements", Icon: BellIcon },
  { label: "Mi cuenta", href: "/my-account", Icon: UserIcon },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarProps = {
  onNavigate?: () => void;
  onCreatePostClick?: () => void;
  currentUser?: CurrentProfile | null;
};

export function Sidebar({
  onNavigate,
  onCreatePostClick,
  currentUser,
}: SidebarProps) {
  const pathname = usePathname();
  const { currentUser: fallbackUser, roomName } = feedData;
  const displayName = currentUser?.fullName ?? fallbackUser.name;
  const displayRole = currentUser
    ? profileRoleLabels[currentUser.role]
    : fallbackUser.role;
  const displayInitial = getProfileInitial(displayName);

  return (
    <div className="flex h-full w-full flex-col border-r border-[#ECE0D0] bg-[#FFFDF9] px-4 py-6">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2.5 px-2 pb-[22px] pt-1"
      >
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white">
          <SunLogoIcon />
        </span>
        <span>
          <span className="block font-display text-[17px] font-semibold leading-none text-[#3F362E]">
            OpenDayCare
          </span>
          <span className="mt-0.5 block text-[11.5px] text-[#A89A8B]">
            {roomName}
          </span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          onCreatePostClick?.();
        }}
        className="mb-[18px] flex w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-3 py-3 text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)] transition-opacity hover:opacity-95"
      >
        <PlusIcon />
        Nueva publicación
      </button>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ label, href, Icon }) => {
          const active = isActivePath(pathname, href);

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-[11px] text-[14.5px] transition-colors ${
                active
                  ? "bg-[#FBE3D8] font-extrabold text-[#D9583C]"
                  : "font-semibold text-[#6E6359] hover:bg-[#F6ECDF]"
              }`}
            >
              <Icon />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-2.5 border-t border-[#ECE0D0] pt-3.5">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-[#F2937A] font-display text-base font-semibold text-white">
            {displayInitial}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-[#3F362E]">
              {displayName}
            </div>
            <div className="text-xs text-[#A89A8B]">{displayRole}</div>
          </div>
          <form
            action={logoutAction}
            onSubmit={() => onNavigate?.()}
            className="shrink-0"
          >
            <button
              type="submit"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="flex size-8 items-center justify-center rounded-[10px] bg-[#F6ECDF] text-[#94887B] transition-colors hover:bg-[#EFE1D2] hover:text-[#6E6359]"
            >
              <LogoutIcon />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
