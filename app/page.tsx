import { FeedPageContent } from "@/app/components/feed-page-content";
import { AppShell } from "@/app/components/app-shell";
import { feedData } from "@/app/lib/feed-data";

export default function Home() {
  return (
    <AppShell>
      <FeedPageContent feedData={feedData} />
    </AppShell>
  );
}
