import { ActivateAccountForm } from "@/app/components/activate-account-form";
import { SunLogoIcon } from "@/app/components/icons";

export default function ActivateAccountPage() {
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

        <ActivateAccountForm />
      </div>
    </div>
  );
}
