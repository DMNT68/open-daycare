import { createClient } from "@/utils/supabase/server";
import {
  calculateAgeYears,
  formatBirthDateLabel,
  formatJoinedLabel,
  type Child,
  type LinkedParent,
} from "@/app/lib/children-data";
import {
  getAvatarColorByKey,
  mapInvitationRowToLinkedParent,
  mapParentChildRowToLinkedParent,
  type ParentChildRow,
  type PendingInvitationRow,
} from "@/app/lib/invitations-db";

export type RoomOption = {
  id: string;
  name: string;
};

export type ChildRow = {
  id: string;
  room_id: string;
  full_name: string;
  birth_date: string;
  enrolled_at: string;
  medical_notes: string | null;
  allergy_tags: string[];
  photo_consent: boolean;
  status: "active" | "archived";
  rooms: { name: string } | { name: string }[] | null;
};

type ParentChildQueryRow = ParentChildRow & {
  child_id: string;
};

type PendingInvitationQueryRow = PendingInvitationRow & {
  child_id: string;
};

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function normalizeRoomName(rooms: ChildRow["rooms"]): string {
  if (!rooms) {
    return "Sala sin nombre";
  }

  if (Array.isArray(rooms)) {
    return rooms[0]?.name ?? "Sala sin nombre";
  }

  return rooms.name;
}

function humanizeAllergyTag(tag: string): string {
  const normalized = tag.trim();
  if (!normalized) {
    return "";
  }

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function buildAllergiesNote(
  allergyTags: string[],
  medicalNotes: string | null,
): string | undefined {
  const normalizedTags = allergyTags
    .map((tag) => humanizeAllergyTag(tag))
    .filter((tag) => tag.length > 0);
  const normalizedMedicalNotes = medicalNotes?.trim();

  const parts: string[] = [];
  if (normalizedTags.length > 0) {
    parts.push(`Alergias: ${normalizedTags.join(", ")}.`);
  }
  if (normalizedMedicalNotes) {
    parts.push(normalizedMedicalNotes);
  }

  if (parts.length === 0) {
    return undefined;
  }

  return parts.join(" ");
}

export function mapChildRowToChild(row: ChildRow, parents: LinkedParent[] = []): Child {
  const trimmedFullName = row.full_name.trim();
  const nameParts = trimmedFullName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] ?? trimmedFullName;
  const lastName = nameParts.slice(1).join(" ");
  const initial = (firstName.charAt(0) || "?").toUpperCase();

  const birthDate = parseDateOnly(row.birth_date);
  const enrolledAt = parseDateOnly(row.enrolled_at);
  const allergyTags = (row.allergy_tags ?? []).filter((tag) => tag.trim().length > 0);

  return {
    id: row.id,
    firstName,
    lastName,
    ageYears: calculateAgeYears(birthDate),
    initial,
    avatarColor: getAvatarColorByKey(row.id),
    badge:
      allergyTags.length > 0
        ? { label: allergyTags[0].trim().toUpperCase(), tone: "alert" }
        : undefined,
    parents,
    birthDateLabel: formatBirthDateLabel(birthDate),
    joinedLabel: formatJoinedLabel(enrolledAt),
    allergiesNote: buildAllergiesNote(allergyTags, row.medical_notes),
    room: normalizeRoomName(row.rooms),
  };
}

const CHILD_SELECT =
  "id, room_id, full_name, birth_date, enrolled_at, medical_notes, allergy_tags, photo_consent, status, rooms(name)";

async function getLinkedParentsByChildIds(
  childIds: string[],
): Promise<Map<string, LinkedParent[]>> {
  const parentsByChildId = new Map<string, LinkedParent[]>();
  if (childIds.length === 0) {
    return parentsByChildId;
  }

  const supabase = await createClient();
  const [parentChildrenResult, invitationsResult] = await Promise.all([
    supabase
      .from("parent_children")
      .select("child_id, parent_id, relationship, created_at, users(full_name)")
      .in("child_id", childIds)
      .order("created_at", { ascending: true }),
    supabase
      .from("invitations")
      .select("id, child_id, full_name, email, relationship, created_at")
      .in("child_id", childIds)
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
  ]);

  if (parentChildrenResult.error) {
    throw new Error(`Failed to load linked parents: ${parentChildrenResult.error.message}`);
  }

  if (invitationsResult.error) {
    throw new Error(`Failed to load pending invitations: ${invitationsResult.error.message}`);
  }

  const parentRows = (parentChildrenResult.data ?? []) as unknown as ParentChildQueryRow[];
  const invitationRows = (invitationsResult.data ?? []) as unknown as PendingInvitationQueryRow[];

  for (const childId of childIds) {
    const activeParents = parentRows
      .filter((row) => row.child_id === childId)
      .map((row) => mapParentChildRowToLinkedParent(row));
    const pendingParents = invitationRows
      .filter((row) => row.child_id === childId)
      .map((row) => mapInvitationRowToLinkedParent(row));

    parentsByChildId.set(childId, [...activeParents, ...pendingParents]);
  }

  return parentsByChildId;
}

export async function getRooms(): Promise<RoomOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load rooms: ${error.message}`);
  }

  return (data ?? []) as RoomOption[];
}

export async function getChildren(): Promise<Child[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("children")
    .select(CHILD_SELECT)
    .eq("status", "active")
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load children: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as ChildRow[];
  const parentsByChildId = await getLinkedParentsByChildIds(rows.map((row) => row.id));

  return rows.map((row) => mapChildRowToChild(row, parentsByChildId.get(row.id) ?? []));
}

export async function getChildById(id: string): Promise<Child | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("children")
    .select(CHILD_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load child: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const parentsByChildId = await getLinkedParentsByChildIds([id]);
  return mapChildRowToChild(data as unknown as ChildRow, parentsByChildId.get(id) ?? []);
}
