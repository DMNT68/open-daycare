import type { Metadata } from "next";
import { ChildrenDirectory } from "@/app/components/children-directory";
import { AppShell } from "@/app/components/app-shell";
import { getChildren, getRooms } from "@/app/lib/children-db";

export const metadata: Metadata = {
  title: "Niños · Open Daycare",
};

export default async function ChildrenPage() {
  const [childList, rooms] = await Promise.all([getChildren(), getRooms()]);

  return (
    <AppShell>
      <ChildrenDirectory childList={childList} rooms={rooms} />
    </AppShell>
  );
}
