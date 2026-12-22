"use server";

import { revalidatePath } from "next/cache";
import { isValidEmail } from "@/app/lib/children-data";
import { generateInvitationCode } from "@/app/lib/invitation-code";
import { sendInvitationEmail } from "@/app/lib/email";
import { relationshipFromLabel } from "@/app/lib/invitations-db";
import { getCurrentProfile } from "@/app/lib/current-profile";
import { createClient } from "@/utils/supabase/server";

export type PrepareInvitationCodeState = { code?: string; error?: string };

export type SendParentInvitationState = {
  error?: string;
  fieldErrors?: { name?: string; email?: string; relationship?: string };
  success?: boolean;
  code?: string;
};

const MAX_CODE_INSERT_ATTEMPTS = 5;

async function requireStaffOrAdmin(): Promise<
  | { ok: true; userId: string }
  | { ok: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Tu sesión expiró. Volvé a iniciar sesión." };
  }

  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) {
    return { ok: false, error: "No tenés permisos para invitar padres." };
  }

  return { ok: true, userId: user.id };
}

export async function prepareInvitationCodeAction(): Promise<PrepareInvitationCodeState> {
  const auth = await requireStaffOrAdmin();
  if (!auth.ok) {
    return { error: auth.error };
  }

  return { code: generateInvitationCode() };
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  return error.code === "23505";
}

export async function sendParentInvitationAction(
  _prevState: SendParentInvitationState,
  formData: FormData,
): Promise<SendParentInvitationState> {
  const auth = await requireStaffOrAdmin();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const childId = String(formData.get("childId") ?? "").trim();
  const childName = String(formData.get("childName") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const relationshipLabel = String(formData.get("relationship") ?? "").trim();
  const requestedCode = String(formData.get("code") ?? "").trim().toUpperCase();

  const fieldErrors: SendParentInvitationState["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Ingresá el nombre del padre, madre o tutor.";
  }

  if (!email) {
    fieldErrors.email = "Ingresá el email.";
  } else if (!isValidEmail(email)) {
    fieldErrors.email = "Ingresá un email válido.";
  }

  const relationship = relationshipFromLabel(relationshipLabel);
  if (!relationship) {
    fieldErrors.relationship = "Seleccioná un parentesco.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, code: requestedCode || undefined };
  }

  if (!childId || !childName) {
    return { error: "No se pudo enviar la invitación. Intentá de nuevo.", code: requestedCode || undefined };
  }

  const supabase = await createClient();
  let insertedInvitationId: string | null = null;
  let finalCode = requestedCode || generateInvitationCode();

  for (let attempt = 0; attempt < MAX_CODE_INSERT_ATTEMPTS; attempt += 1) {
    const codeToUse = attempt === 0 ? finalCode : generateInvitationCode();
    finalCode = codeToUse;

    const { data, error } = await supabase
      .from("invitations")
      .insert({
        child_id: childId,
        invited_by: auth.userId,
        full_name: name,
        email,
        relationship,
        code: codeToUse,
        status: "pending",
      })
      .select("id")
      .single();

    if (!error && data) {
      insertedInvitationId = data.id;
      finalCode = codeToUse;
      break;
    }

    if (error && isUniqueViolation(error)) {
      continue;
    }

    console.error("Failed to create invitation", error);
    return {
      error: "No se pudo crear la invitación. Intentá de nuevo.",
      code: finalCode,
    };
  }

  if (!insertedInvitationId) {
    return {
      error: "No se pudo generar un código de invitación. Intentá de nuevo.",
      code: finalCode,
    };
  }

  const emailResult = await sendInvitationEmail({
    to: email,
    code: finalCode,
    childName,
  });

  if (!emailResult.ok) {
    const { error: deleteError } = await supabase
      .from("invitations")
      .delete()
      .eq("id", insertedInvitationId);

    if (deleteError) {
      console.error("Failed to rollback invitation after email error", deleteError);
    }

    return {
      error: emailResult.error ?? "No se pudo enviar la invitación. Intentá de nuevo.",
      code: finalCode,
    };
  }

  revalidatePath(`/children/${childId}`);

  return { success: true, code: finalCode };
}
