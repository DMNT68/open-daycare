import type { Metadata } from "next";
import { Suspense } from "react";
import { ChildrenDirectory } from "@/app/components/children-directory";
import { AppShell } from "@/app/components/app-shell";
import { getChildren, getRooms } from "@/app/lib/children-db";

export const metadata: Metadata = {
  title: "Niños · Open Daycare",
};

function ChildrenDirectoryFallback() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-5">
      <div className="h-8 w-40 rounded-lg bg-[#E4D6C4]" />
      <div className="h-12 rounded-xl bg-[#E4D6C4]" />
      <div className="grid gap-3.5 md:grid-cols-2">
        <div className="h-28 rounded-2xl bg-[#E4D6C4]" />
        <div className="h-28 rounded-2xl bg-[#E4D6C4]" />
      </div>
    </div>
  );
}

export default function ChildrenPage() {
  return (
    <AppShell>
      <Suspense fallback={<ChildrenDirectoryFallback />}>
        <ChildrenDirectoryRoute />
      </Suspense>
    </AppShell>
  );
}

async function ChildrenDirectoryRoute() {
  const [childList, rooms] = await Promise.all([getChildren(), getRooms()]);

  return <ChildrenDirectory childList={childList} rooms={rooms} />;
}
