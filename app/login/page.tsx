import { LoginForm } from "@/app/components/login-form";
import { SunLogoIcon } from "@/app/components/icons";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-[#FBF4EC] md:grid-cols-[1.05fr_1fr]">
      <section className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#F6A98E_0%,#F2937A_45%,#EC7E62_100%)] px-8 py-10 text-white md:min-h-screen md:px-[60px] md:py-14">
        <div className="absolute -right-[120px] -top-[140px] size-[420px] rounded-full bg-white/12" />
        <div className="absolute -bottom-[110px] -left-20 size-[300px] rounded-full bg-white/10" />

        <div className="relative flex items-center gap-[13px]">
          <div className="flex size-[46px] items-center justify-center rounded-[14px] bg-white/22">
            <SunLogoIcon className="size-[26px]" />
          </div>
          <span className="font-display text-[21px] font-semibold tracking-[0.5px]">
            OpenDaycare
          </span>
        </div>

        <div className="relative my-10 md:my-0">
          <h1 className="max-w-[520px] font-display text-[36px] font-semibold leading-[1.12] md:text-[42px]">
            El día de cada niño,
            <br />
            compartido con su familia.
          </h1>
          <p className="mt-[18px] max-w-[430px] text-[17px] leading-[1.6] text-white/92">
            Publicá momentos, gestioná las salas y mantené a las familias cerca,
            desde un solo lugar.
          </p>
        </div>

        <div className="relative text-[14px] text-white/90">
          🌿 Guardería Sala Soles
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10 md:px-10">
        <div className="w-full max-w-[392px]">
          <h2 className="font-display text-[30px] font-semibold text-[#3F362E]">
            Iniciar sesión
          </h2>
          <p className="mt-[6px] mb-7 text-[15px] text-[#94887B]">
            Ingresá para ver el día de hoy.
          </p>
          <LoginForm />
        </div>
      </section>
    </div>
  );
}
