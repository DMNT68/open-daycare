import { createClient } from "@/utils/supabase/server";
import type { LinkedParent, ParentRelationship } from "@/app/lib/children-data";

export type DbRelationship = "father" | "mother" | "guardian";

export type InvitationPreview = {
  invitationId: string;
  childId: string;
  childName: string;
  roomName: string;
  fullName: string;
  relationship: DbRelationship;
  expiresAt: string;
};

type InvitationPreviewRow = {
  invitation_id: string;
  child_id: string;
  child_name: string;
  room_name: string;
  full_name: string;
  relationship: DbRelationship;
  expires_at: string;
};

export type ParentChildRow = {
  parent_id: string;
  relationship: DbRelationship;
  created_at: string;
  users: { full_name: string } | { full_name: string }[] | null;
};

export type PendingInvitationRow = {
  id: string;
  full_name: string;
  email: string;
  relationship: DbRelationship;
  created_at: string;
};

const RELATIONSHIP_TO_LABEL: Record<DbRelationship, ParentRelationship> = {
  mother: "Mamá",
  father: "Papá",
  guardian: "Tutor/a",
};

const LABEL_TO_RELATIONSHIP: Record<ParentRelationship, DbRelationship> = {
  Mamá: "mother",
  Papá: "father",
  "Tutor/a": "guardian",
};

const AVATAR_COLORS = [
  "bg-[#A9D9E8] text-[#1F7A93]",
  "bg-[#F4B8CC] text-[#C44A7A]",
  "bg-[#B9DEC4] text-[#3E8B62]",
  "bg-[#F4DC8E] text-[#9A7B1E]",
  "bg-[#C9B6E8] text-[#7B5FC0]",
  "bg-[#A9C7E8] text-[#4A76A8]",
] as const;

export function relationshipToLabel(relationship: DbRelationship): ParentRelationship {
  return RELATIONSHIP_TO_LABEL[relationship];
}

export function relationshipFromLabel(value: string): DbRelationship | null {
  if (value === "Mamá" || value === "Papá" || value === "Tutor/a") {
    return LABEL_TO_RELATIONSHIP[value];
  }

  return null;
}

export function getAvatarColorByKey(key: string): string {
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
  }

  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function getInitial(name: string): string {
  const trimmed = name.trim();
  return (trimmed.charAt(0) || "?").toUpperCase();
}

function normalizeJoinedUserName(users: ParentChildRow["users"]): string {
  if (!users) {
    return "Padre vinculado";
  }

  if (Array.isArray(users)) {
    return users[0]?.full_name?.trim() || "Padre vinculado";
  }

  return users.full_name?.trim() || "Padre vinculado";
}

export function mapParentChildRowToLinkedParent(row: ParentChildRow): LinkedParent {
  const name = normalizeJoinedUserName(row.users);

  return {
    id: `user:${row.parent_id}`,
    name,
    initial: getInitial(name),
    avatarColor: getAvatarColorByKey(row.parent_id),
    relationship: relationshipToLabel(row.relationship),
    status: "active",
  };
}

export function mapInvitationRowToLinkedParent(row: PendingInvitationRow): LinkedParent {
  const name = row.full_name.trim() || "Invitación pendiente";

  return {
    id: `invitation:${row.id}`,
    name,
    initial: getInitial(name),
    avatarColor: getAvatarColorByKey(row.id),
    relationship: relationshipToLabel(row.relationship),
    status: "pending",
    email: row.email,
  };
}

export async function getInvitationPreview(
  code: string,
  email: string,
): Promise<InvitationPreview | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("validate_invitation", {
    p_code: code,
    p_email: email,
  });

  if (error) {
    throw new Error(`Failed to validate invitation: ${error.message}`);
  }

  const row = ((data ?? []) as InvitationPreviewRow[])[0];
  if (!row) {
    return null;
  }

  return {
    invitationId: row.invitation_id,
    childId: row.child_id,
    childName: row.child_name,
    roomName: row.room_name,
    fullName: row.full_name,
    relationship: row.relationship,
    expiresAt: row.expires_at,
  };
}
