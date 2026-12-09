import Link from "next/link";
import { MobileShell } from "./mobile-shell";

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <MobileShell>
      <div className="mb-6">
        <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
          OPEN DAYCARE
        </div>
        <h1 className="font-display text-[30px] font-semibold text-[#3F362E]">
          {title}
        </h1>
        <p className="mt-[5px] text-[14.5px] text-[#94887B]">{description}</p>
      </div>

      <div className="rounded-[20px] border border-dashed border-[#DBCDBA] bg-[#FFFDF9] px-6 py-12 text-center">
        <p className="text-[15.5px] text-[#4A4038]">
          Esta pantalla es un placeholder.
        </p>
        <p className="mt-1 text-sm text-[#A89A8B]">
          Va a tomar forma en un próximo spec.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)] transition-opacity hover:opacity-95"
        >
          Volver al feed
        </Link>
      </div>
    </MobileShell>
  );
}
