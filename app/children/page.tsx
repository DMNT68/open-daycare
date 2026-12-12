import type { Metadata } from "next";
import { ChildrenDirectory } from "@/app/components/children-directory";
import { MobileShell } from "@/app/components/mobile-shell";
import { children } from "@/app/lib/children-data";

export const metadata: Metadata = {
  title: "Niños · Open Daycare",
};

export default function ChildrenPage() {
  return (
    <MobileShell>
      <ChildrenDirectory childList={children} />
    </MobileShell>
  );
}
