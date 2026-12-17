"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { loginAction } from "@/app/auth/actions";

type LoginFormValues = {
  email: string;
  password: string;
};

type LoginFormErrors = {
  email?: string;
  password?: string;
};

const initialValues: LoginFormValues = {
  email: "",
  password: "",
};

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const trimmedEmail = values.email.trim();

  if (!trimmedEmail) {
    errors.email = "Ingresá tu email.";
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = "Ingresá un email válido.";
  }

  if (!values.password.trim()) {
    errors.password = "Ingresá tu contraseña.";
  }

  return errors;
}

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, {});
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const handleChange =
    (field: keyof LoginFormValues) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      setValues((previousValues) => ({ ...previousValues, [field]: nextValue }));
      setErrors((previousErrors) => ({ ...previousErrors, [field]: undefined }));
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault();
    }
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate>
      <div className="mb-[18px]">
        <label
          htmlFor="login-email"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
        >
          EMAIL
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tu@email.com"
          value={values.email}
          onChange={handleChange("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E] placeholder:text-[#B6A99B]"
        />
        {errors.email ? (
          <p
            id="login-email-error"
            className="mt-2 text-[13px] font-semibold text-[#C5503A]"
          >
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="mb-[10px]">
        <label
          htmlFor="login-password"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-[#94887B]"
        >
          CONTRASEÑA
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={values.password}
          onChange={handleChange("password")}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "login-password-error" : undefined}
          className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-[#3F362E] placeholder:text-[#B6A99B]"
        />
        {errors.password ? (
          <p
            id="login-password-error"
            className="mt-2 text-[13px] font-semibold text-[#C5503A]"
          >
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="mb-5 text-right">
        <Link
          href="/forgot-password"
          className="text-[13.5px] font-bold text-[#C5503A]"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="mb-4 text-[13.5px] font-semibold text-[#C5503A]"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="block w-full cursor-pointer rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-4 py-[15px] text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] transition-opacity hover:opacity-95 disabled:opacity-70"
      >
        Iniciar sesión
      </button>

      <p className="mt-6 text-center text-[14.5px] text-[#94887B]">
        ¿Te invitó la guardería?{" "}
        <Link href="/activate-account" className="font-extrabold text-[#C5503A]">
          Activá tu cuenta
        </Link>
      </p>
    </form>
  );
}
