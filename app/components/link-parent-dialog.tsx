"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent, SyntheticEvent } from "react";
import {
  PARENT_RELATIONSHIPS,
  isValidEmail,
  type ParentRelationship,
} from "@/app/lib/children-data";
import {
  sendParentInvitationAction,
  type SendParentInvitationState,
} from "@/app/children/invitation-actions";

type LinkParentFormValues = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

type LinkParentFormErrors = {
  name?: string;
  email?: string;
  relationship?: string;
};

type LinkParentDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  childId: string;
  childName: string;
  code: string | null;
  isCodeLoading: boolean;
  codeError?: string;
};

const INITIAL_FORM_VALUES: LinkParentFormValues = {
  name: "",
  email: "",
  relationship: "Mamá",
};

const INITIAL_STATE: SendParentInvitationState = {};

function validateLinkParentForm(values: LinkParentFormValues): LinkParentFormErrors {
  const errors: LinkParentFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.name = "Ingresá el nombre del padre, madre o tutor.";
  }

  if (!trimmedEmail) {
    errors.email = "Ingresá el email.";
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = "Ingresá un email válido.";
  }

  if (!values.relationship) {
    errors.relationship = "Seleccioná un parentesco.";
  }

  return errors;
}

export function LinkParentDialog({
  open,
  onClose,
  onSuccess,
  childId,
  childName,
  code,
  isCodeLoading,
  codeError,
}: LinkParentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<LinkParentFormValues>(INITIAL_FORM_VALUES);
  const [clientErrors, setClientErrors] = useState<LinkParentFormErrors>({});
  const [state, formAction, isPending] = useActionState(sendParentInvitationAction, INITIAL_STATE);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !state.success) {
      return;
    }

    onSuccess();
  }, [open, state.success, onSuccess]);

  function resetForm() {
    formRef.current?.reset();
    setValues(INITIAL_FORM_VALUES);
    setClientErrors({});
  }

  function handleClose() {
    if (isPending) {
      return;
    }
    resetForm();
    onClose();
  }

  function handleDialogCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleClose();
  }

  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const nextErrors = validateLinkParentForm(values);
    setClientErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault();
    }
  }

  const fieldErrors = {
    name: clientErrors.name ?? state.fieldErrors?.name,
    email: clientErrors.email ?? state.fieldErrors?.email,
    relationship: clientErrors.relationship ?? state.fieldErrors?.relationship,
  };

  const displayedCode = state.code ?? code;
  const codeLabel = isCodeLoading ? "Generando…" : displayedCode ?? "-----";
  const generalError = codeError ?? state.error;

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleDialogCancel}
      onClick={handleDialogClick}
      className="m-auto w-[min(480px,calc(100vw-32px))] max-w-full rounded-3xl border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] backdrop:bg-[#3F362E]/35 backdrop:backdrop-blur-[2px]"
    >
      <form ref={formRef} action={formAction} onSubmit={handleSubmit} noValidate>
        <input type="hidden" name="childId" value={childId} />
        <input type="hidden" name="childName" value={childName} />
        <input type="hidden" name="code" value={displayedCode ?? ""} />

        <div className="flex items-center justify-between gap-4 border-b border-[#ECE0D0] px-[26px] py-5">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-[#3F362E]">
              Vincular padre
            </h2>
            <p className="text-[13px] text-[#A89A8B]">a {childName}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar"
            disabled={isPending}
            className="flex size-[34px] items-center justify-center rounded-[10px] bg-[#F0E6D8] text-[#94887B] transition-colors hover:bg-[#E8DACA] hover:text-[#6E6359] disabled:opacity-60"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-[26px] py-[22px]">
          <div className="mb-5 flex gap-[11px] rounded-[14px] bg-[#E3ECFB] px-4 py-[13px]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4E72C8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="mt-px flex-none"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <p className="text-[13.5px] leading-[1.45] text-[#3F5694]">
              Le enviaremos un correo con un código para que active su cuenta. Solo verá el feed de {childName.split(" ")[0] || childName}.
            </p>
          </div>

          {generalError ? (
            <div className="mb-5 rounded-[14px] border border-[#F1C9C3] bg-[#FBEAE8] px-4 py-3 text-[13.5px] font-semibold text-[#C5413A]">
              {generalError}
            </div>
          ) : null}

          <Field label="Nombre del padre/madre" htmlFor="link-parent-name" error={fieldErrors.name} required>
            <input
              id="link-parent-name"
              name="name"
              type="text"
              value={values.name}
              onChange={(event) => {
                setValues((current) => ({ ...current, name: event.target.value }));
                if (clientErrors.name) {
                  setClientErrors((current) => ({ ...current, name: undefined }));
                }
              }}
              placeholder="Ej. Diego Fernández"
              className={inputClassName(Boolean(fieldErrors.name))}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "link-parent-name-error" : undefined}
              disabled={isPending}
            />
          </Field>

          <Field label="Email" htmlFor="link-parent-email" error={fieldErrors.email} required>
            <input
              id="link-parent-email"
              name="email"
              type="email"
              value={values.email}
              onChange={(event) => {
                setValues((current) => ({ ...current, email: event.target.value }));
                if (clientErrors.email) {
                  setClientErrors((current) => ({ ...current, email: undefined }));
                }
              }}
              placeholder="correo@ejemplo.com"
              className={inputClassName(Boolean(fieldErrors.email))}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "link-parent-email-error" : undefined}
              disabled={isPending}
            />
          </Field>

          <div className="mb-5">
            <p className="mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              PARENTESCO
              <span className="sr-only"> (obligatorio)</span>
            </p>
            <input type="hidden" name="relationship" value={values.relationship} />
            <div className="flex gap-[9px]">
              {PARENT_RELATIONSHIPS.map((relationship) => {
                const isSelected = values.relationship === relationship;

                return (
                  <button
                    key={relationship}
                    type="button"
                    onClick={() => {
                      setValues((current) => ({ ...current, relationship }));
                      if (clientErrors.relationship) {
                        setClientErrors((current) => ({ ...current, relationship: undefined }));
                      }
                    }}
                    aria-pressed={isSelected}
                    disabled={isPending}
                    className={`flex-1 rounded-full border-[1.5px] px-3 py-[11px] text-[14px] font-extrabold transition-colors disabled:opacity-60 ${
                      isSelected
                        ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                        : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359] hover:bg-[#F6ECDF]"
                    }`}
                  >
                    {relationship}
                  </button>
                );
              })}
            </div>
            {fieldErrors.relationship ? (
              <p id="link-parent-relationship-error" className="mt-2 text-[13px] font-semibold text-[#C5413A]">
                {fieldErrors.relationship}
              </p>
            ) : null}
          </div>

          <div className="mb-5 rounded-2xl border-[1.5px] border-dashed border-[#E6D08A] bg-[#FBF1D6] px-[18px] py-[18px] text-center">
            <p className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-[#A88526]">
              CÓDIGO DE INVITACIÓN
            </p>
            <p className="font-display text-[34px] font-semibold tracking-[7px] text-[#8A7234]">
              {codeLabel}
            </p>
            <p className="mt-[6px] text-[13px] text-[#A88526]">Vence en 7 días</p>
          </div>

          <button
            type="submit"
            disabled={isPending || isCodeLoading || !displayedCode}
            className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-4 py-[14px] text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m22 2-7 20-4-9-9-4z" />
              <path d="M22 2 11 13" />
            </svg>
            {isPending ? "Enviando..." : "Enviar invitación"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
};

function Field({ label, htmlFor, error, required = false, className = "mb-[18px]", children }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]"
      >
        {label.toUpperCase()}
        {required ? <span className="sr-only"> (obligatorio)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-2 text-[13px] font-semibold text-[#C5413A]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function inputClassName(hasError: boolean): string {
  return `w-full rounded-xl border-[1.5px] bg-[#FFFDF9] px-4 py-3 text-[15px] text-[#3F362E] outline-none transition-colors placeholder:text-[#B8AA9C] focus:border-[#F2A68E] ${
    hasError ? "border-[#E9A7A1] bg-[#FFF8F7]" : "border-[#E7DCCE]"
  }`;
}
