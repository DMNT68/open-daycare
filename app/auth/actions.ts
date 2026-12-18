"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type LoginActionState = {
	error?: string;
};

function isValidEmail(value: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function loginAction(
	_prevState: LoginActionState,
	formData: FormData,
): Promise<LoginActionState> {
	const email = String(formData.get("email") ?? "").trim();
	const password = String(formData.get("password") ?? "");

	if (!isValidEmail(email)) {
		return { error: "Ingresá un email válido." };
	}

	if (!password.trim()) {
		return { error: "Ingresá tu contraseña." };
	}

	const supabase = await createClient();
	const { error } = await supabase.auth.signInWithPassword({ email, password });

	if (error) {
		return { error: "Email o contraseña incorrectos." };
	}

	redirect("/");
}

export async function logoutAction(): Promise<never> {
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/login");
}
