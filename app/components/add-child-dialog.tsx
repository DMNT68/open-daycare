"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createChildAction, type CreateChildActionState } from "@/app/children/actions";
import { parseBirthDate } from "@/app/lib/children-data";
import type { RoomOption } from "@/app/lib/children-db";

type AddChildFormValues = {
	fullName: string;
	birthDate: string;
	roomId: string;
	allergies: string;
	medicalNotes: string;
};

type AddChildFormErrors = {
	fullName?: string;
	birthDate?: string;
	roomId?: string;
};

type AddChildDialogProps = {
	open: boolean;
	rooms: RoomOption[];
	onClose: () => void;
	onCreated: () => void;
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

	if (!values.roomId) {
		errors.roomId = "Seleccioná una sala.";
	}

	return errors;
}

export function AddChildDialog({
	open,
	rooms,
	onClose,
	onCreated,
}: AddChildDialogProps) {
	const router = useRouter();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [state, formAction, isPending] = useActionState<CreateChildActionState, FormData>(
		createChildAction,
		{},
	);
	const handledSuccessRef = useRef(false);
	const [values, setValues] = useState<AddChildFormValues>({
		fullName: "",
		birthDate: "",
		roomId: rooms[0]?.id ?? "",
		allergies: "",
		medicalNotes: "",
	});
	const [localErrors, setLocalErrors] = useState<AddChildFormErrors>({});
	const [serverErrorsDismissed, setServerErrorsDismissed] = useState(false);

	const resetForm = useCallback(() => {
		setValues({
			fullName: "",
			birthDate: "",
			roomId: rooms[0]?.id ?? "",
			allergies: "",
			medicalNotes: "",
		});
		setLocalErrors({});
		setServerErrorsDismissed(false);
	}, [rooms]);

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
		if (!state.success || handledSuccessRef.current) {
			return;
		}

		handledSuccessRef.current = true;
		resetForm();
		onCreated();
		router.refresh();
	}, [state.success, onCreated, router, resetForm]);

	const errors: AddChildFormErrors = serverErrorsDismissed
		? localErrors
		: {
				fullName: localErrors.fullName ?? state.fieldErrors?.fullName,
				birthDate: localErrors.birthDate ?? state.fieldErrors?.birthDate,
				roomId: localErrors.roomId ?? state.fieldErrors?.roomId,
			};

	function handleClose() {
		resetForm();
		handledSuccessRef.current = false;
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

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		const nextErrors = validateAddChildForm(values);
		setLocalErrors(nextErrors);
		setServerErrorsDismissed(false);

		if (Object.keys(nextErrors).length > 0) {
			event.preventDefault();
		}
	}

	return (
		<dialog
			ref={dialogRef}
			onCancel={handleDialogCancel}
			onClick={handleDialogClick}
			className="m-auto w-[min(520px,calc(100vw-32px))] max-w-full rounded-3xl border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] backdrop:bg-[#3F362E]/35 backdrop:backdrop-blur-[2px]"
		>
			<form action={formAction} onSubmit={handleSubmit} noValidate>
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
						disabled={isPending}
						className="text-[15px] font-extrabold text-[#D9583C] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
					>
						{isPending ? "Guardando…" : "Guardar"}
					</button>
				</div>

				<div className="px-[26px] py-6">
					{state.error ? (
						<p
							role="alert"
							className="mb-5 rounded-xl border border-[#E7A9A2] bg-[#FDE9E6] px-4 py-3 text-[13.5px] font-semibold text-[#B25249]"
						>
							{state.error}
						</p>
					) : null}

					<Field
						label="Nombre completo"
						htmlFor="child-full-name"
						error={errors.fullName}
						required
					>
						<input
							id="child-full-name"
							name="fullName"
							type="text"
							value={values.fullName}
							onChange={(event: ChangeEvent<HTMLInputElement>) => {
								setValues((current) => ({
									...current,
									fullName: event.target.value,
								}));
								setLocalErrors((current) => ({ ...current, fullName: undefined }));
								setServerErrorsDismissed(true);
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
									onChange={(event: ChangeEvent<HTMLInputElement>) => {
										const maskedValue = formatBirthDateMask(event.target.value);
										setValues((current) => ({ ...current, birthDate: maskedValue }));
										setLocalErrors((current) => ({ ...current, birthDate: undefined }));
										setServerErrorsDismissed(true);
									}}
									placeholder="dd/mm/aaaa"
									maxLength={10}
									className={inputClassName(Boolean(errors.birthDate))}
									aria-invalid={Boolean(errors.birthDate)}
									aria-describedby={
										errors.birthDate ? "child-birth-date-error" : undefined
									}
								/>
							</Field>
						</div>

						<div className="min-w-0 flex-1">
							<Field
								label="Sala"
								htmlFor="child-room"
								error={errors.roomId}
								required
								className="mb-0"
							>
								<div className="relative">
									<select
										id="child-room"
										name="roomId"
										value={values.roomId}
										onChange={(event: ChangeEvent<HTMLSelectElement>) => {
											setValues((current) => ({
												...current,
												roomId: event.target.value,
											}));
											setLocalErrors((current) => ({ ...current, roomId: undefined }));
											setServerErrorsDismissed(true);
										}}
										className={`${inputClassName(Boolean(errors.roomId))} appearance-none pr-10 font-bold`}
										aria-invalid={Boolean(errors.roomId)}
										aria-describedby={errors.roomId ? "child-room-error" : undefined}
									>
										<option value="">Seleccioná una sala</option>
										{rooms.map((room) => (
											<option key={room.id} value={room.id}>
												{room.name.replace(/^Sala\s+/i, "")}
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
							onChange={(event: ChangeEvent<HTMLInputElement>) =>
								setValues((current) => ({
									...current,
									allergies: event.target.value,
								}))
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
							onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
								setValues((current) => ({
									...current,
									medicalNotes: event.target.value,
								}))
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
