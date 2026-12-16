import Link from "next/link";
import { SunLogoIcon } from "@/app/components/icons";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] px-6 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px] flex size-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]">
          <SunLogoIcon className="size-[30px]" />
        </div>

        <p className="mb-2 text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
          OPEN DAYCARE
        </p>
        <h1 className="font-display text-[32px] font-semibold leading-[1.15] text-[#3F362E]">
          Recuperar contraseña
        </h1>
        <p className="mt-2 text-[15.5px] leading-[1.55] text-[#94887B]">
          Esta pantalla es un placeholder. El flujo real de recuperación de
          contraseña se va a definir en un próximo spec.
        </p>

        <div className="mt-8 rounded-[20px] border border-dashed border-[#DBCDBA] bg-[#FFFDF9] px-6 py-8 text-center">
          <p className="text-[15px] text-[#4A4038]">
            Por ahora, podés volver al inicio de sesión.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)] transition-opacity hover:opacity-95"
          >
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
