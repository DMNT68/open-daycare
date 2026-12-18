import { createClient } from "@/utils/supabase/server";

export type CurrentProfile = {
  fullName: string;
  role: "staff" | "parent" | "admin";
};

export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("users")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    return null;
  }

  return {
    fullName: data.full_name,
    role: data.role as CurrentProfile["role"],
  };
}
