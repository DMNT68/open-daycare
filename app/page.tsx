import { FeedPageContent } from "@/app/components/feed-page-content";
import { MobileShell } from "@/app/components/mobile-shell";
import { feedData } from "@/app/lib/feed-data";

export default function Home() {
  return (
    <MobileShell>
      <FeedPageContent feedData={feedData} />
    </MobileShell>
  );
}
