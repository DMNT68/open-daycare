import type { CurrentProfile } from "@/app/lib/current-profile";

export const profileRoleLabels: Record<CurrentProfile["role"], string> = {
  staff: "Staff",
  parent: "Padre/Madre",
  admin: "Admin",
};

export function getProfileInitial(fullName: string): string {
  const trimmedName = fullName.trim();
  return trimmedName ? trimmedName.charAt(0).toUpperCase() : "?";
}
