"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type LoginActionState = {
  error?: string;
};

export type ActivateAccountActionState = {
  error?: string;
  fieldErrors?: {
    invitationCode?: string;
    email?: string;
    password?: string;
    acceptedPhotoConsent?: string;
  };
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

export async function activateAccountAction(
  _prevState: ActivateAccountActionState,
  formData: FormData,
): Promise<ActivateAccountActionState> {
  const invitationCode = String(formData.get("invitationCode") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const acceptedPhotoConsent = formData.get("acceptedPhotoConsent") === "on";

  const fieldErrors: ActivateAccountActionState["fieldErrors"] = {};

  if (!invitationCode) {
    fieldErrors.invitationCode = "Ingresá el código de invitación.";
  }

  if (!email) {
    fieldErrors.email = "Ingresá tu email.";
  } else if (!isValidEmail(email)) {
    fieldErrors.email = "Ingresá un email válido.";
  }

  if (!password) {
    fieldErrors.password = "Ingresá una contraseña.";
  } else if (password.length < 6) {
    fieldErrors.password = "La contraseña debe tener al menos 6 caracteres.";
  }

  if (!acceptedPhotoConsent) {
    fieldErrors.acceptedPhotoConsent =
      "Tenés que aceptar la autorización para continuar.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data: previewRows, error: validationError } = await supabase.rpc(
    "validate_invitation",
    { p_code: invitationCode, p_email: email },
  );

  if (validationError) {
    console.error("Failed to validate invitation", validationError);
    return { error: "No pudimos validar la invitación. Intentá de nuevo." };
  }

  const preview = Array.isArray(previewRows) ? previewRows[0] : null;
  if (!preview) {
    return { error: "Esta invitación no es válida o venció" };
  }

  const invitationId = String(preview.invitation_id);
  const signUpResult = await supabase.auth.signUp({
    email,
    password,
    options: { data: { invitation_id: invitationId } },
  });

  let hasSession = Boolean(signUpResult.data.session);

  if (signUpResult.error) {
    const message = signUpResult.error.message.toLowerCase();
    const alreadyRegistered =
      message.includes("already registered") ||
      message.includes("user already exists") ||
      message.includes("already been registered") ||
      signUpResult.error.status === 422;

    if (!alreadyRegistered) {
      return { error: "No se pudo activar la cuenta. Intentá de nuevo." };
    }

    const signInResult = await supabase.auth.signInWithPassword({ email, password });
    if (signInResult.error) {
      return { error: "Email o contraseña incorrectos." };
    }

    hasSession = Boolean(signInResult.data.session);
  }

  if (!hasSession) {
    return {
      error:
        "No pudimos activar tu cuenta automáticamente. Revisá el correo de confirmación o intentá de nuevo.",
    };
  }

  const { error: acceptError } = await supabase.rpc("accept_invitation", {
    p_invitation_id: invitationId,
  });

  if (acceptError) {
    return { error: "Esta invitación no es válida o venció" };
  }

  redirect("/");
}
