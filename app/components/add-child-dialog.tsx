"use client";

import { useEffect, useRef, useState } from "react";
import { ROOMS, parseBirthDate, type CreateChildInput, type Room } from "@/app/lib/children-data";

type AddChildFormValues = {
  fullName: string;
  birthDate: string;
  room: Room;
  allergies: string;
  medicalNotes: string;
};

type AddChildFormErrors = {
  fullName?: string;
  birthDate?: string;
  room?: string;
};

type AddChildDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreateChild: (input: CreateChildInput) => void;
};

const INITIAL_FORM_VALUES: AddChildFormValues = {
  fullName: "",
  birthDate: "",
  room: "Sala Soles",
  allergies: "",
  medicalNotes: "",
};

function formatBirthDateMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);

  if (digits.length <= 2) {
    return day;
  }

  if (digits.length <= 4) {
    return `${day}/${month}`;
  }

  return `${day}/${month}/${year}`;
}

function validateAddChildForm(values: AddChildFormValues): AddChildFormErrors {
  const errors: AddChildFormErrors = {};
  const trimmedName = values.fullName.trim();

  if (!trimmedName) {
    errors.fullName = "Ingresá el nombre completo.";
  }

  if (!values.birthDate) {
    errors.birthDate = "Ingresá la fecha de nacimiento.";
  } else if (values.birthDate.length < 10) {
    errors.birthDate = "Completá la fecha con formato dd/mm/aaaa.";
  } else if (!parseBirthDate(values.birthDate)) {
    errors.birthDate = "Ingresá una fecha válida y no futura.";
  }

  if (!values.room) {
    errors.room = "Seleccioná una sala.";
  }

  return errors;
}

export function AddChildDialog({
  open,
  onClose,
  onCreateChild,
}: AddChildDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<AddChildFormValues>(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState<AddChildFormErrors>({});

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

  function resetForm() {
    setValues(INITIAL_FORM_VALUES);
    setErrors({});
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleDialogCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleClose();
  }

  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateAddChildForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onCreateChild({
      fullName: values.fullName.trim(),
      birthDate: values.birthDate,
      room: values.room,
      allergies: values.allergies,
      medicalNotes: values.medicalNotes,
    });
    resetForm();
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleDialogCancel}
      onClick={handleDialogClick}
      className="m-auto w-[min(520px,calc(100vw-32px))] max-w-full rounded-3xl border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] backdrop:bg-[#3F362E]/35 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex items-center justify-between gap-4 border-b border-[#ECE0D0] px-[26px] py-5">
          <button
            type="button"
            onClick={handleClose}
            className="text-[15px] font-bold text-[#94887B] transition-colors hover:text-[#6E6359]"
          >
            Cancelar
          </button>
          <h2 className="font-display text-[18px] font-semibold text-[#3F362E]">
            Agregar niño
          </h2>
          <button
            type="submit"
            className="text-[15px] font-extrabold text-[#D9583C] transition-opacity hover:opacity-80"
          >
            Guardar
          </button>
        </div>

        <div className="px-[26px] py-6">
          <Field label="Nombre completo" htmlFor="child-full-name" error={errors.fullName} required>
            <input
              id="child-full-name"
              name="fullName"
              type="text"
              value={values.fullName}
              onChange={(event) => {
                setValues((current) => ({ ...current, fullName: event.target.value }));
                if (errors.fullName) {
                  setErrors((current) => ({ ...current, fullName: undefined }));
                }
              }}
              placeholder="Ej. Martina López"
              className={inputClassName(Boolean(errors.fullName))}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "child-full-name-error" : undefined}
            />
          </Field>

          <div className="mb-[18px] flex flex-col gap-[14px] sm:flex-row">
            <div className="min-w-0 flex-1">
              <Field
                label="Fecha de nacimiento"
                htmlFor="child-birth-date"
                error={errors.birthDate}
                required
                className="mb-0"
              >
                <input
                  id="child-birth-date"
                  name="birthDate"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={values.birthDate}
                  onChange={(event) => {
                    const maskedValue = formatBirthDateMask(event.target.value);
                    setValues((current) => ({ ...current, birthDate: maskedValue }));
                    if (errors.birthDate) {
                      setErrors((current) => ({ ...current, birthDate: undefined }));
                    }
                  }}
                  placeholder="dd/mm/aaaa"
                  maxLength={10}
                  className={inputClassName(Boolean(errors.birthDate))}
                  aria-invalid={Boolean(errors.birthDate)}
                  aria-describedby={errors.birthDate ? "child-birth-date-error" : undefined}
                />
              </Field>
            </div>

            <div className="min-w-0 flex-1">
              <Field label="Sala" htmlFor="child-room" error={errors.room} required className="mb-0">
                <div className="relative">
                  <select
                    id="child-room"
                    name="room"
                    value={values.room}
                    onChange={(event) => {
                      setValues((current) => ({ ...current, room: event.target.value as Room }));
                      if (errors.room) {
                        setErrors((current) => ({ ...current, room: undefined }));
                      }
                    }}
                    className={`${inputClassName(Boolean(errors.room))} appearance-none pr-10 font-bold`}
                    aria-invalid={Boolean(errors.room)}
                    aria-describedby={errors.room ? "child-room-error" : undefined}
                  >
                    {ROOMS.map((room) => (
                      <option key={room} value={room}>
                        {room.replace(/^Sala\s+/i, "")}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#B0A290]">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </Field>
            </div>
          </div>

          <Field label="Alergias (etiquetas)" htmlFor="child-allergies">
            <input
              id="child-allergies"
              name="allergies"
              type="text"
              value={values.allergies}
              onChange={(event) =>
                setValues((current) => ({ ...current, allergies: event.target.value }))
              }
              placeholder="Ej. Maní, Lactosa"
              className={inputClassName(false)}
            />
          </Field>

          <Field label="Notas médicas" htmlFor="child-medical-notes" className="mb-0">
            <textarea
              id="child-medical-notes"
              name="medicalNotes"
              value={values.medicalNotes}
              onChange={(event) =>
                setValues((current) => ({ ...current, medicalNotes: event.target.value }))
              }
              placeholder="Indicaciones, medicación, contactos…"
              className={`${inputClassName(false)} min-h-[90px] resize-y leading-[1.5]`}
            />
          </Field>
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

function Field({
  label,
  htmlFor,
  error,
  required = false,
  className = "mb-[18px]",
  children,
}: FieldProps) {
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
  return `w-full rounded-[14px] border bg-white px-4 py-[13px] text-[15px] text-[#3F362E] outline-none transition-colors placeholder:text-[#B6A99B] focus:border-[#F2A78E] ${
    hasError ? "border-[#E7A9A2]" : "border-[#EADFD0]"
  }`;
}
