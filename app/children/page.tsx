import type { Metadata } from "next";
import { ChildrenDirectory } from "@/app/components/children-directory";
import { AppShell } from "@/app/components/app-shell";
import { children } from "@/app/lib/children-data";

export const metadata: Metadata = {
  title: "Niños · Open Daycare",
};

export default function ChildrenPage() {
  return (
    <AppShell>
      <ChildrenDirectory childList={children} />
    </AppShell>
  );
}
