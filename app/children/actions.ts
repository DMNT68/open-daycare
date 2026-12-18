"use server";

import { revalidatePath } from "next/cache";
import { parseBirthDate } from "@/app/lib/children-data";
import { createClient } from "@/utils/supabase/server";

export type CreateChildActionState = {
	error?: string;
	fieldErrors?: {
		fullName?: string;
		birthDate?: string;
		roomId?: string;
	};
	success?: boolean;
};

function normalizeAllergyTag(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/\s+/g, " ")
		.trim();
}

function parseAllergyTags(value: string): string[] {
	return value
		.split(",")
		.map(normalizeAllergyTag)
		.filter((tag) => tag.length > 0);
}

function toIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
}

export async function createChildAction(
	_prevState: CreateChildActionState,
	formData: FormData,
): Promise<CreateChildActionState> {
	const fullName = String(formData.get("fullName") ?? "").trim();
	const birthDate = String(formData.get("birthDate") ?? "").trim();
	const roomId = String(formData.get("roomId") ?? "").trim();
	const allergies = String(formData.get("allergies") ?? "");
	const medicalNotes = String(formData.get("medicalNotes") ?? "").trim();

	const fieldErrors: CreateChildActionState["fieldErrors"] = {};

	if (!fullName) {
		fieldErrors.fullName = "Ingresá el nombre completo.";
	}

	if (!birthDate) {
		fieldErrors.birthDate = "Ingresá la fecha de nacimiento.";
	} else if (birthDate.length < 10) {
		fieldErrors.birthDate = "Completá la fecha con formato dd/mm/aaaa.";
	} else {
		const parsedBirthDate = parseBirthDate(birthDate);
		if (!parsedBirthDate) {
			fieldErrors.birthDate = "Ingresá una fecha válida y no futura.";
		}
	}

	if (!roomId) {
		fieldErrors.roomId = "Seleccioná una sala.";
	}

	if (Object.keys(fieldErrors).length > 0) {
		return { fieldErrors };
	}

	const parsedBirthDate = parseBirthDate(birthDate);
	if (!parsedBirthDate) {
		return { error: "No se pudo guardar el niño. Intentá de nuevo." };
	}

	const supabase = await createClient();
	const { error } = await supabase.from("children").insert({
		room_id: roomId,
		full_name: fullName,
		birth_date: toIsoDate(parsedBirthDate),
		medical_notes: medicalNotes || null,
		allergy_tags: parseAllergyTags(allergies),
	});

	if (error) {
		console.error("Failed to create child", error);
		return { error: "No se pudo guardar el niño. Intentá de nuevo." };
	}

	revalidatePath("/children");

	return { success: true };
}
