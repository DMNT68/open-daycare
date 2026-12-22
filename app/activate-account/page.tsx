import { Suspense } from "react";
import { ActivateAccountForm } from "@/app/components/activate-account-form";
import { SunLogoIcon } from "@/app/components/icons";
import { getInvitationPreview } from "@/app/lib/invitations-db";

export const instant = false;

type ActivateAccountPageProps = PageProps<"/activate-account">;
type ActivateAccountSearchParams = ActivateAccountPageProps["searchParams"];

function ActivateAccountFallback() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-5">
      <div className="h-24 rounded-[16px] bg-[#EDE2D4]" />
      <div className="h-12 rounded-[14px] bg-[#EDE2D4]" />
      <div className="h-12 rounded-[14px] bg-[#EDE2D4]" />
      <div className="h-12 rounded-[14px] bg-[#EDE2D4]" />
    </div>
  );
}

export default function ActivateAccountPage({ searchParams }: ActivateAccountPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] px-6 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px] flex size-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]">
          <SunLogoIcon className="size-[30px]" />
        </div>

        <h1 className="font-display text-[32px] font-semibold leading-[1.15] text-[#3F362E]">
          Bienvenida a OpenDaycare
        </h1>
        <p className="mt-2 mb-[26px] text-[15.5px] leading-[1.55] text-[#94887B]">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para
          activar la cuenta.
        </p>

        <Suspense fallback={<ActivateAccountFallback />}>
          <ActivateAccountRoute searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function ActivateAccountRoute({
  searchParams,
}: {
  searchParams: ActivateAccountSearchParams;
}) {
  const params = await searchParams;
  const code = typeof params.code === "string" ? params.code.trim() : "";
  const email = typeof params.email === "string" ? params.email.trim() : "";

  let preview = null;
  let previewError: string | undefined;

  if (code || email) {
    try {
      preview = await getInvitationPreview(code, email);
    } catch (error) {
      console.error("Failed to load invitation preview", error);
      previewError = "No pudimos validar la invitación. Intentá de nuevo.";
    }

    if (!preview && !previewError) {
      previewError = "Esta invitación no es válida o venció";
    }
  } else {
    previewError = "Esta invitación no es válida o venció";
  }

  return (
    <ActivateAccountForm
      code={code}
      email={email}
      preview={preview}
      previewError={previewError}
    />
  );
}
