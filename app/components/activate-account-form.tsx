"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CheckIcon } from "./icons";

type ActivateAccountFormValues = {
  invitationCode: string;
  email: string;
  password: string;
  acceptedPhotoConsent: boolean;
};

type ActivateAccountFormErrors = {
  invitationCode?: string;
  email?: string;
  password?: string;
  acceptedPhotoConsent?: string;
};

const activationInvite = {
  childName: "Mateo",
  roomName: "Sala Soles",
  childInitial: "M",
  invitationCode: "7K4P9",
  email: "lucia.fernandez@gmail.com",
};

const initialValues: ActivateAccountFormValues = {
  invitationCode: activationInvite.invitationCode,
  email: activationInvite.email,
  password: "",
  acceptedPhotoConsent: false,
};

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateActivateAccountForm(
  values: ActivateAccountFormValues,
): ActivateAccountFormErrors {
  const errors: ActivateAccountFormErrors = {};

  if (!values.invitationCode.trim()) {
    errors.invitationCode = "Ingresá el código de invitación.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Ingresá tu email.";
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = "Ingresá un email válido.";
  }

  if (!values.password.trim()) {
    errors.password = "Ingresá una contraseña.";
  }

  if (!values.acceptedPhotoConsent) {
    errors.acceptedPhotoConsent =
      "Tenés que aceptar la autorización para continuar.";
  }

  return errors;
}

export function ActivateAccountForm() {
  const router = useRouter();
  const [values, setValues] = useState<ActivateAccountFormValues>(initialValues);
  const [errors, setErrors] = useState<ActivateAccountFormErrors>({});

  const handleChange =
    (field: "invitationCode" | "email" | "password") =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      setValues((previousValues) => ({ ...previousValues, [field]: nextValue }));
      setErrors((previousErrors) => ({ ...previousErrors, [field]: undefined }));
    };

  const handleConsentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.checked;
    setValues((previousValues) => ({
      ...previousValues,
      acceptedPhotoConsent: nextValue,
    }));
    setErrors((previousErrors) => ({
      ...previousErrors,
      acceptedPhotoConsent: undefined,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateActivateAccountForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    router.push("/login");
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-[22px] flex items-center gap-[14px] rounded-[16px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px]">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#A9D9E8] font-display text-[19px] font-semibold text-[#1F7A93]">
          {activationInvite.childInitial}
        </div>
        <div>
          <div className="text-[13px] text-[#94887B]">Te invitaron a seguir a</div>
          <div className="font-display text-[17px] font-semibold text-[#3F362E]">
            {activationInvite.childName} · {activationInvite.roomName}
          </div>
        </div>
      </div>

      <div className="mb-[18px]">
        <label
          htmlFor="activation-code"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
        >
          CÓDIGO DE INVITACIÓN
        </label>
        <input
          id="activation-code"
          name="invitationCode"
          type="text"
          autoComplete="one-time-code"
          value={values.invitationCode}
          onChange={handleChange("invitationCode")}
          aria-invalid={Boolean(errors.invitationCode)}
          aria-describedby={errors.invitationCode ? "activation-code-error" : undefined}
          className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] font-display text-[18px] font-bold tracking-[3px] text-[#3F362E]"
        />
        {errors.invitationCode ? (
          <p id="activation-code-error" className="mt-2 text-[13px] font-semibold text-[#C5503A]">
            {errors.invitationCode}
          </p>
        ) : null}
      </div>

      <div className="mb-[18px]">
        <label
          htmlFor="activation-email"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
        >
          EMAIL
        </label>
        <input
          id="activation-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "activation-email-error" : undefined}
          className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E]"
        />
        {errors.email ? (
          <p id="activation-email-error" className="mt-2 text-[13px] font-semibold text-[#C5503A]">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="mb-[18px]">
        <label
          htmlFor="activation-password"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
        >
          CREAR CONTRASEÑA
        </label>
        <input
          id="activation-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Creá una contraseña"
          value={values.password}
          onChange={handleChange("password")}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "activation-password-error" : undefined}
          className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E] placeholder:text-[#B6A99B]"
        />
        {errors.password ? (
          <p id="activation-password-error" className="mt-2 text-[13px] font-semibold text-[#C5503A]">
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="mb-6">
        <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-[#FBF1D6] px-4 py-[14px]">
          <input
            type="checkbox"
            name="acceptedPhotoConsent"
            checked={values.acceptedPhotoConsent}
            onChange={handleConsentChange}
            aria-invalid={Boolean(errors.acceptedPhotoConsent)}
            aria-describedby={errors.acceptedPhotoConsent ? "activation-consent-error" : undefined}
            className="peer sr-only"
          />
          <span className="mt-[1px] flex size-6 shrink-0 items-center justify-center rounded-[8px] border border-[#D9C48A] bg-white text-transparent transition-colors peer-checked:border-[#5FB97E] peer-checked:bg-[#5FB97E] peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#D9583C]">
            <CheckIcon className="size-[15px]" />
          </span>
          <span className="text-[14px] leading-[1.45] text-[#8A7234]">
            Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la app.
          </span>
        </label>
        {errors.acceptedPhotoConsent ? (
          <p id="activation-consent-error" className="mt-2 text-[13px] font-semibold text-[#C5503A]">
            {errors.acceptedPhotoConsent}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        className="block w-full cursor-pointer rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-4 py-[15px] text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] transition-opacity hover:opacity-95"
      >
        Activar mi cuenta
      </button>

      <p className="mt-[22px] text-center text-[14.5px] text-[#94887B]">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-extrabold text-[#C5503A]">
          Iniciar sesión
        </Link>
      </p>
    </form>
  );
}
