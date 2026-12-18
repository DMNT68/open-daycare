import { Suspense } from "react";
import { MobileShell } from "@/app/components/mobile-shell";
import { getCurrentProfile } from "@/app/lib/current-profile";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <Suspense fallback={<MobileShell>{null}</MobileShell>}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}

async function AuthenticatedAppShell({ children }: AppShellProps) {
  const currentUser = await getCurrentProfile();

  return <MobileShell currentUser={currentUser}>{children}</MobileShell>;
}
